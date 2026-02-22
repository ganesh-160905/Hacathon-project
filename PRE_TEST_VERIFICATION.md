# ✅ Pre-Test Verification Checklist

Run through this before testing to ensure everything is properly configured.

---

## 🔧 Backend Configuration

### 1. Check Database Connection
```bash
# In backend terminal, you should see:
[DB] Connected to MySQL database
# or
[MySQL] Connection pool created with X connections
```

### 2. Check Environment Variables (if needed)
See if `.env` file exists in `backend/`:
```bash
EMAIL_SERVICE=gmail
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
APP_PASSWORD=your-app-password
```

### 3. Start Backend
```bash
cd backend
npm start
```

✅ You should see:
```
✅ Database connected
✅ Server running on port 5000
✅ Email service initialized (or dev mode)
```

---

## 🎨 Frontend Configuration

### 1. Start Frontend
```bash
cd ZeroTrust
npm run dev
```

✅ You should see:
```
  ➜  Local:   http://localhost:5174/
  ➜  press h to show help
```

### 2. Open Browser
```
Go to: http://localhost:5174
```

✅ You should see:
```
🔐 ZeroTrust
Insider Threat Monitoring System
```

---

## 📊 Component Readiness Check

### Login Component (`src/components/Login.jsx`)
- [ ] Has signup form with phone validation
- [ ] Has login form with username/password
- [ ] Has OTP input field (appears after login success)
- [ ] Has "Request OTP" button
- [ ] Has console logging for `[LOGIN RESPONSE]`
- [ ] Has console logging for `[OTP VERIFY]`

### API Service (`src/services/api.js`)
- [ ] Has `authAPI.login()` function
- [ ] Has `authAPI.requestOTP()` function
- [ ] Has `authAPI.verifyMFA()` function
- [ ] All functions point to `http://localhost:5000/api`

### Device Info Helper (`src/utils/helpers.js`)
- [ ] Has `getDeviceInfo()` function
- [ ] Includes `userAgent` field
- [ ] Exports function properly

### Auth Routes (`backend/src/routes/authRoutes.js`)
- [ ] Has `/signup` endpoint
- [ ] Has `/login` endpoint
- [ ] Has `/request-otp` endpoint
- [ ] Has `/verify-mfa` endpoint
- [ ] Has `[LOGIN]` logging
- [ ] Has `[VERIFY-MFA]` logging

---

## 🚨 Quick Error Detection

If you see these errors, here's what to do:

### Error: "Cannot POST /api/auth/login"
```
Issue: Backend not running or wrong port
Fix: 
  1. Check backend terminal shows: "Server running on port 5000"
  2. Check frontend API_BASE_URL = 'http://localhost:5000/api'
  3. Restart both if needed
```

### Error: "User not found. Please signup first"
```
Issue: User doesn't exist in database
Fix:
  1. Create account first using SIGNUP tab
  2. Use exact same username/password for login
```

### Error: "Missing required fields when entering OTP"
```
Issue: Backend not receiving userId/deviceId/mfaCode
Fix:
  1. Check browser console for [LOGIN RESPONSE] log
  2. Check backend terminal for [VERIFY-MFA] log
  3. Identify which field is missing (see QUICK_LOGIN_TEST.md)
```

### Error: "Invalid or expired OTP"
```
Issue: OTP code is wrong or expired
Fix:
  1. Check you entered correct 6-digit code
  2. Check code is not more than 2 minutes old
  3. Request new OTP if timeout
  4. Check backend terminal for OTP if dev mode
```

---

## 📱 Testing Path

```
[Start] → [Signup] → [User Created] → [Login] → [Password Verified]
   ↓
[OTP Email Sent] → [Enter OTP] → [OTP Verified] → [Dashboard]
   ↓
[Login History Recorded] → [Success]
```

---

## 🔍 What to Watch For

### In Browser Console (F12 → Console)
```
✅ Should see: [LOGIN] Sending request with: { username, password, deviceInfo }
✅ Should see: [LOGIN RESPONSE] Received: { hasDeviceId: true, deviceId: "...", userId: "..." }
✅ Should see: [OTP VERIFY] Sending MFA request with: { userId, deviceId, mfaCode }
```

### In Backend Terminal
```
✅ Should see: [AUTH] Login successful for: username
✅ Should see: [VERIFY-MFA] Request received with fields: { userId: true, deviceId: true, mfaCode: true }
✅ Should see: [LOGIN HISTORY] Recording successful MFA verification
```

### In Browser Network Tab (F12 → Network)
- POST to `http://localhost:5000/api/auth/login` should return 200 with deviceId
- POST to `http://localhost:5000/api/auth/request-otp` should return 200
- POST to `http://localhost:5000/api/auth/verify-mfa` should return 200 with token

---

## ❓ Before You Test

1. **Do you have backend running?**
   ```bash
   npm start (from backend folder)
   ```

2. **Do you have frontend running?**
   ```bash
   npm run dev (from ZeroTrust folder)
   ```

3. **Is database connected?**
   - Check backend terminal for connection message
   - If not, check MySQL is running

4. **Is email configured or dev mode?**
   - If configured: OTP will be emailed
   - If dev mode: OTP will be in backend terminal

---

## 🎯 Ready to Test?

1. ✅ Verified backend is running
2. ✅ Verified frontend is running
3. ✅ Opened http://localhost:5174
4. ✅ Opened browser Developer Tools (F12)
5. ✅ Ready to follow QUICK_LOGIN_TEST.md

**Then proceed to [QUICK_LOGIN_TEST.md](QUICK_LOGIN_TEST.md)** to test the complete flow!

---

## After Testing

When you complete the test, provide us with:

1. **Screenshots:**
   - Browser console logs
   - Backend terminal output
   - Any error messages on screen

2. **What worked:**
   - ✅ Which steps completed successfully?

3. **What failed:**
   - ❌ Which step showed an error?
   - What's the exact error message?

4. **System info:**
   - Your email address used for signup
   - Which browser you're using
   - Your OS (Windows/Mac/Linux)

This will help identify the exact issue! 🚀
