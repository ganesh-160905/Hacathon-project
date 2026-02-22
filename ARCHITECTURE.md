# 🏗️ System Architecture & Data Flow

## High-Level System Architecture

```
┌──────────────────────────────────────────────────────────────────────────┐
│                          ENTERPRISE NETWORK                              │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│  ┌─────────────────────────────────────────────────────────────────────┐ │
│  │                    FRONTEND TIER (React)                            │ │
│  │                   http://localhost:5173                             │ │
│  │  ┌───────────────────────────────────────────────────────────────┐ │ │
│  │  │  Components:                                                  │ │ │
│  │  │  • Login (Device verification, Zero Trust checks)             │ │ │
│  │  │  • Dashboard (Metrics, statistics, alerts)                    │ │ │
│  │  │  • Monitoring (Activity tracking, incident investigation)    │ │ │
│  │  │  • User Profiles (UEBA analysis, behavior patterns)           │ │ │
│  │  │  • Access Control (Micro-segmentation policies)               │ │ │
│  │  └───────────────────────────────────────────────────────────────┘ │ │
│  │         ↓                                                            │ │
│  │  ┌───────────────────────────────────────────────────────────────┐ │ │
│  │  │  Services:                                                    │ │ │
│  │  │  • AuthContext (State management)                             │ │ │
│  │  │  • API Client (Axios HTTP calls)                              │ │ │
│  │  │  • Helpers (Device detection, formatting)                     │ │ │
│  │  └───────────────────────────────────────────────────────────────┘ │ │
│  └─────────────────────────────────────────────────────────────────────┘ │
│           │                    REST API (JSON)                    │        │
│           │         /api/auth /api/access /api/dashboard         │        │
│           └────────────────────────────────────────────────────────────┘ │
│                                                                            │
│  ┌─────────────────────────────────────────────────────────────────────┐ │
│  │                    BACKEND TIER (Express)                           │ │
│  │                   http://localhost:5000                             │ │
│  │                                                                       │ │
│  │  ┌─────────────────────────────────────────────────────────────────┤ │
│  │  │                       ROUTES LAYER                               │ │
│  │  │  ┌──────────────────────────────────────────────────────────┐   │ │
│  │  │  │  authRoutes.js        accessRoutes.js  dashboardRoutes  │   │ │
│  │  │  │  • Login              • Request access  • Overview       │   │ │
│  │  │  │  • Register           • History         • Users          │   │ │
│  │  │  │  • Verify MFA         • Devices         • Activities     │   │ │
│  │  │  │  • Device trust       • Trust device    • Timeline       │   │ │
│  │  │  └──────────────────────────────────────────────────────────┘   │ │
│  │  └─────────────────────────────────────────────────────────────────┤ │
│  │           ↓ (All requests go through)                               │ │
│  │  ┌─────────────────────────────────────────────────────────────────┤ │
│  │  │                    MIDDLEWARE LAYER                              │ │
│  │  │  ┌──────────────────────────────────────────────────────────┐   │ │
│  │  │  │  auth.js                 errorHandler.js                │   │ │
│  │  │  │  • JWT verification      • Global error handling        │   │ │
│  │  │  │  • Token generation      • Error formatting             │   │ │
│  │  │  │  • User extraction       • Logging                      │   │ │
│  │  │  └──────────────────────────────────────────────────────────┘   │ │
│  │  └─────────────────────────────────────────────────────────────────┤ │
│  │           ↓                                                          │ │
│  │  ┌─────────────────────────────────────────────────────────────────┤ │
│  │  │                    SERVICES LAYER (Logic)                        │ │
│  │  │                                                                   │ │
│  │  │  ┌──────────────────────┐     ┌──────────────────────────────┐  │ │
│  │  │  │  uebaService.js      │     │  zeroTrustService.js         │  │ │
│  │  │  │                      │     │                              │  │ │
│  │  │  │ Behavior Analytics   │     │ Access Control               │  │ │
│  │  │  │ ┌──────────────────┐ │     │ ┌──────────────────────────┐ │  │ │
│  │  │  │ │Anomaly Detection │ │     │ │Device Fingerprinting     │ │  │ │
│  │  │  │ │ • Time-based     │ │     │ │ • OS Type                │ │  │ │
│  │  │  │ │ • Location-based │ │     │ │ • Browser                │ │  │ │
│  │  │  │ │ • Device-based   │ │     │ │ • Screen Resolution      │ │  │ │
│  │  │  │ │ • Velocity-based │ │     │ │ • Timezone               │ │  │ │
│  │  │  │ │ • Data access    │ │     │ │ • Hash generation        │ │  │ │
│  │  │  │ │ • Failed attempts│ │     │ └──────────────────────────┘ │  │ │
│  │  │  │ └──────────────────┘ │     │ ┌──────────────────────────┐ │  │ │
│  │  │  │                      │     │ │Micro-Segmentation       │ │  │ │
│  │  │  │ ┌──────────────────┐ │     │ │ • User role segment     │ │  │ │
│  │  │  │ │Risk Scoring      │ │     │ │ • Department segment    │ │  │ │
│  │  │  │ │ • Combine anomaly│ │     │ │ • Device trust segment  │ │  │ │
│  │  │  │ │ • Role factor    │ │     │ │ • Time segment          │ │  │ │
│  │  │  │ │ • Resource risk  │ │     │ │ • Location segment      │ │  │ │
│  │  │  │ │ • History factor │ │     │ │ • Resource type segment │ │  │ │
│  │  │  │ │ • Device trust   │ │     │ └──────────────────────────┘ │  │ │
│  │  │  │ └──────────────────┘ │     │ ┌──────────────────────────┐ │  │ │
│  │  │  │                      │     │ │Continuous Verification  │ │  │ │
│  │  │  │ ┌──────────────────┐ │     │ │ • Session integrity     │ │  │ │
│  │  │  │ │Profile Creation  │ │     │ │ • Device consistency    │ │  │ │
│  │  │  │ │ • Access hours   │ │     │ │ • Network consistency   │ │  │ │
│  │  │  │ │ • Locations      │ │     │ │ • Behavior consistency  │ │  │ │
│  │  │  │ │ • Resources      │ │     │ └──────────────────────────┘ │  │ │
│  │  │  │ │ • Devices        │ │     │ ┌──────────────────────────┐ │  │ │
│  │  │  │ └──────────────────┘ │     │ │Access Logging           │ │  │ │
│  │  │  │                      │     │ │ • Attempt recording     │ │  │ │
│  │  │  │                      │     │ │ • Risk scoring storage  │ │  │ │
│  │  │  │                      │     │ │ • Alert generation      │ │  │ │
│  │  │  │                      │     │ └──────────────────────────┘ │  │ │
│  │  │  └──────────────────────┘     └──────────────────────────────┘  │ │
│  │  └─────────────────────────────────────────────────────────────────┤ │
│  │           ↓                                                          │ │
│  │  ┌─────────────────────────────────────────────────────────────────┤ │
│  │  │                    DATA LAYER (Database)                         │ │
│  │  │                   In-Memory JSON Storage                         │ │
│  │  │  ┌──────────────────────────────────────────────────────────┐   │ │
│  │  │  │  database.js (Current Implementation)                   │   │ │
│  │  │  │                                                          │   │ │
│  │  │  │  ┌─────────────┐  ┌─────────────┐  ┌────────────────┐  │   │ │
│  │  │  │  │  Users[]    │  │ Sessions[]  │  │ AccessLogs[]   │  │   │ │
│  │  │  │  │ • id        │  │ • id        │  │ • id           │  │   │ │
│  │  │  │  │ • username  │  │ • userId    │  │ • userId       │  │   │ │
│  │  │  │  │ • email     │  │ • token     │  │ • timestamp    │  │   │ │
│  │  │  │  │ • role      │  │ • startTime │  │ • action       │  │   │ │
│  │  │  │  │ • dept      │  │ • endTime   │  │ • resource     │  │   │ │
│  │  │  │  │ • password  │  │             │  │ • riskScore    │  │   │ │
│  │  │  │  └─────────────┘  └─────────────┘  └────────────────┘  │   │ │
│  │  │  │                                                          │   │ │
│  │  │  │  ┌──────────────────┐  ┌────────────────────────────┐  │   │ │
│  │  │  │  │Fingerprints[]    │  │BehaviorProfiles[]          │  │   │ │
│  │  │  │  │ • id             │  │ • userId                   │  │   │ │
│  │  │  │  │ • userId         │  │ • accessHours              │  │   │ │
│  │  │  │  │ • osType         │  │ • commonLocations          │  │   │ │
│  │  │  │  │ • browser        │  │ • frequentResources        │  │   │ │
│  │  │  │  │ • location       │  │ • commonDevices            │  │   │ │
│  │  │  │  │ • hash           │  │ • totalAccessCount         │  │   │ │
│  │  │  │  │ • trustLevel     │  └────────────────────────────┘  │   │ │
│  │  │  │  └──────────────────┘                                   │   │ │
│  │  │  │                                                          │   │ │
│  │  │  │  ┌──────────────────┐  ┌────────────────────────────┐  │   │ │
│  │  │  │  │RiskScores[]      │  │SuspiciousActivities[]      │  │   │ │
│  │  │  │  │ • userId         │  │ • id                       │  │   │ │
│  │  │  │  │ • score          │  │ • userId                   │  │   │ │
│  │  │  │  │ • timestamp      │  │ • type                     │  │   │ │
│  │  │  │  │ • factors        │  │ • severity                 │  │   │ │
│  │  │  │  └──────────────────┘  │ • details                  │  │   │ │
│  │  │  │                         │ • flagged                  │  │   │ │
│  │  │  │                         │ • resolved                 │  │   │ │
│  │  │  │                         └────────────────────────────┘  │   │ │
│  │  │  └──────────────────────────────────────────────────────────┘   │ │
│  │  └─────────────────────────────────────────────────────────────────┤ │
│  └─────────────────────────────────────────────────────────────────────┘ │
│                                                                            │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Request Flow Diagram

```
USER INITIATES LOGIN
        │
        ▼
