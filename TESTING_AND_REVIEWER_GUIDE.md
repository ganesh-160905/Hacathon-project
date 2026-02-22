# 🧪 ZERO TRUST & INSIDER THREAT MONITORING - COMPLETE TESTING GUIDE

**For Reviewers | February 21, 2026**

---

## 📋 QUICK START (5 Minutes)

### Step 1: Start Backend Server
Open **PowerShell Terminal 1**:
```powershell
cd c:\Users\srivi\Desktop\hackthon\backend
npm start
```

**Expected Output:**
```
✅ Zero Trust Backend running on http://localhost:5000
```

### Step 2: Start Frontend Server
Open **PowerShell Terminal 2**:
```powershell
cd c:\Users\srivi\Desktop\hackthon\ZeroTrust
npm run dev
```

**Expected Output:**
```
✅ VITE v7.3.1 ready in 500 ms
   Local: http://localhost:5173/
```

### Step 3: Access Application
Open browser: **http://localhost:5173**

---

## 👥 TEST ACCOUNTS (Create These First)

### Option A: Quick Sign Up (Recommended)
1. Click **"Signup here"** link
2. Create test account:
   ```
   Username: testuser1
   Email: testuser1@gmail.com
   Password: TestPass@123
   Confirm: TestPass@123
   Department: Engineering
   ```
3. Click **"Create Account"**
4. ✅ Account created successfully

### Option B: Use Demo Accounts (If They Exist)
Check login page for demo credentials:
- alice / password123
- bob / password123
- charlie / password123

---

---

## 🎯 TEST SCENARIO 1: NORMAL AUTHORIZED ACCESS

**What This Tests:** Legitimate user login with Zero Trust analysis

### Steps:

1. **Go to Login Page**
   - URL: `http://localhost:5173`
   - See the login form

2. **Enter Credentials**
   - Username: `testuser1`
   - Password: `TestPass@123`
   - Click **"Login"**

3. **Zero Trust Analysis Displays**
   - ✅ Risk Score: Should show LOW (0-25%)
   - ✅ Decision: "ALLOW"
   - ✅ Anomalies: "No anomalies detected"
   - ✅ Device Status: "Device verified" or "New device detected"

4. **Request OTP**
   - Click **"Request OTP"** button
   - Modal shows: "OTP sent to [email]"
   - In development mode: OTP code displayed (e.g., `[DEV: 123456]`)

5. **Verify OTP**
   - Copy OTP code from modal or console
   - Enter in OTP input field
   - Click **"Verify OTP"**
   - ✅ Redirects to Dashboard

### What Reviewer Should See:

```
✅ Login successful with low risk score
✅ Email OTP generation working
✅ Device fingerprinting active
✅ Zero Trust analysis complete
✅ User granted access (ALLOW)
```

### Backend Logging (Check Terminal 1):

```
[AUTH] Login successful for: testuser1
[AUTH] ⚡ NEW OTP generated for testuser1@gmail.com: 123456
[AUTH] ✅ OTP verified for testuser1@gmail.com
[AUTH] Login attempt recorded: success
```

---

## 🎯 TEST SCENARIO 2: FAILED LOGIN ATTEMPTS & ACCOUNT LOCKOUT

**What This Tests:** Account protection (3-strike lockout after failed attempts)

### Steps:

1. **Go to Login Page**
   - URL: `http://localhost:5173`

2. **Attempt 1 - Wrong Password**
   - Username: `testuser1`
   - Password: `WrongPassword123`
   - Click **"Login"**
   - ✅ Error: "Invalid credentials. 2 attempts remaining before account lockout."

3. **Attempt 2 - Wrong Password Again**
   - Username: `testuser1`
   - Password: `AnotherWrong123`
   - Click **"Login"**
   - ✅ Error: "Invalid credentials. 1 attempt remaining before account lockout."

4. **Attempt 3 - Wrong Password (Triggers Lockout)**
   - Username: `testuser1`
   - Password: `ThirdWrong123`
   - Click **"Login"**
   - 🔒 Error: "Account locked due to multiple failed login attempts. Try again in 15 minutes."

5. **Account Locked - Try to Login Again**
   - Username: `testuser1`
   - Password: `TestPass@123` (correct password)
   - Click **"Login"**
   - 🔒 Error: "Account is locked. Try again in 15 minutes."

