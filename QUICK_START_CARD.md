# 🎯 QUICK REFERENCE CARD - ONE PAGE GUIDE

**Print this or keep on desktop!**

---

## 🚀 START SYSTEM IN 10 SECONDS

### Windows (Easiest)
```
1. Find: c:\Users\srivi\Desktop\hackthon
2. Double-click: START_BACKEND.bat
3. Wait 3-5 seconds
4. Double-click: START_FRONTEND.bat
5. Wait 3-5 seconds
6. Browser opens to: http://localhost:5173
```

✅ **DONE** - System running!

---

## 🧪 TEST IT (PICK ONE)

### Option A: Quick Login (1 min)
```
1. Click "Signup here"
2. Enter: 
   - Username: testuser1
   - Email: testuser1@gmail.com
   - Password: TestPass@123
3. Click Signup
4. Login with same credentials
5. Request OTP
6. Dashboard appears ✅
```

### Option B: Test Account Lockout (2 min)
```
1. Click "Login here"
2. Enter username: testuser1
3. Try 3 WRONG passwords
4. See: "Account locked for 15 minutes"
5. Lockout works! ✅
```

### Option C: Check Database (1 min)
```
1. Double-click: OPEN_MYSQL.bat
2. Paste this:
   SELECT username, status, timestamp 
   FROM login_attempts 
   ORDER BY timestamp DESC LIMIT 10;
3. See all logins logged ✅
```

---

## 📚 WHICH GUIDE TO USE?

| Guide | Time | Best For |
|-------|------|----------|
| **START_TESTING_NOW.md** | 1 min | Ultra-quick test |
| **QUICK_TESTING_REFERENCE.md** | 5 min | Basic testing |
| **LIVE_DEMO_RUNBOOK.md** | 30 min | Professional demo |
| **TESTING_AND_REVIEWER_GUIDE.md** | 45 min | Complete verification |

---

## 🔍 CHECK STATUS

### Is Backend Running?
```
Go to: http://localhost:5000/health
Should see: "Backend is running"
```

### Is Frontend Running?
```
Go to: http://localhost:5173
Should load: Login page
```

### Is Database Connected?
```
Double-click: OPEN_MYSQL.bat
Should connect to: zerotrust database
```

---

## 🛠️ TROUBLESHOOTING

### Backend won't start?
```powershell
# Kill process on port 5000
taskkill /PID [number] /F

# Then try again
npm start
```

### Frontend won't load?
```powershell
# Clear browser cache
Ctrl + Shift + Delete

# Then reload
F5
```

### MySQL won't connect?
```powershell
# Check MySQL service
Get-Service "MySQL80" | Select-Object Status

# Should show: Running
```

---

## 📋 FILE LOCATIONS

| File | What It Does |
|------|--------------|
| `START_BACKEND.bat` | Starts Node.js backend |
| `START_FRONTEND.bat` | Starts React frontend |
| `OPEN_MYSQL.bat` | Opens MySQL database |
| `SYSTEM_READY_TO_TEST.md` | Full status guide |
| `LIVE_DEMO_RUNBOOK.md` | Professional demo script |

---

## ⏱️ QUICK TIMELINE

```
0:00  Double-click START_BACKEND.bat
0:05  Wait for "Backend running on :5000"
0:10  Double-click START_FRONTEND.bat
0:20  Wait for "Local: http://localhost:5173"
0:25  Browser opens to login page
1:00  Complete first login test ✅
```

---

## 🎯 SECRET TIPS

### Get OTP in Console
OTP is shown in backend console (terminal) in DEV MODE.

### Test Multiple Accounts
Create multiple test accounts to see device fingerprinting working.

### View All Logs
```
Double-click OPEN_MYSQL.bat, then:
SELECT * FROM login_attempts;
SELECT * FROM access_logs;
SELECT * FROM suspicious_activities;
```

### Reset Everything
```powershell
# Delete database and let backend recreate it
database-migration.sql drops and recreates all tables
```

---

## ✨ SYSTEM STATUS

- ✅ Backend: Port 5000
- ✅ Frontend: Port 5173
- ✅ Database: MySQL connected
- ✅ Email OTP: Configured
- ✅ All tests: Ready

---

## 📞 MAIN GUIDES

**Read in this order:**
1. **This card** (you're reading it!)
2. **START_TESTING_NOW.md** (quickest test)
3. **LIVE_DEMO_RUNBOOK.md** (full demo)
4. **TESTING_AND_REVIEWER_GUIDE.md** (complete testing)

---

## 🚀 RIGHT NOW DO THIS:

```
Windows Key + R
Type: c:\Users\srivi\Desktop\hackthon
Enter

Find and Double-click: START_BACKEND.bat
Wait 5 seconds
Double-click: START_FRONTEND.bat
Wait 5 seconds
Login page loads ✅
```

---

**Last Updated:** February 21, 2026  
**Status:** ✅ Systems Operational  
**Ready for:** Testing & Demo  

