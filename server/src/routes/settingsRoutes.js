import express from 'express';
import auth, { optionalAuth } from '../middleware/auth.js';
import { readContent, writeContent } from '../services/contentService.js';

const router = express.Router();

router.get('/', optionalAuth, async (req, res, next) => {
  try {
    res.json(await readContent({ includePrivate: Boolean(req.admin) }));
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
