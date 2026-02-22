# Login Auditing Feature - Complete Implementation Guide

## 📋 Overview

A comprehensive login auditing system has been implemented for the Zero Trust security dashboard. This feature automatically records all login events (successful, failed, denied) with detailed security information including risk assessment, device fingerprinting, and anomaly detection.

---

## 🎯 Features Implemented

### 1. ✅ Automatic Login Event Recording
- Every login attempt is automatically recorded in the `login_history` table
- Records both successful and failed login attempts
- No raw passwords are stored (only status is recorded)

### 2. ✅ Detailed Login Information Storage

#### Fields Recorded in `login_history` Table:
```
- id (UUID): Unique identifier for each login record
- userId: User who attempted login
- username: Username entered during login
- ipAddress: Source IP address of login attempt
- userAgent: Browser and device information
- osType: Operating system
- browser: Browser name/version
- loginTime: Timestamp of login attempt
- loginStatus: Success/Failed/Denied/Denied/MFA_Failed/Account_Locked/MFA_Verified
- riskLevel: Low/Medium/High (based on risk score)
- riskScore: Numeric risk score (0-100)
- anomalyScore: Anomaly detection score
- failureReason: Specific reason for failure (e.g., wrong_password, user_not_found, etc.)
- location: Geographic/contextual location
- deviceId: Device fingerprint ID
- sessionId: Session identifier
- mfaVerified: Whether MFA was completed
- metadata: JSON with additional context
```

### 3. ✅ Risk Level Classification

Risk levels are automatically calculated based on risk scores:
| Risk Level | Score Range | Severity |
|-----------|------------|----------|
| Low | 0-30 | Authorized attempts from trusted devices |
| Medium | 31-70 | New devices, unusual patterns |
| High | 71-100 | Suspicious activities, policy violations |

### 4. ✅ Failure Reason Tracking

Recorded failure reasons include:
- `user_not_found`: Attempt to login with non-existent username
- `invalid_password`: Wrong password entered
- `account_locked`: Account locked due to failed attempts
- `too_many_failed_attempts`: Account lockout threshold reached
- `security_risk_detected`: Risk assessment denied access
- `invalid_otp`: Wrong or missing OTP
- `otp_expired`: OTP validity period exceeded

### 5. ✅ Authentication Flow Integration

#### Login Flow (`POST /auth/login`):
1. **Unknown User Attempt**
   - Records with `riskScore: 50`, `loginStatus: failed`
   - Reason: `user_not_found`

2. **Invalid Password**
   - First attempt: `riskScore: 20`, escalates with each attempt
   - By 3rd attempt: Account locked, `riskScore: 100`

3. **Successful Login**
   - Records with calculated `riskScore` from UEBA analysis
   - Includes `anomalyScore` from behavior analysis
   - `mfaVerified: false` (MFA completed in separate endpoint)

4. **Denied Due to Security Risk**
   - Records with `riskScore: 71-100`, `loginStatus: denied`
   - Includes detailed risk assessment reason

#### MFA Verification Flow (`POST /auth/verify-mfa`):
1. **Invalid OTP**: Records with `loginStatus: mfa_failed`, `riskScore: 40`
2. **Expired OTP**: Records with `loginStatus: mfa_failed`, `riskScore: 35`
3. **Successful Verification**: Records with `loginStatus: mfa_verified`, `mfaVerified: true`

---

## 🗄️ Database Schema

### `login_history` Table

```sql
CREATE TABLE login_history (
  id VARCHAR(50) PRIMARY KEY,
  userId VARCHAR(50),
  username VARCHAR(100) NOT NULL,
  ipAddress VARCHAR(45),
  userAgent VARCHAR(500),
  osType VARCHAR(100),
  browser VARCHAR(100),
  loginTime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  loginStatus VARCHAR(50) NOT NULL,
  riskLevel VARCHAR(20) DEFAULT 'Low',
  riskScore INT DEFAULT 0,
  anomalyScore INT DEFAULT 0,
  failureReason VARCHAR(255),
  location VARCHAR(100),
  deviceId VARCHAR(255),
  sessionId VARCHAR(50),
  mfaVerified BOOLEAN DEFAULT FALSE,
  metadata JSON,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_userId (userId),
  INDEX idx_username (username),
  INDEX idx_loginTime (loginTime),
  INDEX idx_loginStatus (loginStatus),
  INDEX idx_riskLevel (riskLevel),
  INDEX idx_ipAddress (ipAddress)
)
```

### Indexes for Performance
- `idx_userId`: Quick lookup by user
- `idx_username`: Quick lookup by username
- `idx_loginTime`: Range queries by time period
- `idx_loginStatus`: Filter by status
- `idx_riskLevel`: Risk-based analysis
- `idx_ipAddress`: Suspicious IP detection

