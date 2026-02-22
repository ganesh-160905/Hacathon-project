import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Cache for client IP to avoid repeated API calls
let cachedClientIP = null;

// Get client's real IP address
const getClientIP = async () => {
  if (cachedClientIP) return cachedClientIP;
  
  try {
    // Try to get IP from a public API
    const response = await axios.get('https://api.ipify.org?format=json', { timeout: 5000 });
    cachedClientIP = response.data.ip || 'unknown';
    return cachedClientIP;
  } catch (error) {
    // Fallback if IP service fails
    console.warn('Could not fetch client IP:', error.message);
    cachedClientIP = 'localhost';
    return cachedClientIP;
  }
};

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
};

export const authAPI = {
  login: async (username, password, deviceInfo) => {
    const clientIP = await getClientIP();
    return axios.post(`${API_BASE_URL}/auth/login`, {
      username,
      password,
      deviceInfo,
      location: 'Office',
      ipAddress: clientIP
    });
  },

  signup: (username, email, password, confirmPassword, phoneNumber, role = 'user', department = 'General') =>
    axios.post(`${API_BASE_URL}/auth/signup`, {
      username,
      email,
      password,
      confirmPassword,
      phoneNumber,
      role,
      department
    }),

  requestOTP: (email, username) =>
    axios.post(`${API_BASE_URL}/auth/request-otp`, {
      email,
      username
    }),

  verifyOTP: (email, code) =>
    axios.post(`${API_BASE_URL}/auth/verify-otp`, {
      email,
      code
    }),

  verifyMFA: (userId, deviceId, mfaCode) =>
    axios.post(`${API_BASE_URL}/auth/verify-mfa`, {
      userId,
      deviceId,
      mfaCode
    }),

  checkUsername: (username) =>
    axios.get(`${API_BASE_URL}/auth/check-username/${username}`),

  checkEmail: (email) =>
    axios.get(`${API_BASE_URL}/auth/check-email/${email}`),

  getLoginAttempts: (userId) =>
    axios.get(`${API_BASE_URL}/auth/login-attempts/${userId}`, { headers: getAuthHeader() }),

  unlockAccount: (userId) =>
    axios.post(`${API_BASE_URL}/auth/unlock-account/${userId}`, {}, { headers: getAuthHeader() }),

  banAccount: (userId, reason) =>
    axios.post(`${API_BASE_URL}/auth/ban-account/${userId}`, { reason }, { headers: getAuthHeader() })
};

export const accessAPI = {
  requestAccess: async (resourcePath, resourceType, location = 'office') => {
    const clientIP = await getClientIP();
    return axios.post(
      `${API_BASE_URL}/access/request`,
      { resourcePath, resourceType, location, ipAddress: clientIP },
      { headers: getAuthHeader() }
    );
  },
  
  getHistory: (userId, limit = 50) =>
    axios.get(
      `${API_BASE_URL}/access/history/${userId}?limit=${limit}`,
      { headers: getAuthHeader() }
    ),
  
  getDevices: (userId) =>
    axios.get(
      `${API_BASE_URL}/access/devices/${userId}`,
      { headers: getAuthHeader() }
    ),
  
  trustDevice: (deviceId, trusted) =>
    axios.post(
      `${API_BASE_URL}/access/device/${deviceId}/trust`,
      { trusted },
      { headers: getAuthHeader() }
    )
};

export const dashboardAPI = {
  getOverview: () =>
    axios.get(`${API_BASE_URL}/dashboard/overview`, {
      headers: getAuthHeader()
    }),
  
  getUsers: () =>
    axios.get(`${API_BASE_URL}/dashboard/users`, {
      headers: getAuthHeader()
    }),
  
  getSuspiciousActivities: (severity, limit = 50) =>
    axios.get(
      `${API_BASE_URL}/dashboard/suspicious-activities?severity=${severity}&limit=${limit}`,
      { headers: getAuthHeader() }
    ),
  
  getActivityDetails: (id) =>
    axios.get(`${API_BASE_URL}/dashboard/activity/${id}`, {
      headers: getAuthHeader()
    }),
  
  resolveActivity: (id, notes) =>
    axios.post(
      `${API_BASE_URL}/dashboard/activity/${id}/resolve`,
      { notes },
      { headers: getAuthHeader() }
    ),
  
  getRiskTimeline: (userId, days = 7) =>
    axios.get(
      `${API_BASE_URL}/dashboard/risk-timeline?userId=${userId}&days=${days}`,
      { headers: getAuthHeader() }
    ),
  
  getBehaviorProfile: (userId) =>
    axios.get(`${API_BASE_URL}/dashboard/behavior/${userId}`, {
      headers: getAuthHeader()
    }),

  // Login History APIs (Enhanced Auditing)
  getLoginHistory: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.limit) params.append('limit', filters.limit);
    if (filters.offset) params.append('offset', filters.offset);
    if (filters.riskLevel) params.append('riskLevel', filters.riskLevel);
    if (filters.loginStatus) params.append('loginStatus', filters.loginStatus);
    if (filters.ipAddress) params.append('ipAddress', filters.ipAddress);
    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);
    
    return axios.get(
      `${API_BASE_URL}/dashboard/login-history?${params.toString()}`,
      { headers: getAuthHeader() }
    );
  },

  getRecentLogins: (limit = 20) =>
    axios.get(
      `${API_BASE_URL}/dashboard/recent-logins?limit=${limit}`,
      { headers: getAuthHeader() }
    ),

  getUserLoginHistory: (userId, limit = 20) =>
    axios.get(
      `${API_BASE_URL}/dashboard/user-login-history/${userId}?limit=${limit}`,
      { headers: getAuthHeader() }
    ),

  getLoginHistoryStats: (timeIntervalMinutes = 60) =>
    axios.get(
      `${API_BASE_URL}/dashboard/login-history-stats?timeIntervalMinutes=${timeIntervalMinutes}`,
      { headers: getAuthHeader() }
    ),

  getFailedLoginAttempts: (startDate, endDate) =>
    axios.get(
      `${API_BASE_URL}/dashboard/failed-login-attempts?startDate=${startDate}&endDate=${endDate}`,
      { headers: getAuthHeader() }
    ),

  getRiskySessions: (riskThreshold = 'Medium', limit = 50) =>
    axios.get(
      `${API_BASE_URL}/dashboard/risky-sessions?riskThreshold=${riskThreshold}&limit=${limit}`,
      { headers: getAuthHeader() }
    )
};
