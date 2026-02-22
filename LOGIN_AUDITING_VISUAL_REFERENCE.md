# Login Auditing Feature - Visual Reference

## 📺 Dashboard Layout

```
╔════════════════════════════════════════════════════════════════════════════╗
║  Zero Trust Monitoring Dashboard                                           ║
║  Welcome back, john_doe | Real-time Security Analytics                    ║
║                                                    Live • Updated: 14:35:22 ║
╚════════════════════════════════════════════════════════════════════════════╝

┌─────────────────────────────────────────────────────────────────────────────┐
│  📊 Dashboard Summary - Complete Overview                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Total    │ Active   │ Inactive │ Success  │ Failed   │ MFA      │ Alert  │
│  7        │ 1        │ 6        │ 45       │ 8        │ 23       │ 12     │
│ Accounts  │ (You)    │ Offline  │ Today    │ Today    │Challenges│Susp   │
│                                                                              │
│  Success Rate: 84.9%  │  Avg Response: 245ms  │  System Health: Excellent  │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  ⚡ Real-Time Activity (This Minute)                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│  Successful Logins: 2  │  Failed Logins: 0  │  Challenged: 1  │  Suspicious: 0 │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  👤 User Login History                    Auto-updates every 10 seconds • 47 recent logins │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  STATISTICS SUMMARY (Last 60 minutes)                                       │
│  ┌────────────────┐ ┌────────────────┐ ┌────────────────┐ ┌──────────────┐ │
│  │ Successful     │ │ Failed         │ │ Denied         │ │ Lockouts     │ │
│  │      45        │ │      8         │ │      2         │ │      1       │ │
│  └────────────────┘ └────────────────┘ └────────────────┘ └──────────────┘ │
│                                                                              │
│  RISK DISTRIBUTION                                                          │
│  ┌──── Low Risk ────┐ ┌──── Medium Risk ─────┐ ┌──── High Risk ────┐      │
│  │       35         │ │        15            │ │        6          │      │
│  └──────────────────┘ └─────────────────────┘ └───────────────────┘      │
│                                                                              │
│  RECENT LOGINS TABLE                                                        │
│  ┌────────┬────────────┬───────┬──────────────┬─────────────┬───────┬──────┐ │
│  │Username│   Status   │ Risk  │  IP Address  │   Browser   │Reason │ Time  │ │
│  ├────────┼────────────┼───────┼──────────────┼─────────────┼───────┼──────┤ │
│  │john_doe│ ✓ success  │ 🟢Low │ 192.168.1.50 │ Chrome 120  │   -   │14:35 │ │
│  │admin01 │ ✗ failed   │ 🟡Med │ 192.168.1.45 │ Firefox 123 │wrong_ │14:34 │ │
│  │        │            │       │              │             │passwd │      │ │
│  │rahul   │ ✓ success  │ 🟢Low │ 10.0.0.25    │ Safari 17   │   -   │14:33 │ │
│  │vishnu  │ ⛔ denied   │ 🔴Hig │ 203.0.113.5  │ Chrome 120  │risk_  │14:32 │ │
│  │        │            │       │              │             │detect │      │ │
│  │teja    │ ✓ mfa_ver  │ 🟢Low │ 192.168.2.1  │ Edge 120    │   -   │14:31 │ │
│  │priya   │ ✓ success  │ 🟢Low │ 172.16.0.10  │ Chrome 120  │   -   │14:30 │ │
│  │arun    │ ✗ failed   │ 🟡Med │ 192.168.1.50 │ Chrome 120  │user_  │14:29 │ │
│  │        │            │       │              │             │locked │      │ │
│  │admin01 │ ✗ failed   │ 🟡Med │ 192.168.1.45 │ Firefox     │wrong_ │14:28 │ │
│  │        │            │       │              │ 123         │passwd │      │ │
│  │john_do │ ✓ success  │ 🟢Low │ 192.168.1.50 │ Chrome 120  │   -   │14:27 │ │
│  │admin01 │ ✗ failed   │ 🟢Low │ 192.168.1.45 │ Firefox 123 │wrong_ │14:26 │ │
│  │        │            │       │              │             │passwd │      │ │
│  │...more logs...                                                          │ │
│  └────────┴────────────┴───────┴──────────────┴─────────────┴───────┴──────┘ │
│                                                                              │
│  Color Legend:                                                              │
│  🟢 = Low Risk (0-30)     🟡 = Medium Risk (31-70)     🔴 = High Risk (71-100) │
│  ✓ = Success             ✗ = Failed                   ⛔ = Denied            │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 📊 Status Badge Meanings

### Login Status
```
✓ success           - Successful login, MFA required
✗ failed            - Wrong password or login failure
⛔ denied            - Access denied due to security risk
🔒 account_locked   - Account locked after failed attempts
✓ mfa_verified      - MFA verification completed
✗ mfa_failed        - Wrong or expired OTP
```

### Risk Levels
```
🟢 Low Risk         - Trusted device, typical behavior
🟡 Medium Risk      - New device, unusual time/location
🔴 High Risk        - Suspicious activity, policy violation
```

---

## 🔢 Statistics Display

### Per-Minute Real-Time Metrics
```
Successful Logins This Minute:         [0] [1] [2] [3] [4]
Failed Logins This Minute:             [0] [0] [1] [1] [2]
MFA Challenges This Minute:            [1] [1] [1] [2] [2]
Suspicious Activities This Minute:     [0] [0] [0] [0] [1]
```

### Hourly Statistics
```
Time Interval: Last 60 minutes

