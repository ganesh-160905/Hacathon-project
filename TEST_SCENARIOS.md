# 🧪 Testing & Demo Scenarios

Comprehensive test cases to validate Zero Trust and UEBA functionality.

## 📋 Demo Accounts

| Username | Password | Role | Department | Risk Level |
|----------|----------|------|-----------|-----------|
| alice | password123 | Admin | IT | Low |
| bob | password123 | Doctor | Cardiology | Medium |
| charlie | password123 | Nurse | Emergency | Low |
| diana | password123 | Receptionist | Administration | Medium |

---

## ✅ Test Scenario 1: Normal Authorized Access

**Objective**: Verify legitimate users can access appropriate resources

### Steps:
1. Open `http://localhost:5173`
2. Login as `alice` (Admin)
3. Click "Access Control" tab
4. Observe risk score: **Should be LOW** (0-25%)

### Expected Results:
- ✅ Login successful
- ✅ Risk Score: ~10%
- ✅ Decision: ALLOW
- ✅ No anomalies detected
- ✅ Device verified

### What's Happening:
```
Admin user (alice) accessing system from known device during business hours
= Low risk = Immediate access granted
```

---

## ⚠️ Test Scenario 2: New/Unknown Device Access

**Objective**: Test device verification and trust scoring

### Steps:
1. Open browser in Incognito/Private mode
2. Go to `http://localhost:5173`
3. Login as `bob`
4. Note the login response

### Expected Results:
- ⚠️ Login may show "unverified_device"
- ⚠️ Risk Score: ~25-35%
- ⚠️ Device Status: "unknown_device"
- ⚠️ May require MFA

### What's Happening:
```
Browser fingerprint different (Incognito mode)
= Unknown device = Requires additional verification
```

---

## 🔴 Test Scenario 3: After-Hours Access

**Objective**: Detect anomalous access patterns

### Steps:
1. Login as `charlie` (Nurse)
2. Note current time
3. In browser console, modify the time check:
   ```javascript
   // Simulate after-hours (23:00)
   new Date().getHours() = 23;
   ```
4. Try to request access to patient_records

### Expected Results:
- ⚠️ Risk Score: ~35-50%
- 🔴 Finding: "Access outside typical working hours"
- ⚠️ Decision: CHALLENGE (may require MFA)

### What's Happening:
```
Nurse accessing system at 11 PM
= Unusual access time = Elevated risk = Verify user
```

---

## 🔴 Test Scenario 4: Brute Force Attack

**Objective**: Detect and block multiple failed login attempts

### Steps:
1. Go to login page
2. Try to login as `diana` with **wrong password** 5 times
3. On 6th attempt, use correct password
4. Check Monitoring tab

### Expected Results:
- 🔴 5 failed attempts logged
- 🔴 6th attempt may be DENIED
- 🔴 Risk Score: ~80-100%
- 🔴 Activity flagged as "high_risk_access"

### Findings in Activity Log:
```
- "5 failed login attempts in last hour"
- Severity: HIGH
- Recommendation: DENY
```

---

## 👨‍⚕️ Test Scenario 5: Role-Based Anomaly

**Objective**: Detect inappropriate resource access by role

### Steps:
1. Login as `charlie` (Nurse - Limited Access)
2. Try to access admin_settings
3. Observe the risk assessment
4. Check Monitoring for alerts

### Expected Results:
- 🔴 Risk Score: ~60-75%
- 🔴 Finding: "Nurse accessing admin resources"
- 🔴 Decision: CHALLENGE or DENY
- 🔴 Flagged as "role_anomaly"

### What's Happening:
```
Nurse (charlie) requesting admin resource
= Role mismatch = High risk = Require verification
```

---

## 📈 Test Scenario 6: Velocity-Based Attack

**Objective**: Detect rapid-fire access attempts (suspicious automation)

### Steps:
1. Login as `alice`
2. Rapidly click "Access Control" button multiple times (10+ times in 5 seconds)
3. Check dashboard for anomalies

### Expected Results:
- ⚠️ Risk Score: Increases with each action
- ⚠️ Finding: "Abnormal action velocity detected"
- ⚠️ May trigger CHALLENGE after many rapid requests

### What's Happening:
```
Normal human clicking ~1 action per second
Machine/bot doing 10+ actions per second
= Suspicious behavior = Elevated risk
```

---

## 🏥 Test Scenario 7: Sensitive Data Access

**Objective**: Enforce strict controls on sensitive resources

### Steps:
1. Login as `bob` (Doctor)
2. Request access to "patient_records"
3. Request access to "financial_data"
4. Compare risk scores

### Expected Results:
- ⚠️ "patient_records" access: ~20% (appropriate for doctor)
- 🔴 "financial_data" access: ~50-75% (inappropriate for doctor)
- 🔴 Decision: Challenge or Deny for financial data

### What's Happening:
```
Doctor accessing medical records = Expected = Low risk
Doctor accessing financial data = Unexpected = High risk
```

---

## 🌍 Test Scenario 8: Impossible Travel (Simulated)

**Objective**: Detect geographically impossible access patterns

### Steps:
1. Login as `alice` from Building A
2. Immediately login from Building B (via new tab)
3. Check access logs

