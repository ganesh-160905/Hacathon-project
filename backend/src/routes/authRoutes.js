import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import db, { pool } from '../services/dbService.js';
import { generateToken } from '../middleware/auth.js';
import zeroTrustService from '../services/zeroTrustService.js';
import uebaService from '../services/uebaService.js';
import smsService from '../services/smsService.js';
import emailService from '../services/emailService.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

// ============= HELPER FUNCTIONS =============
const calculateRiskLevel = (riskScore) => {
  if (riskScore <= 30) return 'Low';
  if (riskScore <= 70) return 'Medium';
  return 'High';
};

const recordLoginHistory = async (historyData) => {
  try {
    const historyId = `login_${uuidv4()}`;
    const riskScore = historyData.riskScore || 0;
    const riskLevel = calculateRiskLevel(riskScore);

    await db.createLoginHistory({
      id: historyId,
      userId: historyData.userId || null,
      username: historyData.username,
      ipAddress: historyData.ipAddress || 'unknown',
      userAgent: historyData.userAgent || 'Unknown',
      osType: historyData.osType || 'Unknown',
      browser: historyData.browser || 'Unknown',
      loginStatus: historyData.loginStatus || 'failed',
      riskLevel: riskLevel,
      riskScore: riskScore,
      anomalyScore: historyData.anomalyScore || 0,
      failureReason: historyData.failureReason || null,
      location: historyData.location || 'Unknown',
      deviceId: historyData.deviceId || null,
      sessionId: historyData.sessionId || null,
      mfaVerified: historyData.mfaVerified || false,
      metadata: historyData.metadata || {}
    });
  } catch (error) {
    console.error('[AUDIT] Failed to record login history:', error.message);
  }
};

// zeroTrustService and uebaService are default instances imported above

router.post('/signup', async (req, res, next) => {
  try {
    const { username, email, password, confirmPassword, phoneNumber, role = 'user', department = 'General' } = req.body;

    console.log('[SIGNUP] Request received with fields:', { 
      username: !!username, 
      email: !!email, 
      password: !!password, 
      confirmPassword: !!confirmPassword, 
      phoneNumber: !!phoneNumber 
    });

    // Validation
    if (!username) throw new AppError('Username is required', 400);
    if (!email) throw new AppError('Email is required', 400);
    if (!password) throw new AppError('Password is required', 400);
    if (!confirmPassword) throw new AppError('Confirm password is required', 400);
    if (!phoneNumber) throw new AppError('Phone number is required', 400);

    if (username.length < 4) {
      throw new AppError('Username must be greater than 3 characters', 400);
    }

    if (password.length < 8) {
      throw new AppError('Password must be at least 8 characters', 400);
    }

    if (password !== confirmPassword) {
      throw new AppError('Passwords do not match', 400);
    }

    // Check if user already exists
    const existingByUsername = await db.getUserByUsername(username);
    const existingByEmail = await db.getUserByEmail(email);
    
    if (existingByUsername || existingByEmail) {
      throw new AppError('Username or email already exists', 409);
    }

    // Validate password strength
    if (!isPasswordStrong(password)) {
      throw new AppError('Password must contain at least one uppercase, one lowercase, one number, and one special character', 400);
    }

    // Create new user
    const newUser = {
      id: `user_${uuidv4()}`,
      username,
      email,
      phoneNumber,
      password: hashPassword(password),
      role: role || 'user',
      department: department || 'General',
      accountStatus: 'active',
      failedLoginAttempts: 0
    };

    await db.createUser(newUser);

    console.log(`[AUTH] New user registered: ${username} (${email})`);

    res.status(201).json({
      success: true,
      message: 'Signup successful! You can now login.',
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email
      }
    });
  } catch (error) {
    next(error);
  }
});