---

## 📡 Backend API Endpoints

### Login History Endpoints

#### 1. Get Login History (Flexible Filtering)
```
GET /api/dashboard/login-history?limit=50&offset=0&riskLevel=High&loginStatus=success
```
**Query Parameters:**
- `limit`: Results per page (default: 50, max: 200)
- `offset`: Pagination offset
- `riskLevel`: Filter by "Low", "Medium", or "High"
- `loginStatus`: Filter by status
- `ipAddress`: Filter by IP address
- `startDate`: Filter by date range (ISO format)
- `endDate`: Filter by date range (ISO format)
- `username`: Filter by username (partial match)

**Response:**
```json
{
  "success": true,
  "data": [{
    "id": "login_xxx",
    "username": "john_doe",
    "loginStatus": "success",
    "riskLevel": "Low",
    "riskScore": 25,
    "ipAddress": "192.168.1.100",
    "browser": "Chrome 120",
    "loginTime": "2024-02-21T10:30:00Z",
    "mfaVerified": true
  }],
  "pagination": {
    "limit": 50,
    "offset": 0,
    "count": 35
  }
}
```

#### 2. Get Recent Logins (Last 20)
```
GET /api/dashboard/recent-logins?limit=20
```

#### 3. Get User-Specific Login History
```
GET /api/dashboard/user-login-history/:userId?limit=20
```

#### 4. Get Login Statistics
```
GET /api/dashboard/login-history-stats?timeIntervalMinutes=60
```

**Response:**
```json
{
  "success": true,
  "timeInterval": "60 minutes",
  "summary": {
    "successfulLogins": 45,
    "failedLogins": 8,
    "deniedLogins": 2,
    "accountLockouts": 1,
    "totalLogins": 56
  },
  "riskDistribution": {
    "low": 35,
    "medium": 15,
    "high": 6
  },
  "detailedStats": [...]
}
```

#### 5. Get Failed Login Attempts
```
GET /api/dashboard/failed-login-attempts?startDate=2024-02-20&endDate=2024-02-21
```

#### 6. Get Risky Sessions
```
GET /api/dashboard/risky-sessions?riskThreshold=Medium&limit=50
```

---

## 🎨 Frontend Display

### Dashboard - Login History Section

The dashboard automatically displays:

1. **Login Statistics Summary**
   - Successful logins count
   - Failed attempts count
   - Denied accesses count
   - Account lockouts
   - Total logins in time period

2. **Risk Distribution Chart**
   - Low-risk logins
   - Medium-risk logins
   - High-risk logins

3. **Recent Logins Table** (Shows last 15 logins)
   - **Username**: User who logged in
   - **Status**: success/failed/denied/account_locked/mfa_verified
   - **Risk Level**: Low/Medium/High badge
   - **IP Address**: Source IP (useful for detecting suspicious locations)
   - **Browser**: Device information
   - **Reason**: Failure reason (if applicable)
   - **Login Time**: When the login occurred

### Auto-Refresh Feature
- Dashboard automatically refreshes every 10 seconds
- New logins appear in real-time
- Statistics update automatically
- No manual refresh needed

---

## 🔒 Security Features

### 1. Prepared SQL Statements
All database queries use parameterized statements to prevent SQL injection:
```javascript
const [result] = await pool.query(
  'INSERT INTO login_history (...) VALUES (?, ?, ?, ...)',
  [id, userId, username, ...]
);
```

### 2. No Password Storage
- Raw passwords are never stored in `login_history`
- Only login status is recorded
- Password attempts are masked

### 3. UEBA Integration
- Risk scores calculated using User and Entity Behavior Analytics
- Anomaly detection integrated
- Contextual risk assessment

### 4. Device Fingerprinting
- Device ID tracking
- Device verification included in risk assessment
- New device detection

### 5. Risk Assessment
- Multi-factor risk scoring:
  - Failed attempt count → increasing risk
  - Device verification status
  - Behavioral anomalies
  - Geographic/contextual factors

---

## 📊 Example Use Cases

### 1. Monitor Failed Login Attempts
```javascript
// Get last 24 hours of failed attempts
const endTime = new Date();
const startTime = new Date(Date.now() - 24*60*60*1000);

const failedAttempts = await dashboardAPI.getFailedLoginAttempts(
  startTime.toISOString(),
  endTime.toISOString()
);

failedAttempts.usersSummary.forEach(user => {
  console.log(`${user.username}: ${user.totalAttempts} failed attempts`);
});
```

