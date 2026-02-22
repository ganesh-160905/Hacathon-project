# 🚀 Quick Login Test - Step by Step

## Prerequisites
- Backend running: `npm start` from `backend/` folder
- Frontend running: `npm run dev` from `ZeroTrust/` folder
- Email service configured (or check backend logs for dev OTP)

---

## QUICK TEST (5 minutes)

### Step 1: Create Account
```
URL: http://localhost:5174
Tab: SIGNUP

Fill in:
  Username: user123
  Email: user123@gmail.com  (or any email you have access to)
  Phone: 9876543210
  Password: SecurePass@123
  Confirm Password: SecurePass@123
  Department: IT

Click: Create Account
Result: Should show "✅ Signup successful!"
```

### Step 2: Login - Password
```
Tab: LOGIN

Fill in:
  Username: user123
  Password: SecurePass@123

**BEFORE clicking, open Browser Console: Press F12**

Click: Login
```

**Check Console (F12 → Console tab):**
```
Look for: [LOGIN RESPONSE] Received: { ... }
Expected to see: deviceId and userId showing as actual values
```

**On screen:**
```
Should show: "✅ Login successful! Check your email and click "Request OTP" to receive..."
And: "Request OTP" button should appear
```

### Step 3: Request OTP
```
Click: "Request OTP" button
```

**What happens:**
- Backend will send OTP to your email
- Or if dev mode, check backend terminal for OTP code
- Screen should show: "✅ OTP sent to user123@gmail.com. Check your email..."

**Get OTP:**
- Check your email for 6-digit code
- Or check backend terminal if debugging

### Step 4: Enter OTP
```
Copy the 6-digit OTP
Paste in "Enter OTP Code" field
```

**Check Console Again:**
```
Look for: [OTP VERIFY] Sending MFA request with: { ... }
Should show: userId, deviceId, mfaCode all present
```

**Check Backend Terminal:**
```
Look for: [VERIFY-MFA] Request received with fields: { ... }
Should show: userId: true, deviceId: true, mfaCode: true
```

### Step 5: Verify OTP
```
Click: "Verify OTP" button
```

**Expected Results:**
- If all fields present: ✅ Success message
- If fields missing: ❌ "Missing required fields" error
- If OTP wrong: ❌ "Invalid OTP" error
- If OTP expired: ❌ "OTP expired" error (request new one)

### Step 6: Dashboard
```
If successful:
- Page redirects to /dashboard
- Login history recorded in database
- Token stored in browser
```

---

## 🔍 Debug Output Examples

### What You Should See

**Browser Console - Login Response:**
```javascript
[LOGIN RESPONSE] Received: {
  hasDeviceId: true,
  deviceId: "device_1234567890",
  userId: "user_9876543210",
  userEmail: "user123@gmail.com"
}
```

**Browser Console - OTP Verification:**
```javascript
[OTP VERIFY] Sending MFA request with: {
  userId: "user_9876543210",
  deviceId: "device_1234567890",
  mfaCode: "123456",
  otpCodeLength: 6
}
```

**Backend Terminal - Verification:**
```
[VERIFY-MFA] Request received with fields: {
  userId: true,
  deviceId: true,
  mfaCode: true,
  bodyKeys: ['userId', 'deviceId', 'mfaCode']
}
```

---

## ❌ Troubleshooting

### Problem: "Missing required fields" error

**Check 1: Browser Console** (F12)
- Do you see `[LOGIN RESPONSE]` log?
  - ❌ If NOT → Backend login endpoint issue
  - ✅ If YES → Go to Check 2

**Check 2: OTP Response Log**
- Do you see `[OTP VERIFY]` log with userId and deviceId?
  - ❌ If NOT → States not being stored properly
  - ✅ If YES → Go to Check 3

**Check 3: Backend Terminal**
- Look for `[VERIFY-MFA]` log
- Which field shows `false`?
  - `userId: false` → Check userId state in frontend
  - `deviceId: false` → Check deviceId state in frontend
  - `mfaCode: false` → Check OTP input field is filled

### Problem: "Invalid OTP" error
- Check the 6-digit code is correct
- Check you didn't copy extra spaces
- If > 2 minutes old, request new OTP

### Problem: "OTP expired" error
- Request new OTP
- Expired after 2 minutes

### Problem: Not seeing "Request OTP" button
- Ensure login was successful
- Check `loginEmail` is populated
- Try login again

---

## Terminal Commands Reference

**Start Backend:**
```bash
cd backend
npm install
npm start
```

**Start Frontend:**
```bash
cd ZeroTrust
npm install
npm run dev
```

**Test Email (if configured):**
- Check Gmail/Outlook inbox
- Check spam folder

**If No Email Configured:**
- Check backend terminal
- OTP will be logged there for development

---

## Files Being Tested

- Frontend: `ZeroTrust/src/components/Login.jsx`
- Backend: `backend/src/routes/authRoutes.js`
- API Service: `ZeroTrust/src/services/api.js`
- Database: `backend database.js` (stores login history)

---

## Expected Database Record

After successful login, `login_history` table should have:
```sql
INSERT INTO login_history (
  username,
  loginEmail,  
  loginTime,
  loginStatus,
  authenticationType,
  mfaVerified,
  riskScore,
  anomalyScore,
  decision
) VALUES (
  'user123',
  'user123@gmail.com',
  NOW(),
  'success',
  '2fa',
  1,
  25,
  15,
  'accept'
);
```

---

## ✅ Success Checklist

After complete login flow:
- [ ] Account created successfully
- [ ] Password verification works
- [ ] OTP email received
- [ ] OTP verification works
- [ ] Redirected to Dashboard
- [ ] Browser console shows all logs correctly
- [ ] Backend terminal shows all logs correctly
- [ ] Database has login history record

---

## Report Back With

When you test, please share:
1. Exact error message you get (if any)
2. Screenshot of browser console with logs
3. Screenshot of backend terminal output
4. What step it fails at: Signup / Login / OTP Request / OTP Verify / Dashboard

This will help identify exactly where the issue is! 🎯
