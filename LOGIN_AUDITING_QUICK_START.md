# Login Auditing Feature - Quick Start Guide

## 🚀 Getting Started

### Step 1: Start Backend Server
```bash
cd backend
npm start
```
Expected output:
```
✅ MySQL Database Connection Established
🚀 Server running on http://localhost:5000
```

### Step 2: Start Frontend
In a new terminal:
```bash
cd ZeroTrust
npm run dev
```
Expected output:
```
VITE running on http://localhost:5173
```

### Step 3: Open Dashboard
- Navigate to `http://localhost:5173`
- Login with test credentials

---

## ✅ Quick Test Scenarios

### Test 1: Successful Login Recording
1. Enter valid username and password
2. Complete MFA
3. Check Dashboard → "User Login History" section
4. **Expected:** New login appears with `Status: success`, `Risk: Low`

### Test 2: Failed Login Recording
1. Enter wrong password
2. Try again 3 times (third attempt locks account)
3. Check Dashboard → "User Login History"
4. **Expected:** 3 entries showing increasing risk (Low → Medium → High)

### Test 3: Unknown User Detection
1. Try to login with username that doesn't exist
2. Check Dashboard
3. **Expected:** Entry with `Status: failed`, `Reason: user_not_found`

### Test 4: Real-Time Update
1. Keep Dashboard open
2. Login from another browser/terminal
3. **Expected:** New login appears within 10 seconds

---

## 📊 Dashboard Features

### Login Statistics Summary
Shows last 60 minutes:
- ✅ Successful Logins
- ❌ Failed Logins
- 🚫 Denied Logins
- 🔒 Account Lockouts

### Risk Distribution
- 🟢 Low Risk (0-30)
- 🟡 Medium Risk (31-70)
- 🔴 High Risk (71-100)

### Recent Logins Table (Last 15)
| Column | Description |
|--------|-------------|
| Username | Who logged in |
| Status | success/failed/denied/mfa_verified |
| Risk | Low/Medium/High indicator |
| IP Address | Source IP |
| Browser | Browser/OS info |
| Reason | Why it failed (if applicable) |
| Login Time | When |

---

## 🔍 API Endpoints Available

### Get Recent Logins
```bash
GET /api/dashboard/recent-logins?limit=20
```

### Get Login History (Advanced Filter)
```bash
GET /api/dashboard/login-history?limit=50&riskLevel=High
GET /api/dashboard/login-history?loginStatus=failed
GET /api/dashboard/login-history?ipAddress=192.168.1.100
```

### Get Login Statistics
```bash
GET /api/dashboard/login-history-stats?timeIntervalMinutes=60
```

### Get User's Login History
```bash
GET /api/dashboard/user-login-history/USER_ID?limit=20
```

### Get Failed Attempts in Date Range
```bash
GET /api/dashboard/failed-login-attempts?startDate=2024-02-20&endDate=2024-02-21
```

### Get Risky Sessions
```bash
GET /api/dashboard/risky-sessions?riskThreshold=High&limit=50
```

---

## 🗄️ Database Structure

### login_history Table Created With:
- ✅ All required fields (username, IP, browser, risk level, etc.)
- ✅ Proper indexes for fast queries
- ✅ Foreign key to users table
- ✅ JSON metadata field for extensibility

### Fields Stored:
| Field | Purpose |
|-------|---------|
| username | User who logged in |
| loginStatus | success/failed/denied/account_locked/mfa_verified |
| riskLevel | Low/Medium/High |
| riskScore | 0-100 numeric score |
| ipAddress | Source IP for geo-detection |
| userAgent | Browser fingerprinting |
| browser | Browser name/version |
| osType | Operating system |
| loginTime | Timestamp |
| failureReason | Why it failed |
| mfaVerified | MFA completion status |

---

## 🧪 Manual Testing With curl

### 1. Login and Get Token
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin01",
    "password": "Admin@12345",
    "deviceInfo": {
      "userAgent": "Mozilla/5.0",
      "osType": "Windows",
      "browser": "Chrome"
    }
  }'
```

### 2. Verify OTP
```bash
curl -X POST http://localhost:5000/api/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com", "username": "admin01"}'
```

### 3. Check Login History
```bash
curl "http://localhost:5000/api/dashboard/recent-logins?limit=20" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 4. Get Statistics
```bash
curl "http://localhost:5000/api/dashboard/login-history-stats?timeIntervalMinutes=60" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🔒 Security Features Verified

✅ **No Raw Passwords Stored**
- Only login status recorded
- Passwords never appear in logs

✅ **Prepared SQL Statements**
- All queries use parameterized statements
- SQL injection prevention

✅ **Risk Assessment Integration**
- UEBA analysis on each login
- Anomaly detection
- Device verification

✅ **Audit Trail**
- Every login recorded
- Failed attempts tracked
- Reason for failure captured

---

## 📋 What Gets Recorded

### Successful Login
- ✅ Username
- ✅ IP address
- ✅ Browser/Device info
- ✅ Risk score (from UEBA)
- ✅ Timestamp
- ✅ MFA status

### Failed Login
- ✅ Attempted username
- ✅ IP address
- ✅ Browser info
- ✅ Failure reason (wrong password, account locked, etc.)
- ✅ Risk score (escalates with attempts)
- ✅ Timestamp

### Security Risk Alert
- ✅ Username (if known)
- ✅ IP address
- ✅ Risk assessment reason
- ✅ Full context
- ✅ Record marked as "Denied"

---

## 🎯 Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| No login history showing | Ensure backend is running and database initialized |
| Dashboard not auto-updating | Check browser console for API errors, verify token |
| Risk scores seem wrong | Check UEBA service, verify device fingerprinting |
| Failed logins not recorded | Verify auth route is hitting `recordLoginHistory()` |
| MFA records missing | Ensure `/verify-mfa` endpoint calls `recordLoginHistory()` |

---

## 📞 Troubleshooting

### Check Database Connection
```bash
cd backend
npm run db:check
```

### View Raw Login History Records
```bash
# Login to MySQL
mysql -u root -p zerotrust

# Query login history
SELECT username, loginStatus, riskLevel, loginTime FROM login_history ORDER BY loginTime DESC LIMIT 10;
```

### Check API Response
```bash
curl "http://localhost:5000/api/dashboard/recent-logins?limit=5" \
  -H "Authorization: Bearer TOKEN" \
  -v
```

---

## ✨ Feature Summary

| Requirement | Status | Notes |
|-----------|--------|-------|
| Record successful logins | ✅ Done | Automatic on password verification |
| Record failed logins | ✅ Done | Captured with failure reason |
| Store username | ✅ Done | username field |
| Store login_time | ✅ Done | loginTime timestamp |
| Store IP address | ✅ Done | ipAddress field |
| Store device/browser | ✅ Done | userAgent, browser, osType fields |
| Store login status | ✅ Done | loginStatus field |
| Store risk level | ✅ Done | riskLevel (Low/Medium/High) |
| Dashboard display | ✅ Done | Login History section with auto-refresh |
| Auto-update dashboard | ✅ Done | Refreshes every 10 seconds |
| No raw passwords | ✅ Done | Only status recorded |
| Prepared SQL statements | ✅ Done | All queries parameterized |

---

## 🎓 Next Steps

1. **Run the system** following Step 1-3 above
2. **Test login scenarios** from Section 2
3. **Verify Dashboard display** in browser
4. **Check API endpoints** with curl commands
5. **Review database records** via MySQL
6. **Monitor real-time updates** as new logins occur

Enjoy your new Login Auditing Feature! 🎉
