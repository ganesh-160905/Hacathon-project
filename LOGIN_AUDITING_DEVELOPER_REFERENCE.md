# Login Auditing Feature - Developer Reference

## 📚 Code Integration Guide

### For Backend Developers

#### Recording a Login Attempt

```javascript
// In your auth endpoint
import { v4 as uuidv4 } from 'uuid';
import db from '../services/dbService.js';

// Helper function to convert risk score to risk level
const calculateRiskLevel = (riskScore) => {
  if (riskScore <= 30) return 'Low';
  if (riskScore <= 70) return 'Medium';
  return 'High';
};

// Record login in history
async function recordLogin(loginData) {
  try {
    const historyId = `login_${uuidv4()}`;
    const riskLevel = calculateRiskLevel(loginData.riskScore || 0);

    await db.createLoginHistory({
      id: historyId,
      userId: loginData.userId || null,
      username: loginData.username,
      ipAddress: loginData.ipAddress || 'unknown',
      userAgent: loginData.userAgent || 'Unknown',
      osType: loginData.osType || 'Unknown',
      browser: loginData.browser || 'Unknown',
      loginStatus: loginData.loginStatus,
      riskLevel: riskLevel,
      riskScore: loginData.riskScore || 0,
      anomalyScore: loginData.anomalyScore || 0,
      failureReason: loginData.failureReason || null,
      location: loginData.location || 'Unknown',
      deviceId: loginData.deviceId || null,
      sessionId: loginData.sessionId || null,
      mfaVerified: loginData.mfaVerified || false,
      metadata: loginData.metadata || {}
    });
  } catch (error) {
    console.error('[AUDIT] Failed to record login:', error);
  }
}

// Usage in login endpoint
router.post('/login', async (req, res, next) => {
  try {
    const { username, password, deviceInfo, ipAddress } = req.body;
    
    // Your auth logic here...
    
    // On successful login:
    await recordLogin({
      userId: user.id,
      username: user.username,
      ipAddress: ipAddress || 'unknown',
      userAgent: deviceInfo?.userAgent,
      osType: deviceInfo?.osType,
      browser: deviceInfo?.browser,
      loginStatus: 'success',
      riskScore: riskAssessment.score,
      anomalyScore: anomalyScore.score,
      mfaVerified: false,
      metadata: { requiresMFA: true }
    });
    
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});
```

#### Querying Login History

```javascript
import db from '../services/dbService.js';

// Get recent logins
async function getRecentLogins(limit = 20) {
  const logins = await db.getRecentLogins(limit);
  return logins;
}

// Get logins with filters
async function getFilteredLogins(filters) {
  const logins = await db.getLoginHistory({
    username: filters.username || null,
    riskLevel: filters.riskLevel || null,
    loginStatus: filters.loginStatus || null,
    limit: filters.limit || 50,
    offset: filters.offset || 0
  });
  return logins;
}

// Get user's login history
async function getUserLoginHistory(userId, limit = 20) {
  const history = await db.getLoginHistoryByUser(userId, limit);
  return history;
}

// Get statistics
async function getLoginStats(timeMinutes = 60) {
  const stats = await db.getLoginHistoryStats(timeMinutes);
  return stats;
}
```

#### Creating API Endpoints

```javascript
// In dashboardRoutes.js
import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import db from '../services/dbService.js';

const router = express.Router();

// Endpoint 1: Get recent logins
router.get('/recent-logins', authMiddleware, async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const recentLogins = await db.getRecentLogins(limit);
    
    res.json({
      success: true,
      data: recentLogins,
      count: recentLogins.length
    });
  } catch (error) {
    next(error);
  }
});

// Endpoint 2: Get login history with filters
router.get('/login-history', authMiddleware, async (req, res, next) => {
  try {
    const filters = {
      limit: Math.min(parseInt(req.query.limit) || 50, 200),
      offset: parseInt(req.query.offset) || 0,
      riskLevel: req.query.riskLevel || null,
      loginStatus: req.query.loginStatus || null,
      username: req.query.username || null,
      ipAddress: req.query.ipAddress || null,
      startDate: req.query.startDate || null,
      endDate: req.query.endDate || null
    };

    const loginHistory = await db.getLoginHistory(filters);

    res.json({
      success: true,
      data: loginHistory,
      pagination: {
        limit: filters.limit,
        offset: filters.offset,
        count: loginHistory.length
      }
    });
  } catch (error) {
    next(error);
  }
});

// Endpoint 3: Get statistics
router.get('/login-history-stats', authMiddleware, async (req, res, next) => {
  try {
    const timeMinutes = parseInt(req.query.timeIntervalMinutes) || 60;
    const stats = await db.getLoginHistoryStats(timeMinutes);

    const summary = {
      successfulLogins: stats.reduce((sum, s) => 
        sum + (s.loginStatus === 'success' ? s.count : 0), 0),
      failedLogins: stats.reduce((sum, s) => 
        sum + (s.loginStatus === 'failed' ? s.count : 0), 0),
      deniedLogins: stats.reduce((sum, s) => 
        sum + (s.loginStatus === 'denied' ? s.count : 0), 0)
    };

    res.json({
      success: true,
      timeInterval: `${timeMinutes} minutes`,
      summary,
      detailedStats: stats
    });
  } catch (error) {
    next(error);
  }
});

export default router;
```

