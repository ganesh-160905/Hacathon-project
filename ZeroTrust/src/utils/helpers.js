let cachedDeviceInfo = null;

export const getDeviceInfo = () => {
  // Return cached info - device rarely changes during a session
  if (cachedDeviceInfo) return cachedDeviceInfo;
  
  cachedDeviceInfo = {
    userAgent: navigator.userAgent,
    osType: detectOS(),
    browser: detectBrowser(),
    screenResolution: `${window.screen.width}x${window.screen.height}`,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    language: navigator.language,
    timestamp: Date.now()
  };
  
  return cachedDeviceInfo;
};

const detectOS = () => {
  if (navigator.userAgent.indexOf('Win') > -1) return 'Windows';
  if (navigator.userAgent.indexOf('Mac') > -1) return 'MacOS';
  if (navigator.userAgent.indexOf('Linux') > -1) return 'Linux';
  return 'Unknown';
};

const detectBrowser = () => {
  if (navigator.userAgent.indexOf('Chrome') > -1) return 'Chrome';
  if (navigator.userAgent.indexOf('Safari') > -1) return 'Safari';
  if (navigator.userAgent.indexOf('Firefox') > -1) return 'Firefox';
  if (navigator.userAgent.indexOf('Edge') > -1) return 'Edge';
  return 'Unknown';
};

export const getRiskLevelColor = (score) => {
  if (score >= 75) return '#ef4444'; // Critical - Red
  if (score >= 50) return '#f97316'; // High - Orange
  if (score >= 25) return '#eab308'; // Medium - Yellow
  return '#22c55e'; // Low - Green
};

export const getRiskLevelText = (score) => {
  if (score >= 75) return 'Critical';
  if (score >= 50) return 'High';
  if (score >= 25) return 'Medium';
  return 'Low';
};

export const formatDate = (date) => {
  return new Date(date).toLocaleString();
};

export const formatTime = (date) => {
  return new Date(date).toLocaleTimeString();
};
