import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import db from '../services/dbService.js';
import zeroTrustService from '../services/zeroTrustService.js';
import uebaService from '../services/uebaService.js';
import emailService from '../services/emailService.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

router.post('/request', authMiddleware, async (req, res, next) => {
  try {
    const { resourcePath, resourceType, location, ipAddress } = req.body;
    const { userId, deviceId } = req.user;

    if (!resourcePath || !resourceType) throw new AppError('Missing required fields', 400);

    const accessContext = {
      action: 'access_resource',
      resourceType,
      resourcePath,
      location: location || 'office',
      ipAddress: ipAddress || req.ip || '127.0.0.1'
    };

    const userDevices = await db.getDeviceFingerprintsByUserId(userId);
    const device = userDevices.find(d => d.id === deviceId || d.deviceId === deviceId);
    if (!device) throw new AppError('Device not found', 404);

    const segmentation = await zeroTrustService.evaluateMicroSegmentation(userId, deviceId, accessContext);

    if (!segmentation.accessAllowed) {
      await zeroTrustService.logAccessAttempt(userId, deviceId, accessContext, {
        action: 'denied',
        riskScore: 85,
        anomalyScore: 60,
        reason: 'Segment violation - resource outside allowed scope',
        segmentViolations: ['segment_violation']
      });
      throw new AppError('Access denied - resource outside your segment', 403);
    }

    const anomalyScore = await uebaService.calculateAnomalyScore(userId, deviceId, accessContext);
    const riskAssessment = await uebaService.calculateRiskScore(userId, deviceId, accessContext, anomalyScore.score);
    const continuousVerification = zeroTrustService.performContinuousVerification(userId, deviceId, { startTime: new Date(), ipAddress: ipAddress || '127.0.0.1' });

    let decision = 'allow';
    let requiresAdditionalAuth = false;

    if (riskAssessment.recommendation.decision === 'DENY') decision = 'deny';
    else if (riskAssessment.recommendation.decision === 'CHALLENGE') { decision = 'challenge'; requiresAdditionalAuth = true; }
    else if (!continuousVerification.verified) requiresAdditionalAuth = true;

    const logEntry = await zeroTrustService.logAccessAttempt(userId, deviceId, accessContext, {
      action: decision,
      riskScore: riskAssessment.score,
      anomalyScore: anomalyScore.score,
      reason: riskAssessment.recommendation.reason,
      segmentViolations: []
    });

    if (riskAssessment.score >= 50 || anomalyScore.score >= 50) {
      await zeroTrustService.logSuspiciousActivity(userId, deviceId, 'high_risk_access', {
        severity: riskAssessment.score >= 75 ? 'high' : 'medium',
        resourceType,
        riskScore: riskAssessment.score,
        anomalyScore: anomalyScore.score,
        factors: riskAssessment.factors
      });
    }

    if (decision === 'deny') {
      emailService.sendThreatAlert('access_denied', { userId, resourceType, riskScore: riskAssessment.score }).catch(() => {});
      throw new AppError(`Access denied - ${riskAssessment.recommendation.reason}`, 403);
    }

    res.json({
      success: true,
      message: decision === 'challenge' ? 'Additional verification required' : 'Access granted',
      accessDecision: { action: decision, resourcePath, resourceType, requiresAdditionalAuth, logEntryId: logEntry.id },
      zeroTrust: {
        riskScore: riskAssessment.score,
        anomalyScore: anomalyScore.score,
        recommendation: riskAssessment.recommendation,
        factors: riskAssessment.factors,
        findings: anomalyScore.findings,
        segmentation: { segments: segmentation.segments, allowed: segmentation.accessAllowed },
        continuousVerification: { verified: continuousVerification.verified, verifications: continuousVerification.verifications }
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/history/:userId', authMiddleware, async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { limit = 50 } = req.query;
    const logs = await db.getZeroTrustLogsByUserId(userId, parseInt(limit));
    res.json({ success: true, count: logs.length, logs });
  } catch (error) {
    next(error);
  }
});

router.get('/devices/:userId', authMiddleware, async (req, res, next) => {
  try {
    const { userId } = req.params;
    const devices = await db.getDeviceFingerprintsByUserId(userId);
    res.json({
      success: true,
      count: devices.length,
      devices: devices.map(d => ({
        id: d.id,
        osType: d.osType,
        browser: d.browser,
        ipAddress: d.ipAddress,
        lastSeen: d.lastSeen,
        trustLevel: zeroTrustService.calculateDeviceTrust(d)
      }))
    });
  } catch (error) {
    next(error);
  }
});

router.post('/device/:deviceId/trust', authMiddleware, async (req, res, next) => {
  try {
    const { deviceId } = req.params;
    const { trusted } = req.body;
    const device = await db.getDeviceFingerprintById(deviceId);
    if (!device) throw new AppError('Device not found', 404);
    await db.updateDeviceLastSeen(device.deviceId);
    res.json({ success: true, message: `Device ${trusted ? 'approved' : 'revoked'}`, device });
  } catch (error) {
    next(error);
  }
});

export default router;
