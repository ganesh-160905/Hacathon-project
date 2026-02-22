import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import db from '../services/dbService.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

router.get('/overview', authMiddleware, async (req, res, next) => {
  try {
    const [users, deviceCount, zeroTrustLogs, suspiciousActivities, riskScores, loginAttempts] = await Promise.all([
      db.getAllUsers(),
      db.getDeviceCount(),
      db.getAllZeroTrustLogs(500),
      db.getAllSuspiciousActivities(100, false),
      db.getAllRiskScores(500),
      db.getAllLoginAttempts(100)
    ]);

    const totalUsers = users.length;
    const totalDevices = deviceCount;
    const totalAccessLogs = zeroTrustLogs.length;
    const deniedAccess = zeroTrustLogs.filter(log => log.status === 'denied').length;
    const challengedAccess = zeroTrustLogs.filter(log => log.status === 'challenge').length;
    const avgRiskScore = riskScores.length > 0 ? Math.round(riskScores.reduce((a, b) => a + b.score, 0) / riskScores.length) : 0;

    const attemptsByUser = {};
    loginAttempts.forEach(a => {
      const key = a.username || 'unknown';
      if (!attemptsByUser[key]) attemptsByUser[key] = { username: key, total: 0, failed: 0, success: 0 };
      attemptsByUser[key].total += 1;
      if (a.status === 'failed') attemptsByUser[key].failed += 1;
      if (a.status === 'login_success' || a.status === 'mfa_verified') attemptsByUser[key].success += 1;
    });

    res.json({
      success: true,
      dashboard: {
        overview: {
          totalUsers,
          totalDevices,
          totalAccessLogs,
          suspiciousActivitiesCount: suspiciousActivities.length,
          avgRiskScore,
          deniedAccessCount: deniedAccess,
          challengedAccessCount: challengedAccess
        },
        statistics: {
          accessDecisions: {
            allowed: zeroTrustLogs.filter(log => log.status === 'allow').length,
            denied: deniedAccess,
            challenged: challengedAccess
          },
          riskDistribution: calculateRiskDistribution(zeroTrustLogs),
          userActivityLast24h: calculateUserActivity(zeroTrustLogs)
        },
        recentActivity: zeroTrustLogs.slice(0, 10),
        suspiciousActivities: suspiciousActivities.slice(0, 10),
        recentLoginAttempts: loginAttempts.slice(0, 10).map(a => ({
          username: a.username,
          status: a.status,
          timestamp: a.timestamp,
          ipAddress: a.ipAddress
        })),
        attemptsSummary: Object.values(attemptsByUser)
      }
    });
  } catch (error) {
    next(error);
  }
});

function calculateRiskDistribution(logs) {
  const critical = logs.filter(log => log.riskScore >= 75).length;
  const high = logs.filter(log => log.riskScore >= 50 && log.riskScore < 75).length;
  const medium = logs.filter(log => log.riskScore >= 25 && log.riskScore < 50).length;
  const low = logs.filter(log => !log.riskScore || log.riskScore < 25).length;
  return { critical, high, medium, low };
}

function calculateUserActivity(logs) {
  const now = new Date();
  const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const logsLast24h = logs.filter(log => new Date(log.timestamp) > last24h);
  const activeUsers = new Set(logsLast24h.map(log => log.userId)).size;
  return { logsCount: logsLast24h.length, activeUsers, avgLogsPerUser: activeUsers > 0 ? Math.round(logsLast24h.length / activeUsers) : 0 };
}

router.get('/users', authMiddleware, async (req, res, next) => {
  try {
    const users = await db.getAllUsers();
    const usersWithProfiles = await Promise.all(users.map(async (user) => {
      const [userLogs, userRisks, userSuspicious] = await Promise.all([
        db.getZeroTrustLogsByUserId(user.id, 500),
        db.getRiskScoresByUserId(user.id, 50),
        db.getSuspiciousActivities(user.id, 50)
      ]);
      const avgRisk = userRisks.length > 0 ? Math.round(userRisks.reduce((a, b) => a + b.score, 0) / userRisks.length) : 0;
      return {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        department: user.department,
        lastLogin: user.lastLogin,
        accessCount: userLogs.length,
        suspiciousActivityCount: userSuspicious.filter(a => !a.resolved).length,
        avgRiskScore: avgRisk,
        riskLevel: avgRisk >= 75 ? 'Critical' : avgRisk >= 50 ? 'High' : avgRisk >= 25 ? 'Medium' : 'Low'
      };
    }));
    res.json({ success: true, count: usersWithProfiles.length, users: usersWithProfiles });
  } catch (error) {
    next(error);
  }
});

