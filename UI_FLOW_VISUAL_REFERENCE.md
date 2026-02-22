# 🎨 UI Flow - Visual Reference for Login & OTP

Visual representations of what you should see at each step.

---

## Screen 1: Initial Load

```
┌─────────────────────────────────────┐
│    🔐 ZeroTrust                     │
│  Insider Threat Monitoring System   │
├─────────────────────────────────────┤
│  [Login]  [Signup]                  │
├─────────────────────────────────────┤
│                                     │
│  Welcome Back                       │
│                                     │
│  Username: [____________]           │
│           👤                        │
│                                     │
│  Password: [____________]           │
│           🔒                        │
│           [👁 Show Password]        │
│                                     │
│  ┌─────────────────────────────────┐│
│  │  [Login]                        ││
│  └─────────────────────────────────┘│
│                                     │
│  Don't have account?                │
│  [Signup here]                      │
│                                     │
└─────────────────────────────────────┘
```

---

## Screen 2: Signup Tab

```
┌─────────────────────────────────────┐
│    🔐 ZeroTrust                     │
│  Insider Threat Monitoring System   │
├─────────────────────────────────────┤
│  [Login]  [Signup]                  │
├─────────────────────────────────────┤
│                                     │
│  Create Account                     │
│                                     │
│  Username: [____________]           │
│           👤                        │
│                                     │
│  Email: [____________]              │
│        ✉️                           │
│                                     │
│  Phone: [____________]              │
│        📱  (Format: 1234567890)     │
│                                     │
│  Password: [____________]           │
│           🔒                        │
│                                     │
│  Confirm: [____________]            │
│           🔒                        │
│                                     │
│  Department: [IT ▼]                 │
│                                     │
│  ┌─────────────────────────────────┐│
│  │  [Create Account]               ││
│  └─────────────────────────────────┘│
│                                     │
└─────────────────────────────────────┘
```

---

## Screen 3: After Signup Success

```
┌─────────────────────────────────────┐
│    🔐 ZeroTrust                     │
│  Insider Threat Monitoring System   │
├─────────────────────────────────────┤
│  [Login]  [Signup]                  │
├─────────────────────────────────────┤
│                                     │
│  Create Account                     │
│                                     │
│  ┌────────────────────────────────┐│
│  │ ✅ Signup successful!           ││
│  │                                ││
│  │ Your account is ready to use.  ││
│  │ Go to Login tab to sign in.    ││
│  └────────────────────────────────┘│
│                                     │
│  (Form fields cleared)              │
│                                     │
└─────────────────────────────────────┘
```

---

## Screen 4: Login - Enter Credentials

```
┌─────────────────────────────────────┐
│    🔐 ZeroTrust                     │
│  Insider Threat Monitoring System   │
├─────────────────────────────────────┤
│  [Login]  [Signup]                  │
├─────────────────────────────────────┤
│                                     │
│  Welcome Back                       │
│                                     │
│  Username: [user123_______]         │
│           👤                        │
│                                     │
│  Password: [*****_______]           │
│           🔒                        │
│           [👁 Show Password]        │
│                                     │
│  ┌─────────────────────────────────┐│
│  │  [Logging in...   ⟳]           ││
│  └─────────────────────────────────┘│
│                                     │
│  Don't have account?                │
│  [Signup here]                      │
│                                     │
└─────────────────────────────────────┘
```

### 📱 What's Happening:
- Backend verifying credentials
- Device info being collected
- Zero Trust analysis running
- Device ID being generated

### 🔍 Browser Console Shows:
```javascript
[LOGIN] Sending request with: {
  username: true,
  password: true,
  deviceInfo: true,
  deviceInfoHasUserAgent: true
}
```

---

## Screen 5: After Password Verification - Before OTP

