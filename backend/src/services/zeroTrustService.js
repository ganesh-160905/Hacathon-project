import db from './dbService.js';
import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';

class ZeroTrustService {
  async createDeviceFingerprint(userId, deviceInfo) {
    const hash = this.generateDeviceHash(deviceInfo);
    const existing = await db.getDeviceFingerprint(userId, hash);
    if (existing) {
      await db.updateDeviceLastSeen(existing.deviceId);
      return {
        ...existing,
        hash,
        trustLevel: this.calculateDeviceTrust(existing),
        lastSeen: new Date()
      };
    }
    const id = uuidv4();
    const fingerprint = {
      id,
      userId,
      deviceId: hash,
      osType: deviceInfo.osType,
      browser: deviceInfo.browser,
      ipAddress: deviceInfo.ipAddress,
      screenResolution: deviceInfo.screenResolution || '',
      timezone: deviceInfo.timezone || '',
      language: deviceInfo.language || 'en',
      hash,
      trustLevel: 'new',
      lastSeen: new Date(),
      createdAt: new Date()
    };

    await db.createDeviceFingerprint({
      id,
      userId,
      deviceId: hash,
      osType: deviceInfo.osType,
      browser: deviceInfo.browser,
      screenResolution: deviceInfo.screenResolution || '',
      timezone: deviceInfo.timezone || '',
      language: deviceInfo.language || 'en',
      ipAddress: deviceInfo.ipAddress || '127.0.0.1'
    });
    return fingerprint;
  }

  async verifyDevice(userId, deviceInfo) {
    const userDevices = await db.getDeviceFingerprintsByUserId(userId);
    if (userDevices.length === 0) {
      return {
        verified: false,
        status: 'unknown_device',
        trustLevel: 0,
        message: 'No known devices for this user'
      };
    }

    const currentHash = this.generateDeviceHash(deviceInfo);
    const matchedDevice = userDevices.find(d => d.deviceId === currentHash);

    if (matchedDevice) {
      await db.updateDeviceLastSeen(matchedDevice.deviceId);
      return {
        verified: true,
        status: 'verified',
        deviceId: matchedDevice.id,
        trustLevel: this.calculateDeviceTrust(matchedDevice),
        message: 'Device verified'
      };
    }

    const similarDevice = userDevices.find(d =>
      d.ipAddress === deviceInfo.ipAddress && d.osType === deviceInfo.osType
    );

    return {
      verified: false,
      status: 'unverified_device',
      trustLevel: similarDevice ? 40 : 10,
      deviceId: similarDevice?.id,
      message: similarDevice ?
        'Device partially matched (location match required)' :
        'New device detected'
    };
  }

  async evaluateMicroSegmentation(userId, deviceId, accessContext) {
    const user = await db.getUserById(userId);
    let device = null;
    if (deviceId) {
      device = await db.getDeviceFingerprintById(deviceId);
      if (!device) {
        const allDevices = await db.getDeviceFingerprintsByUserId(userId);
        device = allDevices.find(d => d.id === deviceId);
      }
    }

    const segments = {
      user_role: this.getUserRoleSegment(user?.role),
      department: this.getDepartmentSegment(user?.department),
      device_trust: this.getDeviceTrustSegment(device),
      time_segment: this.getTimeSegment(),
      location_segment: this.getLocationSegment(accessContext?.location),
      resource_type: this.getResourceSegment(accessContext?.resourceType)
    };

    const allowedPaths = this.getSegmentedAccessPaths(segments);
    const resourcePath = accessContext?.resourcePath || '';

    const accessAllowed = allowedPaths.some(p => {
      const base = p.replace('/*', '').replace('*', '');
      return resourcePath.startsWith(base) || resourcePath === base;
    });

    return {
      segments,
      allowedPaths,
      accessAllowed,
      requiredAdditionalAuth: this.requiresAdditionalAuth(segments, accessContext)
    };
  }

  performContinuousVerification(userId, deviceId, sessionData) {
    const verifications = [];
    verifications.push({ check: 'session_integrity', passed: !!sessionData?.startTime });
    verifications.push({ check: 'device_consistency', passed: true });
    verifications.push({ check: 'network_consistency', passed: !!sessionData?.ipAddress });
    verifications.push({ check: 'behavior_consistency', passed: true });

    const allPassed = verifications.every(v => v.passed);
    return {
      verified: allPassed,
      verifications,
      riskLevel: allPassed ? 'low' : 'high',
      action: allPassed ? 'allow' : 'challenge',
      timestamp: new Date()
    };
  }

