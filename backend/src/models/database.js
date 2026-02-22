// In-memory database (can be replaced with MongoDB/PostgreSQL)
export const database = {
  users: [],
  sessions: [],
  accessLogs: [],
  deviceFingerprints: [],
  behaviorProfiles: [],
  suspiciousActivities: [],
  riskScores: [],
  loginAttempts: [], // Track failed login attempts
  lockedAccounts: [], // Track locked/banned accounts
  otps: [] // Store OTPs for verification (in-memory)
};

// Initialize with sample data - EMPTY (users must signup first)
export const initializeSampleData = () => {
  // No sample data - all users must signup first
  database.users = [];
  database.deviceFingerprints = [];
};
