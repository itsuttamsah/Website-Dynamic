import express from 'express';
import auth from '../middleware/auth.js';
import {
  changeRecord,
  createRecord,
  listRecords,
  removeRecord,
} from '../repositories/recordRepository.js';

const router = express.Router();

router.post('/add', async (req, res, next) => {
  try {
    const message = req.body;
    if (!message?.id || !message.name || !message.email || !message.message) {
      return res.status(400).json({ error: 'Name, email, message, and id are required.' });
    }

    await createRecord('messages', message);
    res.status(201).json({ message: 'Message received.' });
  } catch (error) {
    next(error);
  }
});

router.get('/all', auth, async (req, res, next) => {
  try {
    res.json({ messages: await listRecords('messages') });
  } catch (error) {
    next(error);
  }
});

router.patch('/status/:id', auth, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (typeof status !== 'string' || !status.trim()) {
      return res.status(400).json({ error: 'A valid message status is required.' });
    }

    const message = await changeRecord('messages', req.params.id, { status });
    if (!message) return res.status(404).json({ error: 'Message not found.' });
    res.json({ message });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', auth, async (req, res, next) => {
  try {
    const updates = {};
    if (Array.isArray(req.body.replies)) updates.replies = req.body.replies;
    if (typeof req.body.status === 'string') updates.status = req.body.status;
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No supported message changes were provided.' });
    }

    const message = await changeRecord('messages', req.params.id, updates);
    if (!message) return res.status(404).json({ error: 'Message not found.' });
    res.json({ message });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const deleted = await removeRecord('messages', req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Message not found.' });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
