# 🎨 VISUAL DEMO GUIDE - WHAT YOU'LL SEE AT EACH STEP

## Screen 1: LOGIN PAGE

```
┌─────────────────────────────────────────────────────────┐
│                  🔐 ZERO TRUST LOGIN                    │
├─────────────────────────────────────────────────────────┤
│                                                         │
│              ╔═══════════════════════════╗             │
│              ║      Login         Signup ║             │
│              ╚═══════════════════════════╝             │
│                                                         │
│  Username: [testuser1____________]                     │
│  Password: [••••••••••••••••••••]                      │
│                                                         │
│          [Login](#)     [Help]                          │
│                                                         │
│     Signup here                                        │
│                                                         │
└─────────────────────────────────────────────────────────┘

What Reviewer Sees:
✅ Professional login form
✅ Two tabs: Login, Signup
✅ Basic authentication fields
✅ No sensitive info exposed
```

---

## Screen 2: ZERO TRUST ANALYSIS (After Login Click)

```
┌─────────────────────────────────────────────────────────┐
│               Zero Trust Analysis                       │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  📊 Risk Assessment                                    │
│  ┌─────────────────────────────────────────┐          │
│  │  Risk Score: 15% [████░░░░░░░░░░░░]   │ LOW      │
│  └─────────────────────────────────────────┘          │
│                                                         │
│  ✅ Device Verification                               │
│  └─ Status: Device Verified                           │
│                                                         │
│  ✅ UEBA Findings                                     │
│  └─ No anomalies detected                             │
│     ✓ Normal access time                             │
│     ✓ Known device                                   │
│     ✓ Typical location                               │
│                                                         │
│  Zero Trust Decision: ALLOW                           │
│                                                         │
│            [Request OTP] [Cancel]                      │
│                                                         │
└─────────────────────────────────────────────────────────┘

What Reviewer Should See:
✅ Risk score LOW (15%)
✅ Device verified
✅ No anomalies
✅ Decision: ALLOW
✅ Request OTP button ready
```

---

## Screen 3: OTP SENT CONFIRMATION

```
┌─────────────────────────────────────────────────────────┐
│              OTP Sent Successfully                      │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ✅ OTP sent to: testuser1@gmail.com                   │
│                                                         │
│  ⏱️  Expires in: 2 minutes                             │
│                                                         │
│  [DEV MODE] Code: 123456                              │
│                                                         │
│  Enter OTP:                                            │
│  [1] [2] [3] [4] [5] [6]                              │
│                                                         │
│        [Verify OTP] [Resend]                           │
│                                                         │
└─────────────────────────────────────────────────────────┘

What Reviewer Should See:
✅ Email confirmation
✅ Dev mode showing code
✅ OTP input fields
✅ Resend option
```

---

## Screen 4: DASHBOARD (After OTP Verification)

```
┌─────────────────────────────────────────────────────────┐
│ Welcome, testuser1!                            [Logout] │
├─────────────────────────────────────────────────────────┤
│  [Overview] [Monitoring] [Profiles] [Access] [Settings]│
├─────────────────────────────────────────────────────────┤
│                                                         │
│  📊 Key Metrics                                        │
│  ┌──────────────┬──────────────┬──────────────┐        │
│  │ Total Users  │ Active Users │ Risk Count   │        │
│  │      5       │      2       │      1       │        │
│  └──────────────┴──────────────┴──────────────┘        │
│                                                         │
│  📈 Risk Distribution                                  │
│  ┌─────────────────────────────────────────┐          │
│  │           PieChart                      │          │
│  │      60% Low ░░░░                      │          │
│  │      30% Med ░░                        │          │
│  │      10% High░                         │          │
│  └─────────────────────────────────────────┘          │
│                                                         │
│  🔗 Recent Activities                                  │
│  ├─ ✅ User logged in - testuser1           │         │
│  ├─ ✅ OTP verified - 5 min ago             │         │
│  ├─ ⚠️ New device detected - 8 min ago      │         │
│  └─ → View More                            │         │
│                                                         │
└─────────────────────────────────────────────────────────┘

What Reviewer Should See:
✅ Welcome message
✅ User name displayed
✅ Metric cards with data
✅ Charts rendering
✅ Activity log
✅ Real-time updates
```

---

## Screen 5: FAILED LOGIN - ATTEMPT 1

```
┌─────────────────────────────────────────────────────────┐
│                  🔐 ZERO TRUST LOGIN                    │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ❌ Invalid credentials. 2 attempts remaining          │
│     before account lockout.                           │
│                                                         │
│  Username: [testuser1____________]                     │
│  Password: [••••••••••••••••••••]                      │
│                                                         │
│          [Login](#)     [Help]                          │
│                                                         │
└─────────────────────────────────────────────────────────┘

What Reviewer Should See:
✅ Error message displayed
✅ Counter shown (2 attempts remaining)
✅ Form ready for retry
```

---

## Screen 6: FAILED LOGIN - ATTEMPT 2

