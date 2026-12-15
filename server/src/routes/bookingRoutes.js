import express from 'express';
import auth from '../middleware/auth.js';
import {
  changeRecord,
  createRecord,
  listRecords,
} from '../repositories/recordRepository.js';

const router = express.Router();

router.post('/add', async (req, res, next) => {
  try {
    const booking = req.body;
    if (!booking?.id) return res.status(400).json({ error: 'Booking id is required.' });
    await createRecord('bookings', booking);
    res.status(201).json({ message: 'Booking received.' });
  } catch (error) {
    next(error);
  }
});

router.get('/all', auth, async (req, res, next) => {
  try {
    res.json({ bookings: await listRecords('bookings') });
  } catch (error) {
    next(error);
  }
});

router.patch('/status/:id', auth, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (typeof status !== 'string' || !status.trim()) {
      return res.status(400).json({ error: 'A valid booking status is required.' });
    }

    const booking = await changeRecord('bookings', req.params.id, { status });
    if (!booking) return res.status(404).json({ error: 'Booking not found.' });
    res.json({ booking });
  } catch (error) {
    next(error);
  }
});

export default router;
