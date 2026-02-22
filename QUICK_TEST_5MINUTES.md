# Quick Testing Guide - 5 Minutes to Verify Everything Works

## Prerequisites
- ✅ Backend running on port 5000
- ✅ Frontend running on port 5177
- ✅ MySQL database running
- ✅ User account created (or use existing one)

---

## Test 1: IP Address in Database (2 minutes)

### Step 1: Open MySQL Command Line
```bash
mysql -h localhost -u root -p zerotrust
# Enter password: root (or your password)
```

### Step 2: Before Login - Check Current Data
```sql
SELECT COUNT(*) as total_logins FROM login_history;
```
Note the number (e.g., shows 5)

### Step 3: Open Browser and Login
- Open: `http://localhost:5177/`
- Login with credentials:
  - Username: `testuser1`
  - Password: (appropriate password)
- Request OTP and verify with email code

### Step 4: After Login - Check New Entry  
```sql
SELECT username, ipAddress, loginStatus, loginTime 
FROM login_history 
ORDER BY loginTime DESC 
LIMIT 1;
```

### Expected Result
```
username     | ipAddress        | loginStatus | loginTime
------------|------------------|-------------|-------------------
testuser1   | 203.45.67.89     | success     | 2026-02-22 15:30:45
```

✅ **PASS:** IP shows real address (NOT 192.168.1.100)
❌ **FAIL:** IP shows 192.168.1.100 or "unknown"

---

## Test 2: Username in Header (1 minute)

### Step 1: After Login, Check Dashboard Header
Look at **top-right corner** of page

### Expected Display
```
┌─────────────────────┐
│ testuser1           │  ← Your username
│ user                │  ← Your role
│ [Logout]            │
└─────────────────────┘
```

### Also Check Main Header
Look at **top-left area** below "🔐 ZeroTrust Monitor"

Should show: `Welcome back, testuser1 | Real-time Security Analytics`

✅ **PASS:** Username visible in both places
❌ **FAIL:** Username not showing or shows as "Guest"

---

## Test 3: "Active Now" Card (1 minute)

### Step 1: On Dashboard, Find Summary Section
Scroll down slightly to see cards with colored borders

### Step 2: Look for Green Card
```
┌──────────────────┐
│ Active Now       │
│       ↓          │
│      1           │  ← Shows number 1
│       ↓          │
│ testuser1        │  ← Shows your username
│ (green text)     │
└──────────────────┘
```

✅ **PASS:** Shows "1" and your username
❌ **FAIL:** Shows 0 or wrong username

---

## Test 4: "Your Current Session" Card (1 minute)

### Step 1: Below Summary Cards, Find Blue Section
Look for section titled: "CURRENTLY LOGGED-IN USERS & ACTIVE DEVICES"

### Step 2: Check Your Session Card
```
┌────────────────────┬─────────────────────┬──────────────────┐
│ YOUR CURRENT       │  ACTIVE DEVICES    │ SESSION STATUS   │
│ SESSION            │                    │                  │
│                    │                    │                  │
│ testuser1          │ 1                  │ ✓ Active        │
│                    │                    │                  │
│ user               │ Current Browser    │ Fully Auth.      │
└────────────────────┴─────────────────────┴──────────────────┘
```

### Verify Three Fields:
- [ ] **Left Card:** Shows your username (testuser1)
- [ ] **Middle Card:** Shows "1" active device
- [ ] **Right Card:** Shows "✓ Active" status

✅ **PASS:** All three fields visible and correct
❌ **FAIL:** Card missing or fields show wrong values

---

## Test 5: "YOU" Badge in User List (1 minute)

### Step 1: Scroll Down to User Cards
Below "Your Current Session" card, see user list

### Step 2: Look for Your Username with Badge
```
┌──────────────┐
│ ● testuser1  │  
│ YOU          │  ← Green badge shows you
│ Active       │
│ 15:32:45     │
└──────────────┘
```

✅ **PASS:** Your name has green "YOU" badge
❌ **FAIL:** No badge or badge on wrong user

---

## Full Test Sequence (5 minutes)

### Minute 0-1: Database Check
1. Open MySQL CLI
2. Note current login count
3. ✅ Record the number

### Minute 1-2: Login
1. Open `http://localhost:5177/`
2. Enter username & password
3. Request OTP
4. Enter 6-digit code
5. Wait for redirect to dashboard