6. **Account Auto-Unlocks (Wait 15 mins OR restart browser/backend)**
   - Try login again
   - ✅ Login works again

### What Reviewer Should See:

```
✅ Failed attempt counter increments (3, 2, 1)
✅ Warning messages displayed after each failure
✅ Account locks after 3rd failed attempt
✅ Correct password rejected while locked (proves lockout working)
✅ Account unlocks after waiting or system restart
```

### Backend Logging (Check Terminal 1):

```
[AUTH] Login failed: invalid credentials
[AUTH] Failed login attempt 1 for testuser1
[AUTH] Failed login attempt 2 for testuser1
[AUTH] Account locked due to failed attempts: testuser1
```

### Database Verification:

Run these commands in MySQL:

```bash
# Terminal 3 - Open MySQL
mysql -u root -p zerotrust

# View failed login attempts
SELECT userId, username, status, ipAddress, timestamp FROM login_attempts 
ORDER BY timestamp DESC LIMIT 10;

# Check user account status
SELECT id, username, accountStatus, failedLoginAttempts, lockedUntil FROM users 
WHERE username = 'testuser1';
```

**Expected Output:**
```
+-------+----------+--------+-----------+---------------------+
| userId| username | status | ipAddress | timestamp           |
+-------+----------+--------+-----------+---------------------+
| ...   | testuser1| failed | 127.0.0.1 | 2026-02-21 10:45:23|
| ...   | testuser1| failed | 127.0.0.1 | 2026-02-21 10:45:18|
| ...   | testuser1| failed | 127.0.0.1 | 2026-02-21 10:45:12|
+-------+----------+--------+-----------+---------------------+

+-------+----------+-----------+------------------+-----------+
| id    | username |accountStatus|failedLoginAttempts| lockedUntil|
+-------+----------+-----------+------------------+-----------+
| ...   | testuser1| locked   | 3                | 10:55:30  |
+-------+----------+-----------+------------------+-----------+
```

---

## 🎯 TEST SCENARIO 3: NEW DEVICE DETECTION

**What This Tests:** Device fingerprinting & Zero Trust cold-start verification

### Steps:

1. **First Login (Known Device)**
   - Login as `testuser1` normally
   - Request & verify OTP
   - Dashboard loads
   - Zero Trust Shows: ✅ Device verified

2. **Open Private/Incognito Window**
   - Chrome: `Ctrl + Shift + N`
   - Firefox: `Ctrl + Shift + P`
   - This creates a new device fingerprint (different browser profile)

3. **Try to Login in Private Mode**
   - Go to `http://localhost:5173`
   - Login as `testuser1`
   - ⚠️ Risk Score: Should show MEDIUM (25-35%)
   - ⚠️ Device Status: "Unknown device detected"
   - ⚠️ Anomaly: "Device fingerprinting failed" or "New device"

4. **Request OTP**
   - Click **"Request OTP"**
   - OTP sent (email or console)

5. **Enter OTP**
   - ✅ Access still granted (system allows with caution)
   - Dashboard loads with warning

### What Reviewer Should See:

```
✅ Device fingerprinting detected different browser/device
✅ Risk score increased due to new device
✅ Zero Trust still allows (but with verification)
⚠️ System logged "new_device_login" as suspicious activity
```

### Backend Logging (Check Terminal 1):

```
[DEVICE] New device detected for testuser1
[DEVICE] Device fingerprint created: [hash]
[ANOMALY] Device-based anomaly detected
[ZERO-TRUST] Access allowed with caution (unknown device)
```

### Database Verification:

```bash
# Check device fingerprints
mysql zerotrust -e "SELECT userId, deviceId, osType, browser, lastSeen FROM device_fingerprints LIMIT 5;"

# Check suspicious activities (new device login)
mysql zerotrust -e "SELECT userId, activityType, severity, timestamp FROM suspicious_activities ORDER BY timestamp DESC LIMIT 10;"
```

---

## 🎯 TEST SCENARIO 4: ZERO TRUST RISK SCORING & ANOMALIES

**What This Tests:** UEBA anomaly detection with 6 factors

### Steps:

1. **Login Successfully**
   - Username: `testuser1`
   - Password: `TestPass@123`
   - Request & verify OTP

