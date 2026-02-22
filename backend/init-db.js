import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function initializeDatabase() {
  let connection;
  
  try {
    console.log('🔄 Initializing Zero Trust MySQL Database...\n');

    // First, create connection to MySQL (without specific database)
    connection = await mysql.createConnection({
      host: process.env.MYSQL_HOST || 'localhost',
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || 'root',
      port: process.env.MYSQL_PORT || 3306,
      multipleStatements: true
    });

    console.log('✅ Connected to MySQL server\n');

    // Create database
    console.log('📊 Creating database...');
    await connection.query('CREATE DATABASE IF NOT EXISTS zerotrust');
    console.log('   ✓ Database "zerotrust" ready\n');

    // Select database
    await connection.query('USE zerotrust');

    // Create tables
    console.log('📋 Creating tables...\n');

    // Users table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(50) PRIMARY KEY,
        username VARCHAR(100) NOT NULL UNIQUE,
        email VARCHAR(100) NOT NULL UNIQUE,
        phoneNumber VARCHAR(20),
        password VARCHAR(255) NOT NULL,
        role VARCHAR(20) DEFAULT 'user',
        department VARCHAR(100),
        accountStatus VARCHAR(20) DEFAULT 'active',
        failedLoginAttempts INT DEFAULT 0,
        lockedUntil DATETIME,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        lastLogin DATETIME,
        lastPasswordChange DATETIME,
        INDEX idx_username (username),
        INDEX idx_email (email)
      )
    `);
    console.log('   ✓ Table: users');

    // Sessions table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS sessions (
        id VARCHAR(50) PRIMARY KEY,
        userId VARCHAR(50) NOT NULL,
        token VARCHAR(255) NOT NULL UNIQUE,
        deviceId VARCHAR(255),
        expiresAt DATETIME NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_userId (userId),
        INDEX idx_token (token)
      )
    `);
    console.log('   ✓ Table: sessions');

    // Login Attempts
    await connection.query(`
      CREATE TABLE IF NOT EXISTS login_attempts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        userId VARCHAR(50),
        username VARCHAR(100),
        ipAddress VARCHAR(45),
        status VARCHAR(50),
        deviceId VARCHAR(255),
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_userId (userId),
        INDEX idx_timestamp (timestamp)
      )
    `);
    console.log('   ✓ Table: login_attempts');

    // Login History (Enhanced Auditing)
    await connection.query(`
      CREATE TABLE IF NOT EXISTS login_history (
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
    `);
    console.log('   ✓ Table: login_history');

    // OTPs
    await connection.query(`
      CREATE TABLE IF NOT EXISTS otps (
        id VARCHAR(50) PRIMARY KEY,
        userId VARCHAR(50),
        email VARCHAR(100) NOT NULL,
        code VARCHAR(6) NOT NULL,
        expiresAt DATETIME NOT NULL,
        verified BOOLEAN DEFAULT FALSE,
        attempts INT DEFAULT 0,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_email (email),
        INDEX idx_expiresAt (expiresAt)
      )
    `);
    console.log('   ✓ Table: otps');

    // Device Fingerprints
    await connection.query(`
      CREATE TABLE IF NOT EXISTS device_fingerprints (
        id VARCHAR(50) PRIMARY KEY,
        userId VARCHAR(50) NOT NULL,
        deviceId VARCHAR(255) NOT NULL UNIQUE,
        osType VARCHAR(50),
        browser VARCHAR(50),
        screenResolution VARCHAR(50),
        timezone VARCHAR(50),
        language VARCHAR(10),
        ipAddress VARCHAR(45),
        lastSeen DATETIME,
        isVerified BOOLEAN DEFAULT FALSE,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_userId (userId),
        INDEX idx_deviceId (deviceId)
      )
    `);
    console.log('   ✓ Table: device_fingerprints');

    // Behavior Profiles
    await connection.query(`
      CREATE TABLE IF NOT EXISTS behavior_profiles (
        id VARCHAR(50) PRIMARY KEY,
        userId VARCHAR(50) NOT NULL UNIQUE,
        averageLoginTime TIME,
        averageAccessDuration INT,
        typicalDays VARCHAR(50),
        typicalHours VARCHAR(100),
        riskFactors JSON,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_userId (userId)
      )
    `);
    console.log('   ✓ Table: behavior_profiles');

    // Access Logs
    await connection.query(`
      CREATE TABLE IF NOT EXISTS access_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        userId VARCHAR(50),
        endpoint VARCHAR(255),
        method VARCHAR(10),
        statusCode INT,
        ipAddress VARCHAR(45),
        userAgent TEXT,
        requestBody JSON,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_userId (userId),
        INDEX idx_timestamp (timestamp)
      )
    `);
    console.log('   ✓ Table: access_logs');

    // Zero Trust Logs
    await connection.query(`
      CREATE TABLE IF NOT EXISTS zero_trust_logs (
        id VARCHAR(50) PRIMARY KEY,
        userId VARCHAR(50),
        deviceId VARCHAR(255),
        action VARCHAR(50),
        resourceType VARCHAR(100),
        resourcePath VARCHAR(255),
        location VARCHAR(100),
        ipAddress VARCHAR(45),
        status VARCHAR(50),
        riskScore INT,
        anomalyScore INT,
        reason TEXT,
        segmentViolations JSON,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_userId (userId),
        INDEX idx_timestamp (timestamp),
        INDEX idx_status (status)
      )
    `);
    console.log('   ✓ Table: zero_trust_logs');

    // Suspicious Activities
    await connection.query(`
      CREATE TABLE IF NOT EXISTS suspicious_activities (
        id VARCHAR(50) PRIMARY KEY,
        userId VARCHAR(50),
        activityType VARCHAR(100),
        severity VARCHAR(20),
        description TEXT,
        metadata JSON,
        resolved BOOLEAN DEFAULT FALSE,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_userId (userId),
        INDEX idx_severity (severity),
        INDEX idx_timestamp (timestamp)
      )
    `);
    console.log('   ✓ Table: suspicious_activities');

    // Risk Scores
    await connection.query(`
      CREATE TABLE IF NOT EXISTS risk_scores (
        id INT AUTO_INCREMENT PRIMARY KEY,
        userId VARCHAR(50),
        score INT,
        riskFactors JSON,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_userId (userId),
        INDEX idx_timestamp (timestamp)
      )
    `);
    console.log('   ✓ Table: risk_scores');

    console.log('\n✅ Database initialization complete!\n');
    console.log('📊 Database: zerotrust');
    console.log('📋 Tables created: 11');
    console.log('   • users');
    console.log('   • sessions');
    console.log('   • login_attempts');
    console.log('   • login_history');
    console.log('   • otps');
    console.log('   • device_fingerprints');
    console.log('   • behavior_profiles');
    console.log('   • access_logs');
    console.log('   • zero_trust_logs');
    console.log('   • suspicious_activities');
    console.log('   • risk_scores\n');
    console.log('🚀 Next: Run "npm start" to start the backend with MySQL!\n');

  } catch (error) {
    console.error('❌ Database initialization failed:');
    console.error(error.message);
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

initializeDatabase();