### 2. Identify Risky Sessions
```javascript
// Get all high-risk logins from last hour
const stats = await dashboardAPI.getLoginHistoryStats(60);
console.log(`High-risk logins: ${stats.riskDistribution.high}`);

const riskySessions = await dashboardAPI.getRiskySessions('High', 50);
```

### 3. Audit Specific User
```javascript
// Get login history for specific user
const userHistory = await dashboardAPI.getUserLoginHistory(userId, 50);

userHistory.data.forEach(login => {
  console.log(`${login.loginTime}: ${login.loginStatus} (Risk: ${login.riskLevel})`);
});
```

### 4. Detect Suspicious IPs
```javascript
// Find all logins from specific IP
const suspiciousIP = "203.0.113.42";
const suspicious = await dashboardAPI.getLoginHistory({
  ipAddress: suspiciousIP,
  limit: 100
});
```

---

## 🛠️ Database Methods

### Core Methods in `dbService.js`

#### Create Login History
```javascript
await db.createLoginHistory({
  id: 'login_uuid',
  userId: 'user_123',
  username: 'john_doe',
  ipAddress: '192.168.1.100',
  userAgent: 'Mozilla/5.0...',
  osType: 'Windows',
  browser: 'Chrome',
  loginStatus: 'success',
  riskLevel: 'Low',
  riskScore: 25,
  anomalyScore: 10,
  mfaVerified: true,
  metadata: { ... }
});
```

#### Query Login History
```javascript
// With flexible filtering
const history = await db.getLoginHistory({
  username: 'john%',
  riskLevel: 'High',
  startDate: '2024-02-20',
  limit: 50,
  offset: 0
});

// Recent logins across system
const recent = await db.getRecentLogins(20);

// Specific user's history
const userHistory = await db.getLoginHistoryByUser(userId, 20);

// Statistics for time period
const stats = await db.getLoginHistoryStats(60); // last 60 minutes

// Failed attempts in date range
const failed = await db.getFailedLoginAttempts(startDate, endDate);

// High/medium risk sessions
const risky = await db.getRiskySessions('Medium', 50);
```

---

## 📈 Risk Score Calculation

### Failed Login Attempt Pattern
```
Attempt 1: Risk Score = 20 (Low)
Attempt 2: Risk Score = 45 (Medium)
Attempt 3+: Risk Score = 100 (High) + Account Locked
```

### Unknown User Attempt
```
Risk Score = 50 (Medium)
```

### Security Risk Denial
```
Risk Score = 71-100 (High)
Based on UEBA anomaly detection and risk assessment Engine
```

### Successful Login
```
Risk Score = Based on:
- Device verification status (0-30 points)
- Behavioral anomalies (0-40 points)
- Contextual factors (0-20 points)
- MFA completion (+0/-10 adjustment)
```

---

## 🧪 Testing the Feature

### 1. Test Successful Login
1. Navigate to login page
2. Enter valid credentials
3. Verify record created in `login_history` table
4. Check Dashboard → Login History section

### 2. Test Failed Login
1. Enter wrong password 3 times
2. Verify account gets locked
3. Check failed attempt records with `failureReason: invalid_password`
4. Verify risk score increases (20 → 45 → 100)

### 3. Test Unknown User
1. Try login with non-existent username
2. Verify record with `failureReason: user_not_found`
3. Check `riskScore: 50`

### 4. Test MFA Violations
1. On MFA step, try wrong OTP
2. Verify `loginStatus: mfa_failed` recorded
3. Verify `riskScore: 40`

### 5. Real-Time Dashboard Update
1. Start backend server
2. Open Dashboard in browser
3. Login from another terminal
4. Dashboard updates within 10 seconds
5. New login appears in table automatically

---

## 🚀 API Usage Examples

### GET Recent Logins
```bash
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:5000/api/dashboard/recent-logins?limit=20
```

### GET Login History with Filters
```bash
curl -H "Authorization: Bearer TOKEN" \
  "http://localhost:5000/api/dashboard/login-history?loginStatus=failed&riskLevel=High&limit=50"
```

### GET Statistics for Last Hour
```bash
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:5000/api/dashboard/login-history-stats?timeIntervalMinutes=60
```

### GET User-Specific History
```bash
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:5000/api/dashboard/user-login-history/user_123?limit=20
```

---

## 📝 Summary

The login auditing feature provides:
✅ Automatic recording of all login attempts
✅ Detailed security information (IP, browser, device, risk)
✅ Risk level classification (Low/Medium/High)
✅ Failure reason tracking
✅ Real-time dashboard display
✅ Auto-refresh every 10 seconds
✅ Comprehensive filtering and search
✅ No raw password storage
✅ Prepared SQL statements for security
✅ UEBA integration for risk assessment

This feature is now ready for production use and provides complete login audit trail capabilities for security monitoring and compliance.