// ============= LOGIN ENDPOINT WITH ACCOUNT PROTECTION =============
router.post('/login', async (req, res, next) => {
  try {
    const { username, password, deviceInfo, location, ipAddress } = req.body;

    console.log('[LOGIN] Request received with fields:', { 
      username: !!username, 
      password: !!password, 
      deviceInfo: !!deviceInfo,
      deviceInfoHasUserAgent: deviceInfo?.userAgent ? true : false
    });

    if (!username) throw new AppError('Username is required', 400);
    if (!password) throw new AppError('Password is required', 400);
    if (!deviceInfo) throw new AppError('Device information is required', 400);
    if (!deviceInfo.userAgent) throw new AppError('Device userAgent is required', 400);

    // Find user from MySQL
    let user = await db.getUserByUsername(username);
    if (!user) {
      // Record failed login attempt - unknown user
      await recordLoginHistory({
        username,
        ipAddress: ipAddress || 'unknown',
        userAgent: deviceInfo?.userAgent || 'Unknown',
        osType: deviceInfo?.osType || 'Unknown',
        browser: deviceInfo?.browser || 'Unknown',
        loginStatus: 'failed',
        riskScore: 50,
        failureReason: 'user_not_found',
        location: location || 'Unknown',
        metadata: { reason: 'user_not_found', attemptType: 'unknown_user' }
      });

      // Log unknown user login attempt as suspicious
      await db.createLoginAttempt({
        username,
        ipAddress: ipAddress || 'unknown',
        status: 'failed',
        deviceId: null
      });

      await zeroTrustService.logSuspiciousActivity(null, null, 'unknown_user_login_attempt', {
        severity: 'medium',
        attemptedUsername: username,
        ipAddress: ipAddress || 'unknown'
      });
      emailService.sendThreatAlert('unknown_user_login_attempt', { attemptedUsername: username, ipAddress: ipAddress || 'unknown' }).catch(() => {});

      throw new AppError('User not found. Please signup first.', 404);
    }

    // ============= ACCOUNT LOCK CHECK =============
    if (user.accountStatus === 'locked') {
      if (user.lockedUntil && new Date() < new Date(user.lockedUntil)) {
        const remainingMinutes = Math.ceil((new Date(user.lockedUntil) - new Date()) / 60000);
        throw new AppError(`Account is locked. Try again in ${remainingMinutes} minutes.`, 423);
      } else if (user.accountStatus === 'locked' && user.lockedUntil && new Date() > new Date(user.lockedUntil)) {
        // Auto-unlock after timeout
        await db.updateUser(user.id, {
          accountStatus: 'active',
          failedLoginAttempts: 0,
          lockedUntil: null
        });
        user.accountStatus = 'active';
        user.failedLoginAttempts = 0;
        console.log(`[AUTH] Account auto-unlocked: ${username}`);
      }
    }

    if (user.accountStatus === 'banned') {
      throw new AppError('Account is banned. Contact administrator.', 403);
    }

    // ============= PASSWORD VERIFICATION =============
    const isPasswordValid = verifyPassword(password, user.password);
    if (!isPasswordValid) {
      // Increment failed attempts
      const newFailedAttempts = (user.failedLoginAttempts || 0) + 1;
      console.log(`[AUTH] Failed login attempt for ${username}: ${newFailedAttempts}/3`);

      // Record failed login in history with increasing risk
      const failureRiskScore = Math.min(20 + (newFailedAttempts * 25), 100);
      await recordLoginHistory({
        userId: user.id,
        username,
        ipAddress: ipAddress || 'unknown',
        userAgent: deviceInfo?.userAgent || 'Unknown',
        osType: deviceInfo?.osType || 'Unknown',
        browser: deviceInfo?.browser || 'Unknown',
        loginStatus: 'failed',
        riskScore: failureRiskScore,
        failureReason: 'invalid_password',
        location: location || 'Unknown',
        metadata: { 
          reason: 'wrong_password', 
          attemptNumber: newFailedAttempts,
          accountLockoutThreshold: 3
        }
      });

      // Log failed attempt
      await db.createLoginAttempt({
        userId: user.id,
        username,
        ipAddress: ipAddress || 'unknown',
        status: 'failed',
        deviceId: null
      });

      // 1st attempt: warning (low severity)
      if (newFailedAttempts === 1) {
        await zeroTrustService.logSuspiciousActivity(user.id, null, 'failed_login_warning1', {
          severity: 'low',
          message: 'First failed login attempt'
        });
      }

      // 2nd attempt: stronger warning (medium severity) - notify admin
      if (newFailedAttempts === 2) {
        await zeroTrustService.logSuspiciousActivity(user.id, null, 'failed_login_warning2', {
          severity: 'medium',
          message: 'Second failed login attempt'
        });
        emailService.sendThreatAlert('failed_login_warning2', { username, userId: user.id, ipAddress: ipAddress || 'unknown' }).catch(() => {});
      }

      // Lock account after 3 failed attempts
      if (newFailedAttempts >= 3) {
        const lockUntil = new Date(Date.now() + 15 * 60 * 1000); // Lock for 15 minutes
        await db.updateFailedLoginAttempts(user.id, newFailedAttempts, lockUntil);
        
        // Record account lockout in history
        await recordLoginHistory({
          userId: user.id,
          username,
          ipAddress: ipAddress || 'unknown',
          userAgent: deviceInfo?.userAgent || 'Unknown',
          osType: deviceInfo?.osType || 'Unknown',
          browser: deviceInfo?.browser || 'Unknown',
          loginStatus: 'account_locked',
          riskScore: 100,
          failureReason: 'too_many_failed_attempts',
          location: location || 'Unknown',
          metadata: { 
            reason: 'account_locked',
            attempts: newFailedAttempts,
            lockedUntilTime: lockUntil
          }
        });
        
        // Log suspicious activity - account locked
        await zeroTrustService.logSuspiciousActivity(user.id, null, 'multiple_failed_logins', {
          severity: 'high',
          attempts: newFailedAttempts,
          action: 'account_locked',
          lockedUntil: lockUntil
        });
        emailService.sendThreatAlert('account_locked', { username, userId: user.id, attempts: newFailedAttempts, lockedUntil }).catch(() => {});

        console.log(`[AUTH] Account locked due to failed attempts: ${username}`);
        throw new AppError('Account locked due to multiple failed login attempts. Try again in 15 minutes.', 423);
      }

      // Update failed attempts in MySQL
      await db.updateFailedLoginAttempts(user.id, newFailedAttempts);

      throw new AppError(`Invalid credentials. ${3 - newFailedAttempts} attempts remaining before account lockout.`, 401);
    }

    // ============= SUCCESSFUL LOGIN RESET =============
    await db.updateUser(user.id, {
      failedLoginAttempts: 0,
      lastLogin: new Date()
    });

    // ============= DEVICE VERIFICATION =============
    console.log('[LOGIN] Step 1: Starting device verification for userId:', user.id);
    const deviceVerification = await zeroTrustService.verifyDevice(user.id, deviceInfo);
    console.log('[LOGIN] Step 2: Device verification result:', {
      verified: deviceVerification.verified,
      status: deviceVerification.status,
      deviceId: deviceVerification.deviceId,
      trustLevel: deviceVerification.trustLevel
    });
    
    let deviceId = deviceVerification.deviceId;
    console.log('[LOGIN] Step 3: Initial deviceId assigned:', deviceId);

    // Handle case where deviceId is not set from verification
    if (!deviceId) {
      console.log('[LOGIN] Step 3.5: No deviceId from verification, will create new device');
    }

    if ((!deviceVerification.verified && deviceVerification.status === 'unknown_device') || !deviceId) {
      console.log('[LOGIN] Step 4: Creating new device fingerprint for unknown/unverified device');
      const newDevice = await zeroTrustService.createDeviceFingerprint(user.id, {
        ...deviceInfo,
        location: location || 'unknown',
        ipAddress: ipAddress || '127.0.0.1'
      });
      console.log('[LOGIN] Step 5: New device created:', {
        id: newDevice.id,
        userId: newDevice.userId,
        deviceId: newDevice.deviceId,
        trustLevel: newDevice.trustLevel
      });
      deviceId = newDevice.id;
      console.log('[LOGIN] Step 6: DeviceId updated to newDevice.id:', deviceId);

      if (deviceVerification.trustLevel < 30) {
        console.log('[LOGIN] Step 7: Logging suspicious new device activity');
        await zeroTrustService.logSuspiciousActivity(user.id, deviceId, 'new_device_login', {
          severity: 'medium',
          deviceInfo: deviceInfo,
          location: location
        });
      }
    }

    // Final safety check: if still no deviceId, generate a fallback
    if (!deviceId) {
      console.log('[LOGIN] FALLBACK: Generating emergency deviceId');
      deviceId = 'device_' + Math.random().toString(36).substr(2, 9);
      console.warn('[LOGIN] SECURITY: Using fallback deviceId:', deviceId);
    }

    // ============= UEBA ANALYSIS =============
    console.log('[LOGIN] Step 8: Starting UEBA analysis with deviceId:', deviceId);
    const accessContext = {
      action: 'login',
      resourceType: 'authentication',
      resourcePath: '/auth/login',
      location: location || 'office',
      ipAddress: ipAddress || '127.0.0.1'
    };

    const anomalyScore = await uebaService.calculateAnomalyScore(user.id, deviceId, accessContext);
    console.log('[LOGIN] Step 9: Anomaly score calculated:', {
      score: anomalyScore.score,
      findings: anomalyScore.findings?.length || 0
    });
    
    const riskAssessment = await uebaService.calculateRiskScore(user.id, deviceId, accessContext, anomalyScore.score);
    console.log('[LOGIN] Step 10: Risk assessment completed:', {
      score: riskAssessment.score,
      decision: riskAssessment.recommendation?.decision || 'unknown'
    });

    // ============= MICRO-SEGMENTATION VERIFICATION =============
    console.log('[LOGIN] Step 11: Evaluating micro-segmentation');
    const segmentation = await zeroTrustService.evaluateMicroSegmentation(user.id, deviceId, accessContext);
    console.log('[LOGIN] Step 12: Micro-segmentation result:', {
      accessAllowed: segmentation.accessAllowed
    });

    // ============= CONTINUOUS VERIFICATION =============
    console.log('[LOGIN] Step 13: Performing continuous verification');
    const continuousVerification = zeroTrustService.performContinuousVerification(user.id, deviceId, {
      startTime: new Date(),
      ipAddress: ipAddress || '127.0.0.1'
    });
    console.log('[LOGIN] Step 14: Continuous verification result:', {
      verified: continuousVerification.verified
    });

    // ============= MAKE ACCESS DECISION =============
    let decision = 'allow';
    let requiresMFA = false;

    if (riskAssessment.recommendation.decision === 'DENY') {
      decision = 'deny';
    } else if (riskAssessment.recommendation.decision === 'CHALLENGE') {
      decision = 'challenge';
      requiresMFA = true;
    } else if (!continuousVerification.verified) {
      requiresMFA = true;
    }

    // Log the access attempt
    await zeroTrustService.logAccessAttempt(user.id, deviceId, accessContext, {
      action: decision,
      riskScore: riskAssessment.score,
      anomalyScore: anomalyScore.score,
      reason: riskAssessment.recommendation.reason,
      segmentViolations: !segmentation.accessAllowed ? ['segment_violation'] : []
    });

    // ============= DENY ACCESS IF RISK TOO HIGH =============
    if (decision === 'deny') {
      // Record denied login in history
      await recordLoginHistory({
        userId: user.id,
        username,
        ipAddress: ipAddress || 'unknown',
        userAgent: deviceInfo?.userAgent || 'Unknown',
        osType: deviceInfo?.osType || 'Unknown',
        browser: deviceInfo?.browser || 'Unknown',
        loginStatus: 'denied',
        riskScore: riskAssessment.score,
        anomalyScore: anomalyScore.score,
        failureReason: 'security_risk_detected',
        location: location || 'Unknown',
        deviceId: deviceId,
        metadata: {
          reason: riskAssessment.recommendation.reason,
          riskAssessmentDetails: riskAssessment.recommendation,
          deviceVerificationStatus: deviceVerification.status
        }
      });

      await zeroTrustService.logSuspiciousActivity(user.id, deviceId, 'denied_login', {
        severity: 'high',
        reason: riskAssessment.recommendation.reason,
        riskScore: riskAssessment.score
      });
      emailService.sendThreatAlert('denied_login', { userId: user.id, username, riskScore: riskAssessment.score }).catch(() => {});
      throw new AppError('Access denied due to security risk', 403);
    }

    // Create behavior profile if doesn't exist
    await uebaService.createUserBehaviorProfile(user.id);

    // Record successful login in history with risk assessment
    await recordLoginHistory({
      userId: user.id,
      username,
      ipAddress: ipAddress || 'unknown',
      userAgent: deviceInfo?.userAgent || 'Unknown',
      osType: deviceInfo?.osType || 'Unknown',
      browser: deviceInfo?.browser || 'Unknown',
      loginStatus: 'success',
      riskScore: riskAssessment.score,
      anomalyScore: anomalyScore.score,
      location: location || 'Unknown',
      deviceId: deviceId,
      mfaVerified: false,
      metadata: {
        decision: decision,
        requiresMFA: true,
        deviceVerificationStatus: deviceVerification.status,
        anomalyFindings: anomalyScore.findings,
        riskAssessmentReason: riskAssessment.recommendation.reason
      }
    });

    // Log successful login attempt
    await db.createLoginAttempt({
      userId: user.id,
      username,
      ipAddress: ipAddress || 'unknown',
      status: 'login_success',
      deviceId: deviceId
    });

    console.log(`[AUTH] Login successful for: ${username}`);
    console.log('[LOGIN] Step 20: FINAL CHECK before response - deviceId value:', {
      deviceId: deviceId,
      type: typeof deviceId,
      isDefined: deviceId !== null && deviceId !== undefined,
      isString: typeof deviceId === 'string',
      length: typeof deviceId === 'string' ? deviceId.length : 'N/A'
    });

    res.json({
      success: true,
      message: 'Login successful! Request OTP to continue.',
      requiresMFA: true,
      user: { id: user.id, username: user.username, email: user.email },
      deviceId: deviceId,
      otpSentTo: user.email ? 'email' : 'phone',
      zeroTrust: {
        riskScore: riskAssessment.score,
        anomalyScore: anomalyScore.score,
        decision: decision,
        requiresMFA: true,
        deviceVerification: deviceVerification.status,
        findings: anomalyScore.findings
      }
    });
  } catch (error) {
    console.error('[LOGIN] ERROR CAUGHT:', {
      message: error.message,
      stack: error.stack?.split('\n').slice(0, 3).join(' | '),
      errorName: error.name,
      statusCode: error.statusCode
    });
    next(error);
  }
});

