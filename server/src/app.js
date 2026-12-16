import express from 'express';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pool from './config/database.js';
import bookingRoutes from './routes/bookingRoutes.js';
import emailRoutes from './routes/emailRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import contentCollectionRoutes from './routes/contentCollectionRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import auth from './middleware/auth.js';
import {
  authenticateAdmin,
  changeAdminPassword,
  createAdminSession,
  revokeAdminSession,
} from './services/authService.js';
import { deleteAllDemoData } from './repositories/contentRepository.js';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(currentDirectory, '..', '..');
const serverRoot = path.resolve(currentDirectory, '..');
const distPath = path.resolve(projectRoot, process.env.BUILD_DIR || 'dist');
const uploadsPath = path.resolve(serverRoot, process.env.UPLOADS_DIR || 'uploads');
const basePath = process.env.APP_BASE_PATH || '';

const app = express();
app.set('trust proxy', 1);
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map((origin) => origin.trim())
    : ['http://localhost:5173', 'http://localhost:3000'],
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  credentials: true,
}));
app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: (req) => req.path === '/admin/session/heartbeat',
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

const adminRoutes = express.Router();
adminRoutes.post('/login', (req, res, next) => {
  const { username, password } = req.body;
  const jwtSecret = process.env.ADMIN_JWT_SECRET;

  if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password are required.' });
  }
  if (!jwtSecret) {
    return res.status(503).json({ success: false, message: 'Admin authentication is not configured.' });
  }

  return authenticateAdmin(username, password)
    .then(async (admin) => {
      if (!admin) return res.status(401).json({ success: false, message: 'Invalid credentials.' });
      const sessionId = await createAdminSession(admin.id);
      const token = jwt.sign(
        { userId: admin.id, user: admin.username, role: 'admin' },
        jwtSecret,
        { expiresIn: '24h', jwtid: sessionId },
      );
      return res.json({ success: true, token });
    })
    .catch((error) => next(error));
});
adminRoutes.post(
  '/session/heartbeat',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 360,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
  }),
  auth,
  async (req, res, next) => {
    if (typeof req.body?.active !== 'boolean') {
      return res.status(400).json({ error: 'The active session state is required.' });
    }

    try {
      if (req.body.active) {
        await pool.execute(
          'UPDATE admin_sessions SET last_activity_at = CURRENT_TIMESTAMP(3) WHERE session_id = ? AND revoked_at IS NULL',
          [req.admin.jti],
        );
      }
      return res.json({ success: true });
    } catch (error) {
      return next(error);
    }
  },
);
adminRoutes.post('/logout', auth, async (req, res, next) => {
  try {
    await revokeAdminSession(req.admin.jti, req.admin.userId);
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
});
adminRoutes.post('/password', auth, async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || newPassword.length < 12) {
    return res.status(400).json({ error: 'A new password of at least 12 characters is required.' });
  }

  try {
    const changed = await changeAdminPassword(req.admin.userId, currentPassword, newPassword);
    if (!changed) return res.status(400).json({ error: 'Current password is incorrect.' });
    return res.json({ message: 'Administrator password changed successfully.' });
  } catch (error) {
    return next(error);
  }
});
adminRoutes.delete('/demo-data', auth, async (req, res, next) => {
  try {
    await deleteAllDemoData();
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
});

app.use('/api/admin', adminRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/email', emailRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/content', contentCollectionRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/uploads', express.static(uploadsPath));
app.use('/hotel/uploads', express.static(uploadsPath));

if (basePath && basePath !== '/') app.use(basePath, express.static(distPath));
app.use(express.static(distPath));

app.use((req, res, next) => {
  if (req.url.includes('.') || req.url.startsWith('/api')) return next();
  return res.sendFile(path.join(distPath, 'index.html'), (error) => {
    if (error) next(error);
  });
});

app.use((error, req, res, next) => {
  console.error('Request failed:', error);
  if (res.headersSent) return next(error);
  const status = Number(error.status) || 500;
  return res.status(status).json({
    error: status >= 500 ? 'An unexpected server error occurred.' : error.message,
  });
});

export default app;