2. **Dashboard - Look at Risk Score Card**
   - See risk score percentage
   - See anomaly findings
   - Examples:
     - ✅ "No anomalies detected"
     - ⚠️ "Time-based anomaly: Access outside typical hours"
     - ⚠️ "Location-based anomaly: New location detected"

3. **Check Access Control Tab** (if available)
   - Look at micro-segmentation policies
   - See device trust segment
   - See user role segment
   - See time-based segment

### What Reviewer Should See:

```
✅ Risk scoring algorithm working
✅ Multiple anomaly factors analyzed
✅ Zero Trust decisions based on analysis
✅ Micro-segmentation rules displayed
```

### Database Verification:

```bash
# View risk scores for user
mysql zerotrust -e "SELECT userId, score, riskFactors, timestamp FROM risk_scores WHERE userId = 'user_xxx' ORDER BY timestamp DESC LIMIT 5;"

# View zero trust logs (access decisions)
mysql zerotrust -e "SELECT userId, action, status, riskScore, anomalyScore, reason, timestamp FROM zero_trust_logs ORDER BY timestamp DESC LIMIT 10;"
```

---

## 🎯 TEST SCENARIO 5: MONITORING & AUDIT LOGS

**What This Tests:** Complete logging of all user actions to database

### Steps:

1. **Login & Navigate Dashboard**
   - Click different tabs (Overview, Monitoring, User Profiles, Access Control)
   - Each navigation is logged

2. **Go to Monitoring Tab** (if available)
   - Should show: Suspicious activities, failed logins, access denials
   - See all flagged events
   - Each event has timestamp, severity, description

3. **View Activity Logs**
   - Click "Activity Timeline" or "Recent Events"
   - See timestamped list of actions
   - Examples:
     - ✅ "User logged in"
     - ⚠️ "Failed login attempt"
     - ✅ "OTP verified"
     - ✅ "Accessed dashboard"

### What Reviewer Should See:

```
✅ All user actions are timestamped
✅ Logs include IP addresses, user agents
✅ Risk scores tracked over time
✅ Suspicious activities flagged
✅ Complete audit trail available
```

### Database Verification:

```bash
# View all access logs
mysql zerotrust -e "SELECT userId, endpoint, method, statusCode, ipAddress, timestamp FROM access_logs ORDER BY timestamp DESC LIMIT 20;"

# View all login attempts
mysql zerotrust -e "SELECT userId, username, status, ipAddress, timestamp FROM login_attempts ORDER BY timestamp DESC LIMIT 20;"

# View suspicious activities
mysql zerotrust -e "SELECT userId, activityType, severity, description, timestamp FROM suspicious_activities ORDER BY timestamp DESC LIMIT 15;"

# View complete Zero Trust decisions
mysql zerotrust -e "SELECT userId, deviceId, action, status, riskScore, anomalyScore, reason, timestamp FROM zero_trust_logs ORDER BY timestamp DESC LIMIT 15;"
```

---

## 📊 LIVE DASHBOARD DEMO (For Reviewer)

### What to Show on Dashboard:

1. **Overview Cards**
   ```
   ┌─────────────────────────────────────┐
   │  Total Users      │  Active Users   │
   │  5-10             │  1-2            │
   ├─────────────────────────────────────┤
   │  Failed Logins    │  Suspicious     │
   │  3-5              │  1-3            │
   └─────────────────────────────────────┘
   ```

2. **Risk Distribution Chart**
   - Pie chart showing: Low / Medium / High / Critical
   - Example: 60% Low, 30% Medium, 10% High

3. **Activity Timeline**
   - Line chart showing login attempts over time
   - Shows spikes when testing failed attempts

4. **Flagged Activities**
   - Card/list showing:
     - Failed login attempts
     - New device logins
     - Account lockouts
     - OTP verifications

## 🔍 COMPLETE TESTING WALKTHROUGH (30 Minutes)

### 10 Minutes - Setup
```
1. Start Backend Terminal 1
2. Start Frontend Terminal 2
3. Open Browser http://localhost:5173
4. Create test account (or use existing)
```

### 5 Minutes - Test Scenario 1
```
1. Normal login flow
2. Show risk score: LOW
3. Show OTP process
4. Dashboard access
```

### 5 Minutes - Test Scenario 2
```
1. Failed login attempts (3x)
2. Show account lockout
3. Show error messages
4. Check MySQL logs
```