```
┌─────────────────────────────────────┐
│    🔐 ZeroTrust                     │
│  Insider Threat Monitoring System   │
├─────────────────────────────────────┤
│  [Login]  [Signup]                  │
├─────────────────────────────────────┤
│                                     │
│  Welcome Back                       │
│                                     │
│  ┌────────────────────────────────┐│
│  │ ✅ Login successful!            ││
│  │ Check your email and click     ││
│  │ "Request OTP" to receive the   ││
│  │ verification code.             ││
│  └────────────────────────────────┘│
│                                     │
│  ┌────────────────────────────────┐│
│  │ 🛡️ Security Analysis           ││
│  │                                ││
│  │ Risk Score: 25%                ││
│  │ Anomaly: 15%                   ││
│  │ Status: ACCEPT                 ││
│  └────────────────────────────────┘│
│                                     │
│  ┌─────────────────────────────────┐│
│  │  [🔔 Request OTP]              ││
│  └─────────────────────────────────┘│
│                                     │
│  Switch to Login tab to try again   │
│                                     │
└─────────────────────────────────────┘
```

### ✅ Status at This Point:
- ✅ Password verified
- ✅ Device ID generated
- ✅ User ID received
- ✅ Zero Trust passed
- ⏳ Waiting for OTP request

### 🔍 Browser Console Shows:
```javascript
[LOGIN RESPONSE] Received: {
  hasDeviceId: true,
  deviceId: "device_1a2b3c4d5e6f",
  userId: "user_9876543210",
  userEmail: "user123@gmail.com"
}
```

---

## Screen 6: After Clicking "Request OTP"

```
┌─────────────────────────────────────┐
│    🔐 ZeroTrust                     │
│  Insider Threat Monitoring System   │
├─────────────────────────────────────┤
│  [Login]  [Signup]                  │
├─────────────────────────────────────┤
│                                     │
│  Welcome Back                       │
│                                     │
│  ┌────────────────────────────────┐│
│  │ ✅ OTP sent to                  ││
│  │ user123@gmail.com. Check your  ││
│  │ email and enter the code below ││
│  │ Expires in: 120s                ││
│  └────────────────────────────────┘│
│                                     │
│  ┌────────────────────────────────┐│
│  │ ✓ Password verified            ││
│  │                                ││
│  │ OTP sent to:                   ││
│  │ user123@gmail.com              ││
│  │ Expires in: 119s [COUNTDOWN]   ││
│  └────────────────────────────────┘│
│                                     │
│  Enter OTP Code                     │
│  ┌────────────────────────────────┐│
│  │  _ _ _ _ _ _                   ││
│  │ [🔒 Numeric input field]       ││
│  └────────────────────────────────┘│
│                                     │
│  ┌─────────────────────────────────┐│
│  │  [Verify OTP (Disabled)]        ││
│  │  (Button enabled when 6 digits) ││
│  └─────────────────────────────────┘│
│                                     │
└─────────────────────────────────────┘
```

### 📧 What to Do:
1. Check your email for 6-digit code
2. Or check backend terminal if dev mode
3. Copy the 6-digit number
4. Paste in the OTP Code field

---

## Screen 7: Entering OTP Code

```
┌─────────────────────────────────────┐
│    🔐 ZeroTrust                     │
│  Insider Threat Monitoring System   │
├─────────────────────────────────────┤
│  [Login]  [Signup]                  │
├─────────────────────────────────────┤
│                                     │
│  Welcome Back                       │
│                                     │
│  ┌────────────────────────────────┐│
│  │ ✅ OTP sent to user123@gmail.. ││
│  │ Expires in: 085s                ││
│  └────────────────────────────────┘│
│                                     │
│  ┌────────────────────────────────┐│
│  │ ✓ Password verified            ││
│  │ OTP sent to: user123@gmail.com ││
│  │ Expires in: 84s                ││
│  └────────────────────────────────┘│
│                                     │
│  Enter OTP Code                     │
│  ┌────────────────────────────────┐│
│  │  1 2 3 4 5 6                   ││
│  │ [🔒 Input: 123456]             ││
│  └────────────────────────────────┘│
│                                     │
│  ┌─────────────────────────────────┐│
│  │  [Verify OTP] ✅ [ENABLED]      ││
│  └─────────────────────────────────┘│
│                                     │
└─────────────────────────────────────┘
```

### ⌨️ Action:
- Button enabled when 6 digits entered
- Click "Verify OTP"

### 🔍 Browser Console Shows:
```javascript
[OTP VERIFY] Sending MFA request with: {
  userId: "user_9876543210",
  deviceId: "device_1a2b3c4d5e6f",
  mfaCode: "123456",
  otpCodeLength: 6
}
```

---

## Screen 8: Verifying OTP

