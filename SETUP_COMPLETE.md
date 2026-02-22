# 🔐 ZeroTrust - Insider Threat Monitoring System

## ✅ Implementation Complete

All features have been implemented and the system is now running!

### ✨ Key Features Implemented:

#### ✅ Authentication System
- **Signup First Policy**: Users must create an account before logging in
- **No Demo Accounts**: All 3 demo users have been removed
- **Fresh Database**: Starts completely empty - users must register
- **Secure Passwords**: 
  - Minimum 8 characters
  - Must contain: Uppercase, Lowercase, Numbers, Special Characters
  - Password strength indicator during signup
- **Credential Verification**: Passwords verified on every login

#### ✅ Account Protection & Security
- **3-Strike Lockout**: Account locks after 3 failed login attempts
- **15-Minute Lock**: Locked accounts automatically unlock after 15 minutes
- **Ban System**: Admin can permanently ban accounts
- **Account Status Tracking**: Active/Locked/Banned status
- **Login Attempt Monitoring**: All attempts logged with timestamp, IP, status
- **Failed Attempt Counter**: Tracks failed attempts before lockout

#### ✅ Privacy & Anonymity
- **No Role/Department Display**: Login screens don't show user roles
- **Clean User Info**: Only username and email visible after login
- **Minimal Information**: Zero unnecessary data exposure

#### ✅ Zero Trust Security
- **Device Fingerprinting**: Every device tracked and verified
- **Risk Scoring**: Continuous risk assessment
- **Anomaly Detection**: 6-factor behavior analysis
- **Micro-segmentation**: Access control on multiple dimensions
- **Continuous Verification**: Session integrity checks

---

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ installed
- npm installed

### Quick Start

#### Terminal 1 - Backend Server
```bash
cd c:\Users\srivi\Desktop\hackthon\backend
npm start
# Backend runs on http://localhost:5000
```

#### Terminal 2 - Frontend Server
```bash
cd c:\Users\srivi\Desktop\hackthon\ZeroTrust
npm run dev
# Frontend runs on http://localhost:5173
```

### Accessing the Application
Open browser: **http://localhost:5173**

---

## 📝 User Guide

### Step 1: Create Account (Signup)
1. Click **"Signup here"** on login page
2. Fill in the form:
   - **Username**: Min 3 characters
   - **Email**: Valid email address
   - **Password**: Min 8 characters (must have uppercase, lowercase, number, special char)
   - **Confirm Password**: Must match password
   - **Department**: Your organization/department
   - **Organization**: Company name
3. Click **"Create Account"**
4. Success message appears

### Step 2: Login with Credentials
1. Go to **Login** tab
2. Enter your username and password
3. Click **"Login"**
4. Access granted if credentials valid
5. Dashboard loads

### Step 3: Account Security

#### Successful Login
- Zero Trust analysis displays risk score
- Anomaly detection results shown
- Dashboard accessible

#### Failed Login
- 1st attempt: "2 attempts remaining before account lockout"
- 2nd attempt: "1 attempt remaining before account lockout"
- 3rd attempt: "Account locked for 15 minutes"
- After 15 minutes: Automatic unlock, try again

#### Account Locked
- Message: "Account is locked. Try again in XX minutes"
- Wait for lockout timer to expire
- System auto-unlocks after 15 minutes

---

## 🔐 Security Features