### Expected Results:
- 🔴 Risk Score increases on 2nd login
- 🔴 Finding: "Unusual location"
- 🔴 Device mismatch detected
- ⚠️ May require verification

### What's Happening:
```
Two logins from different locations in seconds
= Impossible travel = High risk = Investigate
```

---

## 📊 Test Scenario 9: Behavior Profile Analysis

**Objective**: Verify UEBA profile creation and tracking

### Steps:
1. Login as `alice` multiple times (simulate regular pattern)
2. Go to User Profiles tab
3. Select `alice` from the user list
4. View behavior profile

### Expected Results:
- ✅ Behavior profile created
- ✅ Shows typical access hours: 9-17
- ✅ Common locations displayed
- ✅ Frequent resources listed
- ✅ 7-day risk timeline shows variation

### What's Happening:
```
System learning user's normal behavior patterns
= Building baseline = Future anomalies detected by comparison
```

---

## 🎯 Test Scenario 10: Dashboard Overview

**Objective**: Verify real-time monitoring dashboard

### Steps:
1. After running several scenarios above
2. Go to Dashboard tab
3. Observe all metrics

### Expected Results:
- ✅ Total Users: 4
- ✅ Known Devices: Increases with each test
- ✅ Suspicious Activities: Shows all flagged incidents
- ✅ Average Risk Score: Updates with new activities
- ✅ Risk Distribution chart: Shows critical/high/medium/low breakdown

### Key Metrics to Verify:
```
- Recent Activity Feed: All access attempts logged
- Access Decisions: Allowed/Denied/Challenged counts
- Risk Timeline: Visual representation of risk over time
- User Statistics: Active users in last 24h
```

---

## 🔍 Test Scenario 11: Suspicious Activity Investigation

**Objective**: Verify incident investigation workflow

### Steps:
1. Complete Scenario 4 (Brute Force)
2. Go to Monitoring tab
3. Click on the high-risk activity
4. Review details panel

### Expected Results:
- ✅ Activity type: "high_risk_access"
- ✅ Severity: HIGH
- ✅ User ID shown
- ✅ Device ID shown
- ✅ Timestamp recorded
- ✅ Can mark as "Resolved"

### Investigation Flow:
```
1. Alert triggered → 2. View details → 3. Investigate cause → 4. Resolve incident
```

---

## 🔐 Test Scenario 12: Access Control Policies

**Objective**: Verify micro-segmentation enforcement

### Steps:
1. Login as different users
2. Review Access Control tab
3. Understand policy constraints

### Policy Verification:
- ✅ Admin (alice): Unrestricted access
- ✅ Doctor (bob): Clinical + User resources
- ✅ Nurse (charlie): Limited clinical access
- ✅ Receptionist (diana): Administrative only

### Expected Results:
```
Each role gets exactly permissions appropriate for their job
No over-privileged users
Least privilege principle enforced
```

---

## 📈 Performance Test

**Objective**: Verify system handles load

### Steps:
1. Open multiple browser tabs
2. Login in each with different accounts
3. Perform various access requests simultaneously
4. Monitor backend console

### Expected Results:
- ✅ All requests processed
- ✅ No crashes
- ✅ Response times < 200ms
- ✅ All logs recorded

---

## ✅ Validation Checklist

After completing all scenarios, verify:

- [ ] All demo accounts work
- [ ] Risk scores calculated correctly
- [ ] Anomalies detected appropriately
- [ ] Activities logged completely
- [ ] Dashboard updates in real-time
- [ ] Monitoring alerts appear
- [ ] User profiles generate
- [ ] Incident resolution works
- [ ] No console errors
- [ ] All API calls complete

---

## 🎓 Key Learnings

### Zero Trust Principles Demonstrated:

1. **Never Trust by Default**
   - New devices require verification
   - Unknown locations trigger alerts

2. **Always Verify**
   - Every access request evaluated
   - Risk scores calculated
   - Decisions made based on comprehensive analysis

3. **Least Privilege**
   - Each role has specific permissions
   - Inappropriate access blocked
   - Escalation requires verification

4. **Continuous Monitoring**
   - All actions logged
   - Patterns analyzed
   - Anomalies detected

### UEBA Capabilities Demonstrated:

1. **Behavior Learning**
   - Access hour patterns
   - Location preferences
   - Resource preferences

2. **Anomaly Detection**
   - Deviation from baseline
   - Unusual actions
   - Unexpected resources

3. **Risk Scoring**
   - Multi-factor analysis
   - Historical context
   - Real-time calculation

4. **Threat Detection**
   - Brute force attacks
   - Insider threats
   - Role anomalies

---

## 🚀 Extended Testing

### Load Testing
```bash
# Simulate 100 logins
for ($i=0; $i -lt 100; $i++) {
  curl -X POST http://localhost:5000/api/auth/login
}
```

### API Testing
```bash
# Test individual endpoints
curl http://localhost:5000/health
curl http://localhost:5000/api/dashboard/overview
```

### Browser Storage Testing
```javascript
// Check what's stored
localStorage.getItem('token')
sessionStorage.getItem('user')
```

---

## 📝 Notes

- All data persists only during session (in-memory DB)
- Refresh browser will reload fresh data
- Risk scores reset on backend restart
- For production, implement persistent storage
- Add more sophisticated ML models for better detection

---

**Happy Testing! 🔐**
