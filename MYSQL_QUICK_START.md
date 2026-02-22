# ⚡ Quick Start - Connect MySQL to Zero Trust

## 🚀 Follow These 3 Steps:

### Step 1️⃣ - Verify MySQL is Running
```powershell
# Open PowerShell and test MySQL
mysql -u root -p
# Enter password: root
# Type: exit
```

### Step 2️⃣ - Initialize Database
```powershell
cd c:\Users\srivi\Desktop\hackthon\backend
node init-db.js
```

**Expected Output:**
```
✅ Connected to MySQL server
✓ CREATE DATABASE IF NOT EXISTS zerotrust
✓ CREATE TABLE users
... (more tables)
✅ Database initialization complete!
```

### Step 3️⃣ - Restart Backend
```powershell
npm start
```

**You should see:**
```
[DB] ✅ MySQL connected
Zero Trust Backend running on http://localhost:5000
```

---

## ✅ Done!

Now when you:
- ✅ **Sign up** → User saved to MySQL
- ✅ **Login** → Login attempt stored
- ✅ **Request OTP** → OTP stored in MySQL
- ✅ **Restart backend** → All data persists!

---

## 🆘 Issues?

| Problem | Solution |
|---------|----------|
| "Access denied" | Check MySQL password in `.env` |
| "Database doesn't exist" | Run `node init-db.js` again |
| "Can't connect" | Check MySQL service is running |

---

## 📋 Check Your Data

```powershell
# Login to MySQL
mysql -u root -p

# Use database
USE zerotrust;

# See all users
SELECT username, email, createdAt FROM users;

# See login attempts
SELECT * FROM login_attempts;

# See OTPs
SELECT email, code, expiresAt FROM otps;
```

---

## 🎉 You're Connected!

Your Zero Trust System is now using a **real MySQL database** instead of losing data on restart!
