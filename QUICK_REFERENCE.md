# 🎯 Quick Reference

## 🚀 System Status
```
✅ Backend: http://localhost:5000 (Running)
✅ Frontend: http://localhost:5173 (Running)
✅ Database: Clean & Empty (No demo accounts)
✅ Ready: YES
```

## 📖 Quick Start
1. Open: http://localhost:5173
2. Click: "Signup here"
3. Create account with strong password
4. Login with your credentials
5. Dashboard ready!

## 🔐 Strong Password Example
```
❌ weak123
✅ SecurePass123!
✅ MyPassword@2024
✅ Demo#Pass2024
```

## 📋 User Creation Steps
```
1. Username:      Min 3 chars (no spaces)
2. Email:         Valid email address
3. Password:      Min 8 chars, mixed case, number, special
4. Confirm:       Must match password
5. Department:    Your organization
6. Organization:  Company name
7. Click:         Create Account
```

## 🔒 Account Security
```
Attempt 1 Failed → 2 attempts left
Attempt 2 Failed → 1 attempt left  
Attempt 3 Failed → LOCKED 15 MINUTES
After 15 min    → Auto-unlocked
```

## 🛡️ Features Implemented
- ✅ Signup/Login system
- ✅ 3-strike account lockout
- ✅ 15-minute auto-unlock
- ✅ Ban/unlock functionality
- ✅ Password strength validation
- ✅ Zero Trust security
- ✅ UEBA analytics
- ✅ Device fingerprinting
- ✅ Risk scoring
- ✅ Anomaly detection
- ✅ Access monitoring
- ✅ Real-time alerts

## 📊 What You'll See
- Dashboard with metrics
- Risk scores (0-100%)
- Activity log
- User behavior analysis
- Suspicious activity alerts
- Device fingerprints

## 🔑 Important Info
- **No demo accounts** → Must signup first
- **No roles shown** → Privacy first
- **Different passwords** → Each user unique
- **Clean database** → Starts empty
- **Secure by default** → Strong password required

## 📱 Test Scenario
```
1. Create Account: testuser / Test@123456
2. First Login: Success ✓
3. Failed Login: 3x wrong password
4. Account Locked: Wait 15 min
5. Auto-unlock: Try again
6. Login Success: Dashboard shows
```

## 🆘 Common Issues
| Issue | Solution |
|-------|----------|
| User not found | Sign up first |
| Account locked | Wait 15 minutes |
| Weak password | Use uppercase, number, special |
| Email taken | Use different email |
| Backend down | npm start in backend folder |
| Frontend blank | npm install && npm run dev |

## 📞 API Reference
```
POST   /api/auth/signup            → Create account
POST   /api/auth/login             → Login
GET    /api/auth/check-username/:u → Check availability
GET    /api/dashboard/overview     → Dashboard data
```

## 🎨 UI Features
- Dark theme (Slate colors)
- Password strength indicator
- Real-time availability check
- Zero Trust analysis display
- Activity monitoring
- User profiles with UEBA

## ✅ All Done!
- Backend: Running ✓
- Frontend: Running ✓
- Database: Clean ✓
- Features: Complete ✓
- Ready: YES ✓

**Start building your secure system now!**