```
┌─────────────────────────────────────┐
│    🔐 ZeroTrust                     │
│  Insider Threat Monitoring System   │
├─────────────────────────────────────┤
│  [Login]  [Signup]                  │
├─────────────────────────────────────┤
│                                     │
│  Welcome Back                       │
│                                     │
│  ┌────────────────────────────────┐│
│  │ ✅ OTP sent to user123@gmail.. ││
│  └────────────────────────────────┘│
│                                     │
│  ┌────────────────────────────────┐│
│  │ ✓ Password verified            ││
│  │ OTP sent to: user123@gmail.com ││
│  │ Expires in: 065s                ││
│  └────────────────────────────────┘│
│                                     │
│  Enter OTP Code                     │
│  ┌────────────────────────────────┐│
│  │  1 2 3 4 5 6                   ││
│  └────────────────────────────────┘│
│                                     │
│  ┌─────────────────────────────────┐│
│  │  [⟳ Verifying OTP...]          ││
│  └─────────────────────────────────┘│
│                                     │
└─────────────────────────────────────┘
```

### 📱 What's Happening:
- Backend verifying OTP code
- Checking expiry time
- Generating JWT token
- Recording to login_history

---

## Screen 9: OTP Verified - Success

```
┌─────────────────────────────────────┐
│    🔐 ZeroTrust                     │
│  Insider Threat Monitoring System   │
├─────────────────────────────────────┤
│  [Redirecting to Dashboard...]      │
│                                     │
│  ┌────────────────────────────────┐│
│  │ ✅ Login Successful!            ││
│  │                                ││
│  │ You are being redirected to    ││
│  │ your dashboard...              ││
│  │                                ││
│  │ [Authenticating ⟳ ⟳ ⟳]       ││
│  └────────────────────────────────┘│
│                                     │
│                                     │
└─────────────────────────────────────┘
```

### ⏳ Then:
- Page redirects to Dashboard
- Token stored in browser
- Enter Dashboard view

---

## Screen 10: Dashboard - Successful Login

```
┌────────────────────────────────────────────────┐
│  🔐 ZeroTrust Dashboard         [👤] [⚙️] [🚪] │
├────────────────────────────────────────────────┤
│  Welcome, user123! ✅ Access Granted          │
├────────────────────────────────────────────────┤
│                                                │
│  📊 Overview                                    │
│  ├─ Risk Level: Low (25%)                      │
│  ├─ Anomalies Detected: 2                      │
│  └─ Last Login: Just now                       │
│                                                │
│  🎯 Access Requests                            │
│  ├─ Pending: 1                                 │
│  └─ [View All]                                 │
│                                                │
│  🛡️ Security Status                            │
│  ├─ Devices: 1 (current device)                │
│  ├─ MFA: Enabled                               │
│  └─ Status: ✅ Protected                       │
│                                                │
│  📈 Activity                                    │
│  ├─ Last Updated: 2 minutes ago                │
│  └─ [View History]                             │
│                                                │
│  [Request Access] [Monitor] [Settings]         │
│                                                │
└────────────────────────────────────────────────┘
```

### ✅ Success Indicators:
- Welcome message with username
- Dashboard content visible
- Token valid
- User ID stored
- Login history recorded

---

## ❌ Error Screen Examples

### Error 1: Wrong OTP

```
┌─────────────────────────────────────┐
│    🔐 ZeroTrust                     │
│  Insider Threat Monitoring System   │
├─────────────────────────────────────┤
│  [Login]  [Signup]                  │
├─────────────────────────────────────┤
│                                     │
│  Welcome Back                       │
│                                     │
│  ┌────────────────────────────────┐│
│  │ ❌ Invalid or expired OTP       ││
│  │                                ││
│  │ Please check the code and try  ││
│  │ again, or request a new OTP.   ││
│  └────────────────────────────────┘│
│                                     │
│  ┌────────────────────────────────┐│
│  │ ✓ Password verified            ││
│  │ OTP sent to: user123@gmail.com ││
│  │ Expires in: 045s                ││
│  └────────────────────────────────┘│
│                                     │
│  Enter OTP Code                     │
│  ┌────────────────────────────────┐│
│  │      [🔒 Input field]          ││
│  └────────────────────────────────┘│
│                                     │
│  ┌─────────────────────────────────┐│
│  │  [Request OTP] [Verify OTP]    ││
│  └─────────────────────────────────┘│
│                                     │
└─────────────────────────────────────┘
```

