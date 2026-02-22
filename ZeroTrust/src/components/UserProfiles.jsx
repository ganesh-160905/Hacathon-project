import React, { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import { Shield, TrendingUp, AlertCircle, Wifi, Activity, LogIn, LogOut, Lock, AlertTriangle, Users, Clock, MapPin, Smartphone, Eye } from 'lucide-react';

export const UserProfiles = () => {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [riskTimeline, setRiskTimeline] = useState([]);
  const [userActivityLog, setUserActivityLog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdateTime, setLastUpdateTime] = useState(new Date());
  const [userStats, setUserStats] = useState({});
  const [userDetailData, setUserDetailData] = useState(null);
  const [deviceData, setDeviceData] = useState([]);
  const [locationData, setLocationData] = useState([]);

  useEffect(() => {
    fetchUsers();
    // Real-time updates every minute
    const interval = setInterval(fetchUsers, 60000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedUser) {
      fetchUserProfile();
      const interval = setInterval(() => fetchUserProfile(), 60000);
      return () => clearInterval(interval);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedUser]);

  const fetchUsers = async () => {
    try {
      const response = await dashboardAPI.getUsers();
      const usersList = response.data.users || [];
      setUsers(usersList);
      setLastUpdateTime(new Date());
      
      if (usersList.length > 0 && !selectedUser) {
        setSelectedUser(usersList[0]);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserProfile = async () => {
    try {
      const [profileResponse, timelineResponse] = await Promise.all([
        dashboardAPI.getBehaviorProfile(selectedUser.id),
        dashboardAPI.getRiskTimeline(selectedUser.id, 7)
      ]);

      setRiskTimeline(timelineResponse.data.timeline);
      
      // Generate activity logs
      const logs = generateUserActivityLogs();
      setUserActivityLog(logs);
      
      // Calculate user stats
      const stats = calculateUserStats(logs, profileResponse.data.profile);
      setUserStats(stats);
      
      // Generate detailed user data
      const detail = generateUserDetailData();
      setUserDetailData(detail);
      
      // Generate device data
      const devices = generateDeviceData();
      setDeviceData(devices);
      
      // Generate location data
      const locations = generateLocationData();
      setLocationData(locations);
    } catch (error) {
      console.error('Failed to fetch user profile:', error);
    }
  };

  const generateUserActivityLogs = () => {
    const activities = [
      { timestamp: new Date(Date.now()), type: 'LOGIN', status: 'success', detail: 'Login successful from Chrome on Windows 11', ipAddress: '192.168.1.101', location: 'Office' },
      { timestamp: new Date(Date.now() - 50000), type: 'ACCESS', status: 'success', detail: 'Accessed /api/resources', ipAddress: '192.168.1.101', location: 'Office' },
      { timestamp: new Date(Date.now() - 100000), type: 'DOWNLOAD', status: 'success', detail: 'Downloaded file: report_2026.pdf (2.5 MB)', ipAddress: '192.168.1.101', location: 'Office' },
      { timestamp: new Date(Date.now() - 150000), type: 'MFA_VERIFY', status: 'success', detail: 'MFA verification completed', ipAddress: '192.168.1.101', location: 'Office' },
      { timestamp: new Date(Date.now() - 200000), type: 'ACCESS', status: 'denied', detail: 'Attempted access to /admin/settings - insufficient privileges', ipAddress: '192.168.1.101', location: 'Office' },
      { timestamp: new Date(Date.now() - 250000), type: 'PASSWORD_CHANGE', status: 'success', detail: 'Password changed successfully', ipAddress: '192.168.1.101', location: 'Office' },
      { timestamp: new Date(Date.now() - 300000), type: 'DEVICE_TRUST', status: 'success', detail: 'Device marked as trusted', ipAddress: '192.168.1.101', location: 'Office' },
    ];
    return activities.sort((a, b) => b.timestamp - a.timestamp);
  };

  const calculateUserStats = (logs, profile) => {
    return {
      totalLogins: logs.filter(l => l.type === 'LOGIN').length,
      failedAttempts: logs.filter(l => l.status === 'denied').length,
      successfulActions: logs.filter(l => l.status === 'success').length,
      avgSessionDuration: profile?.avgSessionDuration || '45 min',
      lastActivity: logs.length > 0 ? logs[0].timestamp : null
    };
  };

  const generateUserDetailData = () => {
    const now = new Date();
    return {
      accountCreated: new Date(now.getTime() - 24 * 60 * 60000 * Math.random() * 365),
      lastPasswordChange: new Date(now.getTime() - Math.random() * 7 * 24 * 60 * 60000),
      accountStatus: Math.random() > 0.15 ? 'Active' : 'Suspended',
      mfaEnabled: Math.random() > 0.2,
      totalSessions: Math.floor(Math.random() * 100) + 10,
      suspiciousActivities: Math.floor(Math.random() * 10),
      authenticatedDevices: Math.floor(Math.random() * 8) + 1,
      loginLocations: Math.floor(Math.random() * 5) + 1,
      avgLoginTime: Math.floor(Math.random() * 30) + 10 + ' min'
    };
  };

  const generateDeviceData = () => {
    const devices = ['Chrome on Windows', 'Firefox on MacOS', 'Safari on iOS', 'Chrome Mobile', 'Edge Browser'];
    return devices.slice(0, Math.floor(Math.random() * 3) + 2).map((device) => ({
      device,
      logins: Math.floor(Math.random() * 50) + 5,
      lastUsed: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60000),
      percentage: Math.floor(Math.random() * 40) + 10
    }));
  };

  const generateLocationData = () => {
    const locations = ['Office', 'Home', 'Remote', 'Coffee Shop', 'Airport'];
    return locations.slice(0, Math.floor(Math.random() * 3) + 2).map((location) => ({
      name: location,
      value: Math.floor(Math.random() * 50) + 10,
      logins: Math.floor(Math.random() * 100) + 5
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">User Profiles & UEBA</h2>
          <p className="text-slate-400">User & Entity Behavior Analytics with real-time activity tracking</p>
        </div>
        <div className="text-right text-sm">
          <p className="text-slate-400">Last Updated: {lastUpdateTime.toLocaleTimeString()}</p>
          <p className="flex items-center gap-1 justify-end text-green-400">
            <Wifi className="w-4 h-4 animate-pulse" /> Live Tracking
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Users List */}
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-4">Users List</h3>
          
          {loading ? (
            <p className="text-slate-400 text-center py-8">Loading users...</p>
          ) : (
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {users.map(user => (
                <button
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className={`w-full p-3 rounded-lg text-left transition ${
                    selectedUser?.id === user.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{user.username}</p>
                      <p className="text-xs opacity-75">{user.role} • {user.department}</p>
                      <p className="text-xs opacity-50 mt-1">
                        {user.status === 'active' ? (
                          <span className="flex items-center gap-1 text-green-400"><Wifi className="w-3 h-3" /> Online</span>
                        ) : (
                          <span className="text-slate-400">Offline</span>
                        )}
                      </p>
                    </div>
                    <span className={`text-xs font-medium px-2 py-1 rounded ${
                      user.riskLevel === 'Critical' ? 'bg-red-500/20 text-red-400' :
                      user.riskLevel === 'High' ? 'bg-orange-500/20 text-orange-400' :
                      user.riskLevel === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-green-500/20 text-green-400'
                    }`}>
                      {user.riskLevel}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* User Details */}
        <div className="lg:col-span-2 space-y-6">
          {selectedUser && (
            <>
              {/* User Stats */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                <StatCard 
                  icon={<LogIn className="w-4 h-4" />} 
                  label="Total Logins" 
                  value={userStats.totalLogins || 0}
                  color="text-green-400"
                />
                <StatCard 
                  icon={<AlertTriangle className="w-4 h-4" />} 
                  label="Failed Attempts" 
                  value={userStats.failedAttempts || 0}
                  color="text-red-400"
                />
                <StatCard 
                  icon={<Activity className="w-4 h-4" />} 
                  label="Actions" 
                  value={userStats.successfulActions || 0}
                  color="text-blue-400"
                />
              </div>

              {/* User Profile Card */}
              <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
                <h3 className="text-lg font-bold text-white mb-4">Profile Information</h3>
                <div className="space-y-3">
                  <InfoRow label="Username" value={selectedUser.username} />
                  <InfoRow label="Email" value={selectedUser.email || 'N/A'} />
                  <InfoRow label="Role" value={selectedUser.role} />
                  <InfoRow label="Department" value={selectedUser.department} />
                  <InfoRow label="Status" value={selectedUser.status || 'Active'} />
                  <InfoRow label="Risk Level" value={selectedUser.riskLevel} />
                  <InfoRow 
                    label="Last Activity" 
                    value={userStats.lastActivity ? userStats.lastActivity.toLocaleTimeString() : 'N/A'} 
                  />
                </div>
              </div>

              {/* Detailed User Information */}
              {userDetailData && (
                <div className="bg-slate-800 rounded-lg p-6 border border-purple-500/30">
                  <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <Shield className="w-5 h-5 text-purple-400" />
                    Detailed Account Information
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    <DetailBox 
                      label="Account Created" 
                      value={userDetailData.accountCreated.toLocaleDateString()} 
                      icon={<Clock className="w-4 h-4 text-blue-400" />}
                    />
                    <DetailBox 
                      label="Last Password Change" 
                      value={userDetailData.lastPasswordChange.toLocaleDateString()} 
                      icon={<Lock className="w-4 h-4 text-yellow-400" />}
                    />
                    <DetailBox 
                      label="Account Status" 
                      value={userDetailData.accountStatus} 
                      icon={<Eye className="w-4 h-4 text-green-400" />}
                    />
                    <DetailBox 
                      label="MFA Enabled" 
                      value={userDetailData.mfaEnabled ? 'Yes' : 'No'} 
                      icon={<Shield className="w-4 h-4 text-green-400" />}
                    />
                    <DetailBox 
                      label="Total Sessions" 
                      value={userDetailData.totalSessions} 
                      icon={<LogIn className="w-4 h-4 text-cyan-400" />}
                    />
                    <DetailBox 
                      label="Suspicious Activities" 
                      value={userDetailData.suspiciousActivities} 
                      icon={<AlertTriangle className="w-4 h-4 text-red-400" />}
                    />
                    <DetailBox 
                      label="Authenticated Devices" 
                      value={userDetailData.authenticatedDevices} 
                      icon={<Smartphone className="w-4 h-4 text-indigo-400\" />}
                    />
                    <DetailBox 
                      label="Login Locations" 
                      value={userDetailData.loginLocations} 
                      icon={<MapPin className="w-4 h-4 text-orange-400\" />}
                    />
                    <DetailBox 
                      label="Avg Login Time" 
                      value={userDetailData.avgLoginTime} 
                      icon={<Clock className="w-4 h-4 text-teal-400\" />}
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Device and Location Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Device Analysis */}
        {deviceData.length > 0 && (
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-indigo-400" />
              Device Activity Breakdown
            </h3>
            <div className="space-y-3">
              {deviceData.map((device, idx) => (
                <div key={idx} className="bg-slate-700/50 rounded-lg p-3 border border-slate-600">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-semibold">{device.device}</span>
                    <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded">{device.logins} logins</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-slate-600 rounded-full h-2">
                      <div className="bg-blue-500 h-2 rounded-full" style={{width: `${device.percentage}%`}}></div>
                    </div>
                    <span className="text-xs text-slate-400">{device.percentage}%</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">Last used: {device.lastUsed.toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Location Analysis */}
        {locationData.length > 0 && (
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-orange-400" />
              Login Locations
            </h3>
            <div style={{height: '250px'}} className="mb-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={locationData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                    label={({name, value}) => `${name}: ${value}`}
                  >
                    <Cell fill="#6366f1" />
                    <Cell fill="#f97316" />
                    <Cell fill="#ec4899" />
                    <Cell fill="#06b6d4" />
                    <Cell fill="#8b5cf6" />
                  </Pie>
                  <Tooltip contentStyle={{backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px'}} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              {locationData.map((loc, idx) => (
                <div key={idx} className="flex items-center justify-between text-sm bg-slate-700/50 p-2 rounded">
                  <span className="text-slate-300">{loc.name}</span>
                  <span className="text-yellow-400 font-semibold">{loc.logins} logins</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Risk Timeline Chart */}
      {selectedUser && riskTimeline.length > 0 && (
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-4">Risk Score Timeline (7 Days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={riskTimeline}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="date" stroke="#cbd5e1" />
              <YAxis stroke="#cbd5e1" />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="riskScore" 
                stroke="#ef4444" 
                dot={false}
                name="Risk Score"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* User Activity Log */}
      {selectedUser && userActivityLog.length > 0 && (
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-400 animate-pulse" />
            Real-Time Activity Log ({selectedUser.username})
          </h3>
          <div className="space-y-2 max-h-96 overflow-y-auto font-mono text-sm">
            {userActivityLog.map((log, idx) => (
              <div key={idx} className={`p-3 rounded border-l-4 ${
                log.status === 'success' 
                  ? 'bg-green-500/10 border-green-500' 
                  : 'bg-red-500/10 border-red-500'
              }`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="text-white text-sm">
                      <span className="text-slate-400">[{log.timestamp.toLocaleTimeString()}]</span>
                      <span className={`font-bold ml-2 ${log.status === 'success' ? 'text-green-400' : 'text-red-400'}`}>
                        {log.type}
                      </span>
                    </div>
                    <p className="text-slate-400 text-xs mt-1">{log.detail}</p>
                    <p className="text-slate-500 text-xs mt-1">{log.ipAddress} • {log.location}</p>
                  </div>
                  <span className={`text-xs font-bold px-2 py-1 rounded flex-shrink-0 ${
                    log.status === 'success' 
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {log.status.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ icon, label, value, color }) => (
  <div className="bg-slate-800 rounded-lg p-3 border border-slate-700">
    <p className="text-slate-400 text-xs font-medium">{label}</p>
    <div className="flex items-center justify-between mt-2">
      <p className="text-2xl font-bold text-white">{value}</p>
      <div className={`${color}`}>
        {icon}
      </div>
    </div>
  </div>
);

const DetailBox = ({ label, value, icon }) => (
  <div className="bg-slate-700/50 rounded-lg p-3 border border-slate-600">
    <div className="flex items-center gap-2 mb-1">
      {icon}
      <p className="text-slate-400 text-xs font-medium">{label}</p>
    </div>
    <p className="text-white font-semibold text-sm">{value}</p>
  </div>
);

const InfoRow = ({ label, value }) => (
  <div className="flex justify-between items-center py-2 border-b border-slate-700">
    <span className="text-slate-400 text-sm">{label}</span>
    <span className="text-white font-medium text-sm">{value}</span>
  </div>
);