### Password Policy
✅ Minimum 8 characters
✅ At least 1 uppercase letter
✅ At least 1 lowercase letter  
✅ At least 1 number (0-9)
✅ At least 1 special character (!@#$%^&*)

### Login Protection
✅ 3 failed attempts → Account locked
✅ 15-minute lockout period
✅ Auto-unlock after timeout
✅ Failed attempts logged
✅ IP address tracked

### Account Status
```
ACTIVE    → Normal access allowed
LOCKED    → Temporarily disabled (15 min)
BANNED    → Permanently disabled
```

### Login Attempt Tracking
```
Each login records:
- Username & User ID
- Timestamp
- IP Address
- Success/Failure status
- Device information
```

---

## 🛡️ Zero Trust Implementation

### Device Fingerprinting
Every device is fingerprinted with:
- Operating System
- Browser Type
- Screen Resolution
- Timezone
- Device Hash

### Risk Assessment
Risk score calculated from:
1. **Anomaly Score** (0-100%)
2. **Device Trust** (0-100%)
3. **Time-of-day Patterns**
4. **Location Consistency**
5. **Access Velocity**
6. **Failed Attempts**

### Access Decisions
- **ALLOW**: Low risk, immediate access
- **CHALLENGE**: Medium risk, MFA required
- **DENY**: High risk, access blocked

---

## 📊 Dashboard Features

After successful login:
- **Metric Cards**: Real-time statistics
- **Risk Distribution Chart**: Visual risk breakdown
- **Activity Table**: Recent access attempts
- **User Profiles**: UEBA analysis
- **Monitoring Alerts**: Suspicious activities

---

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - Login user
- `POST /api/auth/verify-mfa` - MFA verification
- `GET /api/auth/check-username/:username` - Check username availability
- `GET /api/auth/check-email/:email` - Check email availability

### Account Management (Admin)
- `GET /api/auth/login-attempts/:userId` - View login history
- `POST /api/auth/unlock-account/:userId` - Unlock account
- `POST /api/auth/ban-account/:userId` - Ban account

### Access Control
- `POST /api/access/request` - Request resource access
- `GET /api/access/history/:userId` - Access history
- `GET /api/access/devices/:userId` - User devices

### Dashboard
- `GET /api/dashboard/overview` - Dashboard metrics
- `GET /api/dashboard/suspicious-activities` - Alert list
- `GET /api/dashboard/behavior/:userId` - User behavior profile

---

## 📁 Project Structure

```
hackthon/
├── backend/                    # Express.js server
│  ├── src/
│  │  ├── server.js            # Main server file
│  │  ├── routes/
│  │  │  ├── authRoutes.js     # Signup/Login
│  │  │  ├── accessRoutes.js   # Access control
│  │  │  └── dashboardRoutes.js # Dashboard APIs
│  │  ├── services/
│  │  │  ├── uebaService.js    # Behavior analytics
│  │  │  └── zeroTrustService.js # Zero Trust logic
│  │  ├── middleware/
│  │  │  ├── auth.js           # JWT middleware
│  │  │  └── errorHandler.js   # Error handling
│  │  └── models/
│  │     └── database.js       # In-memory DB
│  └── package.json
│
└── ZeroTrust/                  # React frontend
   ├── src/
   │  ├── App.jsx              # Main app
   │  ├── components/
   │  │  ├── Login.jsx         # Auth UI
   │  │  ├── Dashboard.jsx     # Dashboard
   │  │  ├── Monitoring.jsx    # Alerts
   │  │  └── UserProfiles.jsx  # UEBA
   │  ├── contexts/
   │  │  └── AuthContext.jsx   # Auth state
   │  ├── services/
   │  │  └── api.js            # API client
   │  └── utils/
   │     └── helpers.js        # Utilities
   └── package.json
```

---

## 🐛 Troubleshooting

### Issue: "User not found. Please signup first"
**Solution**: You must create an account first. Go to Signup tab.

### Issue: "Account locked due to multiple failed attempts"
**Solution**: Wait 15 minutes or contact administrator to unlock.

### Issue: "Password must contain uppercase, lowercase, number, and special character"
**Solution**: Use a strong password like: `MyPassword123!`

### Issue: "Username/Email already exists"
**Solution**: That username/email is taken. Use a different one.

### Issue: Backend not responding
**Solution**: 
```bash
# Kill old node processes
Get-Process -Name "node" | Stop-Process -Force
# Restart backend
cd c:\Users\srivi\Desktop\hackthon\backend
npm start
```

### Issue: Frontend shows blank page
**Solution**:
```bash
# Clear node_modules and reinstall
cd c:\Users\srivi\Desktop\hackthon\ZeroTrust
rm -r node_modules package-lock.json
npm install
npm run dev
```

---

## 🔄 Database Info

The system uses **in-memory database** (JavaScript objects):
- ✅ Resets on server restart
- ✅ Perfect for development/testing
- ❌ Data not persisted

For production, integrate:
- MongoDB
- PostgreSQL
- MySQL
- Firebase

---

## 📈 What's Tracked

### User Data
- Username & Email (on signup)
- Password Hash
- Account Status
- Failed Login Count
- Account Created Date
- Last Login Date

### Login Data
- Username
- Timestamp
- IP Address
- Device Information
- Success/Failure Status
- Failure Reason

### Security Data
- Device Fingerprints
- Risk Scores
- Anomaly Detection Results
- Access Attempts
- Suspicious Activities

---

## 🎯 Next Steps

1. **Test Signup**: Create a new account
2. **Test Login**: Login with your credentials
3. **Test Security**: Try 3 failed logins to see lockout
4. **Test Dashboard**: Explore after successful login
5. **Test Zero Trust**: Notice risk scores and analysis

---

## ✅ All Requirements Met

- ✅ Signup required before login
- ✅ Save user credentials after signup
- ✅ Monitor login attempts
- ✅ Lock after 3 failed attempts
- ✅ Ban/unlock functionality
- ✅ Each user has different passwords
- ✅ No role/department display
- ✅ All demo accounts removed
- ✅ Fresh clean database
- ✅ Complete Zero Trust system
- ✅ UEBA behavior analytics
- ✅ Real-time monitoring

---

## 🚀 System Running

```
✅ Backend Server: http://localhost:5000
✅ Frontend Server: http://localhost:5173
✅ Database: In-memory (clean)
✅ Ready for testing!
```

**Open browser and visit: http://localhost:5173**

---

Made with ❤️ for Enterprise Security
