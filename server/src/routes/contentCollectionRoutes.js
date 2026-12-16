import express from 'express';
import auth from '../middleware/auth.js';
import {
  createCollectionRecord,
  deleteCollectionRecord,
  updateCollectionRecord,
} from '../repositories/contentRepository.js';

const router = express.Router();

router.post('/:collection', auth, async (req, res, next) => {
  try {
    const { slug, record } = req.body || {};
    await createCollectionRecord(req.params.collection, slug, record);
    res.status(201).json({ message: 'Content item created.' });
  } catch (error) {
    next(error);
  }
});

router.put('/:collection/:slug', auth, async (req, res, next) => {
  try {
    const updated = await updateCollectionRecord(req.params.collection, req.params.slug, req.body);
    if (!updated) return res.status(404).json({ error: 'Content item not found.' });
    return res.json({ message: 'Content item updated.' });
  } catch (error) {
    return next(error);
  }
});

router.delete('/:collection/:slug', auth, async (req, res, next) => {
  try {
    const deleted = await deleteCollectionRecord(req.params.collection, req.params.slug);
    if (!deleted) return res.status(404).json({ error: 'Content item not found.' });
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
});

export default router;