// ============= VERIFY MFA =============
router.post('/verify-mfa', async (req, res, next) => {
  try {
    const { userId, deviceId, mfaCode } = req.body;

    console.log('[VERIFY-MFA] Request received with fields:', { 
      userId: !!userId, 
      deviceId: !!deviceId, 
      mfaCode: !!mfaCode,
      bodyKeys: Object.keys(req.body)
    });

    if (!userId) throw new AppError('User ID is required', 400);
    if (!deviceId) throw new AppError('Device ID is required', 400);
    if (!mfaCode) throw new AppError('OTP code is required', 400);

    const user = await db.getUserById(userId);
    if (!user) throw new AppError('User not found', 404);

    const otpRecord = await db.getOTPByEmail(user.email) || await db.getOTPByUserId(userId);
    if (!otpRecord || otpRecord.code !== mfaCode) {
      // Record failed MFA attempt in history
      await recordLoginHistory({
        userId,
        username: user.username,
        ipAddress: 'unknown',
        userAgent: 'MFA-Endpoint',
        osType: 'Unknown',
        browser: 'Unknown',
        loginStatus: 'mfa_failed',
        riskScore: 40,
        failureReason: 'invalid_otp',
        metadata: {
          reason: 'invalid_or_expired_otp',
          deviceId: deviceId
        }
      });

      throw new AppError('Invalid or expired OTP', 401);
    }

    if (new Date() > new Date(otpRecord.expiresAt)) {
      // Record expired OTP in history
      await recordLoginHistory({
        userId,
        username: user.username,
        ipAddress: 'unknown',
        userAgent: 'MFA-Endpoint',
        osType: 'Unknown',
        browser: 'Unknown',
        loginStatus: 'mfa_failed',
        riskScore: 35,
        failureReason: 'otp_expired',
        metadata: {
          reason: 'otp_expired',
          expiryTime: otpRecord.expiresAt,
          deviceId: deviceId
        }
      });

      throw new AppError('OTP expired', 401);
    }

    await db.verifyOTP(otpRecord.id);
    const token = generateToken(userId, deviceId, user?.role || 'user');

    // Record successful MFA verification in history
    const sessionId = `session_${uuidv4()}`;
    await recordLoginHistory({
      userId,
      username: user.username,
      ipAddress: 'unknown',
      userAgent: 'MFA-Endpoint',
      osType: 'Unknown',
      browser: 'Unknown',
      loginStatus: 'mfa_verified',
      riskScore: 0,
      deviceId: deviceId,
      sessionId: sessionId,
      mfaVerified: true,
      metadata: {
        reason: 'mfa_successfully_verified',
        deviceId: deviceId,
        sessionId: sessionId
      }
    });

    await db.createLoginAttempt({
      userId,
      username: user.username,
      ipAddress: 'unknown',
      status: 'mfa_verified',
      deviceId
    });

    console.log(`[AUTH] OTP verified and token issued for user: ${userId}`);

    res.json({ success: true, message: 'MFA verified', token });
  } catch (error) {
    next(error);
  }
});