SUMMARY:
├── Successful Logins: 45
├── Failed Logins: 8
├── Denied Logins: 2
├── Account Lockouts: 1
└── Total Logins: 56

RISK DISTRIBUTION:
├── Low Risk (0-30): 35 logins (62.5%)
├── Medium Risk (31-70): 15 logins (26.8%)
└── High Risk (71-100): 6 logins (10.7%)
```

---

## 🧾 Table Columns Explained

### Username
Shows the account that attempted login
```
Examples: admin01, john_doe, rahul, vishnu
```

### Status
Color-coded login outcome
```
✓ Green = success/mfa_verified
✗ Red = failed/mfa_failed
⛔ Orange = denied/account_locked
```

### Risk Level
Automatic risk classification
```
🟢 Green = Low Risk (0-30 score)
🟡 Yellow = Medium Risk (31-70 score)
🔴 Red = High Risk (71-100 score)
```

### IP Address
Source IP in monospace font
```
192.168.1.50
203.0.113.5
10.0.0.25
```

### Browser
Device and browser information
```
Chrome 120 on Windows
Firefox 123 on macOS
Safari 17 on iOS
```

### Reason
Specific failure reason or '-' for success
```
wrong_password
user_not_found
account_locked
risk_detected
otp_expired
```

### Time
Login timestamp in local time
```
14:35:22
14:34 PM (varies by display format)
Feb 21 14:35
```

---

## 🎨 Color Scheme

### Status Badges
```css
success:        background: rgba(34, 197, 94, 0.2)   text: #22c55e (green)
failed:         background: rgba(239, 68, 68, 0.2)   text: #ef4444 (red)
denied:         background: rgba(239, 68, 68, 0.3)   text: #dc2626 (dark red)
account_locked: background: rgba(251, 146, 60, 0.2)  text: #fb923c (orange)
mfa_verified:   background: rgba(34, 197, 94, 0.2)   text: #22c55e (green)
```

### Risk Badges
```css
Low:    background: rgba(34, 197, 94, 0.2)   text: #22c55e (green)
Medium: background: rgba(234, 179, 8, 0.2)   text: #eab308 (yellow)
High:   background: rgba(239, 68, 68, 0.2)   text: #ef4444 (red)
```

### Row Hover
```css
hover:background: rgba(71, 85, 105, 0.5)
```

---

## 📈 Data Flow Visualization

```
┌─────────────────────────────────────────────────────────┐
│  User Attempts Login                                    │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
        ┌────────────────────────────┐
        │  Backend /auth/login       │
        │  - Verify credentials      │
        │  - Calculate risk score    │
        │  - Detect anomalies        │
        └────────────┬───────────────┘
                     │
                     ▼
        ┌────────────────────────────────────┐
        │  recordLoginHistory()               │
        │  - Create history record           │
        │  - Store in DB                     │
        │  - Set timestamps                  │
        └────────────┬──────────────────────┘
                     │
                     ▼
        ┌────────────────────────────────────┐
        │  MySQL Database                    │
        │  login_history table               │
        │  (18+ fields per record)           │
        └────────────┬──────────────────────┘
                     │
                     ▼
        ┌────────────────────────────────────┐
        │  Dashboard Auto-Refresh (10s)      │
        │  - Fetch recent-logins             │
        │  - Fetch statistics                │
        │  - Update React state              │
        └────────────┬──────────────────────┘
                     │
                     ▼
        ┌────────────────────────────────────┐
        │  Browser Display                   │
        │  - Render statistics               │
        │  - Render table                    │
        │  - Apply styling/badges            │
        └────────────────────────────────────┘
