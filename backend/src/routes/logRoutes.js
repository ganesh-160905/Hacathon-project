import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import db from '../services/dbService.js';

const router = express.Router();

router.get('/login-attempts', authMiddleware, async (req, res) => {
  const limit = parseInt(req.query.limit) || 100;
  const attempts = await db.getAllLoginAttempts(limit);
  res.json({ success: true, count: attempts.length, logs: attempts });
});

router.get('/suspicious-activities', authMiddleware, async (req, res) => {
  const limit = parseInt(req.query.limit) || 100;
  const resolved = req.query.resolved;
  const activities = await db.getAllSuspiciousActivities(limit, resolved === 'false' ? false : resolved === 'true' ? true : null);
  res.json({ success: true, count: activities.length, logs: activities });
});

router.get('/zero-trust-logs', authMiddleware, async (req, res) => {
  const limit = parseInt(req.query.limit) || 100;
  const logs = await db.getAllZeroTrustLogs(limit);
  res.json({ success: true, count: logs.length, logs });
});

router.get('/access-logs', authMiddleware, async (req, res) => {
  const limit = parseInt(req.query.limit) || 100;
  const logs = await db.getAllAccessLogs(limit);
  res.json({ success: true, count: logs.length, logs });
});

router.get('/events', authMiddleware, async (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  const [loginAttempts, suspiciousActivities, zeroTrustLogs] = await Promise.all([
    db.getAllLoginAttempts(limit),
    db.getAllSuspiciousActivities(limit, false),
    db.getAllZeroTrustLogs(limit)
  ]);
  const events = [
    ...loginAttempts.map(a => ({ type: 'login_attempt', ...a })),
    ...suspiciousActivities.map(a => ({ type: 'suspicious', ...a })),
    ...zeroTrustLogs.map(l => ({ type: 'zero_trust', ...l }))
  ].sort((a, b) => new Date(b.timestamp || b.createdAt) - new Date(a.timestamp || a.createdAt)).slice(0, limit);
  res.json({ success: true, count: events.length, events });
});

export default router;
