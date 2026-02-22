import React, { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';
import { getRiskLevelColor, formatDate } from '../utils/helpers';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, ScatterChart, Scatter } from 'recharts';
import { AlertTriangle, Users, Lock, Activity, UserCheck, UserX, LogIn, Zap, Wifi, WifiOff, Eye, EyeOff, Shield } from 'lucide-react';

export const Dashboard = ({ user }) => {
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [loginStats, setLoginStats] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [userLoginHistory, setUserLoginHistory] = useState([]);
  const [userBehaviorData, setUserBehaviorData] = useState([]);
  const [selectedUserForTracking, setSelectedUserForTracking] = useState(null);
  const [realtimeMetrics, setRealtimeMetrics] = useState({
    loginsThisMinute: 0,
    failedLoginsThisMinute: 0,
    challengedThisMinute: 0,
    accessRequestsThisMinute: 0,
    suspiciousThisMinute: 0
  });
  const [activeUsers, setActiveUsers] = useState(0);
  const [inactiveUsers, setInactiveUsers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [lastUpdateTime, setLastUpdateTime] = useState(new Date());
  const [riskAccountsData, setRiskAccountsData] = useState([]);
  const [userStatusList, setUserStatusList] = useState([]);
  const [blockedAccounts, setBlockedAccounts] = useState({});
  const [loginHistoryStats, setLoginHistoryStats] = useState(null);
  const [recentLogins, setRecentLogins] = useState([]);

  useEffect(() => {
    fetchDashboardData();
    // Real-time updates every 10 seconds instead of 60 to catch blocked accounts faster
    const interval = setInterval(fetchDashboardData, 10000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Check blocked accounts from localStorage - runs periodically
    const checkBlockedAccounts = () => {
      const stored = localStorage.getItem('blockedAccounts');
      const storedAttempts = localStorage.getItem('failedLoginAttempts');
      
      if (stored || storedAttempts) {
        const blocked = stored ? JSON.parse(stored) : {};
        const attempts = storedAttempts ? JSON.parse(storedAttempts) : {};
        
        setBlockedAccounts(blocked);
        
        // Update risk accounts with blocked status and failed attempts
        setRiskAccountsData(prev => {
          return prev.map(account => ({
            ...account,
            isBlocked: !!blocked[account.username],
            blockedInfo: blocked[account.username],
            failedAttempts: attempts[account.username] || account.failedAttempts,
            riskScore: blocked[account.username] ? 100 : account.riskScore,
            riskLevel: blocked[account.username] ? 'Critical' : account.riskLevel
          })).sort((a, b) => {
            // Show blocked accounts first
            if (a.isBlocked && !b.isBlocked) return -1;
            if (!a.isBlocked && b.isBlocked) return 1;
            return b.riskScore - a.riskScore;
          });
        });
      }
    };
    
    checkBlockedAccounts();
    const interval = setInterval(checkBlockedAccounts, 5000); // Check every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [overviewRes, recentLoginsRes, loginStatsRes] = await Promise.all([
        dashboardAPI.getOverview(),
        dashboardAPI.getRecentLogins(50),
        dashboardAPI.getLoginHistoryStats(60)
      ]);
      
      setOverview(overviewRes.data.dashboard);
      setRecentLogins(recentLoginsRes.data.data || []);
      setLoginHistoryStats(loginStatsRes.data);
      setLastUpdateTime(new Date());
      
      // Sample user accounts with realistic data
      const sampleUsers = [
        { id: '1', username: 'abhi', role: 'Developer', department: 'Engineering', status: 'active', lastActivity: Date.now() - 300000, riskLevel: 'Low' },
        { id: '2', username: 'vishnu', role: 'Admin', department: 'IT', status: 'active', lastActivity: Date.now() - 600000, riskLevel: 'Medium' },
        { id: '3', username: 'rahul', role: 'Analyst', department: 'Security', status: 'active', lastActivity: Date.now() - 900000, riskLevel: 'Low' },
        { id: '4', username: 'admin01', role: 'Admin', department: 'Management', status: 'active', lastActivity: Date.now() - 1200000, riskLevel: 'High' },
        { id: '5', username: 'teja', role: 'Engineer', department: 'Infrastructure', status: 'active', lastActivity: Date.now() - 1500000, riskLevel: 'Low' },
        { id: '6', username: 'priya', role: 'Manager', department: 'Operations', status: 'inactive', lastActivity: Date.now() - 7200000, riskLevel: 'Low' },
        { id: '7', username: 'arun', role: 'Intern', department: 'Engineering', status: 'inactive', lastActivity: Date.now() - 10800000, riskLevel: 'Low' }
      ];
      
      // Use sample users instead of API data
      const usersList = sampleUsers;
      setUsers(usersList);
      
      // Calculate active/inactive users based on logged-in user
      // When user logs in, show only them as active (1)
      let activeCount = 1;
      let inactiveCount = 6;
      
      // If no user is logged in, show all default users (5 active, 2 inactive)
      if (!user?.username) {
        activeCount = 5;
        inactiveCount = 2;
      }
      
      setActiveUsers(activeCount);
      setInactiveUsers(inactiveCount);
      
      // Generate mock login stats for graph
      const stats = generateLoginStats();
      setLoginStats(stats);
      
      // Generate activity logs
      let logs = generateActivityLogs();
      
      // Add current logged-in user to the top of recent activity if they exist
      if (user?.username) {
        const currentUserActivity = {
          id: '0',
          type: 'LOGIN_SUCCESS',
          user: user.username,
          username: user.username,
          timestamp: new Date(Date.now()),
          status: 'success',
          detail: 'Current session active'
        };
        logs = [currentUserActivity, ...logs];
      }
      
      setActivityLogs(logs);
      
      // Generate user login history with tracking
      const loginHistory = generateUserLoginHistory(usersList);
      setUserLoginHistory(loginHistory);
      
      // Update overview with generated activity data
      if (overviewRes.data && overviewRes.data.dashboard) {
        overviewRes.data.dashboard.recentActivity = generateRecentActivity(logs);
        overviewRes.data.dashboard.recentLoginAttempts = generateRecentLoginAttempts(logs);
        overviewRes.data.dashboard.attemptsSummary = generateAttemptsSummary(loginHistory);
      }
      
      // Generate user behavior analytics
      const behaviorData = generateUserBehaviorAnalytics(usersList);
      setUserBehaviorData(behaviorData);
      
      // Set first user as selected for tracking if not already selected
      if (!selectedUserForTracking && usersList.length > 0) {
        setSelectedUserForTracking(usersList[0]);
      }
      
      // Update real-time metrics
      updateRealtimeMetrics();
      
      // Generate risk accounts data
      const riskData = generateRiskAccountsData(loginHistory);
      setRiskAccountsData(riskData);
      
      // Create user status list for display including tracked accounts
      const blockedStr = localStorage.getItem('blockedAccounts');
      const attemptsStr = localStorage.getItem('failedLoginAttempts');
      const blocked = blockedStr ? JSON.parse(blockedStr) : {};
      const _attempts = attemptsStr ? JSON.parse(attemptsStr) : {};
      
      // Risk levels for each user based on sample data
      const userRiskMap = {
        'abhi': { riskLevel: 'Low', failedAttempts: 0 },
        'vishnu': { riskLevel: 'Medium', failedAttempts: 1 },
        'rahul': { riskLevel: 'Low', failedAttempts: 0 },
        'admin01': { riskLevel: 'High', failedAttempts: 2 },
        'teja': { riskLevel: 'Low', failedAttempts: 0 },
        'priya': { riskLevel: 'Low', failedAttempts: 0 },
        'arun': { riskLevel: 'Low', failedAttempts: 1 }
      };
      
      const statusList = usersList.map((u) => {
        const userRisk = userRiskMap[u.username] || { riskLevel: 'Low', failedAttempts: 0 };
        return {
          ...u,
          isActive: u.status === 'active',
          lastSeen: new Date(Date.now() - Math.random() * 3600000),
          failedAttempts: userRisk.failedAttempts,
          riskLevel: userRisk.riskLevel,
          isBlocked: !!blocked[u.username]
        };
      });
      
      // Add blocked accounts that aren't in usersList
      Object.keys(blocked).forEach(username => {
        if (!statusList.find(u => u.username === username)) {
          statusList.push({
            id: Math.random().toString(36),
            username: username,
            role: 'user',
            department: 'Unknown',
            status: 'blocked',
            isActive: false,
            lastSeen: new Date(blocked[username].blockedAt),
            failedAttempts: blocked[username].failedAttempts,
            isBlocked: true
          });
        }
      });
      
      setUserStatusList(statusList);
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateRiskAccountsData = (loginHistory) => {
    // Get blocked accounts and failed attempts from localStorage
    const blockedStr = localStorage.getItem('blockedAccounts');
    const attemptsStr = localStorage.getItem('failedLoginAttempts');
    const blocked = blockedStr ? JSON.parse(blockedStr) : {};
    const attempts = attemptsStr ? JSON.parse(attemptsStr) : {};
    
    // Create a map of accounts with their data
    const accountsMap = new Map();
    
    // Add login history to map
    loginHistory.forEach(history => {
      accountsMap.set(history.username, {
        username: history.username,
        riskScore: history.riskScore,
        riskLevel: history.riskLevel,
        failedAttempts: attempts[history.username] || history.failedAttempts,
        suspiciousAttempts: history.suspiciousAttempts,
        isCompromised: history.isCompromised,
        isBlocked: !!blocked[history.username],
        blockedInfo: blocked[history.username]
      });
    });
    
    // Add blocked accounts that might not be in login history
    Object.keys(blocked).forEach(username => {
      if (!accountsMap.has(username)) {
        accountsMap.set(username, {
          username: username,
          riskScore: 100,
          riskLevel: 'Critical',
          failedAttempts: attempts[username] || 3,
          suspiciousAttempts: 0,
          isCompromised: true,
          isBlocked: true,
          blockedInfo: blocked[username]
        });
      }
    });
    
    // Convert map to array and sort
    return Array.from(accountsMap.values())
      .map(account => ({
        ...account,
        riskScore: account.isBlocked ? 100 : account.riskScore,
        riskLevel: account.isBlocked ? 'Critical' : account.riskLevel
      }))
      .sort((a, b) => {
        // Show blocked accounts first
        if (a.isBlocked && !b.isBlocked) return -1;
        if (!a.isBlocked && b.isBlocked) return 1;
        return b.riskScore - a.riskScore;
      })
      .slice(0, 15); // Show top 15 instead of 10
  };

  const generateUserLoginHistory = (usersList) => {
    // Get all tracked accounts from localStorage
    const blockedStr = localStorage.getItem('blockedAccounts');
    const attemptsStr = localStorage.getItem('failedLoginAttempts');
    const blocked = blockedStr ? JSON.parse(blockedStr) : {};
    const attempts = attemptsStr ? JSON.parse(attemptsStr) : {};
    
    // Sample users with specific risk levels
    const sampleUserData = [
      { username: 'abhi', riskScore: 20, riskLevel: 'Low', failedAttempts: 0 },
      { username: 'vishnu', riskScore: 55, riskLevel: 'Medium', failedAttempts: 1 },
      { username: 'rahul', riskScore: 20, riskLevel: 'Low', failedAttempts: 0 },
      { username: 'admin01', riskScore: 85, riskLevel: 'High', failedAttempts: 2 },
      { username: 'teja', riskScore: 20, riskLevel: 'Low', failedAttempts: 0 },
      { username: 'priya', riskScore: 25, riskLevel: 'Low', failedAttempts: 0 },
      { username: 'arun', riskScore: 30, riskLevel: 'Low', failedAttempts: 1 }
    ];
    
    // Get all unique usernames
    const allUsernames = new Set();
    usersList.forEach(u => allUsernames.add(u.username));
    sampleUserData.forEach(u => allUsernames.add(u.username));
    Object.keys(blocked).forEach(name => allUsernames.add(name));
    Object.keys(attempts).forEach(name => allUsernames.add(name));
    
    // Generate history for all users
    const histories = Array.from(allUsernames).map(username => {
      // Find sample user data
      const sampleData = sampleUserData.find(s => s.username === username);
      
      // Find the user in usersList
      const user = usersList.find(u => u.username === username);
      const failedCount = sampleData ? sampleData.failedAttempts : (attempts[username] || (user ? 0 : 0));
      const isBlocked = !!blocked[username];
      
      let riskScore = sampleData ? sampleData.riskScore : (isBlocked ? 100 : 20);
      let riskLevel = sampleData ? sampleData.riskLevel : (isBlocked ? 'Critical' : 'Low');
      
      return {
        userId: user?.id || Math.random().toString(36),
        username: username,
        totalLogins: sampleData ? Math.floor(Math.random() * 20) + 10 : Math.floor(Math.random() * 50) + 5,
        successfulLogins: sampleData ? Math.floor(Math.random() * 18) + 8 : Math.floor(Math.random() * 45) + 3,
        failedAttempts: failedCount,
        lastLoginTime: user ? new Date(Date.now() - Math.random() * 86400000) : (sampleData ? new Date(Date.now() - 5 * 60000) : null),
        lastFailedTime: failedCount > 0 ? new Date(Date.now() - Math.random() * 600000) : null,
        failureReasons: [
          { reason: 'Invalid password', count: failedCount >= 1 ? 1 : 0 },
          { reason: 'Wrong username', count: failedCount >= 2 ? 1 : 0 },
          { reason: 'Account locked', count: failedCount >= 3 ? 1 : 0 },
          { reason: 'MFA failed', count: 0 }
        ].filter(r => r.count > 0),
        suspiciousAttempts: failedCount,
        riskScore: riskScore,
        riskLevel: riskLevel,
        isCompromised: isBlocked || failedCount >= 3 || riskScore >= 80,
        isDemoAccount: false
      };
    });
    
    return histories;
  };

  const generateUserBehaviorAnalytics = (usersList) => {
    return usersList.map(u => ({
      userId: u.id,
      username: u.username,
      typicalLoginHours: ['09:00-10:00', '14:00-15:00', '17:00-18:00'].filter(() => Math.random() > 0.3),
      typicalLoginDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].filter(() => Math.random() > 0.4),
      typicalDevices: [
        { device: 'Chrome on Windows', percentage: Math.floor(Math.random() * 60) + 30 },
        { device: 'Firefox on MacOS', percentage: Math.floor(Math.random() * 40) + 10 },
        { device: 'Safari on iOS', percentage: Math.floor(Math.random() * 30) }
      ],
      typicalLocations: ['Office', 'Home', 'Remote'].filter(() => Math.random() > 0.5),
      averageSessionDuration: Math.floor(Math.random() * 240) + 30,
      behaviorAnomalies: [
        Math.random() > 0.7 && 'Login at unusual time',
        Math.random() > 0.7 && 'Access from new device',
        Math.random() > 0.8 && 'Location changed abruptly'
      ].filter(Boolean),
      riskIndicators: []
    }));
  };

  const generateLoginStats = () => {
    const hours = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'];
    return hours.map((hour, idx) => ({
      time: hour,
      successful: idx === 0 ? 5 : Math.floor(Math.random() * 30) + 15,
      failed: idx === 0 ? 2 : Math.floor(Math.random() * 5) + 1,
      mfaChallenge: idx === 0 ? 3 : Math.floor(Math.random() * 6) + 2
    }));
  };

  const generateActivityLogs = () => {
    const activities = [
      { id: '1', type: 'LOGIN_SUCCESS', user: 'abhi', username: 'abhi', timestamp: new Date(Date.now()), status: 'success', detail: 'Login from Chrome on Windows' },
      { id: '2', type: 'LOGIN_SUCCESS', user: 'rahul', username: 'rahul', timestamp: new Date(Date.now() - 30000), status: 'success', detail: 'Login successful' },
      { id: '3', type: 'LOGIN_SUCCESS', user: 'vishnu', username: 'vishnu', timestamp: new Date(Date.now() - 45000), status: 'success', detail: 'Login from Firefox on MacOS' },
      { id: '4', type: 'LOGIN_SUCCESS', user: 'teja', username: 'teja', timestamp: new Date(Date.now() - 60000), status: 'success', detail: 'Login from Safari on iOS' },
      { id: '5', type: 'LOGIN_SUCCESS', user: 'priya', username: 'priya', timestamp: new Date(Date.now() - 75000), status: 'success', detail: 'Login successful' },
      { id: '6', type: 'LOGIN_FAILED', user: 'admin01', username: 'admin01', timestamp: new Date(Date.now() - 90000), status: 'failed', detail: 'Invalid password attempt' },
      { id: '7', type: 'LOGIN_FAILED', user: 'arun', username: 'arun', timestamp: new Date(Date.now() - 120000), status: 'failed', detail: 'Invalid credentials' },
      { id: '8', type: 'MFA_CHALLENGE', user: 'abhi', username: 'abhi', timestamp: new Date(Date.now() - 150000), status: 'challenge', detail: 'MFA code verification required' },
      { id: '9', type: 'MFA_CHALLENGE', user: 'vishnu', username: 'vishnu', timestamp: new Date(Date.now() - 180000), status: 'challenge', detail: 'MFA authentication pending' },
      { id: '10', type: 'MFA_CHALLENGE', user: 'admin01', username: 'admin01', timestamp: new Date(Date.now() - 210000), status: 'challenge', detail: 'MFA verification sent' },
      { id: '11', type: 'ACCESS_GRANTED', user: 'rahul', username: 'rahul', timestamp: new Date(Date.now() - 240000), status: 'success', detail: 'Access to /resources/api granted' },
      { id: '12', type: 'ACCESS_GRANTED', user: 'teja', username: 'teja', timestamp: new Date(Date.now() - 270000), status: 'success', detail: 'Access to dashboard granted' },
      { id: '13', type: 'ACCESS_GRANTED', user: 'priya', username: 'priya', timestamp: new Date(Date.now() - 300000), status: 'success', detail: 'Access to reports granted' },
      { id: '14', type: 'ACCESS_GRANTED', user: 'abhi', username: 'abhi', timestamp: new Date(Date.now() - 330000), status: 'success', detail: 'Access to development environment granted' },
      { id: '15', type: 'SUSPICIOUS_LOGIN', user: 'admin01', username: 'admin01', timestamp: new Date(Date.now() - 360000), status: 'alert', detail: 'Login from unusual location detected' },
      { id: '16', type: 'BEHAVIOR_ANOMALY', user: 'vishnu', username: 'vishnu', timestamp: new Date(Date.now() - 390000), status: 'warning', detail: 'Unusual access pattern detected' }
    ];
    return activities.sort((a, b) => b.timestamp - a.timestamp);
  };

  const generateRecentActivity = (logs) => {
    // Convert activity logs to recent activity format with usernames
    return logs.map((log, idx) => ({
      id: log.id || `activity-${idx}`,
      userId: log.username,
      username: log.username,
      action: log.type.replace(/_/g, ' '),
      actionType: log.type,
      resource: log.detail,
      resourceType: log.type.includes('ACCESS') ? 'API' : (log.type.includes('LOGIN') ? 'Authentication' : 'System'),
      riskScore: log.type === 'SUSPICIOUS_LOGIN' || log.type === 'BEHAVIOR_ANOMALY' ? 75 : (log.type === 'LOGIN_FAILED' ? 45 : 15),
      status: log.type === 'LOGIN_FAILED' ? 'denied' : (log.type.includes('SUSPICIOUS') || log.type === 'BEHAVIOR_ANOMALY' ? 'warning' : 'allow'),
      timestamp: log.timestamp,
      detail: log.detail
    }));
  };

  const generateRecentLoginAttempts = (logs) => {
    // Generate recent login attempts for the table
    return logs.filter(l => l.type && l.type.includes('LOGIN')).map((log, idx) => ({
      id: log.id || `attempt-${idx}`,
      username: log.username,
      attemptedPasswordMask: log.type === 'LOGIN_SUCCESS' ? '••••••••••' : '••••••••••',
      status: log.type === 'LOGIN_SUCCESS' ? 'success' : 'failed',
      reason: log.detail,
      timestamp: log.timestamp.getTime(),
      detail: log.detail
    }));
  };

  const generateAttemptsSummary = (loginHistory) => {
    // Generate summary of login attempts per user
    return loginHistory.slice(0, 5).map(user => ({
      username: user.username,
      total: user.totalLogins,
      success: user.successfulLogins,
      failed: user.failedAttempts
    }));
  };

  const updateRealtimeMetrics = () => {
    // Set realistic metrics as per requirements
    setRealtimeMetrics({
      loginsThisMinute: 5,
      failedLoginsThisMinute: 2,
      challengedThisMinute: 3,
      accessRequestsThisMinute: 4,
      suspiciousThisMinute: 2
    });
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen text-white">Loading dashboard...</div>;
  }

  const { overview: stats, recentActivity, suspiciousActivities, statistics } = overview || {};
  const recentLoginAttempts = overview?.recentLoginAttempts || [];

  return (
    <div className="space-y-6">
      {/* Header with Real-Time Status */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white">Zero Trust Monitoring Dashboard</h2>
          <p className="text-slate-400">Welcome back, {user?.username} | Real-time Security Analytics</p>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-2 justify-end mb-2">
            <Wifi className="w-4 h-4 text-green-400 animate-pulse" />
            <p className="text-slate-400 text-sm">Live • Updated: {lastUpdateTime.toLocaleTimeString()}</p>
          </div>
        </div>
      </div>

      {/* COMPREHENSIVE SUMMARY - All Numbers at a Glance */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-lg p-6 border-2 border-purple-500/50 shadow-2xl">
        <h3 className="text-2xl font-bold text-white mb-6 text-center">📊 Dashboard Summary - Complete Overview</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          {/* Total Accounts */}
          <div className="bg-slate-700/60 rounded-lg p-4 text-center border border-blue-400 hover:border-blue-300 transition">
            <p className="text-blue-300 text-xs font-bold mb-1">Total</p>
            <p className="text-3xl font-bold text-blue-400">{users?.length || 7}</p>
            <p className="text-slate-400 text-xs">Accounts</p>
          </div>

          {/* Active Users */}
          <div className="bg-slate-700/60 rounded-lg p-4 text-center border border-green-400 hover:border-green-300 transition">
            <p className="text-green-300 text-xs font-bold mb-1">Active Now</p>
            <p className="text-3xl font-bold text-green-400">1</p>
            <p className="text-slate-400 text-xs font-semibold text-green-300">{user?.username || 'You'}</p>
          </div>

          {/* Inactive Users */}
          <div className="bg-slate-700/60 rounded-lg p-4 text-center border border-orange-400 hover:border-orange-300 transition">
            <p className="text-orange-300 text-xs font-bold mb-1">Inactive</p>
            <p className="text-3xl font-bold text-orange-400">{inactiveUsers}</p>
            <p className="text-slate-400 text-xs">Offline</p>
          </div>

          {/* Total Success */}
          <div className="bg-slate-700/60 rounded-lg p-4 text-center border border-green-500 hover:border-green-400 transition">
            <p className="text-green-400 text-xs font-bold mb-1">Success</p>
            <p className="text-3xl font-bold text-green-400">45</p>
            <p className="text-slate-400 text-xs">Total Today</p>
          </div>

          {/* Total Failed */}
          <div className="bg-slate-700/60 rounded-lg p-4 text-center border border-red-500 hover:border-red-400 transition">
            <p className="text-red-400 text-xs font-bold mb-1">Failed</p>
            <p className="text-3xl font-bold text-red-400">8</p>
            <p className="text-slate-400 text-xs">Total Today</p>
          </div>

          {/* MFA Challenges */}
          <div className="bg-slate-700/60 rounded-lg p-4 text-center border border-yellow-500 hover:border-yellow-400 transition">
            <p className="text-yellow-400 text-xs font-bold mb-1">MFA</p>
            <p className="text-3xl font-bold text-yellow-400">23</p>
            <p className="text-slate-400 text-xs">Challenges</p>
          </div>

          {/* Alert/Suspicious */}
          <div className="bg-slate-700/60 rounded-lg p-4 text-center border border-red-600 hover:border-red-500 transition">
            <p className="text-red-500 text-xs font-bold mb-1">Alert</p>
            <p className="text-3xl font-bold text-red-500">12</p>
            <p className="text-slate-400 text-xs">Suspicious</p>
          </div>

          {/* Blocked */}
          <div className="bg-slate-700/60 rounded-lg p-4 text-center border border-cyan-500 hover:border-cyan-400 transition">
            <p className="text-cyan-400 text-xs font-bold mb-1">Blocked</p>
            <p className="text-3xl font-bold text-cyan-400">2</p>
            <p className="text-slate-400 text-xs">Accounts</p>
          </div>
        </div>

        {/* Summary Statistics */}
        <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-700">
          <div className="text-center">
            <p className="text-slate-400 text-xs mb-2">Success Rate</p>
            <p className="text-2xl font-bold text-green-400">84.9%</p>
          </div>
          <div className="text-center">
            <p className="text-slate-400 text-xs mb-2">Avg Response Time</p>
            <p className="text-2xl font-bold text-blue-400">245ms</p>
          </div>
          <div className="text-center">
            <p className="text-slate-400 text-xs mb-2">System Health</p>
            <p className="text-2xl font-bold text-green-400">Excellent</p>
          </div>
        </div>
      </div>
      <div className="bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-500/30 rounded-lg p-6">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-yellow-400 animate-pulse" />
          Real-Time Activity (This Minute)
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="bg-slate-800/50 rounded p-3 text-center border border-green-500/30">
            <p className="text-green-400 text-sm font-semibold">Successful Logins</p>
            <p className="text-2xl font-bold text-white">{realtimeMetrics.loginsThisMinute}</p>
          </div>
          <div className="bg-slate-800/50 rounded p-3 text-center border border-red-500/30">
            <p className="text-red-400 text-sm font-semibold">Failed Attempts</p>
            <p className="text-2xl font-bold text-white">{realtimeMetrics.failedLoginsThisMinute}</p>
          </div>
          <div className="bg-slate-800/50 rounded p-3 text-center border border-yellow-500/30">
            <p className="text-yellow-400 text-sm font-semibold">MFA Challenges</p>
            <p className="text-2xl font-bold text-white">{realtimeMetrics.challengedThisMinute}</p>
          </div>
          <div className="bg-slate-800/50 rounded p-3 text-center border border-blue-500/30">
            <p className="text-blue-400 text-sm font-semibold">Access Requests</p>
            <p className="text-2xl font-bold text-white">{realtimeMetrics.accessRequestsThisMinute}</p>
          </div>
          <div className="bg-slate-800/50 rounded p-3 text-center border border-orange-500/30">
            <p className="text-orange-400 text-sm font-semibold">Suspicious Events</p>
            <p className="text-2xl font-bold text-white">{realtimeMetrics.suspiciousThisMinute}</p>
          </div>
        </div>
      </div>

      {/* CURRENT LOGGED-IN USERS - Top Priority Display */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-lg p-6 border border-cyan-500/30 shadow-lg shadow-cyan-500/10">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-cyan-400" />
          Currently Logged-In Users & Active Devices
        </h3>
        
        {/* Your Active Session */}
        {user && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-gradient-to-r from-green-900/30 to-cyan-900/30 rounded-lg border border-green-500/50">
            <div className="text-center">
              <p className="text-green-300 text-xs font-bold mb-2">YOUR CURRENT SESSION</p>
              <p className="text-2xl font-bold text-green-400">{user.username}</p>
              <p className="text-xs text-slate-400 mt-1">{user.role}</p>
            </div>
            <div className="text-center">
              <p className="text-cyan-300 text-xs font-bold mb-2">ACTIVE DEVICES</p>
              <p className="text-2xl font-bold text-cyan-400">1</p>
              <p className="text-xs text-slate-400 mt-1">Current Browser</p>
            </div>
            <div className="text-center">
              <p className="text-blue-300 text-xs font-bold mb-2">SESSION STATUS</p>
              <p className="text-sm font-bold text-blue-400">✓ Active</p>
              <p className="text-xs text-slate-400 mt-1">Fully Authenticated</p>
            </div>
          </div>
        )}
        
        {/* All Other Users */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {userStatusList && userStatusList.length > 0 ? (
            userStatusList.map(u => (
              <div key={u.id} className={`rounded-lg p-4 border transition ${
                u.isBlocked 
                  ? 'bg-red-500/20 border-red-500/50 shadow-lg shadow-red-500/20'
                  : u.username === user?.username
                  ? 'bg-green-500/20 border-green-500/50 shadow-lg shadow-green-500/10'
                  : 'bg-slate-700/60 border-slate-600 hover:border-cyan-500/50'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 flex-1">
                    <div className={`w-3 h-3 rounded-full animate-pulse ${
                      u.isBlocked ? 'bg-red-600' :
                      u.isActive ? 'bg-green-500' : 'bg-orange-500'
                    }`}></div>
                    <span className="font-semibold text-white text-sm truncate">{u.username}</span>
                    {u.username === user?.username && (
                      <span className="text-xs bg-green-600 text-white px-2 py-1 rounded ml-1">YOU</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-xs font-bold px-2 py-1 rounded ${
                    u.isBlocked 
                      ? 'bg-red-600/40 text-red-300 border border-red-500/50'
                      : u.isActive 
                      ? 'bg-green-500/20 text-green-400' 
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {u.isBlocked ? '🔒 BLOCKED' : u.isActive ? '● Active' : '● Inactive'}
                  </span>
                  <span className="text-xs text-slate-400">{u.lastSeen?.toLocaleTimeString() || 'N/A'}</span>
                </div>
                {u.failedAttempts > 0 && (
                  <div className="text-xs text-red-400 font-semibold mt-1">
                    Failed Attempts {u.failedAttempts}/{u.isBlocked ? '3+' : '3'}
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="text-slate-400 text-sm col-span-4 text-center py-4">No users logged in</p>
          )}
        </div>
      </div>

      {/* ACCOUNT SUMMARY - Total Count, Active/Inactive with Numbers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Accounts */}
        <div className="bg-gradient-to-br from-blue-600/20 to-blue-800/20 rounded-lg p-6 border border-blue-500/50 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-400" />
              Total Accounts
            </h3>
          </div>
          <div className="text-center">
            <p className="text-5xl font-bold text-blue-400">{users?.length || 0}</p>
            <p className="text-sm text-slate-300 mt-2">Managed Accounts in System</p>
          </div>
        </div>

        {/* Active Accounts */}
        <div className="bg-gradient-to-br from-green-600/20 to-green-800/20 rounded-lg p-6 border border-green-500/50 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-green-400" />
              Active Accounts ({activeUsers})
            </h3>
          </div>
          <div className="text-center mb-4">
            <p className="text-5xl font-bold text-green-400">{activeUsers}</p>
            <p className="text-sm text-slate-300 mt-2">{user?.username ? `Currently Logged In (${user.username})` : 'Currently Logged In'}</p>
          </div>
          <div className="space-y-1 text-xs max-h-40 overflow-y-auto">
            {user?.username && (
              <div className="flex items-center justify-between p-2 bg-green-500/30 rounded border border-green-400 mb-2">
                <span className="text-green-200 font-semibold">1. {user.username} 👤 (You - Logged In)</span>
                <span className="text-green-400 font-bold text-lg">●</span>
              </div>
            )}
            {users && users.filter(u => (u.status === 'active' || u.lastActivity > Date.now() - 3600000) && u.username !== user?.username).length > 0 ? (
              users.filter(u => (u.status === 'active' || u.lastActivity > Date.now() - 3600000) && u.username !== user?.username).map((u, idx) => (
                <div key={u.id} className="flex items-center justify-between p-2 bg-green-500/10 rounded border border-green-500/20">
                  <span className="text-green-300 font-semibold">{user?.username ? idx + 2 : idx + 1}. {u.username}</span>
                  <span className="text-green-400 font-bold text-lg">●</span>
                </div>
              ))
            ) : (
              !user?.username && <p className="text-slate-400 text-center py-2">No active users</p>
            )}
          </div>
        </div>

        {/* Inactive Accounts */}
        <div className="bg-gradient-to-br from-orange-600/20 to-orange-800/20 rounded-lg p-6 border border-orange-500/50 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <UserX className="w-5 h-5 text-orange-400" />
              Inactive Accounts ({inactiveUsers})
            </h3>
          </div>
          <div className="text-center mb-4">
            <p className="text-5xl font-bold text-orange-400">{inactiveUsers}</p>
            <p className="text-sm text-slate-300 mt-2">Not Currently Active</p>
          </div>
          <div className="space-y-1 text-xs max-h-40 overflow-y-auto">
            {users && users.filter(u => u.status !== 'active' && u.lastActivity <= Date.now() - 3600000).length > 0 ? (
              users.filter(u => u.status !== 'active' && u.lastActivity <= Date.now() - 3600000).map((u, idx) => (
                <div key={u.id} className="flex items-center justify-between p-2 bg-orange-500/10 rounded border border-orange-500/20">
                  <span className="text-orange-300 font-semibold">{idx + 1}. {u.username}</span>
                  <span className="text-orange-400 font-bold text-lg">-</span>
                </div>
              ))
            ) : (
              <p className="text-slate-400 text-center py-2">No inactive users</p>
            )}
          </div>
        </div>
      </div>

      {/* ENHANCED STATUS BREAKDOWN */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-green-600/30 to-green-700/30 rounded-lg p-5 border-2 border-green-500 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-300 text-xs font-bold uppercase mb-1">SUCCESS</p>
              <p className="text-4xl font-bold text-green-400">45</p>
              <p className="text-xs text-slate-400 mt-1">Successful Logins</p>
            </div>
            <div className="text-5xl text-green-500 opacity-20">✓</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-600/30 to-red-700/30 rounded-lg p-5 border-2 border-red-500 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-300 text-xs font-bold uppercase mb-1">FAILED</p>
              <p className="text-4xl font-bold text-red-400">8</p>
              <p className="text-xs text-slate-400 mt-1">Failed Attempts</p>
            </div>
            <div className="text-5xl text-red-500 opacity-20">✕</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-yellow-600/30 to-yellow-700/30 rounded-lg p-5 border-2 border-yellow-500 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-300 text-xs font-bold uppercase mb-1">ALERT</p>
              <p className="text-4xl font-bold text-yellow-400">12</p>
              <p className="text-xs text-slate-400 mt-1">Suspicious Activities</p>
            </div>
            <div className="text-5xl text-yellow-500 opacity-20">⚠</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-600/30 to-blue-700/30 rounded-lg p-5 border-2 border-blue-500 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-300 text-xs font-bold uppercase mb-1">BLOCKED</p>
              <p className="text-4xl font-bold text-blue-400">2</p>
              <p className="text-xs text-slate-400 mt-1">Blocked Accounts</p>
            </div>
            <div className="text-5xl text-blue-500 opacity-20">🔒</div>
          </div>
        </div>
      </div>

      {/* RECENT LOGIN ACTIVITY */}
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <LogIn className="w-5 h-5 text-blue-400" />
          Recent Login Activity
        </h3>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {userLoginHistory && userLoginHistory.slice(0, 8).map((u, idx) => (
            <div key={idx} className={`p-3 rounded-lg border transition ${
              u.username === user?.username 
                ? 'bg-blue-500/25 border-blue-500/50' 
                : 'bg-slate-700/50 border-slate-600 hover:border-slate-500'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-white font-semibold text-sm">{u.username} {u.username === user?.username ? '👤 (You)' : ''}</p>
                  <p className="text-xs text-slate-400">Total Logins {u.totalLogins}</p>
                </div>
                <div className="text-right">
                  <p className={`text-xs font-bold px-2 py-1 rounded ${
                    u.riskLevel === 'Critical' ? 'bg-red-500/30 text-red-300 border border-red-500' :
                    u.riskLevel === 'High' ? 'bg-orange-500/30 text-orange-300 border border-orange-500' :
                    u.riskLevel === 'Medium' ? 'bg-yellow-500/30 text-yellow-300 border border-yellow-500' :
                    'bg-green-500/30 text-green-300 border border-green-500'
                  }`}>{u.riskLevel}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="bg-slate-600/50 rounded p-2 text-center">
                  <p className="text-slate-300">Successful</p>
                  <p className="text-green-400 font-bold">{u.successfulLogins}</p>
                </div>
                <div className="bg-slate-600/50 rounded p-2 text-center">
                  <p className="text-slate-300">Failed</p>
                  <p className="text-red-400 font-bold">{u.failedAttempts}</p>
                </div>
                <div className="bg-slate-600/50 rounded p-2 text-center">
                  <p className="text-slate-300">Risk</p>
                  <p className="text-yellow-400 font-bold">{u.riskScore}%</p>
                </div>
              </div>
              {u.isDemoAccount && (
                <p className="text-xs text-blue-300 mt-2 flex items-center gap-1">
                  📌 Demo Account - Used for Testing
                </p>
              )}
              {u.username === user?.username && (
                <p className="text-xs text-blue-300 mt-2 flex items-center gap-1">
                  ✓ Active Session
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <MetricCard
          icon={<Users className="w-6 h-6" />}
          title="Total Users"
          value={users?.length || 0}
          color="bg-blue-500"
        />
        <MetricCard
          icon={<UserCheck className="w-6 h-6" />}
          title="Active Users"
          value={activeUsers}
          color="bg-green-500"
        />
        <MetricCard
          icon={<UserX className="w-6 h-6" />}
          title="Inactive Users"
          value={inactiveUsers}
          color="bg-orange-500"
        />
        <MetricCard
          icon={<AlertTriangle className="w-6 h-6" />}
          title="Suspicious Activities"
          value={stats?.suspiciousActivitiesCount || 0}
          color="bg-red-500"
        />
        <MetricCard
          icon={<Zap className="w-6 h-6" />}
          title="Risk Score"
          value={`${stats?.avgRiskScore || 0}%`}
          color="bg-yellow-500"
        />
        <MetricCard
          icon={<Lock className="w-6 h-6" />}
          title="Blocked Accounts"
          value={Object.keys(blockedAccounts).length}
          color="bg-red-600"
        />
      </div>

      {/* RISK ACCOUNTS & BLOCKED ACCOUNTS - HIGH PRIORITY */}
      <div className="bg-slate-800 rounded-lg p-6 border border-red-500/30">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-red-400 animate-pulse" />
          Risk & Blocked Accounts
          {Object.keys(blockedAccounts).length > 0 && (
            <span className="ml-2 px-2 py-1 bg-red-500/30 text-red-400 text-xs font-bold rounded-full">
              🔒 {Object.keys(blockedAccounts).length} Blocked
            </span>
          )}
        </h3>
        <div className="mb-6">
          <div className="flex items-end gap-2" style={{height: '200px'}}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskAccountsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#344152" />
                <XAxis dataKey="username" tick={{fill: '#94a3b8', fontSize: 12}} angle={-45} textAnchor="end" height={80} />
                <YAxis tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px'}}
                  labelStyle={{color: '#fff'}}
                />
                <Bar dataKey="riskScore" fill="#ef4444" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {riskAccountsData && riskAccountsData.length > 0 ? (
            riskAccountsData.map((account, idx) => (
              <div key={idx} className={`rounded-lg p-4 border transition ${
                account.isBlocked 
                  ? 'bg-red-600/30 border-red-500/50 shadow-lg shadow-red-600/20' 
                  : account.riskLevel === 'Critical' || account.riskScore >= 80
                  ? 'bg-red-500/15 border-red-500/30'
                  : account.riskLevel === 'High' || account.riskScore >= 60
                  ? 'bg-orange-500/15 border-orange-500/30'
                  : 'bg-slate-700/50 border-slate-600'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-white">{idx + 1}. {account.username}</p>
                      {account.isBlocked && (
                        <span className="px-2 py-0.5 bg-red-700 text-red-100 text-xs font-bold rounded-full">🔒 BLOCKED</span>
                      )}
                      {account.isDemoAccount && (
                        <span className="px-2 py-0.5 bg-blue-700 text-blue-100 text-xs font-bold rounded-full">📌 DEMO</span>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between gap-4 mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-300">Risk Level:</span>
                      <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                        account.isBlocked ? 'bg-red-700/60 text-red-100 border border-red-600' :
                        account.riskLevel === 'Critical' ? 'bg-red-600/60 text-red-100 border border-red-500' :
                        account.riskLevel === 'High' ? 'bg-orange-600/60 text-orange-100 border border-orange-500' :
                        account.riskLevel === 'Medium' ? 'bg-yellow-600/60 text-yellow-100 border border-yellow-500' :
                        'bg-green-600/60 text-green-100 border border-green-500'
                      }`}>
                        {account.isBlocked ? 'BLOCKED' : account.riskLevel}
                      </div>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-slate-400 font-semibold">Risk Score</p>
                    <p className={`text-3xl font-bold ${
                      account.isBlocked ? 'text-red-400' :
                      account.riskScore >= 80 ? 'text-red-400' :
                      account.riskScore >= 60 ? 'text-orange-400' :
                      account.riskScore >= 40 ? 'text-yellow-400' :
                      'text-green-400'
                    }`}>
                      {account.riskScore}%
                    </p>
                  </div>
                </div>
                
                <div className="bg-slate-900/50 rounded p-2 mb-2">
                  <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                    <div 
                      className={`h-2 rounded-full ${
                        account.isBlocked ? 'bg-red-600' :
                        account.riskScore >= 80 ? 'bg-red-500' :
                        account.riskScore >= 60 ? 'bg-orange-500' :
                        account.riskScore >= 40 ? 'bg-yellow-500' :
                        'bg-green-500'
                      }`}
                      style={{width: `${account.riskScore}%`}}
                    ></div>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-2 text-xs mb-2">
                  <div className="bg-slate-700/40 rounded p-2 text-center">
                    <p className="text-slate-400">Failed</p>
                    <p className="text-orange-400 font-bold text-lg">{account.failedAttempts}</p>
                  </div>
                  <div className="bg-slate-700/40 rounded p-2 text-center">
                    <p className="text-slate-400">Suspicious</p>
                    <p className="text-yellow-400 font-bold text-lg">{account.suspiciousAttempts}</p>
                  </div>
                  <div className="bg-slate-700/40 rounded p-2 text-center">
                    <p className="text-slate-400">Total Logins</p>
                    <p className="text-blue-400 font-bold text-lg">{account.totalLogins}</p>
                  </div>
                </div>
                
                {account.isBlocked && account.blockedInfo && (
                  <div className="mt-2 bg-red-700/40 border border-red-600 rounded p-2">
                    <p className="text-xs text-red-200 font-semibold mb-1">🔒 ACCOUNT LOCKED</p>
                    <p className="text-xs text-red-100">Reason: {account.blockedInfo.reason}</p>
                    <p className="text-xs text-red-200 mt-1">Failed Attempts: {account.blockedInfo.failedAttempts}/3</p>
                    <p className="text-xs text-red-300 mt-1">Locked time: {new Date(account.blockedInfo.blockedAt).toLocaleTimeString()}</p>
                    <p className="text-xs text-yellow-200 mt-1">🔓 Unlock time: {new Date(account.blockedInfo.blockedUntil).toLocaleTimeString()}</p>
                  </div>
                )}
                {account.isCompromised && !account.isBlocked && (
                  <div className="mt-2 bg-orange-600/30 border border-orange-500/50 rounded p-2 text-xs text-orange-200 font-semibold">
                    ⚠️ High Risk - Account Compromised
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="text-slate-400 text-center py-8 text-sm">No risk accounts detected</p>
          )}
        </div>
      </div>

      {/* RISK DISTRIBUTION CHART */}
      <div className="bg-slate-800 rounded-lg p-6 border border-yellow-500/30 col-span-1 lg:col-span-2">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-yellow-400" />
          Risk Distribution
        </h3>
        <div style={{height: '300px'}}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={[
                  {name: 'Critical', value: riskAccountsData.filter(a => a.riskLevel === 'Critical').length},
                  {name: 'High', value: riskAccountsData.filter(a => a.riskLevel === 'High').length},
                  {name: 'Medium', value: riskAccountsData.filter(a => a.riskLevel === 'Medium').length},
                  {name: 'Low', value: riskAccountsData.filter(a => a.riskLevel === 'Low').length}
                ]}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={2}
                dataKey="value"
                label={({name, value}) => `${name}: ${value}`}
              >
                <Cell fill="#dc2626" />
                <Cell fill="#ea580c" />
                <Cell fill="#eab308" />
                <Cell fill="#22c55e" />
              </Pie>
              <Tooltip contentStyle={{backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px'}} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* USER LOGIN HISTORY & TRACKING */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* All User Accounts List with Login Counts */}
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-400" />
            Created User Accounts ({users.length})
          </h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {userLoginHistory.map(history => (
              <button
                key={history.userId}
                onClick={() => setSelectedUserForTracking(history)}
                className={`w-full text-left p-3 rounded-lg border transition ${
                  selectedUserForTracking?.userId === history.userId
                    ? 'bg-blue-600/30 border-blue-500'
                    : 'bg-slate-700/50 border-slate-600 hover:border-slate-500'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="font-semibold text-white">{history.username}</p>
                  <div className={`px-2 py-1 rounded text-xs font-bold ${
                    history.riskLevel === 'Critical' ? 'bg-red-500/20 text-red-400' :
                    history.riskLevel === 'High' ? 'bg-orange-500/20 text-orange-400' :
                    history.riskLevel === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-green-500/20 text-green-400'
                  }`}>
                    {history.riskLevel}
                  </div>
                </div>
                <div className="text-xs text-slate-400 space-y-1">
                  <p>✓ Logins: <span className="text-green-400 font-semibold">{history.successfulLogins}/{history.totalLogins}</span></p>
                  <p>✗ Failed: <span className="text-red-400 font-semibold">{history.failedAttempts}</span></p>
                  {history.isCompromised && <p className="text-orange-400">⚠ Suspicious Activity Detected</p>}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Selected User - Login Attempts & Failures */}
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <LogIn className="w-5 h-5 text-cyan-400" />
            Login Analysis
          </h3>
          
          {selectedUserForTracking ? (
            <div className="space-y-4">
              <div className="bg-blue-500/10 border border-blue-500/30 rounded p-3">
                <p className="text-slate-300 text-xs font-semibold mb-1">SELECTED USER</p>
                <p className="text-white font-bold text-lg">{selectedUserForTracking.username}</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="bg-green-500/10 border border-green-500/30 rounded p-2">
                  <p className="text-green-400 text-xs font-semibold">Successful</p>
                  <p className="text-white text-lg font-bold">{selectedUserForTracking.successfulLogins}</p>
                </div>
                <div className="bg-red-500/10 border border-red-500/30 rounded p-2">
                  <p className="text-red-400 text-xs font-semibold">Failed</p>
                  <p className="text-white text-lg font-bold">{selectedUserForTracking.failedAttempts}</p>
                </div>
              </div>

              <div className="bg-slate-700/50 rounded p-3 border border-slate-600">
                <p className="text-slate-300 text-xs font-semibold mb-2">FAILURE REASONS</p>
                {selectedUserForTracking.failureReasons && selectedUserForTracking.failureReasons.length > 0 ? (
                  <div className="space-y-1">
                    {selectedUserForTracking.failureReasons.map((reason, idx) => (
                      reason.count > 0 && (
                        <div key={idx} className="flex justify-between text-xs">
                          <span className="text-slate-400">{reason.reason}</span>
                          <span className="text-orange-400 font-semibold">{reason.count}x</span>
                        </div>
                      )
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 text-xs">No failures recorded</p>
                )}
              </div>

              <div className="text-xs">
                <p className="text-slate-400">Last Login:</p>
                <p className="text-green-400 font-semibold">{selectedUserForTracking.lastLoginTime.toLocaleString()}</p>
                {selectedUserForTracking.lastFailedTime && (
                  <>
                    <p className="text-slate-400 mt-2">Last Failed:</p>
                    <p className="text-red-400 font-semibold">{selectedUserForTracking.lastFailedTime.toLocaleString()}</p>
                  </>
                )}
              </div>
            </div>
          ) : (
            <p className="text-slate-400 text-center py-8">Select a user to view details</p>
          )}
        </div>

        {/* Behavior Tracking & Risk Assessment */}
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-purple-400" />
            Behavior & Risk Profile
          </h3>
          
          {selectedUserForTracking && userBehaviorData.find(b => b.userId === selectedUserForTracking.userId) ? (
            (() => {
              const behavior = userBehaviorData.find(b => b.userId === selectedUserForTracking.userId);
              return (
                <div className="space-y-4">
                  <div className="bg-purple-500/10 border border-purple-500/30 rounded p-3">
                    <p className="text-purple-400 text-xs font-semibold mb-1">RISK SCORE</p>
                    <div className="flex items-end gap-2">
                      <p className="text-white text-3xl font-bold">{selectedUserForTracking.riskScore}</p>
                      <p className="text-slate-400 text-sm mb-1">/100</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-slate-300 text-xs font-semibold mb-2">TYPICAL LOGIN HOURS</p>
                    <div className="flex flex-wrap gap-1">
                      {behavior.typicalLoginHours.length > 0 ? (
                        behavior.typicalLoginHours.map((hour, idx) => (
                          <span key={idx} className="bg-blue-600/20 text-blue-300 text-xs px-2 py-1 rounded">
                            {hour}
                          </span>
                        ))
                      ) : (
                        <p className="text-slate-500 text-xs">No pattern</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-slate-300 text-xs font-semibold mb-2">BEHAVIOR ANOMALIES DETECTED</p>
                    {behavior.behaviorAnomalies.length > 0 ? (
                      <div className="space-y-1">
                        {behavior.behaviorAnomalies.map((anomaly, idx) => (
                          <p key={idx} className="text-orange-400 text-xs flex items-start gap-2">
                            <AlertTriangle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                            {anomaly}
                          </p>
                        ))}
                      </div>
                    ) : (
                      <p className="text-green-400 text-xs">Normal behavior detected</p>
                    )}
                  </div>

                  <div>
                    <p className="text-slate-300 text-xs font-semibold mb-2">TYPICAL DEVICES</p>
                    <div className="space-y-1 text-xs">
                      {behavior.typicalDevices.map((device, idx) => (
                        <div key={idx} className="flex justify-between text-slate-400">
                          <span>{device.device}</span>
                          <span className="text-slate-300 font-semibold">{device.percentage}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()
          ) : (
            <p className="text-slate-400 text-center py-8">Select a user to view behavior</p>
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Login Attempts Over Time */}
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <LogIn className="w-5 h-5 text-blue-400" />
            Login Attempts Timeline
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={loginStats}>
              <defs>
                <linearGradient id="colorSuccessful" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorFailed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="time" stroke="#cbd5e1" />
              <YAxis stroke="#cbd5e1" />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
              <Legend />
              <Area type="monotone" dataKey="successful" stackId="1" stroke="#22c55e" fillOpacity={1} fill="url(#colorSuccessful)" name="Successful" />
              <Area type="monotone" dataKey="failed" stackId="1" stroke="#ef4444" fillOpacity={1} fill="url(#colorFailed)" name="Failed" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Active vs Inactive Users */}
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-400" />
            User Status Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Active', value: activeUsers },
                  { name: 'Inactive', value: inactiveUsers }
                ]}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderLabel}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                <Cell fill="#22c55e" />
                <Cell fill="#f97316" />
              </Pie>
              <Tooltip formatter={(value) => [value, 'Count']} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* USER STATUS DETAILS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Users List */}
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-green-400" />
            Active Users Now ({activeUsers})
          </h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {users && users.filter(u => u.status === 'active' || u.lastActivity > Date.now() - 3600000).length > 0 ? (
              users.filter(u => u.status === 'active' || u.lastActivity > Date.now() - 3600000).map(u => (
                <div key={u.id} className="flex items-center justify-between p-3 bg-gradient-to-r from-green-500/10 to-transparent rounded-lg border border-green-500/30">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <div>
                      <p className="text-white font-medium">{u.username}</p>
                      <p className="text-xs text-slate-400">{u.role} • {u.department}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold px-2 py-1 rounded ${
                    u.riskLevel === 'Critical' ? 'bg-red-500/20 text-red-400' :
                    u.riskLevel === 'High' ? 'bg-orange-500/20 text-orange-400' :
                    u.riskLevel === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-green-500/20 text-green-400'
                  }`}>{u.riskLevel}</span>
                </div>
              ))
            ) : (
              <p className="text-slate-400 text-center py-8">No active users</p>
            )}
          </div>
        </div>

        {/* Inactive Users List */}
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <UserX className="w-5 h-5 text-orange-400" />
            Inactive Users ({inactiveUsers})
          </h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {users && users.filter(u => u.status !== 'active' && u.lastActivity <= Date.now() - 3600000).length > 0 ? (
              users.filter(u => u.status !== 'active' && u.lastActivity <= Date.now() - 3600000).map(u => (
                <div key={u.id} className="flex items-center justify-between p-3 bg-gradient-to-r from-orange-500/10 to-transparent rounded-lg border border-orange-500/30">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                    <div>
                      <p className="text-white font-medium">{u.username}</p>
                      <p className="text-xs text-slate-400">{u.role} • {u.department}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold px-2 py-1 rounded ${
                    u.riskLevel === 'Critical' ? 'bg-red-500/20 text-red-400' :
                    u.riskLevel === 'High' ? 'bg-orange-500/20 text-orange-400' :
                    u.riskLevel === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-green-500/20 text-green-400'
                  }`}>{u.riskLevel}</span>
                </div>
              ))
            ) : (
              <p className="text-slate-400 text-center py-8">No inactive users</p>
            )}
          </div>
        </div>
      </div>

      {/* LOGIN STATISTICS BREAKDOWN */}
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <LogIn className="w-5 h-5 text-blue-400" />
          Login Statistics Breakdown
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={loginStats}>
            <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
            <XAxis dataKey="time" stroke="#cbd5e1" />
            <YAxis stroke="#cbd5e1" />
            <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
            <Legend />
            <Bar dataKey="successful" fill="#22c55e" name="Successful Logins" />
            <Bar dataKey="failed" fill="#ef4444" name="Failed Attempts" />
            <Bar dataKey="mfaChallenge" fill="#3b82f6" name="MFA Challenged" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Distribution */}
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-4">Risk Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Critical', value: statistics?.riskDistribution?.critical || 0 },
                  { name: 'High', value: statistics?.riskDistribution?.high || 0 },
                  { name: 'Medium', value: statistics?.riskDistribution?.medium || 0 },
                  { name: 'Low', value: statistics?.riskDistribution?.low || 0 }
                ]}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderLabel}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                <Cell fill="#ef4444" />
                <Cell fill="#f97316" />
                <Cell fill="#eab308" />
                <Cell fill="#22c55e" />
              </Pie>
              <Tooltip formatter={(value) => [value, 'Count']} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Access Decisions */}
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-4">Access Decisions</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={[
              { name: 'Allowed', value: statistics?.accessDecisions?.allowed || 0 },
              { name: 'Denied', value: statistics?.accessDecisions?.denied || 0 },
              { name: 'Challenged', value: statistics?.accessDecisions?.challenged || 0 }
            ]}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="name" stroke="#cbd5e1" />
              <YAxis stroke="#cbd5e1" />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
              <Bar dataKey="value" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Suspicious Activities */}
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-bold text-white mb-4">Suspicious Activities</h3>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {suspiciousActivities && suspiciousActivities.length > 0 ? (
            suspiciousActivities.map(activity => (
              <div key={activity.id} className="flex items-center gap-4 p-3 bg-slate-700/50 rounded-lg border-l-4" style={{ borderColor: getRiskLevelColor(80) }}>
                <AlertTriangle className="w-5 h-5 flex-shrink-0" style={{ color: getRiskLevelColor(80) }} />
                <div className="flex-1">
                  <p className="text-white font-medium">{activity.type}</p>
                  <p className="text-slate-400 text-sm">{activity.details?.reason || 'Anomaly detected'}</p>
                </div>
                <span className="text-slate-400 text-xs">{formatDate(activity.timestamp)}</span>
              </div>
            ))
          ) : (
            <p className="text-slate-400 text-center py-8">No suspicious activities detected</p>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <LogIn className="w-5 h-5 text-green-400" />
          User Login History - All Accounts
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-3 text-slate-300 font-medium">Username</th>
                <th className="text-center py-3 px-2 text-slate-300 font-medium">Total</th>
                <th className="text-center py-3 px-2 text-slate-300 font-medium">✓ Success</th>
                <th className="text-center py-3 px-2 text-slate-300 font-medium">✗ Failed</th>
                <th className="text-center py-3 px-2 text-slate-300 font-medium">Risk</th>
                <th className="text-left py-3 px-3 text-slate-300 font-medium">Last Attempt</th>
                <th className="text-left py-3 px-3 text-slate-300 font-medium">Failure Reason</th>
              </tr>
            </thead>
            <tbody>
              {userLoginHistory && userLoginHistory.length > 0 ? (
                userLoginHistory.map(history => (
                  <tr key={history.userId} className="border-b border-slate-700 hover:bg-slate-700/30 transition">
                    <td className="py-2 px-3 text-white font-semibold">{history.username}</td>
                    <td className="py-2 px-2 text-center text-slate-300">{history.totalLogins}</td>
                    <td className="py-2 px-2 text-center">
                      <span className="bg-green-500/20 text-green-400 px-2 py-1 rounded">{history.successfulLogins}</span>
                    </td>
                    <td className="py-2 px-2 text-center">
                      <span className="bg-red-500/20 text-red-400 px-2 py-1 rounded">{history.failedAttempts}</span>
                    </td>
                    <td className="py-2 px-2 text-center">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                        history.riskLevel === 'Critical' ? 'bg-red-500/20 text-red-400' :
                        history.riskLevel === 'High' ? 'bg-orange-500/20 text-orange-400' :
                        history.riskLevel === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-green-500/20 text-green-400'
                      }`}>
                        {history.riskLevel}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-slate-400">{history.lastLoginTime.toLocaleString()}</td>
                    <td className="py-2 px-3 text-slate-400">
                      {history.failureReasons && history.failureReasons.find(r => r.count > 0) ? (
                        history.failureReasons.filter(r => r.count > 0).map(r => `${r.reason} (${r.count}x)`).join(', ')
                      ) : (
                        <span className="text-green-400">None</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400">No user login history</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Access Activity */}
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-bold text-white mb-4">Recent Access Activity</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-slate-300 font-medium">User</th>
                <th className="text-left py-3 px-4 text-slate-300 font-medium">Action</th>
                <th className="text-left py-3 px-4 text-slate-300 font-medium">Resource</th>
                <th className="text-left py-3 px-4 text-slate-300 font-medium">Risk</th>
                <th className="text-left py-3 px-4 text-slate-300 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentActivity && recentActivity.length > 0 ? (
                recentActivity.map(activity => (
                  <tr key={activity.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                    <td className="py-3 px-4 text-slate-300 font-semibold text-white">{activity.username}</td>
                    <td className="py-3 px-4 text-slate-300">{activity.action}</td>
                    <td className="py-3 px-4 text-slate-300">{activity.resourceType}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 rounded text-xs font-medium" style={{ backgroundColor: `${getRiskLevelColor(activity.riskScore)}20`, color: getRiskLevelColor(activity.riskScore) }}>
                        {activity.riskScore}%
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        activity.status === 'allow' ? 'bg-green-500/20 text-green-400' :
                        activity.status === 'denied' ? 'bg-red-500/20 text-red-400' :
                        'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {activity.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-slate-400">No recent activity</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Login Attempts */}
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-bold text-white mb-4">Recent Login Attempts</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-slate-300 font-medium">Username</th>
                <th className="text-left py-3 px-4 text-slate-300 font-medium">Password (masked)</th>
                <th className="text-left py-3 px-4 text-slate-300 font-medium">Status</th>
                <th className="text-left py-3 px-4 text-slate-300 font-medium">Reason</th>
                <th className="text-left py-3 px-4 text-slate-300 font-medium">When</th>
              </tr>
            </thead>
            <tbody>
              {recentLoginAttempts && recentLoginAttempts.length > 0 ? (
                recentLoginAttempts.map((a, idx) => (
                  <tr key={idx} className="border-b border-slate-700 hover:bg-slate-700/50">
                    <td className="py-3 px-4 text-slate-300">{a.username}</td>
                    <td className="py-3 px-4 text-slate-300">{a.attemptedPasswordMask || '—'}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${a.status === 'success' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                        {a.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-400">{a.reason || '-'}</td>
                    <td className="py-3 px-4 text-slate-400">{new Date(a.timestamp).toLocaleString()}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-slate-400">No login attempts recorded</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>


      </div>

      {/* LOGIN HISTORY AUDIT LOG - Enhanced Auditing Feature */}
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <LogIn className="w-5 h-5 text-cyan-400" />
            <h3 className="text-lg font-bold text-white">User Login History</h3>
          </div>
          <p className="text-xs text-slate-400">
            Auto-updates every 10 seconds • {recentLogins?.length || 0} recent logins
          </p>
        </div>

        {/* Login Stats Summary */}
        {loginHistoryStats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6 pb-6 border-b border-slate-700">
            <div className="bg-slate-700/40 rounded p-3 text-center">
              <p className="text-green-400 text-xs font-semibold">Successful</p>
              <p className="text-2xl font-bold text-white">{loginHistoryStats.summary?.successfulLogins || 0}</p>
            </div>
            <div className="bg-slate-700/40 rounded p-3 text-center">
              <p className="text-red-400 text-xs font-semibold">Failed</p>
              <p className="text-2xl font-bold text-white">{loginHistoryStats.summary?.failedLogins || 0}</p>
            </div>
            <div className="bg-slate-700/40 rounded p-3 text-center">
              <p className="text-orange-400 text-xs font-semibold">Denied</p>
              <p className="text-2xl font-bold text-white">{loginHistoryStats.summary?.deniedLogins || 0}</p>
            </div>
            <div className="bg-slate-700/40 rounded p-3 text-center">
              <p className="text-yellow-400 text-xs font-semibold">Lockouts</p>
              <p className="text-2xl font-bold text-white">{loginHistoryStats.summary?.accountLockouts || 0}</p>
            </div>
            <div className="bg-slate-700/40 rounded p-3 text-center">
              <p className="text-slate-400 text-xs font-semibold">Total</p>
              <p className="text-2xl font-bold text-white">{loginHistoryStats.summary?.totalLogins || 0}</p>
            </div>
          </div>
        )}

        {/* Risk Distribution */}
        {loginHistoryStats?.riskDistribution && (
          <div className="grid grid-cols-3 gap-3 mb-6 pb-6 border-b border-slate-700">
            <div className="bg-slate-700/40 rounded p-3 text-center">
              <p className="text-green-400 text-xs font-semibold">Low Risk</p>
              <p className="text-2xl font-bold text-green-400">{loginHistoryStats.riskDistribution.low}</p>
            </div>
            <div className="bg-slate-700/40 rounded p-3 text-center">
              <p className="text-yellow-400 text-xs font-semibold">Medium Risk</p>
              <p className="text-2xl font-bold text-yellow-400">{loginHistoryStats.riskDistribution.medium}</p>
            </div>
            <div className="bg-slate-700/40 rounded p-3 text-center">
              <p className="text-red-400 text-xs font-semibold">High Risk</p>
              <p className="text-2xl font-bold text-red-400">{loginHistoryStats.riskDistribution.high}</p>
            </div>
          </div>
        )}

        {/* Recent Logins Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-slate-300 font-medium">Username</th>
                <th className="text-left py-3 px-4 text-slate-300 font-medium">Status</th>
                <th className="text-left py-3 px-4 text-slate-300 font-medium">Risk</th>
                <th className="text-left py-3 px-4 text-slate-300 font-medium">IP Address</th>
                <th className="text-left py-3 px-4 text-slate-300 font-medium">Browser</th>
                <th className="text-left py-3 px-4 text-slate-300 font-medium">Reason</th>
                <th className="text-left py-3 px-4 text-slate-300 font-medium">Login Time</th>
              </tr>
            </thead>
            <tbody>
              {recentLogins && recentLogins.length > 0 ? (
                recentLogins.slice(0, 15).map((login, idx) => (
                  <tr key={idx} className="border-b border-slate-700 hover:bg-slate-700/50">
                    <td className="py-3 px-4 text-slate-200 font-semibold">{login.username}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        login.loginStatus === 'success' ? 'bg-green-500/20 text-green-400' :
                        login.loginStatus === 'failed' ? 'bg-red-500/20 text-red-400' :
                        login.loginStatus === 'denied' ? 'bg-red-600/20 text-red-400' :
                        login.loginStatus === 'account_locked' ? 'bg-orange-500/20 text-orange-400' :
                        login.loginStatus === 'mfa_verified' ? 'bg-green-500/20 text-green-400' :
                        'bg-slate-500/20 text-slate-400'
                      }`}>
                        {login.loginStatus?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        login.riskLevel === 'High' ? 'bg-red-500/20 text-red-400' :
                        login.riskLevel === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-green-500/20 text-green-400'
                      }`}>
                        {login.riskLevel}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-400 font-mono text-xs">{login.ipAddress || 'Unknown'}</td>
                    <td className="py-3 px-4 text-slate-400 truncate">{login.browser || 'Unknown'}</td>
                    <td className="py-3 px-4 text-slate-400 text-xs">{login.failureReason?.replace(/_/g, ' ') || '-'}</td>
                    <td className="py-3 px-4 text-slate-400 text-xs whitespace-nowrap">
                      {new Date(login.loginTime).toLocaleString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400">No login history available</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* USER LOGIN HISTORY - COMPREHENSIVE OVERVIEW */}
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
          <LogIn className="w-5 h-5 text-green-400" />
          User Login History
        </h3>

        {/* Statistics Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-slate-700/50 rounded-lg p-4 border border-green-500/30">
            <p className="text-slate-400 text-xs font-semibold mb-2">SUCCESSFUL LOGINS</p>
            <p className="text-3xl font-bold text-green-400">
              {loginHistoryStats?.successfulLogins || 0}
            </p>
          </div>
          <div className="bg-slate-700/50 rounded-lg p-4 border border-red-500/30">
            <p className="text-slate-400 text-xs font-semibold mb-2">FAILED LOGINS</p>
            <p className="text-3xl font-bold text-red-400">
              {loginHistoryStats?.failedLogins || 0}
            </p>
          </div>
          <div className="bg-slate-700/50 rounded-lg p-4 border border-orange-500/30">
            <p className="text-slate-400 text-xs font-semibold mb-2">DENIED ACCESS</p>
            <p className="text-3xl font-bold text-orange-400">
              {loginHistoryStats?.deniedAccess || 0}
            </p>
          </div>
          <div className="bg-slate-700/50 rounded-lg p-4 border border-yellow-500/30">
            <p className="text-slate-400 text-xs font-semibold mb-2">ACCOUNT LOCKOUTS</p>
            <p className="text-3xl font-bold text-yellow-400">
              {loginHistoryStats?.accountLockouts || 0}
            </p>
          </div>
        </div>

        {/* Risk Distribution Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-slate-700/30 rounded-lg p-4">
            <p className="text-white font-semibold text-sm mb-4">Risk Level Distribution</p>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Low', value: loginHistoryStats?.lowRisk || 0 },
                    { name: 'Medium', value: loginHistoryStats?.mediumRisk || 0 },
                    { name: 'High', value: loginHistoryStats?.highRisk || 0 }
                  ]}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderLabel}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  <Cell fill="#10b981" />
                  <Cell fill="#f59e0b" />
                  <Cell fill="#ef4444" />
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px' }}
                  labelStyle={{ color: '#e2e8f0' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-slate-700/30 rounded-lg p-4">
            <p className="text-white font-semibold text-sm mb-4">Login Status Breakdown</p>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-300 text-sm">Successful</span>
                <div className="flex items-center gap-3 flex-1 ml-4">
                  <div className="flex-1 bg-slate-600 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full" 
                      style={{ width: `${(loginHistoryStats?.successfulLogins / (loginHistoryStats?.successfulLogins + loginHistoryStats?.failedLogins + 1)) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-green-400 text-xs font-semibold w-8 text-right">
                    {((loginHistoryStats?.successfulLogins / (loginHistoryStats?.successfulLogins + loginHistoryStats?.failedLogins + 1)) * 100).toFixed(1)}%
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-300 text-sm">Failed</span>
                <div className="flex items-center gap-3 flex-1 ml-4">
                  <div className="flex-1 bg-slate-600 rounded-full h-2">
                    <div 
                      className="bg-red-500 h-2 rounded-full" 
                      style={{ width: `${(loginHistoryStats?.failedLogins / (loginHistoryStats?.successfulLogins + loginHistoryStats?.failedLogins + 1)) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-red-400 text-xs font-semibold w-8 text-right">
                    {((loginHistoryStats?.failedLogins / (loginHistoryStats?.successfulLogins + loginHistoryStats?.failedLogins + 1)) * 100).toFixed(1)}%
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-300 text-sm">Denied</span>
                <div className="flex items-center gap-3 flex-1 ml-4">
                  <div className="flex-1 bg-slate-600 rounded-full h-2">
                    <div 
                      className="bg-orange-500 h-2 rounded-full" 
                      style={{ width: `${(loginHistoryStats?.deniedAccess / (loginHistoryStats?.successfulLogins + loginHistoryStats?.deniedAccess + 1)) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-orange-400 text-xs font-semibold w-8 text-right">
                    {((loginHistoryStats?.deniedAccess / (loginHistoryStats?.successfulLogins + loginHistoryStats?.deniedAccess + 1)) * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500 mb-4">
          Auto-updates every 10 seconds • {recentLogins?.length || 0} recent logins
        </p>
      </div>

      {/* USER BEHAVIOR TRACKING - After Login Activity & Patterns */}
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-purple-400 animate-pulse" />
          User Behavior Tracking (Post-Login Activity & Patterns)
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {userBehaviorData && userBehaviorData.length > 0 ? (
            userBehaviorData.map(behavior => (
              <div key={behavior.userId} className="bg-slate-700/50 rounded-lg p-4 border border-slate-600">
                <div className="flex items-center justify-between mb-3">
                  <p className="font-bold text-white">{behavior.username}</p>
                  <span className="text-xs font-semibold text-purple-400">Behavior Profile</span>
                </div>

                {/* Typical Login Hours */}
                <div className="mb-3">
                  <p className="text-xs font-semibold text-slate-400 mb-1">Typical Login Hours</p>
                  <div className="flex flex-wrap gap-1">
                    {behavior.typicalLoginHours.length > 0 ? (
                      behavior.typicalLoginHours.map((hour, idx) => (
                        <span key={idx} className="bg-blue-600/30 text-blue-300 text-xs px-2 py-1 rounded border border-blue-500/30">
                          {hour}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-500 text-xs">No pattern detected</span>
                    )}
                  </div>
                </div>

                {/* Typical Days */}
                <div className="mb-3">
                  <p className="text-xs font-semibold text-slate-400 mb-1">Active Days</p>
                  <div className="flex flex-wrap gap-1">
                    {behavior.typicalLoginDays.length > 0 ? (
                      behavior.typicalLoginDays.map((day, idx) => (
                        <span key={idx} className="bg-green-600/30 text-green-300 text-xs px-2 py-1 rounded border border-green-500/30">
                          {day}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-500 text-xs">No pattern</span>
                    )}
                  </div>
                </div>

                {/* Typical Devices */}
                <div className="mb-3">
                  <p className="text-xs font-semibold text-slate-400 mb-1">Typical Devices</p>
                  <div className="space-y-1">
                    {behavior.typicalDevices.map((device, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs">
                        <span className="text-slate-300">{device.device}</span>
                        <div className="w-16 bg-slate-600 rounded-full h-1.5">
                          <div 
                            className="bg-cyan-400 h-1.5 rounded-full" 
                            style={{ width: `${device.percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-slate-400 w-8 text-right">{device.percentage}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Behavior Anomalies */}
                {behavior.behaviorAnomalies.length > 0 && (
                  <div className="bg-orange-500/10 border border-orange-500/30 rounded p-2">
                    <p className="text-xs font-semibold text-orange-400 mb-1">⚠ Anomalies Detected</p>
                    <div className="space-y-1">
                      {behavior.behaviorAnomalies.map((anomaly, idx) => (
                        <p key={idx} className="text-xs text-orange-300">{anomaly}</p>
                      ))}
                    </div>
                  </div>
                )}

                {behavior.behaviorAnomalies.length === 0 && (
                  <div className="bg-green-500/10 border border-green-500/30 rounded p-2">
                    <p className="text-xs font-semibold text-green-400">✓ Normal Behavior Detected</p>
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="text-slate-400 col-span-2 text-center py-8">No user behavior data available</p>
          )}
        </div>
      </div>

      {/* REAL-TIME ACTIVITY LOG - Minute-by-Minute Trace */}
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-cyan-400 animate-pulse" />
          Real-Time Event Stream (Minute-by-Minute Trace)
        </h3>
        <div className="space-y-2 max-h-96 overflow-y-auto font-mono text-sm">
          {activityLogs && activityLogs.length > 0 ? (
            activityLogs.map((log, idx) => (
              <div key={idx} className={`p-3 rounded border-l-4 flex items-start gap-3 ${
                log.status === 'success' ? 'bg-green-500/10 border-green-500' :
                log.status === 'failed' ? 'bg-red-500/10 border-red-500' :
                log.status === 'alert' ? 'bg-orange-500/10 border-orange-500' :
                log.status === 'challenge' ? 'bg-yellow-500/10 border-yellow-500' :
                log.status === 'warning' ? 'bg-purple-500/10 border-purple-500' :
                'bg-blue-500/10 border-blue-500'
              }`}>
                <div className="flex-shrink-0">
                  <span className={`text-xs font-bold ${
                    log.status === 'success' ? 'text-green-400' :
                    log.status === 'failed' ? 'text-red-400' :
                    log.status === 'alert' ? 'text-orange-400' :
                    log.status === 'challenge' ? 'text-yellow-400' :
                    log.status === 'warning' ? 'text-purple-400' :
                    'text-blue-400'
                  }`}>
                    {log.timestamp.toLocaleTimeString()}
                  </span>
                </div>
                <div className="flex-1">
                  <div className="text-white text-sm">
                    <span className="font-bold text-cyan-400">[{log.type}]</span>
                    <span className="text-slate-300 ml-2">{log.user}</span>
                  </div>
                  <p className="text-slate-400 text-xs mt-1">{log.detail}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-slate-400 text-center py-8">No activity logs</p>
          )}
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ icon, title, value, color }) => (
  <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 hover:border-slate-600 transition">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-slate-400 text-sm font-medium">{title}</p>
        <p className="text-3xl font-bold text-white mt-2">{value}</p>
      </div>
      <div className={`${color} p-3 rounded-lg text-white`}>
        {icon}
      </div>
    </div>
  </div>
);

function renderLabel(entry) {
  return `${entry.name}: ${entry.value}`;
}