// ============= CHECK USERNAME AVAILABILITY =============
router.get('/check-username/:username', async (req, res, next) => {
  try {
    const { username } = req.params;
    const user = await db.getUserByUsername(username);
    res.json({ available: !user });
  } catch (error) {
    next(error);
  }
});

// ============= CHECK EMAIL AVAILABILITY =============
router.get('/check-email/:email', async (req, res, next) => {
  try {
    const { email } = req.params;
    const user = await db.getUserByEmail(email);
    res.json({ available: !user });
  } catch (error) {
    next(error);
  }
});

// ============= DEV: GET OTPs FOR USER (ONLY NON-PROD) =============
router.get('/debug/otps/:userId', async (req, res, next) => {
  try {
    if (process.env.NODE_ENV === 'production') return res.status(404).json({ available: false });
    const { userId } = req.params;
    const user = await db.getUserById(userId);
    if (!user) return res.json({ success: false, otps: [] });
    const otpRecord = await db.getOTPByEmail(user.email);
    res.json({ success: true, userId, otps: otpRecord ? [{ code: otpRecord.code, expiresAt: otpRecord.expiresAt }] : [] });
  } catch (error) {
    next(error);
  }
});

router.get('/debug/otps', async (req, res, next) => {
  try {
    if (process.env.NODE_ENV === 'production') return res.status(404).json({ available: false });
    const [rows] = await pool.query('SELECT userId, email, code, expiresAt FROM otps ORDER BY createdAt DESC LIMIT 20');
    res.json({ success: true, otps: rows });
  } catch (error) {
    next(error);
  }
});