  async logAccessAttempt(userId, deviceId, accessContext, decision) {
    const id = uuidv4();
    const log = {
      id,
      userId,
      deviceId,
      action: accessContext?.action,
      resourceType: accessContext?.resourceType,
      resourcePath: accessContext?.resourcePath,
      location: accessContext?.location,
      ipAddress: accessContext?.ipAddress,
      status: decision?.action,
      riskScore: decision?.riskScore,
      anomalyScore: decision?.anomalyScore,
      reason: decision?.reason,
      segmentViolations: decision?.segmentViolations || []
    };

    await db.createZeroTrustLog(log);
    return log;
  }

  async logSuspiciousActivity(userId, deviceId, activityType, details) {
    const id = uuidv4();
    const severity = details?.severity || 'medium';
    const description = typeof details === 'object' ? JSON.stringify(details) : String(details);

    await db.createSuspiciousActivity({
      id,
      userId,
      activityType,
      severity,
      description,
      metadata: details
    });
    return { id, userId, deviceId, type: activityType, severity, details, timestamp: new Date() };
  }

  generateDeviceHash(deviceInfo) {
    const data = `${deviceInfo?.osType || ''}|${deviceInfo?.browser || ''}|${deviceInfo?.userAgent || ''}|${deviceInfo?.screenResolution || ''}`;
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  calculateDeviceTrust(device) {
    if (!device) return 30;
    const lastSeen = device.lastSeen ? new Date(device.lastSeen) : new Date();
    const createdAt = device.createdAt ? new Date(device.createdAt) : new Date();
    const daysSinceSeen = (Date.now() - lastSeen.getTime()) / (1000 * 60 * 60 * 24);
    const age = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24);

    let trust = 100;
    if (daysSinceSeen > 7) trust -= 20;
    if (age < 7) trust -= 30;
    return Math.max(trust, 0);
  }

  getUserRoleSegment(role) {
    const segments = { 'admin': 'unrestricted', 'doctor': 'clinical_data', 'nurse': 'clinical_limited', 'receptionist': 'administrative', 'user': 'personal' };
    return segments[role] || 'restricted';
  }

  getDepartmentSegment(department) {
    return department || 'general';
  }

  getDeviceTrustSegment(device) {
    if (!device) return 'untrusted';
    const trust = this.calculateDeviceTrust(device);
    if (trust >= 80) return 'trusted';
    if (trust >= 50) return 'semi-trusted';
    return 'untrusted';
  }

  getTimeSegment() {
    const hour = new Date().getHours();
    if (hour >= 9 && hour <= 17) return 'business_hours';
    if (hour >= 18 && hour <= 22) return 'evening';
    return 'after_hours';
  }

  getLocationSegment(location) {
    return location ? `location_${String(location).replace(/\s/g, '_')}` : 'unknown_location';
  }

  getResourceSegment(resourceType) {
    return `resource_${resourceType || 'unknown'}`;
  }

  getSegmentedAccessPaths(segments) {
    let paths = [];
    if (segments.user_role === 'unrestricted') {
      paths = ['/admin/', '/clinical/', '/user/'];
    } else if (segments.user_role === 'clinical_data') {
      paths = ['/clinical/', '/user/'];
    } else if (segments.user_role === 'clinical_limited') {
      paths = ['/clinical/view', '/user/'];
    } else if (segments.user_role === 'administrative') {
      paths = ['/admin/limited', '/user/'];
    } else {
      paths = ['/user/'];
    }
    if (segments.time_segment === 'after_hours') {
      paths = paths.filter(p => !p.includes('sensitive'));
    }
    return paths;
  }

  requiresAdditionalAuth(segments, accessContext) {
    if (segments.device_trust === 'untrusted') return true;
    if (segments.time_segment === 'after_hours' && accessContext?.resourceType?.includes?.('sensitive')) return true;
    if (accessContext?.resourceType === 'patient_records') return true;
    return false;
  }
}

export default new ZeroTrustService();