router.get('/suspicious-activities', authMiddleware, async (req, res, next) => {
  try {
    const { severity, resolved, limit = 50 } = req.query;
    let activities = await db.getAllSuspiciousActivities(parseInt(limit), resolved === 'true' ? true : resolved === 'false' ? false : null);
    if (severity) activities = activities.filter(a => a.severity === severity);
    res.json({ success: true, count: activities.length, activities });
  } catch (error) {
    next(error);
  }
});

router.get('/activity/:id', authMiddleware, async (req, res, next) => {
  try {
    const activity = await db.getSuspiciousActivityById(req.params.id);
    if (!activity) throw new AppError('Activity not found', 404);
    const userDetails = activity.userId ? await db.getUserById(activity.userId) : null;
    res.json({ success: true, activity: { ...activity, user: userDetails } });
  } catch (error) {
    next(error);
  }
});

router.post('/activity/:id/resolve', authMiddleware, async (req, res, next) => {
  try {
    const activity = await db.getSuspiciousActivityById(req.params.id);
    if (!activity) throw new AppError('Activity not found', 404);
    await db.updateSuspiciousActivityResolved(req.params.id, true);
    res.json({ success: true, message: 'Activity resolved' });
  } catch (error) {
    next(error);
  }
});

router.get('/risk-timeline', authMiddleware, async (req, res, next) => {
  try {
    const { userId, days = 7 } = req.query;
    let logs = await db.getAllZeroTrustLogs(1000);
    if (userId) logs = logs.filter(l => l.userId === userId);
    const timelineData = {};
    const now = new Date();
    for (let i = 0; i < parseInt(days); i++) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayLogs = logs.filter(l => new Date(l.timestamp).toISOString().split('T')[0] === dateStr);
      timelineData[dateStr] = {
        date: dateStr,
        avgRiskScore: dayLogs.length ? Math.round(dayLogs.reduce((a, b) => a + (b.riskScore || 0), 0) / dayLogs.length) : 0,
        accessCount: dayLogs.length,
        deniedCount: dayLogs.filter(l => l.status === 'denied').length,
        challengedCount: dayLogs.filter(l => l.status === 'challenge').length
      };
    }
    res.json({ success: true, timeline: Object.values(timelineData).reverse() });
  } catch (error) {
    next(error);
  }
});

router.get('/behavior/:userId', authMiddleware, async (req, res, next) => {
  try {
    const { userId } = req.params;
    const [profile, userLogs] = await Promise.all([
      db.getBehaviorProfile(userId),
      db.getZeroTrustLogsByUserId(userId, 50)
    ]);
    if (!profile && userLogs.length === 0) throw new AppError('No behavior profile found', 404);
    res.json({
      success: true,
      profile: profile || { userId, accessHours: [], commonLocations: [], frequentResources: [], commonDevices: [], totalAccessCount: 0 },
      recentActivity: userLogs.slice(-10)
    });
  } catch (error) {
    next(error);
  }
});

// ============= LOGIN HISTORY ENDPOINTS (Enhanced Auditing) =============

/**
 * GET /dashboard/login-history
 * Fetch login history with optional filters
 * Query params: limit, offset, riskLevel, loginStatus, ipAddress, startDate, endDate
 */
