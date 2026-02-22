-- Zero Trust Database Schema for MySQL

-- Create Database
CREATE DATABASE IF NOT EXISTS zerotrust;
USE zerotrust;

-- Users Table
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
);

-- Sessions Table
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
);

-- Login Attempts Table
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
);

-- OTP Records Table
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
);

-- Device Fingerprints Table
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
);

-- Behavior Profiles Table (UEBA)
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
);

-- Access Logs Table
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
);

-- Zero Trust Logs Table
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
);

-- Suspicious Activities Table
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
);

-- Risk Scores Table
CREATE TABLE IF NOT EXISTS risk_scores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId VARCHAR(50),
  score INT,
  riskFactors JSON,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_userId (userId),
  INDEX idx_timestamp (timestamp)
);

-- Create indexes for better performance
CREATE INDEX idx_users_email_username ON users(email, username);
CREATE INDEX idx_sessions_userId_expiresAt ON sessions(userId, expiresAt);
CREATE INDEX idx_login_attempts_timestamp ON login_attempts(timestamp);
CREATE INDEX idx_otps_email_expiresAt ON otps(email, expiresAt);

COMMIT;