┌──────────────────────────────────────────────┐
│  Client: Device Detection                     │
│  • Collect OS, browser, resolution, etc.     │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────┐
│  POST /api/auth/login                        │
│  {username, password, deviceInfo}            │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────┐
│  Backend: Auth Handler                       │
│  • Find user                                 │
│  • Verify password                           │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────┐
│  Device Verification                         │
│  ┌─────────────────────────────────────┐    │
│  │ Is device known?                    │    │
│  ├──────────┬───────────────────────┤    │
│  │  NO      │  YES                  │    │
│  │          │                       │    │
│  └──────┬───┴──────────┬────────────┘    │
└─────────┼───────────────┼─────────────────┘
          │               │
          ▼               ▼
    ┌─────────────┐ ┌─────────────┐
    │ New Device  │ │ Known Device│
    │ Create FP   │ │ Update seen │
    │ Trust: 30%  │ │ Recalc trust│
    └──────┬──────┘ └──────┬──────┘
           │                │
           └────────┬───────┘
                    │
                    ▼
┌──────────────────────────────────────────────┐
│  UEBA Analysis                               │
│  • Calculate Anomaly Score                   │
│    - Time-based: Is it business hours?      │
│    - Location-based: Is it known location?  │
│    - Device-based: Is device trusted?       │
│    - Velocity: How many recent actions?     │
│    - Data Access: Unusual resources?        │
│    - Failed Attempts: Multiple failures?    │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────┐
│  Risk Calculation                            │
│  Risk = (Anomaly × Role) + Resource + ...   │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────┐
│  Decision Engine                             │
│  ├─ If Risk >= 75 → DENY                     │
│  ├─ If 50-74 → CHALLENGE (MFA)              │
│  ├─ If 25-49 → ALLOW_WITH_MONITORING        │
│  └─ If < 25 → ALLOW                         │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────┐
│  Log Access Attempt                          │
│  • Store in AccessLogs                       │
│  • Record risk score                         │
│  • Note any anomalies                        │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
    ┌─────────────────────────────────┐
    │ If risk >= 50 or anomalies      │
    │ Create SuspiciousActivity entry │
    └─────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────┐
