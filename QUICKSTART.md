# 🚀 Quick Start Guide - Zero Trust Monitoring System

## ⚡ 30-Second Setup

### Option 1: Run Both Services (Windows PowerShell)

Open two PowerShell terminals:

**Terminal 1 - Backend:**
```powershell
cd c:\Users\srivi\Desktop\hackthon\backend
npm install
npm start
```

**Terminal 2 - Frontend:**
```powershell
cd c:\Users\srivi\Desktop\hackthon\ZeroTrust
npm install
npm run dev
```

### Option 2: Run Backend First (Required)

Backend MUST be running before frontend can work:

```powershell
cd c:\Users\srivi\Desktop\hackthon\backend
npm install --save express cors jsonwebtoken bcryptjs uuid
npm start
```

Expected output:
```
Zero Trust Backend running on http://localhost:5000
```

Test it:
```
curl http://localhost:5000/health
```

### Option 3: Then Start Frontend

In a new terminal:
```powershell
cd c:\Users\srivi\Desktop\hackthon\ZeroTrust
npm install --save react-router-dom axios recharts lucide-react
npm install --save-dev tailwindcss postcss autoprefixer
npm run dev
```

Expected output:
```
  VITE v7.3.1  ready in 500 ms

  ➜  Local:   http://localhost:5173/
```

## 🔑 Login Immediately

Go to: **http://localhost:5173**

Use any demo account:
- Username: `alice` | Password: `password123` (Admin)
- Username: `bob` | Password: `password123` (Doctor)
- Username: `charlie` | Password: `password123` (Nurse)

## 🎯 What to Try First

### 1. View Dashboard
- See real-time metrics
- Check risk distribution
- Monitor recent activities

### 2. Check Monitoring Tab
- View flagged suspicious activities
- Click on activities for details
- Try marking as resolved

### 3. Explore User Profiles
- See individual user risk scores
- Check behavioral patterns
- View 7-day risk timeline

### 4. Test Access Control
- Review micro-segmentation policies
- Understand Zero Trust rules

## 🐛 Troubleshooting

### "Connection Refused" Error
✅ Backend not running. Start it first:
```powershell
cd c:\Users\srivi\Desktop\hackthon\backend
npm start
```

### Login Not Working
✅ Clear browser cache and localStorage:
```javascript
// Run in browser console:
localStorage.clear();
sessionStorage.clear();
location.reload();
```

### Dependencies Missing
✅ Reinstall all packages:
```powershell
cd backend
npm install
cd ..\ZeroTrust
npm install
```

### Port Already in Use
✅ Change port in backend/src/server.js:
```javascript
const PORT = process.env.PORT || 5000; // Change 5000 to another port like 5001
```

## 📊 System Architecture

```
Browser (React) <--REST API--> Express Server
   :5173              :5000
                        ↓
                    In-Memory DB
                    - Users
                    - Sessions
                    - Access Logs
                    - Behaviors
                    - Alerts
```

## 🔍 Key Components

### Backend (`backend/src/`)
- **server.js** - Express app setup
- **authRoutes.js** - Login/registration
- **accessRoutes.js** - Access control
- **dashboardRoutes.js** - Metrics
- **uebaService.js** - Anomaly detection
- **zeroTrustService.js** - Access policies

### Frontend (`ZeroTrust/src/`)
- **App.jsx** - Main app shell
- **Login.jsx** - Authentication UI
- **Dashboard.jsx** - Main dashboard
- **Monitoring.jsx** - Activity alerts
- **UserProfiles.jsx** - UEBA profiles
- **api.js** - Backend API calls

## 💡 Real-World Testing

### Test Scenario 1: Detect New Device
1. Login as `alice`
2. Check "Device Status" in login response
3. Try from different browser/location
4. Should show "unverified_device"

### Test Scenario 2: After-Hours Access
1. Login normally
2. Check anomaly findings
3. Modify time in browser console to simulate after-hours
4. Should increase anomaly score

### Test Scenario 3: Suspicious Activity Alert
1. Login multiple times with wrong password
2. Check Monitoring tab
3. Should see "high_risk_access" activity

## 📈 Monitor in Real-Time

### Backend Logs
Watch the console where backend is running to see:
- Login attempts
- Access requests
- Risk scores calculated
- Database operations

### Browser Console
Press `F12` in browser to see:
- API calls being made
- Response data
- Any JavaScript errors

## ⚙️ Configuration

### Backend Settings
- `PORT`: 5000 (in `server.js`)
- `JWT_SECRET`: 'your-secret-key-change-in-production' (in `middleware/auth.js`)
- `CORS_ORIGIN`: http://localhost:5173

### Frontend Settings
- `API_BASE_URL`: http://localhost:5000/api (in `services/api.js`)
- Vite dev server runs on 5173

## 🔗 Important Links

- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:5000
- **API Health Check**: http://localhost:5000/health
- **Backend README**: backend/README.md
- **Frontend Package**: ZeroTrust/package.json

## 🎓 Learning Path

1. **Understand Login Flow** → Check Login.jsx
2. **See API Calls** → Open api.js
3. **Understand Risk Scoring** → Read uebaService.js
4. **Check Dashboard** → Run and explore
5. **Review Algorithms** → Read backend/README.md

## 📞 Quick Debugging

Show backend logs:
```powershell
# Terminal already running backend will show logs
# Look for: "POST /api/auth/login" entries
```

Check frontend network:
```
Browser DevTools → Network tab → See all API calls
```

Test API directly:
```powershell
curl -X GET http://localhost:5000/health
```

## ✅ Success Checklist

- [ ] Backend running on :5000
- [ ] Frontend running on :5173
- [ ] Can login with demo credentials
- [ ] Can see dashboard metrics
- [ ] Can view suspicious activities
- [ ] Can see user profiles
- [ ] No console errors

## 🎉 You're All Set!

The system is ready to use. Explore all the features and understand how Zero Trust security works with UEBA and insider threat detection.

---

**Need Help?** Check backend/README.md for detailed documentation.
