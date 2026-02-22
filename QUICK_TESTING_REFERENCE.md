# ⚡ QUICK TESTING REFERENCE - COMMANDS & SHORTCUTS

## 🚀 START SYSTEM (3 Commands)

### Terminal 1 - Backend
```powershell
cd c:\Users\srivi\Desktop\hackthon\backend
npm start
```
✅ Expected: `Zero Trust Backend running on http://localhost:5000`

### Terminal 2 - Frontend
```powershell
cd c:\Users\srivi\Desktop\hackthon\ZeroTrust
npm run dev
```
✅ Expected: `Local: http://localhost:5173`

### Terminal 3 - MySQL (Optional)
```powershell
mysql -u root -p zerotrust
# Password: root
```

---

## 🌐 BROWSER QUICK LINKS

| Purpose | URL |
|---------|-----|
| **Main App** | http://localhost:5173 |
| **Health Check** | http://localhost:5000/health |
| **Private Mode** | Ctrl+Shift+N (Chrome) or Ctrl+Shift+P (Firefox) |

---

## 👤 TEST ACCOUNT TEMPLATES

### Template 1 - Standard User
```
Username: testuser1
Email: testuser1@gmail.com
Password: TestPass@123
Department: Engineering
```

### Template 2 - High Risk User
```
Username: riskyuser
Email: riskyuser@gmail.com
Password: RiskyPass@123
Department: Finance
```

### Template 3 - Admin User
```
Username: adminuser
Email: adminuser@gmail.com
Password: AdminPass@123
Department: IT
```

---

## 🧪 TEST SCENARIOS - ONE-LINER SUMMARY

| # | Scenario | Steps | Expected Result |
|---|----------|-------|-----------------|
| 1 | Normal Login | Login → Request OTP → Verify OTP | Risk LOW, Dashboard loads ✅ |
| 2 | Failed Attempts | 3x wrong password | Account locks 🔒 |
| 3 | Private Mode | Incognito → Login | Risk MEDIUM, New device ⚠️ |
| 4 | Account Lockout | Try login while locked | Error: "locked for 15 min" 🔒 |
| 5 | DB Verification | Run MySQL query | All records logged ✓ |

---

## 📊 MYSQL QUICK COMMANDS

Copy-paste these into Terminal 3:

### 1. View All Users
```sql
SELECT username, accountStatus, failedLoginAttempts FROM users LIMIT 5;
```

### 2. View Recent Login Attempts
```sql
SELECT username, status, ipAddress, timestamp FROM login_attempts ORDER BY timestamp DESC LIMIT 10;
```

### 3. View Suspicious Activities
```sql
SELECT userId, activityType, severity, timestamp FROM suspicious_activities ORDER BY timestamp DESC LIMIT 10;
```

### 4. View Access Logs (Every API Call)
```sql
SELECT endpoint, statusCode, userId, timestamp FROM access_logs ORDER BY timestamp DESC LIMIT 10;
```

### 5. View Risk Scores
```sql
SELECT userId, score, timestamp FROM risk_scores ORDER BY timestamp DESC LIMIT 10;
```

### 6. View Zero Trust Decisions
```sql
SELECT userId, action, status, riskScore, anomalyScore, reason FROM zero_trust_logs ORDER BY timestamp DESC LIMIT 10;
```

### 7. View OTP Records
```sql
SELECT email, code, verified, expiresAt FROM otps ORDER BY createdAt DESC LIMIT 5;
```

### 8. View Device Fingerprints
```sql
SELECT userId, deviceId, osType, browser, lastSeen FROM device_fingerprints LIMIT 10;
```

### 9. Summary Statistics
```sql
SELECT 
  (SELECT COUNT(*) FROM users) AS total_users,
  (SELECT COUNT(*) FROM login_attempts) AS login_attempts,
  (SELECT COUNT(*) FROM access_logs) AS api_calls,
  (SELECT COUNT(*) FROM suspicious_activities) AS flagged_activities,
  (SELECT COUNT(*) FROM risk_scores) AS risk_scores;
```

### 10. Check Specific User
```sql
SELECT * FROM users WHERE username = 'testuser1' \G
```

---

## 🔍 WHAT TO LOOK FOR (Reviewer Checklist)

### ✅ Frontend Working
- [ ] Login page loads
- [ ] Signup form works
- [ ] Dashboard displays after login
- [ ] Charts and metrics visible
- [ ] No console errors (F12)

### ✅ Backend Working
- [ ] No 500 errors in Terminal 1
- [ ] API responses in<500ms
- [ ] OTP logged in console
- [ ] Auth endpoints responding

### ✅ Database Working
- [ ] MySQL queries return results
- [ ] Records increasing (new logins added)
- [ ] Timestamps accurate
- [ ] No NULL values in critical fields

### ✅ Security Working
- [ ] Failed attempts increment
- [ ] Account locks after 3 attempts
- [ ] OTP expires after 2 minutes
- [ ] Risk scores change per scenario
- [ ] Device fingerprints different in incognito