│  Generate Response                           │
│  • JWT Token                                 │
│  • User Data                                 │
│  • Zero Trust Info (Risk, Anomalies)        │
│  • MFA Required Flag                        │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────┐
│  Client: Dashboard Update                    │
│  • Display risk score                        │
│  • Show findings                             │
│  • Mark device as verified/unverified        │
│  • Proceed or prompt for MFA                 │
└──────────────────────────────────────────────┘
```

---

## 📊 Risk Scoring Breakdown

```
┌─────────────────────────────────────────────────────────────┐
│                    RISK SCORE CALCULATION                   │
└─────────────────────────────────────────────────────────────┘

Step 1: Calculate Anomaly Score
────────────────────────────────
Base Score: 0

Time Anomaly:
├─ Within working hours (9-17): +0
├─ Evening (18-22): +10
└─ After hours (22-9): +15

Location Anomaly:
├─ Known location: +0
├─ Similar location: +10
└─ Unknown location: +20

Device Anomaly:
├─ Trusted device: +0
├─ Semi-trusted device: +15
└─ Unknown device: +25

Velocity Anomaly:
├─ Normal pace (<1 action/sec): +0
├─ Fast pace (1-5 actions/sec): +10
└─ Very fast (>5 actions/sec): +15

Data Access Anomaly:
├─ Typical resource: +0
├─ Unusual resource: +10
└─ First-time resource: +20