```
┌─────────────────────────────────────────────────────────┐
│                  🔐 ZERO TRUST LOGIN                    │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ❌ Invalid credentials. 1 attempt remaining           │
│     before account lockout.                           │
│                                                         │
│  Username: [testuser1____________]                     │
│  Password: [••••••••••••••••••••]                      │
│                                                         │
│  ⚠️  Warning: One more failed attempt will lock        │
│     your account for 15 minutes.                      │
│                                                         │
│          [Login](#)     [Help]                          │
│                                                         │
└─────────────────────────────────────────────────────────┘

What Reviewer Should See:
✅ Counter decreased (1 attempt remaining)
✅ Warning message appears
✅ Escalating severity
```

---

## Screen 7: ACCOUNT LOCKED (After 3rd Failed Attempt)

```
┌─────────────────────────────────────────────────────────┐
│                  🔐 ACCOUNT LOCKED                      │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  🔒 Your account is locked due to too many failed     │
│     login attempts.                                   │
│                                                         │
│  ⏱️  Locked until: 10:45 AM (in 15 minutes)           │
│                                                         │
│  This is a security measure. Your account will        │
│  automatically unlock after 15 minutes.               │
│                                                         │
│  If you believe this is an error, contact support:    │
│  support@zerotrust.local                             │
│                                                         │
│            [Back to Login]                            │
│                                                         │
└─────────────────────────────────────────────────────────┘

What Reviewer Should See:
✅ 🔒 Clear lock icon
✅ Timer showing countdown
✅ User-friendly explanation
✅ Support contact info
✅ Back button available
```

---

## Screen 8: CORRECT PASSWORD REJECTED (While Locked)

```
┌─────────────────────────────────────────────────────────┐
│                  🔐 ZERO TRUST LOGIN                    │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  🔒 Account is locked. Try again in 14 minutes.       │
│                                                         │
│  Username: [testuser1____________]                     │
│  Password: [••••••••••••••••••••]                      │
│                                                         │
│          [Login](#)     [Help]                          │
│                                                         │
└─────────────────────────────────────────────────────────┘

What Reviewer Should See:
✅ EVEN CORRECT PASSWORD REJECTED
✅ Different message (account locked, not invalid)
✅ Countdown timer showing
✅ Proves account lockout is working
```

---

## Screen 9: DEVICE DETECTION - PRIVATE WINDOW (Higher Risk)

```
┌─────────────────────────────────────────────────────────┐
│               Zero Trust Analysis                       │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  📊 Risk Assessment                                    │
│  ┌─────────────────────────────────────────┐          │
│  │  Risk Score: 32% [████████░░░░░░░░]   │ MEDIUM   │
│  └─────────────────────────────────────────┘          │
│                                                         │
│  ⚠️ Device Verification                               │
│  └─ Status: Unknown Device Detected                   │
│                                                         │
│  ⚠️ UEBA Findings                                     │
│  └─ Device-based anomaly detected                     │
│     ⚠️ New device fingerprint                         │
│     ✓ Known location                                 │
│     ✓ Normal access time                             │
│                                                         │
│  Zero Trust Decision: CHALLENGE (Requires MFA)        │
│                                                         │
│            [Request OTP] [Cancel]                      │
│                                                         │
└─────────────────────────────────────────────────────────┘

What Reviewer Should See:
✅ Risk score INCREASED (32% vs 15% before)
✅ Device marked as UNKNOWN
✅ Device-based anomaly detected
✅ Same user, same password = different risk profile!
✅ Only because of Private/Incognito mode
```

---

## MySQL Output 1: LOGIN ATTEMPTS TABLE

```
mysql> SELECT username, status, ipAddress, timestamp FROM login_attempts 
       WHERE username = 'testuser1' ORDER BY timestamp DESC LIMIT 10;

+-----------+----------------+----------+---------------------+
| username  | status         | ipAddress| timestamp           |
+-----------+----------------+----------+---------------------+
| testuser1 | failed         | 127.0.0.1| 2026-02-21 10:45:23|
| testuser1 | failed         | 127.0.0.1| 2026-02-21 10:45:18|
| testuser1 | failed         | 127.0.0.1| 2026-02-21 10:45:12|
| testuser1 | login_success  | 127.0.0.1| 2026-02-21 10:40:05|
| testuser1 | mfa_verified   | 127.0.0.1| 2026-02-21 10:40:15|
+-----------+----------------+----------+---------------------+
5 rows in set (0.02 sec)

What Reviewer Should See:
✅ 3 failed attempts logged
✅ 1 successful login
✅ 1 MFA verified
✅ IP addresses tracked
✅ Precise timestamps
✅ All in MySQL (persistent)
```

---

## MySQL Output 2: USER ACCOUNT STATUS

```
mysql> SELECT username, accountStatus, failedLoginAttempts, 
       lockedUntil FROM users WHERE username = 'testuser1';

+-----------+---------------+------------------+---------------------+
| username  | accountStatus | failedLoginAttempts| lockedUntil       |
+-----------+---------------+------------------+---------------------+
| testuser1 | locked        | 3                | 2026-02-21 10:45:30|
+-----------+---------------+------------------+---------------------+
1 row in set (0.00 sec)

What Reviewer Should See:
✅ accountStatus: LOCKED (not active)
✅ failedLoginAttempts: 3
✅ lockedUntil: Future timestamp
✅ All state changes persisted to MySQL
```