---

### For Frontend Developers

#### Using the Login History API

```javascript
// services/api.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const getAuthHeader = () => ({
  Authorization: `Bearer ${localStorage.getItem('token')}`,
  'Content-Type': 'application/json'
});

export const loginHistoryAPI = {
  // Get recent logins
  getRecentLogins: (limit = 20) =>
    axios.get(
      `${API_BASE_URL}/dashboard/recent-logins?limit=${limit}`,
      { headers: getAuthHeader() }
    ),

  // Get login history with filters
  getLoginHistory: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.limit) params.append('limit', filters.limit);
    if (filters.offset) params.append('offset', filters.offset);
    if (filters.riskLevel) params.append('riskLevel', filters.riskLevel);
    if (filters.loginStatus) params.append('loginStatus', filters.loginStatus);
    
    return axios.get(
      `${API_BASE_URL}/dashboard/login-history?${params.toString()}`,
      { headers: getAuthHeader() }
    );
  },

  // Get statistics
  getLoginStats: (timeMinutes = 60) =>
    axios.get(
      `${API_BASE_URL}/dashboard/login-history-stats?timeIntervalMinutes=${timeMinutes}`,
      { headers: getAuthHeader() }
    ),

  // Get user's login history
  getUserLoginHistory: (userId) =>
    axios.get(
      `${API_BASE_URL}/dashboard/user-login-history/${userId}`,
      { headers: getAuthHeader() }
    )
};
```

#### React Component to Display Login History

```jsx
import React, { useState, useEffect } from 'react';
import { loginHistoryAPI } from '../services/api';
import { LogIn } from 'lucide-react';

export const LoginHistory = () => {
  const [logins, setLogins] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    fetchLoginHistory();
    // Auto-refresh every 10 seconds
    const interval = setInterval(fetchLoginHistory, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchLoginHistory = async () => {
    try {
      const [loginsRes, statsRes] = await Promise.all([
        loginHistoryAPI.getRecentLogins(20),
        loginHistoryAPI.getLoginStats(60)
      ]);
      
      setLogins(loginsRes.data.data);
      setStats(statsRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch login history:', error);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      {/* Statistics Summary */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-slate-800 p-4 rounded">
          <p className="text-slate-400 text-xs">Successful</p>
          <p className="text-2xl font-bold text-green-400">
            {stats?.summary?.successfulLogins || 0}
          </p>
        </div>
        <div className="bg-slate-800 p-4 rounded">
          <p className="text-slate-400 text-xs">Failed</p>
          <p className="text-2xl font-bold text-red-400">
            {stats?.summary?.failedLogins || 0}
          </p>
        </div>
        <div className="bg-slate-800 p-4 rounded">
          <p className="text-slate-400 text-xs">Denied</p>
          <p className="text-2xl font-bold text-orange-400">
            {stats?.summary?.deniedLogins || 0}
          </p>
        </div>
        <div className="bg-slate-800 p-4 rounded">
          <p className="text-slate-400 text-xs">Total</p>
          <p className="text-2xl font-bold text-white">
            {stats?.summary?.totalLogins || 0}
          </p>
        </div>
      </div>

      {/* Login Table */}
      <div className="bg-slate-800 rounded p-6">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <LogIn className="w-5 h-5" />
          Recent Logins
        </h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-slate-300">Username</th>
                <th className="text-left py-3 px-4 text-slate-300">Status</th>
                <th className="text-left py-3 px-4 text-slate-300">Risk</th>
                <th className="text-left py-3 px-4 text-slate-300">IP Address</th>
                <th className="text-left py-3 px-4 text-slate-300">Time</th>
              </tr>
            </thead>
            <tbody>
              {logins.map((login, idx) => (
                <tr key={idx} className="border-b border-slate-700 hover:bg-slate-700/50">
                  <td className="py-3 px-4">{login.username}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-xs ${
                      login.loginStatus === 'success' ? 'bg-green-500/20 text-green-400' :
                      login.loginStatus === 'failed' ? 'bg-red-500/20 text-red-400' :
                      'bg-slate-500/20 text-slate-400'
                    }`}>
                      {login.loginStatus}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-xs ${
                      login.riskLevel === 'High' ? 'bg-red-500/20 text-red-400' :
                      login.riskLevel === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-green-500/20 text-green-400'
                    }`}>
                      {login.riskLevel}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs">{login.ipAddress}</td>
                  <td className="py-3 px-4 text-xs">
                    {new Date(login.loginTime).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
```