Failed Attempts:
├─ No recent failures: +0
├─ 1-3 failures in 1h: +10
├─ 3-5 failures in 1h: +20
└─ >5 failures in 1h: +30

ANOMALY SCORE = SUM (0-100%)
├─ 0-25%: Low Anomaly
├─ 25-50%: Medium Anomaly
├─ 50-75%: High Anomaly
└─ 75-100%: Critical Anomaly

────────────────────────────────

Step 2: Apply Role Multiplier
────────────────────────────────
Role-based Risk Adjustment:
├─ Admin: ×1.5 (higher privilege = higher risk)
├─ Doctor: ×1.2 (access to sensitive data)
├─ Nurse: ×1.0 (normal risk level)
├─ Receptionist: ×0.8 (lower privilege = lower risk)
└─ User: ×0.9 (default user)

ADJUSTED_SCORE = ANOMALY_SCORE × ROLE_MULTIPLIER

────────────────────────────────

Step 3: Add Resource Risk
────────────────────────────────
Resource Sensitivity:
├─ Patient records: +15 (Critical)
├─ Financial data: +15 (Critical)
├─ Admin settings: +15 (Critical)
├─ User database: +10 (High)
├─ Logs: +10 (High)
├─ Reports: +5 (Medium)
└─ Documents: +0 (Low)

RESOURCE_ADJUSTED = ADJUSTED_SCORE + RESOURCE_RISK

────────────────────────────────

Step 4: Add Historical Factor
────────────────────────────────
User History Analysis:
├─ No previous high risk: +0
├─ Occasional high risk: +5
├─ Frequent high risk: +10
└─ Pattern of violations: +15

HISTORY_ADJUSTED = RESOURCE_ADJUSTED + HISTORY_FACTOR

────────────────────────────────

Step 5: Apply Device Trust Penalty
────────────────────────────────
Device Trust Score:
├─ Trusted (>80%): -0
├─ Semi-trusted (50-80%): -5
└─ Untrusted (<50%): -10

FINAL_RISK_SCORE = HISTORY_ADJUSTED + DEVICE_TRUST

Cap at 100:
FINAL_RISK_SCORE = MIN(100, FINAL_RISK_SCORE)

────────────────────────────────

Step 6: Make Decision
────────────────────────────────
Decision Logic:

FINAL_RISK_SCORE ≥ 75
├─ Decision: DENY
├─ Reason: Critical risk detected
├─ Action: Block access, log incident
└─ Alert: Immediate notification

FINAL_RISK_SCORE 50-74
├─ Decision: CHALLENGE
├─ Reason: High risk, verify user
├─ Action: Require MFA/additional verification
└─ Alert: Log attempt, flag for review

FINAL_RISK_SCORE 25-49
├─ Decision: ALLOW_WITH_MONITORING
├─ Reason: Medium risk, monitor activity
├─ Action: Grant access, continuous monitoring
└─ Alert: Track for patterns

FINAL_RISK_SCORE < 25
├─ Decision: ALLOW
├─ Reason: Low risk
├─ Action: Grant access
└─ Alert: Routine logging

```

---

## 🧬 Data Flow - Access Request

```
User logged in with token
          │
          ▼
POST /api/access/request
{resourcePath, resourceType}
          │
          ▼
┌─────────────────────────────────────────────┐
│ Route Handler (accessRoutes.js)             │
│ • Extract token                             │
│ • Verify JWT                                │
│ • Get user context                          │
└──────────────┬──────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────┐
│ Device Verification                         │
│ • Lookup device in fingerprints             │
│ • Check trust level                         │
│ • Verify consistency                        │
└──────────────┬──────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────┐
│ Micro-segmentation Check                    │
│ • Get user role                             │
│ • Get resource type                         │
│ • Check allowed access paths                │
│ • Verify department access                  │
└──────────────┬──────────────────────────────┘
               │
         ┌─────┴─────┐
         │           │
    ALLOWED    NOT ALLOWED
         │           │
         │      DENY ACCESS
         ▼           ▼
    Continue    Return 403
         │
         ▼