✅ Fix: Click "Request OTP" for new code

---

### Error 2: Missing Required Fields (DEBUG)

```
┌─────────────────────────────────────┐
│    🔐 ZeroTrust                     │
│  Insider Threat Monitoring System   │
├─────────────────────────────────────┤
│  [Login]  [Signup]                  │
├─────────────────────────────────────┤
│                                     │
│  Welcome Back                       │
│                                     │
│  ┌────────────────────────────────┐│
│  │ ❌ Missing required fields      ││
│  │                                ││
│  │ Please try logging in again.   ││
│  └────────────────────────────────┘│
│                                     │
│  Username: [____________]           │
│  Password: [____________]           │
│                                     │
│  ┌─────────────────────────────────┐│
│  │  [Login]                        ││
│  └─────────────────────────────────┘│
│                                     │
└─────────────────────────────────────┘
```

✅ Fix: 
1. Check browser console for `[OTP VERIFY]` log
2. Check which field is missing
3. Use LOGIN_OTP_COMPLETE_GUIDE.md to debug

---

### Error 3: Account Locked (After 3 Failed)

```
┌─────────────────────────────────────┐
│    🔐 ZeroTrust                     │
│  Insider Threat Monitoring System   │
├─────────────────────────────────────┤
│  [Login]  [Signup]                  │
├─────────────────────────────────────┤
│                                     │
│  Welcome Back                       │
│                                     │
│  ┌────────────────────────────────┐│
│  │ 🔒 Account BLOCKED             ││
│  │                                ││
│  │ Too many failed attempts.      ││
│  │ Try again in 15 minutes.       ││
│  └────────────────────────────────┘│
│                                     │
│  (Form disabled temporarily)        │
│                                     │
└─────────────────────────────────────┘
```

✅ Fix: Wait 15 minutes, then try again

---

## 📋 State Tracking

### Before Login
```javascript
State {
  username: "",
  password: "",
  userId: "",
  deviceId: "",
  loginEmail: "",
  otpCode: "",
  otpWaitingForVerification: false
}
```

### After Password Verification
```javascript
State {
  username: "user123",
  password: (cleared for security),
  userId: "user_9876543210",           // ✅ SET
  deviceId: "device_1a2b3c4d5e6f",    // ✅ SET
  loginEmail: "user123@gmail.com",     // ✅ SET
  otpCode: "",
  otpWaitingForVerification: false
}
```

### After Request OTP
```javascript
State {
  username: "user123",
  userId: "user_9876543210",           // ✅ PRESERVED
  deviceId: "device_1a2b3c4d5e6f",    // ✅ PRESERVED
  loginEmail: "user123@gmail.com",     // ✅ PRESERVED
  otpCode: "",
  otpWaitingForVerification: true      // ✅ UPDATED
}
```

### After OTP Entered
```javascript
State {
  username: "user123",
  userId: "user_9876543210",           // ✅ NEEDED
  deviceId: "device_1a2b3c4d5e6f",    // ✅ NEEDED
  loginEmail: "user123@gmail.com",
  otpCode: "123456",                   // ✅ NEEDED
  otpWaitingForVerification: true
}
```

---

## 🔍 Console Log Reference

### What to Look For:

**✅ Successful Flow**
```
[LOGIN] Sending request with: { ... }
[LOGIN RESPONSE] Received: {
  hasDeviceId: true,
  deviceId: "device_...",
  userId: "user_...",
  userEmail: "..." 
}
[OTP VERIFY] Sending MFA request with: {
  userId: "user_...",
  deviceId: "device_...",
  mfaCode: "123456",
  otpCodeLength: 6
}
```

**❌ Problem Indicators**
```
❌ [LOGIN RESPONSE] deviceId: undefined
❌ [LOGIN RESPONSE] userId: undefined
❌ [OTP VERIFY] Not in console (might not be calling verify)
❌ Only [LOGIN] but no [LOGIN RESPONSE]
```

---

## Ready to Test?

Now follow **QUICK_LOGIN_TEST.md** to go through this flow step by step!

The visual reference above shows exactly what you should see at each stage. 🎯