---

## 🔍 Database Query Examples

### Find Failed Login Attempts by User
```sql
SELECT username, COUNT(*) as attempts, MAX(loginTime) as last_attempt
FROM login_history
WHERE loginStatus = 'failed'
AND loginTime >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
GROUP BY username
ORDER BY attempts DESC;
```

### High-Risk Login Sessions
```sql
SELECT username, loginTime, riskScore, riskLevel, ipAddress, browser
FROM login_history
WHERE riskLevel = 'High'
AND loginStatus = 'success'
ORDER BY loginTime DESC
LIMIT 50;
```

### Suspicious IP Addresses
```sql
SELECT ipAddress, COUNT(*) as login_count, 
       COUNT(DISTINCT username) as unique_users,
       GROUP_CONCAT(DISTINCT loginStatus) as statuses
FROM login_history
WHERE loginTime >= DATE_SUB(NOW(), INTERVAL 7 DAY)
GROUP BY ipAddress
HAVING login_count > 10
ORDER BY login_count DESC;
```

### Account Lockout History
```sql
SELECT username, loginTime, riskScore
FROM login_history
WHERE loginStatus = 'account_locked'
ORDER BY loginTime DESC
LIMIT 20;
```

---

## 🧪 Unit Test Examples

```javascript
// tests/loginHistory.test.js
import db from '../services/dbService.js';

describe('Login History', () => {
  test('should record successful login', async () => {
    const loginData = {
      id: 'login_test_1',
      userId: 'user_123',
      username: 'testuser',
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0',
      osType: 'Windows',
      browser: 'Chrome',
      loginStatus: 'success',
      riskLevel: 'Low',
      riskScore: 25,
      mfaVerified: true
    };

    const result = await db.createLoginHistory(loginData);
    expect(result).toBeDefined();
  });

  test('should retrieve login history', async () => {
    const history = await db.getRecentLogins(10);
    expect(Array.isArray(history)).toBe(true);
    expect(history.length).toBeLessThanOrEqual(10);
  });

  test('should filter by risk level', async () => {
    const filtered = await db.getLoginHistory({
      riskLevel: 'High'
    });
    expect(filtered.every(h => h.riskLevel === 'High')).toBe(true);
  });

  test('should get statistics', async () => {
    const stats = await db.getLoginHistoryStats(60);
    expect(stats).toBeDefined();
    expect(stats.length).toBeGreaterThanOrEqual(0);
  });
});
```

---

## 📊 Performance Considerations

### Index Optimization
The table has indexes on:
- `userId` - Fast user lookups
- `username` - Fast username searches
- `loginTime` - Fast range queries
- `loginStatus` - Fast status filtering
- `riskLevel` - Fast risk-based analysis
- `ipAddress` - Fast IP detection

### Query Optimization Tips
1. Always use indexable columns in WHERE clause
2. Limit result set with LIMIT clause
3. Use date ranges instead of full table scans
4. Consider pagination for large datasets

### Connection Pooling
Uses MySQL connection pool (10 connections):
- Efficiently reuses connections
- Prevents connection exhaustion
- Handles concurrent requests

---

## 🔐 Security Considerations

1. **Always use prepared statements**
```javascript
// ❌ Bad
const query = `SELECT * FROM login_history WHERE username = '${username}'`;

// ✅ Good
const query = 'SELECT * FROM login_history WHERE username = ?';
const [rows] = await pool.query(query, [username]);
```

2. **Validate input data**
```javascript
// Sanitize and validate
const username = req.body.username?.trim();
if (!username || username.length < 3) {
  throw new Error('Invalid username');
}
```

3. **Apply rate limiting**
```javascript
// Limit API requests
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
}));
```

4. **Audit sensitive operations**
```javascript
// Log admin actions
console.log(`[AUDIT] Admin ${userId} accessed login history for ${targetUser}`);
```

---

This reference guide covers all the integration points needed to work with the login auditing feature.