### 5 Minutes - Test Scenario 3
```
1. Private/Incognito login
2. Show device detection
3. Show elevated risk score
4. Show device fingerprint
```

### 5 Minutes - Database Verification
```
1. Open Terminal 3 - MySQL
2. Query login_attempts table
3. Query access_logs table
4. Query suspicious_activities table
5. Query zero_trust_logs table
```

---

## 🔧 MYSQL VERIFICATION COMMANDS

### Terminal 3: Quick Check Script

Open MySQL terminal:
```bash
mysql -u root -p
# Password: root

USE zerotrust;
```

### Check Everything Working:

```sql
-- 1. View all users
SELECT username, accountStatus, failedLoginAttempts FROM users LIMIT 5;

-- 2. View recent login attempts
SELECT username, status, timestamp FROM login_attempts ORDER BY timestamp DESC LIMIT 5;

-- 3. View OTP records
SELECT userId, email, code, verified, expiresAt FROM otps ORDER BY createdAt DESC LIMIT 5;

-- 4. View device fingerprints
SELECT userId, osType, browser, lastSeen FROM device_fingerprints LIMIT 5;

-- 5. View access logs (every API call)
SELECT userId, endpoint, statusCode, timestamp FROM access_logs ORDER BY timestamp DESC LIMIT 10;

-- 6. View suspicious activities
SELECT userId, activityType, severity, timestamp FROM suspicious_activities ORDER BY timestamp DESC LIMIT 10;

-- 7. View risk scores
SELECT userId, score, timestamp FROM risk_scores ORDER BY timestamp DESC LIMIT 10;

-- 8. View Zero Trust decisions
SELECT userId, action, status, riskScore, timestamp FROM zero_trust_logs ORDER BY timestamp DESC LIMIT 10;

-- 9. Count total records
SELECT 
  (SELECT COUNT(*) FROM users) AS total_users,
  (SELECT COUNT(*) FROM login_attempts) AS total_login_attempts,
  (SELECT COUNT(*) FROM access_logs) AS total_access_logs,
  (SELECT COUNT(*) FROM suspicious_activities) AS total_suspicious,
  (SELECT COUNT(*) FROM risk_scores) AS total_risk_scores;
```

---

## 📋 REVIEWER CHECKLIST

### ✅ Functionality Tests

- [ ] User can sign up with valid credentials
- [ ] User can login with correct password
- [ ] Failed login attempts increment counter
- [ ] Account locks after 3 failed attempts
- [ ] Error messages are descriptive
- [ ] OTP email is sent (or displayed in dev mode)
- [ ] OTP verification works
- [ ] Dashboard displays after successful login
- [ ] Device fingerprinting creates unique hash
- [ ] Risk score changes based on anomalies
- [ ] Private/Incognito window detected as new device

### ✅ Database Tests

- [ ] MySQL connected (not in-memory)
- [ ] Users table populated with accounts
- [ ] Login attempts logged with timestamp
- [ ] OTP records stored with expiration
- [ ] Device fingerprints created per device
- [ ] Access logs show every API call
- [ ] Suspicious activities flagged
- [ ] Risk scores tracked over time
- [ ] Zero Trust logs show decisions

### ✅ Security Tests

- [ ] Passwords not visible in database (Base64 or hashed)
- [ ] OTP codes expire after 2 minutes
- [ ] JWT token required for protected endpoints
- [ ] CORS properly configured
- [ ] User data sanitized in logs
- [ ] IP addresses tracked
- [ ] Failed attempts tracked
- [ ] Account lockout working

### ✅ Frontend-Backend Tests

- [ ] Login works (Frontend → Backend → Database)
- [ ] OTP sent (Frontend request → Backend → Email)
- [ ] Dashboard loads (Frontend → Backend → Query)
- [ ] Logs visible (Frontend → Backend → Query)
- [ ] Error handling works (Try invalid endpoints)
- [ ] CORS not blocking requests
- [ ] Response times reasonable (<500ms)

---

## 🎬 PRESENTATION FLOW FOR REVIEWER

### Slide 1: System Overview (5 min)
```
"This is a Zero Trust Insider Threat Monitoring System with:
✅ Email OTP verification
✅ Device fingerprinting
✅ Risk scoring algorithm
✅ Complete audit logging
✅ MySQL persistence"
```