// ============= DEV: LIST USERS (for debugging only) =============
router.get('/debug/users', async (req, res, next) => {
  try {
    if (process.env.NODE_ENV === 'production') return res.status(404).json({ available: false });
    const users = await db.getAllUsers();
    res.json({ success: true, users: users.map(u => ({ id: u.id, username: u.username, email: u.email, phoneNumber: u.phoneNumber })) });
  } catch (error) {
    next(error);
  }
});

// ============= GET LOGIN ATTEMPTS (Admin only) =============
router.get('/login-attempts/:userId', async (req, res, next) => {
  try {
    const { userId } = req.params;
    const user = await db.getUserById(userId);
    if (!user) throw new AppError('User not found', 404);
    const allAttempts = await db.getAllLoginAttempts(500);
    const attempts = allAttempts.filter(a => a.userId === userId || a.username === user.username);
    res.json({
      success: true,
      userId,
      totalAttempts: attempts.length,
      recentAttempts: attempts.slice(0, 10),
      failedAttempts: attempts.filter(a => a.status === 'failed').length,
      successfulAttempts: attempts.filter(a => a.status === 'login_success' || a.status === 'mfa_verified').length
    });
  } catch (error) {
    next(error);
  }
});

// ============= UNLOCK ACCOUNT (Admin only) =============
router.post('/unlock-account/:userId', async (req, res, next) => {
  try {
    const { userId } = req.params;
    const user = await db.getUserById(userId);
    if (!user) throw new AppError('User not found', 404);
    await db.updateUser(userId, { accountStatus: 'active', failedLoginAttempts: 0, lockedUntil: null });
    res.json({ success: true, message: 'Account unlocked', user: { id: user.id, username: user.username, accountStatus: 'active' } });
  } catch (error) {
    next(error);
  }
});