```

---

## ⏱️ Auto-Refresh Timeline

```
T=0s    Dashboard loads, fetches initial data
        ├─ getRecentLogins(50)
        ├─ getLoginHistoryStats(60)
        └─ Renders table and stats

T=10s   Auto-refresh triggered
        ├─ Fetch new data
        ├─ Update state
        └─ Re-render with animation

T=20s   Another refresh
        ├─ Check for new logins
        ├─ Update statistics
        └─ Highlight new entries

T=30s   Continuous refresh
        └─ ... pattern repeats
```

---

## 📱 Responsive Design

### Desktop (1400px+)
```
┌─────────────────────────────────────────────────────────────┐
│ Statistics [4 items per row]                               │
├─────────────────────────────────────────────────────────────┤
│ Risk Distribution [3 columns]                              │
├─────────────────────────────────────────────────────────────┤
│ Recent Logins Table [Full width, 15 rows]                 │
└─────────────────────────────────────────────────────────────┘
```

### Tablet (768px - 1399px)
```
┌──────────────────────────────────────┐
│ Statistics [2 items per row]         │
├──────────────────────────────────────┤
│ Risk Distribution [2 columns]        │
├──────────────────────────────────────┤
│ Recent Logins Table [Full width]     │
└──────────────────────────────────────┘
```

### Mobile (< 768px)
```
┌──────────────────────────┐
│ Statistics [1 per row]   │
├──────────────────────────┤
│ Risk Distribution [stack]│
├──────────────────────────┤
│ Table [Horizontal scroll]│
└──────────────────────────┘
```

---

## 🔔 Notification Examples

### On Screen
```
✅ New login for admin01 (14:35)
   Status: success, Risk: Low
   
⚠️  Failed login attempt for john_doe (14:34)
   Reason: wrong_password
   
🚨 High-risk login detected for admin01 (14:32)
   Risk: High, Denied access
```

### In Statistics
```
Real-Time (Last Minute):
  ✓ Successful Logins: 2 ↑ from 0
  ✗ Failed Logins: 1 ↑ from 0
  ⛔ Denied: 0
  🔒 Lockouts: 1 NEW ALERT
```

---

## 📋 Example Login Records

```json
[
  {
    "id": "login_abc123",
    "username": "john_doe",
    "loginStatus": "success",
    "riskLevel": "Low",
    "riskScore": 25,
    "ipAddress": "192.168.1.50",
    "browser": "Chrome 120",
    "osType": "Windows",
    "loginTime": "2024-02-21T14:35:22Z",
    "mfaVerified": true,
    "failureReason": null
  },
  {
    "id": "login_def456",
    "username": "admin01",
    "loginStatus": "failed",
    "riskLevel": "Medium",
    "riskScore": 45,
    "ipAddress": "192.168.1.45",
    "browser": "Firefox 123",
    "osType": "Windows",
    "loginTime": "2024-02-21T14:34:15Z",
    "mfaVerified": false,
    "failureReason": "invalid_password"
  },
  {
    "id": "login_ghi789",
    "username": "admin01",
    "loginStatus": "denied",
    "riskLevel": "High",
    "riskScore": 85,
    "ipAddress": "203.0.113.5",
    "browser": "Chrome 120",
    "osType": "Linux",
    "loginTime": "2024-02-21T14:32:00Z",
    "mfaVerified": false,
    "failureReason": "security_risk_detected"
  }
]
```

---

## 🎯 Summary

The login auditing dashboard provides:

✅ **Real-Time Visibility**
- Live login activity
- Auto-updating every 10 seconds
- Instant notifications

✅ **Rich Information**
- Complete login audit trail
- Risk assessment for each login
- Device fingerprinting data

✅ **Easy Analysis**
- Color-coded status and risk
- Sortable and filterable data
- Statistical summaries

✅ **Security Focus**
- Failed login tracking
- Risk level indicators
- Denial reasons captured

This visual representation makes it easy for security teams to monitor login activity and detect suspicious patterns in real-time.