### Slide 2: Live Demo - Normal Login (5 min)
```
1. Show login page
2. Enter credentials
3. Show risk score: LOW
4. Request OTP
5. Enter OTP
6. Show dashboard
```

### Slide 3: Security Features - Failed Attempts (5 min)
```
1. Show failed password attempt (1 of 3)
2. Show failed password attempt (2 of 3)
3. Show failed password attempt (3 of 3)
4. Show account locked
5. Wait 15 seconds and show auto-unlock
```

### Slide 4: Device Detection (3 min)
```
1. Normal login shows: Device verified
2. Private/Incognito shows: New device detected
3. Risk score increases from 10% to 30%
```

### Slide 5: Database Verification (5 min)
```
1. Open MySQL terminal
2. Query login_attempts table
   → Shows 3 failed attempts + 1 success
3. Query access_logs table
   → Shows all API calls
4. Query suspicious_activities table
   → Shows failed login warnings
5. Query risk_scores table
   → Shows progression over time
```

### Slide 6: Architecture (2 min)
```
Frontend (React) → Backend (Express) → Database (MySQL)
   ↓                  ↓                    ↓
Login Component    Route Handler       User Table
Monitoring Tab     Services (UEBA)    Activity Logs
Dashboard          Zero Trust         Risk Scores
                   Device Detection   Suspicious Activities
```

---

## ❌ TROUBLESHOOTING

### Backend Won't Start
```bash
cd c:\Users\srivi\Desktop\hackthon\backend
npm install
npm start
```

### Frontend Won't Start
```bash
cd c:\Users\srivi\Desktop\hackthon\ZeroTrust
npm install
npm run dev
```

### "Cannot Connect to Backend"
- Check backend is running on Terminal 1
- Check browser console (F12) for CORS errors
- Verify http://localhost:5000/health returns status ✓

### "Cannot Connect to MySQL"
```bash
# Check MySQL is running
mysql -u root -p

# Use password: root
# If error: Start MySQL
```

### OTP Not Sending
- Check backend console for email errors
- In dev mode, OTP shows in console: `[AUTH] ⚡ NEW OTP generated for email: 123456`
- Dev mode flag: `DEV_MODE_OTP=true` in .env

### Account Won't Unlock
- Wait 15 minutes
- OR restart backend server
- OR manually update MySQL: `UPDATE users SET accountStatus='active', failedLoginAttempts=0 WHERE username='testuser1';`

---

## 📸 SCREENSHOTS TO CAPTURE

1. **Login Page**
   - Show form with username/password fields

2. **Zero Trust Analysis**
   - Show risk score card
   - Show anomaly findings
   - Show device status

3. **OTP Modal**
   - Show OTP input field
   - Show dev mode OTP code

4. **Dashboard**
   - Show metric cards
   - Show charts
   - Show activity timeline

5. **Monitoring Tab**
   - Show suspicious activities
   - Show failed login attempts
   - Show flagged events

6. **MySQL Terminal**
   - Show login_attempts queries
   - Show access_logs queries
   - Show suspicious_activities queries

---

## 💡 KEY POINTS TO HIGHLIGHT FOR REVIEWER

### Security Features
✅ **Email OTP:** Prevents unauthorized access  
✅ **Device Fingerprinting:** Identifies known/unknown devices  
✅ **Account Lockout:** Protects against brute force (3 attempts)  
✅ **Risk Scoring:** Identifies suspicious behavior  
✅ **Audit Logging:** Complete action trail in database  

### Architecture
✅ **Frontend:** React + Vite (fast, responsive)  
✅ **Backend:** Express + Node.js (scalable API)  
✅ **Database:** MySQL (persistent, queryable, auditable)  
✅ **No In-Memory:** All data persisted to database  
✅ **API-First:** RESTful endpoints for all operations  

### Compliance & Audit
✅ **All actions logged:** Every login, request, error  
✅ **Timestamps:** Precise when/where each action occurred  
✅ **IP tracking:** Know where access came from  
✅ **Risk scores:** Historical track of user behavior changes  
✅ **Suspicious flag:** Automated detection of anomalies  

---

**Total Testing Time: 30-45 minutes**  
**Recommendation: 45 minutes for comfortable demo with questions**

