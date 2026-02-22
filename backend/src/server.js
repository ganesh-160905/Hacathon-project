import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import accessRoutes from './routes/accessRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import logRoutes from './routes/logRoutes.js';
import db from './services/dbService.js';
import { globalErrorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
const FRONTEND_ORIGINS = [
  process.env.FRONTEND_URL || 'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:3000'
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g., curl, mobile apps)
    if (!origin) return callback(null, true);
    if (FRONTEND_ORIGINS.indexOf(origin) !== -1) return callback(null, true);
    // For development convenience, allow localhost with any port
    if (/^http:\/\/localhost(:\d+)?$/.test(origin)) return callback(null, true);
    return callback(new Error('CORS policy: This origin is not allowed'), false);
  },
  credentials: true
}));
app.use(express.json());

// Log every API request to DB (frontend actions)
app.use((req, res, next) => {
  const originalEnd = res.end;
  res.end = function (...args) {
    res.end = originalEnd;
    originalEnd.apply(res, args);
    const userId = req.user?.userId || null;
    db.createAccessLog({
      userId,
      endpoint: req.originalUrl || req.url,
      method: req.method,
      statusCode: res.statusCode,
      ipAddress: req.ip || req.connection?.remoteAddress || 'unknown',
      userAgent: req.get('user-agent') || '',
      requestBody: { type: 'api_request' }
    }).catch(err => console.error('[LOG] Failed to log request:', err.message));
  };
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/access', accessRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/logs', logRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'Backend is running', timestamp: new Date() });
});

// Error handling
app.use(globalErrorHandler);

app.listen(PORT, () => {
  console.log(`Zero Trust Backend running on http://localhost:${PORT}`);
});
