-- Migration: Add zero_trust_logs table for DB-driven workflow
-- Run this in MySQL Workbench if your DB was created before these changes

USE zerotrust;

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

COMMIT;
