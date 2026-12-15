import { Router } from 'express';
import Progress from '../models/Progress.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const progress = await Progress.find({ user: req.userId }).sort({ lastStudied: -1 }).lean();
    res.json({ progress });
  } catch (err) {
    next(err);
  }
});

// Blends a new quiz score into the stored mastery: 60% history, 40% latest result.
router.post('/result', requireAuth, async (req, res, next) => {
  try {
    const { topic, score } = req.body;
    if (!topic || typeof score !== 'number' || score < 0 || score > 100) {
      return res.status(400).json({ message: 'Provide a topic and a score from 0 to 100.' });
    }

    let doc = await Progress.findOne({ user: req.userId, topic });
    if (doc) {
      doc.mastery = Math.round(doc.mastery * 0.6 + score * 0.4);
    } else {
      doc = new Progress({ user: req.userId, topic, mastery: Math.round(score) });
    }
    doc.lastStudied = new Date();
    await doc.save();

    res.json({ progress: doc });
  } catch (err) {
    next(err);
  }
});

export default router;