---

## 🎯 5-MINUTE QUICK DEMO

Perfect for busy reviewers:

```
1 min: Start system (2 terminals)
1 min: Show login page & normal login
1 min: Show failed attempts (×3)
1 min: Show MySQL logs
1 min: Show dashboard metrics
```

---

## 🎯 15-MINUTE FULL DEMO

For detailed evaluation:

```
3 min: Start system
2 min: Normal login + show dashboard
3 min: Test failed attempts + account lockout
2 min: Test private mode (new device)
3 min: Show MySQL tables + verify logging
2 min: Q&A
```

---

## 🎯 30-MINUTE COMPREHENSIVE DEMO

For thorough review:

```
5 min: Setup + intro
5 min: Normal login workflow
5 min: Account lockout scenario
5 min: Device detection scenario
5 min: MySQL verification
5 min: Architecture explanation + Q&A
```

---

## 🐛 COMMON ISSUES & FIXES

| Issue | Fix |
|-------|-----|
| Backend connection error | Restart `npm start` in Terminal 1 |
| CORS error | Check backend running on :5000 |
| MySQL connection error | Check MySQL service running |
| OTP not sending | Check `.env` EMAIL_USER/PASSWORD |
| Account won't unlock | Restart backend or wait 15 min |
| Frontend blank page | Clear cache (Ctrl+Shift+Delete) |

---

## 📱 SHOW ON VIDEO/SCREEN

### Take Screenshots
```
1. Login page
2. Risk score card (normal login)
3. Failed attempt error
4. Account locked message
5. Dashboard overview
6. MySQL terminal results
```

### Record Screencasts
- Segment 1: Login flow (30 seconds)
- Segment 2: Failed attempts (30 seconds)
- Segment 3: Database query (20 seconds)

---

## 💬 REVIEWER TALKING POINTS

### What to Emphasize

**Security:**
- "Email OTP prevents unauthorized access"
- "Device fingerprinting detects new/unknown devices"
- "Account locks after 3 failed attempts (brute force protection)"

**Logging:**
- "Every action logged with timestamp"
- "Complete audit trail in database"
- "Risk scores tracked for anomaly detection"

**Architecture:**
- "Frontend-Backend-Database separation"
- "MySQL persistence (not in-memory)"
- "RESTful API design with proper HTTP methods"

**Testing:**
- "Can reproduce scenarios consistently"
- "Database confirms all logging happening"
- "Error messages descriptive and helpful"

---

## 📋 SIGN-OFF SHEET

Print this for reviewer to sign:

```
ZERO TRUST & INSIDER THREAT MONITORING SYSTEM
Testing Sign-Off Sheet
Date: ______________

Features Verified (Check boxes):

Security Features:
☐ Email OTP verification works
☐ Device fingerprinting active
☐ Risk scoring algorithm functioning
☐ Account lockout after 3 failed attempts
☐ Account auto-unlocks after 15 minutes

Database Logging:
☐ Login attempts logged
☐ Access logs recorded
☐ Suspicious activities flagged
☐ Risk scores tracked
☐ Zero Trust decisions logged

Frontend-Backend:
☐ Login works end-to-end
☐ OTP sent and verified
☐ Dashboard displays correctly
☐ Error messages helpful
☐ No CORS issues

Database Verification:
☐ MySQL connected (not in-memory)
☐ All tables populated correctly
☐ Timestamps accurate
☐ Data persistent between sessions
☐ Queries return expected records

Overall Status:

☐ PASS - Ready for deployment
☐ PASS WITH NOTES - Ready with improvements
☐ FAIL - Issues need fixing

Reviewer Signature: ________________
Date: ________________
```

---

## 🎬 PRESENTATION CHECKLIST

Before showing to reviewer:

- [ ] Both backends running (Terminal 1 & 2)
- [ ] Browser open to http://localhost:5173
- [ ] MySQL terminal ready (Terminal 3)
- [ ] Test account created
- [ ] Fresh database (optional run init-db.js)
- [ ] Clear cache in browser (Ctrl+Shift+Delete)
- [ ] Disable browser extensions (may block CORS)
- [ ] Have backup test account ready
- [ ] Have SQL queries copy-pasted
- [ ] Know how to restart if needed

---

## ⏱️ TIME ALLOCATION TABLE

| Section | Quick (5min) | Standard (15min) | Full (30min) |
|---------|--------------|------------------|--------------|
| Setup | 1 min | 3 min | 5 min |
| Normal Login | 0.5 min | 2 min | 5 min |
| Failed Attempts | 1 min | 3 min | 5 min |
| Device Detection | 1.5 min | 3 min | 5 min |
| DB Verification | 1 min | 3 min | 5 min |
| Q&A | 0 min | 1 min | 5 min |

---

**Created:** February 21, 2026  
**For:** System Reviewers & Evaluators  
**Ready to demonstrate:** ✅ Yes

