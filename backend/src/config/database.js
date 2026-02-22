import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// Create connection pool
const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || 'root',
  database: process.env.MYSQL_DATABASE || 'zerotrust',
  port: process.env.MYSQL_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Database Query Functions
export const db = {
  // USER QUERIES
  async getUserByEmail(email) {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
  },

  async getUserByUsername(username) {
    const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
    return rows[0];
  },

  async getUserById(userId) {
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [userId]);
    return rows[0];
  },

  async createUser(userData) {
    const { id, username, email, password, phoneNumber = null } = userData;
    const [result] = await pool.query(
      'INSERT INTO users (id, username, email, phoneNumber, password) VALUES (?, ?, ?, ?, ?)',
      [id, username, email, phoneNumber, password]
    );
    return result;
  },

  async updateUser(userId, updateData) {
    const fields = [];
    const values = [];
    Object.keys(updateData).forEach(key => {
      fields.push(`${key} = ?`);
      values.push(updateData[key]);
    });
    values.push(userId);
    
    const [result] = await pool.query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return result;
  },

  async updateFailedLoginAttempts(userId, attempts, lockedUntil = null) {
    const [result] = await pool.query(
      'UPDATE users SET failedLoginAttempts = ?, lockedUntil = ? WHERE id = ?',
      [attempts, lockedUntil, userId]
    );
    return result;
  },

  // OTP QUERIES
  async getOTPByEmail(email) {
    const [rows] = await pool.query(
      'SELECT * FROM otps WHERE email = ? ORDER BY createdAt DESC LIMIT 1',
      [email]
    );
    return rows[0];
  },

  async getValidOTPByEmail(email) {
    const [rows] = await pool.query(
      'SELECT * FROM otps WHERE email = ? AND verified = FALSE AND expiresAt > NOW() ORDER BY createdAt DESC LIMIT 1',
      [email]
    );
    return rows[0];
  },

  async createOTP(otpData) {
    const { id, userId, email, code, expiresAt } = otpData;
    const [result] = await pool.query(
      'INSERT INTO otps (id, userId, email, code, expiresAt) VALUES (?, ?, ?, ?, ?)',
      [id, userId, email, code, expiresAt]
    );
    return result;
  },

  async verifyOTP(otpId) {
    const [result] = await pool.query(
      'UPDATE otps SET verified = TRUE WHERE id = ?',
      [otpId]
    );
    return result;
  },

  async updateOTPAttempts(otpId, attempts) {
    const [result] = await pool.query(
      'UPDATE otps SET attempts = ? WHERE id = ?',
      [attempts, otpId]
    );
    return result;
  },

  // SESSION QUERIES
  async createSession(sessionData) {
    const { id, userId, token, deviceId, expiresAt } = sessionData;
    const [result] = await pool.query(
      'INSERT INTO sessions (id, userId, token, deviceId, expiresAt) VALUES (?, ?, ?, ?, ?)',
      [id, userId, token, deviceId, expiresAt]
    );
    return result;
  },

  async getSessionByToken(token) {
    const [rows] = await pool.query(
      'SELECT s.*, u.username, u.email FROM sessions s JOIN users u ON s.userId = u.id WHERE s.token = ? AND s.expiresAt > NOW()',
      [token]
    );
    return rows[0];
  },

  async deleteSession(token) {
    const [result] = await pool.query('DELETE FROM sessions WHERE token = ?', [token]);
    return result;
  },

  // DEVICE FINGERPRINT QUERIES
  async getDeviceFingerprint(userId, deviceId) {
    const [rows] = await pool.query(
      'SELECT * FROM device_fingerprints WHERE userId = ? AND deviceId = ?',
      [userId, deviceId]
    );
    return rows[0];
  },

  async createDeviceFingerprint(deviceData) {
    const { id, userId, deviceId, osType, browser, screenResolution, timezone, language, ipAddress } = deviceData;
    const [result] = await pool.query(
      `INSERT INTO device_fingerprints 
       (id, userId, deviceId, osType, browser, screenResolution, timezone, language, ipAddress, isVerified, lastSeen) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE, NOW())
       ON DUPLICATE KEY UPDATE lastSeen = NOW(), isVerified = TRUE`,
      [id, userId, deviceId, osType, browser, screenResolution, timezone, language, ipAddress]
    );
    return result;
  },

  async updateDeviceLastSeen(deviceId) {
    const [result] = await pool.query(
      'UPDATE device_fingerprints SET lastSeen = NOW() WHERE deviceId = ?',
      [deviceId]
    );
    return result;
  },

  // LOGIN ATTEMPT QUERIES
  async createLoginAttempt(attemptData) {
    const { userId, username, ipAddress, status, deviceId } = attemptData;
    const [result] = await pool.query(
      'INSERT INTO login_attempts (userId, username, ipAddress, status, deviceId) VALUES (?, ?, ?, ?, ?)',
      [userId, username, ipAddress, status, deviceId]
    );
    return result;
  },

  async getRecentLoginAttempts(identifier, minutes = 15) {
    const [rows] = await pool.query(
      'SELECT * FROM login_attempts WHERE (userId = ? OR username = ?) AND timestamp > DATE_SUB(NOW(), INTERVAL ? MINUTE)',
      [identifier, identifier, minutes]
    );
    return rows;
  },

  // BEHAVIOR PROFILE QUERIES
  async getBehaviorProfile(userId) {
    const [rows] = await pool.query(
      'SELECT * FROM behavior_profiles WHERE userId = ?',
      [userId]
    );
    return rows[0];
  },

  async createBehaviorProfile(profileData) {
    const { id, userId, riskFactors = {} } = profileData;
    const [result] = await pool.query(
      'INSERT INTO behavior_profiles (id, userId, riskFactors) VALUES (?, ?, ?)',
      [id, userId, JSON.stringify(riskFactors)]
    );
    return result;
  },

  async updateBehaviorProfile(userId, profileData) {
    const fields = [];
    const values = [];
    Object.keys(profileData).forEach(key => {
      fields.push(`${key} = ?`);
      if (key === 'riskFactors') {
        values.push(JSON.stringify(profileData[key]));
      } else {
        values.push(profileData[key]);
      }
    });
    values.push(userId);

    const [result] = await pool.query(
      `UPDATE behavior_profiles SET ${fields.join(', ')}, updatedAt = NOW() WHERE userId = ?`,
      values
    );
    return result;
  },

  // ACCESS LOG QUERIES
  async createAccessLog(logData) {
    const { userId, endpoint, method, statusCode, ipAddress, userAgent, requestBody = {} } = logData;
    const [result] = await pool.query(
      'INSERT INTO access_logs (userId, endpoint, method, statusCode, ipAddress, userAgent, requestBody) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [userId, endpoint, method, statusCode, ipAddress, userAgent, JSON.stringify(requestBody)]
    );
    return result;
  },

  // SUSPICIOUS ACTIVITY QUERIES
  async createSuspiciousActivity(activityData) {
    const { id, userId, activityType, severity, description, metadata = {} } = activityData;
    const [result] = await pool.query(
      'INSERT INTO suspicious_activities (id, userId, activityType, severity, description, metadata) VALUES (?, ?, ?, ?, ?, ?)',
      [id, userId, activityType, severity, description, JSON.stringify(metadata)]
    );
    return result;
  },

  async getSuspiciousActivities(userId, limit = 10) {
    const [rows] = await pool.query(
      'SELECT * FROM suspicious_activities WHERE userId = ? ORDER BY timestamp DESC LIMIT ?',
      [userId, limit]
    );
    return rows;
  },

  // RISK SCORE QUERIES
  async createRiskScore(scoreData) {
    const { userId, score, riskFactors = {} } = scoreData;
    const [result] = await pool.query(
      'INSERT INTO risk_scores (userId, score, riskFactors) VALUES (?, ?, ?)',
      [userId, score, JSON.stringify(riskFactors)]
    );
    return result;
  },

  async getLatestRiskScore(userId) {
    const [rows] = await pool.query(
      'SELECT * FROM risk_scores WHERE userId = ? ORDER BY timestamp DESC LIMIT 1',
      [userId]
    );
    return rows[0];
  },

  // LOGIN HISTORY QUERIES (Enhanced Auditing)
  async createLoginHistory(historyData) {
    const {
      id,
      userId,
      username,
      ipAddress,
      userAgent,
      osType,
      browser,
      loginStatus,
      riskLevel = 'Low',
      riskScore = 0,
      anomalyScore = 0,
      failureReason = null,
      location,
      deviceId,
      sessionId,
      mfaVerified = false,
      metadata = {}
    } = historyData;

    const [result] = await pool.query(
      `INSERT INTO login_history 
       (id, userId, username, ipAddress, userAgent, osType, browser, loginStatus, 
        riskLevel, riskScore, anomalyScore, failureReason, location, deviceId, 
        sessionId, mfaVerified, metadata)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        userId || null,
        username,
        ipAddress,
        userAgent,
        osType,
        browser,
        loginStatus,
        riskLevel,
        riskScore,
        anomalyScore,
        failureReason,
        location,
        deviceId,
        sessionId,
        mfaVerified,
        JSON.stringify(metadata)
      ]
    );
    return result;
  },

  async getLoginHistory(filters = {}) {
    const {
      userId = null,
      username = null,
      limit = 50,
      offset = 0,
      startDate = null,
      endDate = null,
      riskLevel = null,
      loginStatus = null,
      ipAddress = null
    } = filters;

    let query = 'SELECT * FROM login_history WHERE 1=1';
    const params = [];

    if (userId) {
      query += ' AND userId = ?';
      params.push(userId);
    }

    if (username) {
      query += ' AND username LIKE ?';
      params.push(`%${username}%`);
    }

    if (startDate) {
      query += ' AND loginTime >= ?';
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND loginTime <= ?';
      params.push(endDate);
    }

    if (riskLevel) {
      query += ' AND riskLevel = ?';
      params.push(riskLevel);
    }

    if (loginStatus) {
      query += ' AND loginStatus = ?';
      params.push(loginStatus);
    }

    if (ipAddress) {
      query += ' AND ipAddress = ?';
      params.push(ipAddress);
    }

    query += ' ORDER BY loginTime DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [rows] = await pool.query(query, params);
    return rows;
  },

  async getRecentLogins(limit = 20) {
    const [rows] = await pool.query(
      `SELECT * FROM login_history 
       ORDER BY loginTime DESC 
       LIMIT ?`,
      [limit]
    );
    return rows;
  },

  async getLoginHistoryByUser(userId, limit = 20) {
    const [rows] = await pool.query(
      `SELECT * FROM login_history 
       WHERE userId = ? 
       ORDER BY loginTime DESC 
       LIMIT ?`,
      [userId, limit]
    );
    return rows;
  },

  async getLoginHistoryStats(timeIntervalMinutes = 60) {
    const [rows] = await pool.query(
      `SELECT 
        loginStatus,
        riskLevel,
        COUNT(*) as count,
        COUNT(DISTINCT userId) as uniqueUsers,
        COUNT(DISTINCT ipAddress) as uniqueIPs,
        AVG(riskScore) as avgRiskScore,
        MAX(riskScore) as maxRiskScore
       FROM login_history
       WHERE loginTime >= DATE_SUB(NOW(), INTERVAL ? MINUTE)
       GROUP BY loginStatus, riskLevel
       ORDER BY loginTime DESC`,
      [timeIntervalMinutes]
    );
    return rows;
  },

  async getFailedLoginAttempts(startDate, endDate) {
    const [rows] = await pool.query(
      `SELECT * FROM login_history 
       WHERE loginStatus IN ('failed', 'denied', 'account_locked')
       AND loginTime BETWEEN ? AND ?
       ORDER BY loginTime DESC`,
      [startDate, endDate]
    );
    return rows;
  },

  async getRiskySessions(riskLevelThreshold = 'Medium', limit = 50) {
    const [rows] = await pool.query(
      `SELECT * FROM login_history 
       WHERE riskLevel IN (?, 'High') 
       AND loginStatus = 'success'
       ORDER BY loginTime DESC 
       LIMIT ?`,
      [riskLevelThreshold, limit]
    );
    return rows;
  }
};

export default db;