router.get('/login-history', authMiddleware, async (req, res, next) => {
  try {
    const {
      limit = '50',
      offset = '0',
      riskLevel = null,
      loginStatus = null,
      ipAddress = null,
      startDate = null,
      endDate = null
    } = req.query;

    const filters = {
      limit: Math.min(parseInt(limit), 200),
      offset: parseInt(offset),
      riskLevel: riskLevel || null,
      loginStatus: loginStatus || null,
      ipAddress: ipAddress || null,
      startDate: startDate || null,
      endDate: endDate || null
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

/**
 * GET /dashboard/recent-logins
 * Fetch recent login attempts across all users
 */
router.get('/recent-logins', authMiddleware, async (req, res, next) => {
  try {
    const { limit = '20' } = req.query;
    const recentLogins = await db.getRecentLogins(Math.min(parseInt(limit), 100));

    res.json({
      success: true,
      data: recentLogins,
      count: recentLogins.length
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /dashboard/user-login-history/:userId
 * Fetch login history for a specific user
 */
router.get('/user-login-history/:userId', authMiddleware, async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { limit = '20' } = req.query;

    const userLoginHistory = await db.getLoginHistoryByUser(userId, Math.min(parseInt(limit), 100));

    res.json({
      success: true,
      userId,
      data: userLoginHistory,
      count: userLoginHistory.length
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /dashboard/login-history-stats
 * Get login history statistics for a time interval
 */
router.get('/login-history-stats', authMiddleware, async (req, res, next) => {
  try {
    const { timeIntervalMinutes = '60' } = req.query;
    const stats = await db.getLoginHistoryStats(parseInt(timeIntervalMinutes));

    // Calculate aggregated statistics
    const successCount = stats.reduce((sum, s) => sum + (s.loginStatus === 'success' ? s.count : 0), 0);
    const failedCount = stats.reduce((sum, s) => sum + (s.loginStatus === 'failed' ? s.count : 0), 0);
    const deniedCount = stats.reduce((sum, s) => sum + (s.loginStatus === 'denied' ? s.count : 0), 0);
    const lockedCount = stats.reduce((sum, s) => sum + (s.loginStatus === 'account_locked' ? s.count : 0), 0);

    const riskDistribution = {
      low: stats.reduce((sum, s) => sum + (s.riskLevel === 'Low' ? s.count : 0), 0),
      medium: stats.reduce((sum, s) => sum + (s.riskLevel === 'Medium' ? s.count : 0), 0),
      high: stats.reduce((sum, s) => sum + (s.riskLevel === 'High' ? s.count : 0), 0)
    };

    res.json({
      success: true,
      timeInterval: `${parseInt(timeIntervalMinutes)} minutes`,
      summary: {
        successfulLogins: successCount,
        failedLogins: failedCount,
        deniedLogins: deniedCount,
        accountLockouts: lockedCount,
        totalLogins: successCount + failedCount + deniedCount + lockedCount
      },
      riskDistribution,
      detailedStats: stats
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /dashboard/failed-login-attempts
 * Get failed login attempts in a date range
 */
router.get('/failed-login-attempts', authMiddleware, async (req, res, next) => {
  try {
    const now = new Date();
    const startTime = req.query.startDate ? new Date(req.query.startDate) : new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const endTime = req.query.endDate ? new Date(req.query.endDate) : now;

    const failedAttempts = await db.getFailedLoginAttempts(startTime, endTime);

    // Group by username and reason
    const groupedByUser = {};
    failedAttempts.forEach(attempt => {
      const key = attempt.username;
      if (!groupedByUser[key]) {
        groupedByUser[key] = {
          username: key,
          userId: attempt.userId,
          totalAttempts: 0,
          attempts: []
        };
      }
      groupedByUser[key].totalAttempts += 1;
      groupedByUser[key].attempts.push(attempt);
    });

    res.json({
      success: true,
      timeRange: {
        startDate: startTime,
        endDate: endTime
      },
      totalFailedAttempts: failedAttempts.length,
      usersSummary: Object.values(groupedByUser),
      allAttempts: failedAttempts
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /dashboard/risky-sessions
 * Get login sessions with risky risk levels
 */
router.get('/risky-sessions', authMiddleware, async (req, res, next) => {
  try {
    const { riskThreshold = 'Medium', limit = '50' } = req.query;
    const riskySessions = await db.getRiskySessions(riskThreshold, Math.min(parseInt(limit), 200));

    // Group by risk level
    const byRiskLevel = {
      high: riskySessions.filter(s => s.riskLevel === 'High'),
      medium: riskySessions.filter(s => s.riskLevel === 'Medium')
    };

    res.json({
      success: true,
      riskThreshold,
      totalRiskySessions: riskySessions.length,
      byRiskLevel,
      sessions: riskySessions
    });
  } catch (error) {
    next(error);
  }
});

export default router;
