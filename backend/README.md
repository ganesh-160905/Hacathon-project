# 🔐 Zero Trust & Insider Threat Monitoring System

A comprehensive enterprise-grade security solution implementing Zero Trust architecture with User & Entity Behavior Analytics (UEBA) for detecting and preventing insider threats.

## 🎯 Project Overview

This system provides real-time monitoring and risk assessment for enterprise access patterns, implementing a complete Zero Trust model where every access is continuously verified. It combines advanced analytics with micro-segmentation to detect anomalous behavior and insider threats.

### Key Features

✅ **Zero Trust Architecture**
- Continuous verification of all access requests
- Micro-segmentation of user access
- Device fingerprinting and trust scoring
- Never trust, always verify approach

✅ **UEBA (User & Entity Behavior Analytics)**
- Anomaly detection based on access patterns
- Risk scoring combining multiple factors
- Behavioral profile creation
- Historical risk tracking

✅ **Advanced Threat Detection**
- Insider threat identification
- Suspicious activity flagging
- Failed login attempt tracking
- Velocity-based attack detection

✅ **Comprehensive Dashboard**
- Real-time activity monitoring
- Risk visualization and reporting
- User profile analysis
- Detailed incident investigation

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React + Vite)                  │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Login │ Dashboard │ Monitoring │ User Profiles │    │   │
│  └─────────────────────────────────────────────────────┘   │
└──────────────────────┬──────────────────────────────────────┘
                       │ REST API
┌──────────────────────┴──────────────────────────────────────┐
│              Backend (Node.js + Express)                    │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Auth Routes  │  Access Routes  │  Dashboard Routes │  │
│  └─────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Zero Trust Service  │  UEBA Service               │   │
│  └─────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  In-Memory Database (Users, Logs, Behaviors)       │   │
│  └─────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────┘
```

## 📋 Project Structure

```
├── backend/
│   ├── src/
│   │   ├── server.js
│   │   ├── middleware/
│   │   │   ├── auth.js              # JWT authentication
│   │   │   └── errorHandler.js      # Global error handling
│   │   ├── routes/
│   │   │   ├── authRoutes.js        # Login & registration
│   │   │   ├── accessRoutes.js      # Access control
│   │   │   └── dashboardRoutes.js   # Dashboard data
│   │   ├── services/
│   │   │   ├── uebaService.js       # Behavior analytics
│   │   │   └── zeroTrustService.js  # Access control logic
│   │   ├── models/
│   │   │   └── database.js          # Data models
│   │   └── utils/
│   └── package.json
│
├── ZeroTrust/ (Frontend)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.jsx            # Authentication UI
│   │   │   ├── Dashboard.jsx        # Main dashboard
│   │   │   ├── Monitoring.jsx       # Activity monitoring
│   │   │   └── UserProfiles.jsx     # User UEBA profiles
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx      # Auth state management
│   │   ├── services/
│   │   │   └── api.js               # Backend API calls
│   │   ├── utils/
│   │   │   └── helpers.js           # Utility functions
│   │   ├── App.jsx                  # Main app component
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
```

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ and npm
- Git

### Installation & Setup

#### 1. Clone and Navigate
```bash
cd c:\Users\srivi\Desktop\hackthon
```

#### 2. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Start the server
npm start

# OR for development with auto-reload
npm run dev
```

The backend will run on `http://localhost:5000`

#### 3. Frontend Setup
```bash
cd ZeroTrust

# Install dependencies
npm install

# Add Tailwind CSS
npm install tailwindcss postcss autoprefixer

# Start development server
npm run dev
```

The frontend will run on `http://localhost:5173`

## 🔑 Demo Credentials

Log in with any of these test accounts (password: password123):

| Username | Role | Department |
|----------|------|-----------|
| alice | Admin | IT |
| bob | Doctor | Cardiology |
| charlie | Nurse | Emergency |
| diana | Receptionist | Administration |

## 🎮 Features Walkthrough

### 1. **Login & Zero Trust Verification** 
- Device fingerprinting on first login
- Device trust scoring
- Anomaly detection during authentication
- Optional MFA for high-risk scenarios

### 2. **Dashboard**
- Real-time overview of security metrics
- Risk distribution visualization
- Access decision statistics
- Recent activity feed
- Suspicious activities alert

### 3. **Activity Monitoring**
- Real-time flagged activity detection
- Severity-based filtering (High, Medium, Low)
- Detailed activity investigation
- Manual resolution of incidents
- Activity timeline

### 4. **User Profiles & UEBA**
- Individual user risk assessment
- Behavioral pattern analysis
- Access hour detection
- Common location tracking
- Frequent resource identification
- 7-day risk timeline

## 🔧 Core Algorithms

### Anomaly Detection
```
Anomaly Score = ∑(
  Time-based anomaly (15 pts)
  + Location-based anomaly (20 pts)
  + Device-based anomaly (25 pts)
  + Velocity anomaly (15 pts)
  + Data access anomaly (20 pts)
  + Failed attempts (30 pts)
)
Max Score: 100
```

