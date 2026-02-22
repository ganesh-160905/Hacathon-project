import db from './dbService.js';

class UEBAService {
  async calculateAnomalyScore(userId, deviceId, accessContext) {
    let anomalyScore = 0;
    const findings = [];

    const recentLogs = await db.getZeroTrustLogsByUserId(userId, 50);
    const userDevices = await db.getDeviceFingerprintsByUserId(userId);
    const recentLoginAttempts = await db.getRecentLoginAttempts(userId, 60);

    const currentHour = new Date().getHours();
    const typicalAccessHours = this.getTypicalAccessHours(recentLogs);
    if (!this.isNormalAccessTime(currentHour, typicalAccessHours)) {
      anomalyScore += 15;
      findings.push('Access outside typical working hours');
    }

    const location = accessContext?.location;
    const hasLocation = userDevices.some(d => d.ipAddress === accessContext?.ipAddress);
    if (!hasLocation && location) {
      anomalyScore += 20;
      findings.push(`Unusual location: ${location}`);
    }

    const isKnownDevice = userDevices.some(d => d.id === deviceId || d.deviceId === deviceId);
    if (!isKnownDevice && deviceId) {
      anomalyScore += 25;
      findings.push('Access from unknown device');
    }

    if (this.hasAbnormalVelocity(recentLogs)) {
      anomalyScore += 15;
      findings.push('Abnormal action velocity detected');
    }

    if (this.hasAbnormalDataAccess(userId, accessContext?.resourceType, recentLogs)) {
      anomalyScore += 20;
      findings.push(`Unusual access to ${accessContext?.resourceType}`);
    }

    const failedInLastHour = recentLoginAttempts.filter(a => a.status === 'failed').length;
    if (failedInLastHour > 3) {
      anomalyScore += 30;
      findings.push(`${failedInLastHour} failed login attempts in last hour`);
    }

    return {
      score: Math.min(anomalyScore, 100),
      findings,
      timestamp: new Date()
    };
  }

  async calculateRiskScore(userId, deviceId, accessContext, anomalyScore) {
    let riskScore = anomalyScore;
    const factors = [];
    const user = await db.getUserById(userId);
    const roleRiskMultiplier = this.getRoleRiskMultiplier(user?.role);
    riskScore = Math.min(riskScore * roleRiskMultiplier, 100);
    factors.push(`Role risk factor: ${roleRiskMultiplier}x`);

    const resourceRisk = this.getResourceRiskLevel(accessContext?.resourceType);
    if (resourceRisk === 'critical') {
      riskScore = Math.min(riskScore + 15, 100);
      factors.push('Critical resource access');
    } else if (resourceRisk === 'high') {
      riskScore = Math.min(riskScore + 10, 100);
      factors.push('High-risk resource access');
    }

    const userRisks = await db.getRiskScoresByUserId(userId, 20);
    const avgRisk = userRisks.length > 0 ? userRisks.reduce((a, b) => a + b.score, 0) / userRisks.length : 0;
    if (avgRisk > 50) {
      riskScore = Math.min(riskScore + 10, 100);
      factors.push('User has history of high-risk activities');
    }

    let device = null;
    if (deviceId) {
      device = await db.getDeviceFingerprintById(deviceId);
      if (!device) {
        const allDevices = await db.getDeviceFingerprintsByUserId(userId);
        device = allDevices.find(d => d.id === deviceId || d.deviceId === deviceId);
      }
    }
    const deviceTrust = device ? this.calculateDeviceTrust(device) : 30;
    const trustFactor = (100 - deviceTrust) / 100;
    riskScore = Math.min(riskScore * (1 + trustFactor * 0.5), 100);
    factors.push(`Device trust score: ${deviceTrust}%`);

    return {
      score: Math.round(riskScore),
      factors,
      recommendation: this.getRiskRecommendation(riskScore),
      timestamp: new Date()
    };
  }

