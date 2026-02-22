import jwt from 'jsonwebtoken';
import { AppError } from './errorHandler.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      throw new AppError('No token provided', 401);
    }
    
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    next(new AppError('Invalid or expired token', 401));
  }
};

export const generateToken = (userId, deviceId, role = 'user') => {
  return jwt.sign(
    { userId, deviceId, role, timestamp: Date.now() },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
};

export const JWT_SECRET_EXPORT = JWT_SECRET;