---

## MySQL Output 3: DEVICE FINGERPRINTS

```
mysql> SELECT userId, deviceId, osType, browser, lastSeen 
       FROM device_fingerprints ORDER BY lastSeen DESC LIMIT 5;

+-------+----------------------------------+--------+--------+---------------------+
| userId| deviceId                         | osType | browser| lastSeen            |
+-------+----------------------------------+--------+--------+---------------------+
| u_001 | 8f7d4e5c6b9a2e1f3d4c5b6a7e8f9d0a| Windows| Chrome | 2026-02-21 10:45:30|
| u_001 | 6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d| Windows| Firefox| 2026-02-21 10:40:15|
+-------+----------------------------------+--------+--------+---------------------+
2 rows in set (0.00 sec)

What Reviewer Should See:
✅ Same user (u_001) = testuser1
✅ Two different deviceIds (different fingerprints!)
✅ One from Chrome, one from Firefox
✅ LastSeen timestamps showing usage pattern
✅ Creates audit trail of device history
```

---

## MySQL Output 4: RISK SCORES

```
mysql> SELECT userId, score, timestamp FROM risk_scores 
       ORDER BY timestamp DESC LIMIT 5;

+-------+-------+---------------------+
| userId| score | timestamp           |
+-------+-------+---------------------+
| u_001 | 32    | 2026-02-21 10:45:30|
| u_001 | 15    | 2026-02-21 10:40:15|
| u_001 | 28    | 2026-02-21 10:35:20|
| u_001 | 12    | 2026-02-21 10:20:10|
+-------+-------+---------------------+
4 rows in set (0.00 sec)

What Reviewer Should See:
✅ Score increased: 15 → 32 (new device detection)
✅ Historical tracking of risk progression
✅ Shows system is responsive to threats
✅ Timestamps match login events
```

---

## Terminal Output - BACKEND LOGS

```
[AUTH] Login successful for: testuser1
[DEVICE] Creating device fingerprint...
[RISK-SCORE] Calculating risk score...
[RISK-SCORE] Score: 15 (LOW)
[AUTH] ⚡ NEW OTP generated for testuser1@gmail.com: 123456
[EMAIL] 🚀 Async send initiated for testuser1@gmail.com
[AUTH] Login attempt recorded to database
[AUTH] ✅ OTP verified for testuser1@gmail.com
[AUTH] JWT token issued for testuser1

--- Failed Attempts ---
[AUTH] Login failed: invalid credentials
[AUTH] Failed login attempt 1/3 for testuser1
[ANOMALY] Failed login attempt recorded

[AUTH] Failed login attempt 2/3 for testuser1
[RISK] Flagged: Multiple failed login attempts

[AUTH] Account locked due to failed attempts: testuser1
[SECURITY] 🔒 Critical: Account locked (3 attempts)
[EMAIL] Threat alert sent to admin
[db] Updated users table: accountStatus='locked'

--- Device Detection ---
[DEVICE] New device detected for testuser1
[DEVICE] Device fingerprint created: 8f7d4e5c...
[ANOMALY] Device-based anomaly detected
[RISK] Risk score increased to 32 (MEDIUM)
```

---

## 📱 RESPONSIVE DESIGN - MOBILE VIEW

When showing on mobile/tablet:

```
Mobile (Portrait):
┌──────────────────┐
│ Zero Trust       │
│ Login            │
├──────────────────┤
│ Username         │
│ [input]          │
│                  │
│ Password         │
│ [input]          │
│                  │
│ [Login]          │
│ [Signup here]    │
└──────────────────┘

What Reviewer Should See:
✅ Form stacks vertically
✅ Easy to tap buttons
✅ No horizontal scroll
✅ Mobile-optimized
```

---

## 🎯 KEY STATISTICS TO HIGHLIGHT

### Before Failed Attempts:
```
Risk Score: 15% (LOW)
Device Status: Verified
Anomalies: None
Decision: ALLOW
Time to Access: <3 seconds
```

### After 3 Failed Attempts:
```
Account Status: LOCKED
Failed Attempts: 3
Lock Time: 15 minutes
Correct Password: REJECTED
Decision: DENY
```

### Device Comparison:
```
Regular Window:     Risk 15%, Device Verified
Incognito Window:   Risk 32%, Device Unknown
Difference: +17% risk increase from device change
Logic: System is responsive to new devices ✓
```

---

## ✅ VISUAL VERIFICATION CHECKLIST

- [ ] Login page displays cleanly
- [ ] Risk score card shows percentage
- [ ] Error messages are clear
- [ ] OTP modal appears correctly
- [ ] Dashboard charts render
- [ ] Logout button visible
- [ ] MySQL data displays in terminal
- [ ] Backend logs show in console
- [ ] No console errors (F12)
- [ ] Response times fast (<500ms)

---

**Visual Guide Complete** ✅  
**Ready to Show Reviewer** ✅  
**Screenshot Targets Identified** ✅