  async createUserBehaviorProfile(userId) {
    const userLogs = await db.getZeroTrustLogsByUserId(userId, 200);
    const profile = {
      userId,
      accessHours: this.extractAccessHours(userLogs),
      commonLocations: this.extractCommonLocations(userLogs),
      frequentResources: this.extractFrequentResources(userLogs),
      commonDevices: this.extractCommonDevices(userLogs),
      totalAccessCount: userLogs.length,
      lastUpdated: new Date()
    };

    const existing = await db.getBehaviorProfile(userId);
    if (existing) {
      await db.updateBehaviorProfile(userId, { riskFactors: profile });
    } else {
      await db.createBehaviorProfile({ id: `bp_${userId}`, userId, riskFactors: profile });
    }
    return profile;
  }

  getTypicalAccessHours(logs) {
    if (!logs?.length) return [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
    const hours = logs.map(log => new Date(log.timestamp).getHours());
    const hourCounts = {};
    hours.forEach(h => hourCounts[h] = (hourCounts[h] || 0) + 1);
    return Object.entries(hourCounts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(e => parseInt(e[0]));
  }

  isNormalAccessTime(currentHour, typicalHours) {
    return typicalHours?.includes(currentHour) || (currentHour >= 7 && currentHour <= 20);
  }

  hasAbnormalVelocity(logs) {
    if (!logs || logs.length < 2) return false;
    const recent = logs.slice(-10);
    const timeDiffs = [];
    for (let i = 1; i < recent.length; i++) {
      timeDiffs.push(new Date(recent[i].timestamp) - new Date(recent[i - 1].timestamp));
    }
    const avgDiff = timeDiffs.reduce((a, b) => a + b, 0) / timeDiffs.length;
    return avgDiff < 1000;
  }

  hasAbnormalDataAccess(userId, resourceType, userLogs) {
    if (!userLogs?.length || !resourceType) return false;
    const resourceAccess = userLogs.filter(log => log.resourceType === resourceType);
    return resourceAccess.length === 1 && userLogs.length > 5;
  }

  getRoleRiskMultiplier(role) {
    const multipliers = { 'admin': 1.5, 'doctor': 1.2, 'nurse': 1.0, 'receptionist': 0.8, 'user': 0.9 };
    return multipliers[role] || 1.0;
  }

  getResourceRiskLevel(resourceType) {
    const riskLevels = { 'patient_records': 'critical', 'financial_data': 'critical', 'admin_settings': 'critical', 'user_database': 'high', 'logs': 'high', 'reports': 'medium', 'documents': 'low' };
    return riskLevels[resourceType] || 'medium';
  }

  calculateDeviceTrust(device) {
    if (!device?.lastSeen) return 50;
    const daysSinceSeen = (Date.now() - new Date(device.lastSeen).getTime()) / (1000 * 60 * 60 * 24);
    return Math.max(100 - (daysSinceSeen * 5), 30);
  }

  getRiskRecommendation(riskScore) {
    if (riskScore >= 75) return { decision: 'DENY', reason: 'Critical risk detected' };
    if (riskScore >= 50) return { decision: 'CHALLENGE', reason: 'High risk - require MFA' };
    if (riskScore >= 25) return { decision: 'ALLOW_WITH_MONITORING', reason: 'Medium risk - log and monitor' };
    return { decision: 'ALLOW', reason: 'Low risk' };
  }

  extractAccessHours(logs) {
    return logs?.length ? [...new Set(logs.map(l => new Date(l.timestamp).getHours()))].sort((a, b) => a - b) : [];
  }

  extractCommonLocations(logs) {
    return logs?.length ? [...new Set(logs.map(l => l.location).filter(Boolean))] : [];
  }

  extractFrequentResources(logs) {
    if (!logs?.length) return [];
    const counts = {};
    logs.forEach(l => { counts[l.resourceType] = (counts[l.resourceType] || 0) + 1; });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(e => e[0]);
  }

  extractCommonDevices(logs) {
    return logs?.length ? [...new Set(logs.map(l => l.deviceId).filter(Boolean))] : [];
  }
}

export default new UEBAService();