// ============= BAN ACCOUNT (Admin only) =============
router.post('/ban-account/:userId', async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { reason } = req.body;
    const user = await db.getUserById(userId);
    if (!user) throw new AppError('User not found', 404);
    await db.updateUser(userId, { accountStatus: 'banned' });
    await zeroTrustService.logSuspiciousActivity(user.id, null, 'account_banned', {
      severity: 'critical',
      action: 'account_banned_by_admin',
      reason: reason || 'No reason provided'
    });
    res.json({ success: true, message: 'Account banned', user: { id: user.id, username: user.username, accountStatus: 'banned' } });
  } catch (error) {
    next(error);
  }
});

// ============= REQUEST OTP (After signup or before login) =============
router.post('/request-otp', async (req, res, next) => {
  try {
    const { email, username } = req.body;

    if (!email) {
      throw new AppError('Email is required', 400);
    }

    const user = await db.getUserByEmail(email) || await db.getUserByUsername(username);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    // ⚡ CHECK: Is there already a valid OTP for this email?
    const existingOtp = await db.getValidOTPByEmail(email);
    
    if (existingOtp && new Date(existingOtp.expiresAt) > new Date()) {
      // Reuse existing OTP - don't generate/send a new one
      const timeRemainingMs = new Date(existingOtp.expiresAt) - new Date();
      const timeRemainingSec = Math.ceil(timeRemainingMs / 1000);
      
      console.log(`[AUTH] Previous OTP reused for ${email}. Expires in ${timeRemainingSec}s`);
      
      const isDev = process.env.NODE_ENV === 'development' || process.env.DEV_MODE_OTP === 'true';
      
      res.json({
        success: true,
        message: `⚡ OTP already sent to ${email}. Use the code you received.`,
        email: email,
        expiresIn: timeRemainingSec,
        reused: true,
        devOtp: isDev ? existingOtp.code : undefined // For development/testing
      });
      return;
    }

    // Generate NEW OTP only if no valid one exists
    const otpCode = generateOTP();
    const expiresAt = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes (faster verification)

    // Store OTP in MySQL
    await db.createOTP({
      id: uuidv4(),
      userId: user.id,
      email: user.email,
      code: otpCode,
      expiresAt: expiresAt
    });

    console.log(`[AUTH] New OTP generated for ${email}`);

    // Send email asynchronously (non-blocking)
    const isDev = process.env.NODE_ENV === 'development' || process.env.DEV_MODE_OTP === 'true';
    
    // Fire email sending in background without waiting
    emailService.sendOTP(email, otpCode, user.username).catch(err => {
      console.error(`[AUTH] Email send error (async): ${err.message}`);
    });

    // Return immediately - don't wait for email
    res.json({
      success: true,
      message: `⚡ OTP sent to ${email}. Check your inbox (arrives in seconds).`,
      email: email,
      expiresIn: 120, // 2 minutes
      reused: false,
      devOtp: isDev ? otpCode : undefined // For development/testing
    });
  } catch (error) {
    next(error);
  }
});