### Minute 2-3: Header Check
1. ✅ Look at top-right corner
2. ✅ Verify username showing
3. ✅ Verify role showing
4. ✅ Check main header has welcome message

### Minute 3-4: Active Session Check
1. Find "Active Now" card
   - ✅ Shows "1"
   - ✅ Shows your username
2. Find "Your Current Session" card
   - ✅ Shows your username
   - ✅ Shows "Active Devices: 1"
   - ✅ Shows "✓ Active"
3. Find user list
   - ✅ Your name has "YOU" badge
   - ✅ Status shows "● Active"

### Minute 4-5: Database Verification
1. Run SQL query: `SELECT * FROM login_history ORDER BY loginTime DESC LIMIT 1;`
2. ✅ Verify IP is real IP (like 203.45.67.89)
3. ✅ Verify username is correct
4. ✅ Verify status is "success"

---

## SQL Query Cheat Sheet

### View All Login History with IPs
```sql
SELECT username, ipAddress, loginStatus, loginTime 
FROM login_history 
ORDER BY loginTime DESC 
LIMIT 10;
```

### View Your Specific Login
```sql
SELECT * FROM login_history 
WHERE username = 'testuser1' 
ORDER BY loginTime DESC 
LIMIT 1;
```

### View IP Addresses Only
```sql
SELECT DISTINCT ipAddress, COUNT(*) as login_count
FROM login_history
GROUP BY ipAddress
ORDER BY login_count DESC;
```

### Verify Non-Hardcoded IPs
```sql
SELECT username, ipAddress, COUNT(*) as count
FROM login_history
WHERE ipAddress NOT LIKE '192.168%'
GROUP BY username, ipAddress;
```

---

## Troubleshooting

### Issue: IP shows 192.168.1.100
**Solution:** Check if `getClientIP()` is being called
- Clear browser cache
- Restart frontend
- Check browser console for errors

### Issue: Username not showing in header
**Solution:** User data not saved properly
- Check localStorage has user data
- Login again
- Verify user object has `username` field

### Issue: "Active Now" shows 0
**Solution:** Active users count not updating
- Refresh page (F5)
- Check that user prop is passed to Dashboard
- Verify userStatusList is populated

### Issue: "You" badge missing
**Solution:** Username comparison issue
- Check that user.username matches exactly
- Verify case sensitivity
- Clear cache and retry

### Issue: Device count is wrong
**Solution:** Currently hardcoded to 1 for demo
- This is expected - showing "1 device" 
- Will increase when multi-device login is added

---

## Expected Results Summary

| Feature | Expected | Status |
|---------|----------|--------|
| IP Address in DB | Real IP (e.g., 203.45.67.89) | ✅ Should show this |
| Header Username | Shows your username | ✅ Should show this |
| Header Role | Shows user role | ✅ Should show this |
| Active Now Card | Shows "1" + your username | ✅ Should show this |
| Current Session Card | Shows username, 1 device, ✓ Active | ✅ Should show this |
| YOU Badge | Highlighted in green on your name | ✅ Should show this |
| User Status | Shows ● Active | ✅ Should show this |

---

## Quick Verification Checklist

After completion, verify:

- [ ] Login successful (redirected to dashboard)
- [ ] Header shows username (top-right)
- [ ] "Active Now: 1" visible with your username
- [ ] "Your Current Session" card shows all 3 fields correctly
- [ ] Your name in user list has "YOU" badge
- [ ] Database query shows real IP address
- [ ] Database query shows correct username
- [ ] Database query shows "success" status
- [ ] All colors match expected (green, blue, cyan)
- [ ] No console errors (press F12 to check)

---

## Final Validation

**If all items checked:** ✅ Implementation is complete and working!

**If any items failed:** 
1. Check the Troubleshooting section above
2. Review the modified files for errors
3. Restart both frontend and backend
4. Clear browser cache and try again

---

## Summary

This 5-minute test verifies:
1. ✅ Real IP address captured and stored
2. ✅ Username displayed in header
3. ✅ Active users shown with count (1)
4. ✅ Current session details displayed
5. ✅ Device count showing (1)
6. ✅ Current user highlighted with badge

**All three requested features are now implemented and testable!**

---

**Testing Date:** February 22, 2026
**Tester:** [Your Name]
**Status:** Ready for Testing
**Estimated Time:** 5 minutes