### Risk Scoring
```
Risk Score = Anomaly Score × Role Risk Multiplier
           + Resource Sensitivity (0-15 pts)
           + Historical Risk Factor (0-10 pts)
           + Device Trust Factor (0-20 pts)
Max Score: 100

Decision Logic:
- Score >= 75: DENY (Critical)
- Score 50-74: CHALLENGE (High - Requires MFA)
- Score 25-49: ALLOW_WITH_MONITORING (Medium)
- Score < 25: ALLOW (Low)
```

### Micro-Segmentation
Access is controlled based on:
- User Role (Admin, Doctor, Nurse, etc.)
- Department
- Device Trust Level
- Time of Access
- Location
- Resource Type Sensitivity

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - User login with device verification
- `POST /api/auth/verify-mfa` - MFA verification
- `POST /api/auth/register` - New user registration

### Access Control
- `POST /api/access/request` - Request resource access
- `GET /api/access/history/:userId` - Access history
- `GET /api/access/devices/:userId` - User devices
- `POST /api/access/device/:deviceId/trust` - Approve/revoke device

### Dashboard
- `GET /api/dashboard/overview` - Dashboard statistics
- `GET /api/dashboard/users` - User list with risk profiles
- `GET /api/dashboard/suspicious-activities` - Flagged activities
- `GET /api/dashboard/activity/:id` - Activity details
- `POST /api/dashboard/activity/:id/resolve` - Resolve activity
- `GET /api/dashboard/risk-timeline` - Risk score over time
- `GET /api/dashboard/behavior/:userId` - User behavior profile

## 🔍 Monitoring & Analysis

### What Gets Flagged

1. **New Device Access** - Unknown device from known user
2. **Abnormal Hours** - Access outside typical working hours
3. **Impossible Travel** - Access from two locations too quickly
4. **Velocity Attack** - Too many actions in rapid succession
5. **Unusual Resources** - First-time access to sensitive data
6. **Brute Force** - Multiple failed login attempts
7. **Role Anomalies** - Data access unusual for user role
8. **Location Anomalies** - Access from atypical locations

### Risk Factors

Each activity is analyzed for:
- User behavior deviation
- Entity (device) reputation
- Access context appropriateness
- Historical patterns
- Role-based expectations
- Resource sensitivity

## 🔐 Security Considerations

### Implemented
✅ JWT-based authentication
✅ Device fingerprinting
✅ MFA support
✅ Session validation
✅ Continuous verification
✅ Risk-based access control

### Production Recommendations
- [ ] Replace in-memory database with MongoDB/PostgreSQL
- [ ] Implement bcrypt for password hashing
- [ ] Add SSL/TLS encryption
- [ ] Implement rate limiting
- [ ] Add comprehensive logging
- [ ] Set up 2FA with TOTP/SMS
- [ ] Implement API key management
- [ ] Add audit trail for all changes
- [ ] Set up SIEM integration
- [ ] Enable real-time alerting

## 📈 Scalability

Current implementation uses in-memory storage suitable for demos. For production:

1. **Database**: Use MongoDB for flexible schema or PostgreSQL for structured data
2. **Caching**: Add Redis for session management and rate limiting
3. **Message Queue**: Implement RabbitMQ/Kafka for async processing
4. **Time-Series DB**: Use InfluxDB for metrics and behavior tracking
5. **Search**: Add Elasticsearch for log analysis
6. **Load Balancing**: Use Nginx for API distribution

## 🧪 Testing Scenarios

### Scenario 1: Normal Access
1. Login with alice from known device
2. Request access to patient_records
3. Should be **ALLOWED** (Low risk)

### Scenario 2: Suspicious Login
1. Login with bob from new device, after hours
2. Should show **MFA REQUIRED** (High risk)
3. Request access to financial_data
4. Should be **CHALLENGED**

### Scenario 3: Brute Force
1. Login with charlie, use wrong password 5 times
2. Should trigger **DENIED** with high anomaly score
3. Activity flagged as "high_risk_access"

### Scenario 4: Insider Threat
1. Login with nurse (charlie) normally
2. Suddenly request access to admin_settings
3. System should detect **ROLE ANOMALY**
4. Flag for high-risk access **CHALLENGE/DENY**

## 📚 Comparison with Microsoft ATP

| Feature | ZeroTrust | Microsoft ATP |
|---------|-----------|---------------|
| Real-time Monitoring | ✅ | ✅ |
| Device Fingerprinting | ✅ | ✅ |
| UEBA | ✅ Custom | ✅ Advanced |
| Deployment | Lightweight | Enterprise |
| Cost | Free | Premium |
| Ease of Setup | Simple | Complex |
| Learning Curve | Easy | Steep |
| Customization | High | Medium |
| Integration | APIs | Azure Stack |

## 🤝 Contributing

Improvements and extensions welcome:
- Add real database integration
- Implement advanced ML for anomaly detection
- Add geolocation services
- Integrate with SIEM platforms
- Add 2FA with authenticator apps
- Implement audit logging

## 📝 License

MIT License - Feel free to use for educational and commercial purposes

## 📞 Support

For issues or questions:
1. Check the API documentation in code comments
2. Review the test scenarios above
3. Check console logs for error messages
4. Verify backend is running on port 5000

---

**Built for Zero Trust Security** 🔐

This system implements the principle that no one should be trusted by default, even inside organizational boundaries. Every access is verified, every user is validated, and every action is monitored.
