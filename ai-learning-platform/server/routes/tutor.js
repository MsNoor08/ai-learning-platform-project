import { Router } from 'express';
import User from '../models/User.js';
import Progress from '../models/Progress.js';
import { requireAuth } from '../middleware/auth.js';
import { generateReply, buildTutorSystemPrompt } from '../services/aiService.js';

const router = Router();

router.post('/ask', requireAuth, async (req, res, next) => {
  try {
    const { topic, message, history = [] } = req.body;
    if (!topic || !message) {
      return res.status(400).json({ message: 'Choose a topic and type a question.' });
    }

    const [user, progress] = await Promise.all([
      User.findById(req.userId),
      Progress.find({ user: req.userId }).lean(),
    ]);
    if (!user) return res.status(404).json({ message: 'Account not found.' });

    const system = `${buildTutorSystemPrompt(user, progress)}\n\nCurrent topic: ${String(topic).slice(0, 100)}`;

    // Keep only recent turns, and make sure the conversation starts with a user message.
    const past = history
      .slice(-10)
      .map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: String(m.content || '').slice(0, 4000),
      }));
    while (past.length && past[0].role !== 'user') past.shift();

    const reply = await generateReply({
      system,
      messages: [...past, { role: 'user', content: String(message).slice(0, 4000) }],
    });

    await Progress.findOneAndUpdate(
      { user: req.userId, topic: String(topic).slice(0, 100) },
      {
        $inc: { sessions: 1 },
        $set: { lastStudied: new Date() },
        $setOnInsert: { mastery: 10 },
      },
      { upsert: true }
    );

    res.json({ reply });
  } catch (err) {
    next(err);
  }
});

router.post('/quiz', requireAuth, async (req, res, next) => {
  try {
    const { topic } = req.body;
    if (!topic) return res.status(400).json({ message: 'Choose a topic first.' });

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'Account not found.' });

    const system = `Return only valid JSON with no prose and no code fences.
Shape: {"questions":[{"question":"string","options":["a","b","c","d"],"answer":0}]}
"answer" is the zero-based index of the correct option. Write exactly 3 questions.`;

    const raw = await generateReply({
      system,
      messages: [
        {
          role: 'user',
          content: `Write 3 multiple-choice questions about "${String(topic).slice(0, 100)}" for a ${user.profile.level} learner.`,
        },
      ],
      maxTokens: 900,
    });

    let quiz;
    try {
      quiz = JSON.parse(raw.replace(/```json|```/g, '').trim());
    } catch {
      return res.status(502).json({ message: 'The quiz could not be generated. Try again.' });
    }

    if (!Array.isArray(quiz.questions) || quiz.questions.length === 0) {
      return res.status(502).json({ message: 'The quiz could not be generated. Try again.' });
    }

    res.json({
      questions: quiz.questions.map((q) => ({ question: q.question, options: q.options })),
      answers: quiz.questions.map((q) => q.answer),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