┌─────────────────────────────────────────────┐
│ UEBA Anomaly Detection                      │
│ • Get user behavior profile                 │
│ • Compare current access to baseline        │
│ • Calculate anomaly score                   │
│ • Identify specific anomalies               │
└──────────────┬──────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────┐
│ Risk Assessment                             │
│ • Combine all factors                       │
│ • Apply multipliers                         │
│ • Calculate final risk score                │
│ • Determine recommendation                  │
└──────────────┬──────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────┐
│ Access Decision                             │
│ If risk >= 75 → DENY                        │
│ If risk 50-74 → CHALLENGE                   │
│ If risk 25-49 → ALLOW + MONITOR             │
│ If risk < 25 → ALLOW                        │
└──────────────┬──────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────┐
│ Logging                                     │
│ • Record access attempt                     │
│ • Store risk score                          │
│ • Log anomalies found                       │
│ • Create alert if needed                    │
└──────────────┬──────────────────────────────┘
               │
      ┌────────┴────────┐
      │                 │
 NORMAL        HIGH RISK (50+)
      │                 │
      │         Create SuspiciousActivity
      │                 │
      ▼                 ▼
Return OK      Return with recommendation
with access    (Challenge/Deny)
decision
      │                 │
      └────────┬────────┘
               │
               ▼
         HTTP Response
      {accessDecision,
       zeroTrust info}
               │
               ▼
         Frontend Updates
      Display decision
      Show risk factors
      Prompt if needed
```

---

## 🔐 Security Layers

```
┌───────────────────────────────────────────────────────────────┐
│                    SECURITY LAYERS                            │
├───────────────────────────────────────────────────────────────┤
│                                                               │
│  Layer 1: AUTHENTICATION                                      │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │ Credentials + Device Info → JWT Token                  │ │
│  │ Password verification → Login allowed                  │ │
│  │ Token expiry (24h) → Session timeout                   │ │
│  └─────────────────────────────────────────────────────────┘ │
│                          ↓                                    │
│  Layer 2: DEVICE VERIFICATION                                │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │ Fingerprint matching → Known device?                   │ │
│  │ Trust scoring → Device reliability                     │ │
│  │ Device history → Recent changes?                       │ │
│  └─────────────────────────────────────────────────────────┘ │
│                          ↓                                    │
│  Layer 3: BEHAVIOR ANALYSIS (UEBA)                            │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │ Pattern matching → Baseline comparison                 │ │
│  │ Anomaly scoring → Deviation detection                  │ │
│  │ Threat indicators → Risk factors                       │ │
│  └─────────────────────────────────────────────────────────┘ │
│                          ↓                                    │
│  Layer 4: CONTEXT VERIFICATION                               │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │ Time verification → Business hours?                    │ │
│  │ Location verification → Expected place?                │ │
│  │ Resource appropriateness → Role match?                 │ │
│  └─────────────────────────────────────────────────────────┘ │
│                          ↓                                    │
│  Layer 5: RISK SCORING                                        │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │ Multi-factor analysis → Combined risk                  │ │
│  │ Historical context → User patterns                     │ │
│  │ Sensitivity assessment → Resource criticality          │ │
│  └─────────────────────────────────────────────────────────┘ │
│                          ↓                                    │
│  Layer 6: DECISION & ENFORCEMENT                              │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │ ALLOW - Low risk                                        │ │
│  │ MONITOR - Medium risk with tracking                    │ │
│  │ CHALLENGE - High risk, requires verification           │ │
│  │ DENY - Critical risk, block access                     │ │
│  └─────────────────────────────────────────────────────────┘ │
│                          ↓                                    │
│  Layer 7: CONTINUOUS MONITORING                               │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │ Session validation → Verify ongoing access             │ │
│  │ Behavioral tracking → Detect deviations                │ │
│  │ Alert generation → Flag suspicious activities          │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                               │
└───────────────────────────────────────────────────────────────┘
```

---

This architecture ensures:
- ✅ Defense in depth
- ✅ No single point of failure
- ✅ Multiple verification layers
- ✅ Continuous security monitoring
- ✅ Real-time threat detection

For questions or clarifications, refer to the detailed code comments in each service file.
