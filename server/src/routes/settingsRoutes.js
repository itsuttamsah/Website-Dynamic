import express from 'express';
import auth, { getAdminToken } from '../middleware/auth.js';
import { readContent, writeContent } from '../services/contentService.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const token = getAdminToken(req);
    const secret = process.env.ADMIN_JWT_SECRET;
    let includePrivate = false;

    if (token && secret) {
      try {
        const admin = jwt.verify(token, secret);
        includePrivate = Boolean(admin.userId && admin.role === 'admin');
      } catch {
        includePrivate = false;
      }
    }

    res.json(await readContent({ includePrivate }));
  } catch (error) {
    next(error);
  }
});

router.post('/', auth, async (req, res, next) => {
  try {
    await writeContent(req.body);
    res.json({ message: 'Settings saved successfully.' });
  } catch (error) {
    next(error);
  }
});

export default router;
