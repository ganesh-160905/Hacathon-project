# 🗄️ MySQL Setup Guide for Zero Trust System

## Prerequisites
- MySQL Server installed on your system
- MySQL credentials (host, user, password)

---

## Step 1: Verify MySQL is Running

### Windows (Using Command Prompt):
```cmd
mysql -u root -p
```

Enter your MySQL password. If it connects, you're good!

### Or Check Services:
Press `Win + R` and type `services.msc` → Look for MySQL service (should say "Running")

---

## Step 2: Update .env File

The `.env` file is already updated with MySQL credentials:

```env
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=root
MYSQL_DATABASE=zerotrust
MYSQL_PORT=3306
```

**⚠️ Change these if your MySQL credentials are different!**

---

## Step 3: Create Database and Tables

### Option A: Auto-Initialize (Easiest) ⭐

Run the initialization script:

```bash
cd backend
node init-db.js
```

This will:
1. Connect to MySQL
2. Create `zerotrust` database
3. Create all 9 tables
4. Set up indexes for performance

**Expected output:**
```
✅ Connected to MySQL server
  ✓ CREATE DATABASE IF NOT EXISTS zerotrust
  ✓ CREATE TABLE users
  ✓ CREATE TABLE sessions
  ... etc
✅ Database initialization complete!
```

---

### Option B: Manual Setup (Using MySQL Workbench)

1. Open MySQL Workbench
2. Create new connection (if needed)
3. Open file: `backend/database-schema.sql`
4. Execute it (Ctrl + Shift + Enter)

---

## Step 4: Start Backend

```bash
cd backend
npm start
```

You should see:
```
[DB] ✅ MySQL connected
Zero Trust Backend running on http://localhost:5000
```

---

## Database Structure 📊

Your `zerotrust` database now has:

| Table | Purpose |
|-------|---------|
| **users** | User accounts & credentials |
| **sessions** | Active login sessions & tokens |
| **login_attempts** | Failed attempts & account lockout tracking |
| **otps** | One-time passwords for 2FA |
| **device_fingerprints** | Device identity & verification |
| **behavior_profiles** | UEBA - User behavior analytics |
| **access_logs** | API access history |
| **suspicious_activities** | Security alerts & threats |
| **risk_scores** | Risk assessment scores |

---

## Verify Everything Works

1. Start backend: `npm start`
2. Start frontend: `npm run dev`
3. Go to: http://localhost:5174/
4. **Sign up** with test account
5. Check MySQL for new user:

```sql
SELECT * FROM users;
```

---

## Troubleshooting

### ❌ "Access denied for user 'root'@'localhost'"
- Your MySQL password is wrong
- Update `.env` with correct password
- Restart backend

### ❌ "Database 'zerotrust' doesn't exist"
- Run: `node init-db.js` in backend folder
- Or create manually using MySQL Workbench

### ❌ "Can't connect to MySQL server"
- MySQL service not running
- Windows: Start MySQL service in Services
- Check firewall isn't blocking port 3306

### ❌ "Port 3306 already in use"
- Another app is using MySQL port
- Check `.env` - change MYSQL_PORT if needed

---

## Next Steps

After verification, the system will:
- ✅ Save all users to MySQL (not lost on restart)
- ✅ Store login attempts for account lockout
- ✅ Persist OTP records
- ✅ Track device fingerprints
- ✅ Maintain UEBA behavior profiles
- ✅ Log all security events

---

## Security Notes

1. **Change default credentials** in `.env` for production
2. **Never commit `.env`** with real credentials to Git
3. **Enable SSL** for MySQL connections in production
4. **Use strong passwords** for MySQL accounts
5. **Regular backups** of your database

---

## Quick Commands

```bash
# Initialize database (creates tables)
node init-db.js

# Start backend with MySQL
npm start

# Start frontend
npm run dev

# Check MySQL tables
mysql -u root -p zerotrust -e "SHOW TABLES;"

# View users
mysql -u root -p zerotrust -e "SELECT * FROM users;"
```

---

**Setup Complete! 🎉 Your data is now persistent!**