// ============= VERIFY OTP =============
router.post('/verify-otp', async (req, res, next) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      throw new AppError('Email and OTP code are required', 400);
    }

    // Find OTP record from MySQL
    const otpRecord = await db.getOTPByEmail(email);
    
    if (!otpRecord || otpRecord.code !== code) {
      throw new AppError('Invalid OTP', 401);
    }

    // Check if OTP is expired
    if (new Date() > new Date(otpRecord.expiresAt)) {
      throw new AppError('OTP expired', 401);
    }

    // Mark OTP as verified
    await db.verifyOTP(otpRecord.id);

    // Get user info
    const user = await db.getUserById(otpRecord.userId);

    console.log(`[AUTH] ✅ OTP verified for ${email}`);

    res.json({
      success: true,
      message: 'OTP verified successfully',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
});

// ============= PASSWORD VALIDATION HELPERS =============
function isPasswordStrong(password) {
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
  
  return hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar;
}

function hashPassword(password) {
  // Simple hash function - in production use bcrypt
  return Buffer.from(password).toString('base64');
}

function verifyPassword(password, hashedPassword) {
  return hashPassword(password) === hashedPassword;
}

function maskPassword(pwd) {
  if (!pwd) return '';
  if (pwd.length <= 2) return '*'.repeat(pwd.length);
  const first = pwd[0];
  const last = pwd[pwd.length - 1];
  return `${first}${'*'.repeat(Math.max(0, pwd.length - 2))}${last}`;
}

function generateOTP() {
  // Generate a 6-digit OTP
  return String(Math.floor(100000 + Math.random() * 900000));
}

export default router;
