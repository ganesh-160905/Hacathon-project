import React, { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';
import { getRiskLevelColor, formatDate } from '../utils/helpers';
import { AlertTriangle, CheckCircle, Clock, Shield, Activity, Wifi, TrendingUp, Filter, Download } from 'lucide-react';

export const Monitoring = () => {
  const [activities, setActivities] = useState([]);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [activityStats, setActivityStats] = useState({ total: 0, critical: 0, high: 0, medium: 0, low: 0 });
  const [lastUpdateTime, setLastUpdateTime] = useState(new Date());
  const [detailedLogs, setDetailedLogs] = useState([]);

  useEffect(() => {
    fetchActivities();
    // Real-time updates every minute
    const interval = setInterval(fetchActivities, 60000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const fetchActivities = async () => {
    try {
      const response = await dashboardAPI.getSuspiciousActivities(filter === 'all' ? '' : filter);
      const activities = response.data.activities || [];
      setActivities(activities);
      setLastUpdateTime(new Date());
      
      // Calculate statistics
      const stats = {
        total: activities.length,
        critical: activities.filter(a => a.severity === 'critical').length,
        high: activities.filter(a => a.severity === 'high').length,
        medium: activities.filter(a => a.severity === 'medium').length,
        low: activities.filter(a => a.severity === 'low').length
      };
      setActivityStats(stats);
      
      // Generate detailed logs
      const logs = generateDetailedLogs(activities);
      setDetailedLogs(logs);
    } catch (error) {
      console.error('Failed to fetch activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateDetailedLogs = (activities) => {
    return activities.slice(0, 20).map((activity, idx) => ({
      id: activity.id || idx,
      timestamp: new Date(activity.timestamp || Date.now()),
      type: activity.type || 'Unknown',
      severity: activity.severity || 'medium',
      user: activity.userId || 'system',
      action: activity.details?.action || 'Activity detected',
      reason: activity.details?.reason || 'Anomaly detected',
      resource: activity.details?.resourceType || 'N/A',
      ipAddress: activity.details?.ipAddress || 'N/A',
      device: activity.details?.device || 'Unknown Device',
      location: activity.details?.location || 'Unknown',
      riskScore: activity.riskScore || 0
    }));
  };

  const handleResolve = async (id) => {
    try {
      await dashboardAPI.resolveActivity(id, 'Manually resolved by admin');
      fetchActivities();
      setSelectedActivity(null);
    } catch (error) {
      console.error('Failed to resolve activity:', error);
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'critical':
      case 'high':
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case 'medium':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      default:
        return <Clock className="w-5 h-5 text-blue-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
            Activity Monitoring
            <Wifi className="w-5 h-5 text-green-400 animate-pulse" />
          </h2>
          <p className="text-slate-400">Real-time suspicious activity detection, logging, and analysis</p>
        </div>
        <div className="text-right text-sm">
          <p className="text-slate-400">Last Updated: {lastUpdateTime.toLocaleTimeString()}</p>
          <p className="text-green-400 font-semibold">Live Monitoring Active</p>
        </div>
      </div>

      {/* Activity Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        <StatCard label="Total Activities" value={activityStats.total} color="bg-blue-500" />
        <StatCard label="Critical" value={activityStats.critical} color="bg-red-500" />
        <StatCard label="High" value={activityStats.high} color="bg-orange-500" />
        <StatCard label="Medium" value={activityStats.medium} color="bg-yellow-500" />
        <StatCard label="Low" value={activityStats.low} color="bg-green-500" />
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'critical', 'high', 'medium', 'low'].map(severity => (
          <button
            key={severity}
            onClick={() => setFilter(severity)}
            className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-2 ${
              filter === severity
                ? 'bg-blue-600 text-white'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            <Filter className="w-4 h-4" />
            {severity.charAt(0).toUpperCase() + severity.slice(1)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activities List */}
        <div className="lg:col-span-2 bg-slate-800 rounded-lg p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-4">Flagged Activities</h3>
          
          {loading ? (
            <p className="text-slate-400 text-center py-8">Loading activities...</p>
          ) : activities.length > 0 ? (
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {activities.map(activity => (
                <button
                  key={activity.id}
                  onClick={() => setSelectedActivity(activity)}
                  className={`w-full p-4 rounded-lg border-l-4 text-left transition hover:bg-slate-700/50 ${
                    selectedActivity?.id === activity.id
                      ? 'bg-slate-700 border-blue-500'
                      : 'bg-slate-700/30 border-slate-600 hover:border-slate-500'
                  }`}
                  style={{
                    borderColor: selectedActivity?.id === activity.id ? undefined : getRiskLevelColor(80)
                  }}
                >
                  <div className="flex items-start gap-3">
                    {getSeverityIcon(activity.severity)}
                    <div className="flex-1">
                      <p className="text-white font-medium">{activity.type}</p>
                      <p className="text-slate-400 text-sm mt-1">{activity.details?.reason || 'Anomaly detected'}</p>
                      <p className="text-slate-500 text-xs mt-2">{formatDate(activity.timestamp)}</p>
                    </div>
                    <span className={`text-xs font-medium px-2 py-1 rounded ${
                      activity.resolved 
                        ? 'bg-green-500/20 text-green-400'
                        : activity.severity === 'high'
                        ? 'bg-red-500/20 text-red-400'
                        : 'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      {activity.resolved ? 'Resolved' : activity.severity.toUpperCase()}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-slate-400 text-center py-12">No suspicious activities detected</p>
          )}
        </div>

        {/* Activity Details */}
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-4">Activity Details</h3>
          
          {selectedActivity ? (
            <div className="space-y-4">
              <div>
                <p className="text-slate-400 text-xs uppercase tracking-wider">Type</p>
                <p className="text-white font-medium">{selectedActivity.type}</p>
              </div>

              <div>
                <p className="text-slate-400 text-xs uppercase tracking-wider">Severity</p>
                <div className="flex items-center gap-2 mt-1">
                  {getSeverityIcon(selectedActivity.severity)}
                  <span className="text-white font-medium capitalize">{selectedActivity.severity}</span>
                </div>
              </div>

              <div>
                <p className="text-slate-400 text-xs uppercase tracking-wider">User ID</p>
                <p className="text-white font-mono text-sm">{selectedActivity.userId}</p>
              </div>

              <div>
                <p className="text-slate-400 text-xs uppercase tracking-wider">Device ID</p>
                <p className="text-white font-mono text-sm">{selectedActivity.deviceId}</p>
              </div>

              <div>
                <p className="text-slate-400 text-xs uppercase tracking-wider">Timestamp</p>
                <p className="text-white">{formatDate(selectedActivity.timestamp)}</p>
              </div>

              <div>
                <p className="text-slate-400 text-xs uppercase tracking-wider">Details</p>
                <div className="mt-2 bg-slate-700/50 rounded p-3 text-slate-300 text-sm max-h-24 overflow-y-auto">
                  <pre className="text-xs">{JSON.stringify(selectedActivity.details, null, 2)}</pre>
                </div>
              </div>

              {!selectedActivity.resolved && (
                <button
                  onClick={() => handleResolve(selectedActivity.id)}
                  className="w-full mt-6 bg-green-600 hover:bg-green-700 text-white font-medium py-2 rounded-lg flex items-center justify-center gap-2 transition"
                >
                  <CheckCircle className="w-4 h-4" />
                  Mark as Resolved
                </button>
              )}

              {selectedActivity.resolved && (
                <div className="w-full bg-green-600/20 text-green-400 font-medium py-2 rounded-lg flex items-center justify-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Resolved
                </div>
              )}
            </div>
          ) : (
            <p className="text-slate-400 text-center py-12">Select an activity to view details</p>
          )}
        </div>
      </div>

      {/* DETAILED ACTIVITY LOG - Minute-by-Minute Trace */}
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-cyan-400 animate-pulse" />
          Detailed Activity Log (Real-Time Trace)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-3 text-slate-300 font-medium">Time</th>
                <th className="text-left py-3 px-3 text-slate-300 font-medium">Type</th>
                <th className="text-left py-3 px-3 text-slate-300 font-medium">User</th>
                <th className="text-left py-3 px-3 text-slate-300 font-medium">Action</th>
                <th className="text-left py-3 px-3 text-slate-300 font-medium">Device/IP</th>
                <th className="text-left py-3 px-3 text-slate-300 font-medium">Location</th>
                <th className="text-center py-3 px-3 text-slate-300 font-medium">Risk</th>
                <th className="text-center py-3 px-3 text-slate-300 font-medium">Severity</th>
              </tr>
            </thead>
            <tbody>
              {detailedLogs && detailedLogs.length > 0 ? (
                detailedLogs.map(log => (
                  <tr key={log.id} className="border-b border-slate-700 hover:bg-slate-700/30 font-mono text-xs">
                    <td className="py-2 px-3 text-slate-400">{log.timestamp.toLocaleTimeString()}</td>
                    <td className="py-2 px-3">
                      <span className="bg-blue-500/20 text-blue-400 px-2 py-1 rounded">{log.type}</span>
                    </td>
                    <td className="py-2 px-3 text-slate-300">{log.user}</td>
                    <td className="py-2 px-3 text-slate-400 max-w-xs truncate">{log.action}</td>
                    <td className="py-2 px-3 text-slate-400">{log.device}<br/>{log.ipAddress}</td>
                    <td className="py-2 px-3 text-slate-400">{log.location}</td>
                    <td className="py-2 px-3 text-center">
                      <span className="bg-orange-500/20 text-orange-400 px-2 py-1 rounded">{log.riskScore}%</span>
                    </td>
                    <td className="py-2 px-3 text-center">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                        log.severity === 'critical' || log.severity === 'high'
                          ? 'bg-red-500/20 text-red-400'
                          : log.severity === 'medium'
                          ? 'bg-yellow-500/20 text-yellow-400'
                          : 'bg-blue-500/20 text-blue-400'
                      }`}>
                        {log.severity.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-slate-400">No activities logged</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, color }) => (
  <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
    <p className="text-slate-400 text-sm font-medium">{label}</p>
    <div className="flex items-center justify-between mt-2">
      <p className="text-2xl font-bold text-white">{value}</p>
      <div className={`${color} p-2 rounded-lg text-white`}>
        <Activity className="w-4 h-4" />
      </div>
    </div>
  </div>
);
