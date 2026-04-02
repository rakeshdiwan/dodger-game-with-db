import { Router } from 'express';
import { GameSession } from '../models/GameSession';

const router = Router();

router.get('/history/:userId', async (req, res, next) => {
  try {
    const sessions = await GameSession.find({ userId: req.params.userId })
      .sort({ createdAt: -1 })
      .select({ score: 1, duration: 1, createdAt: 1 })
      .lean();

    res.json({ success: true, data: sessions });
  } catch (error) {
    next(error);
  }
});

router.get('/highest/:userId', async (req, res, next) => {
  try {
    const top = await GameSession.findOne({ userId: req.params.userId }).sort({ score: -1 }).select({ score: 1 }).lean();
    res.json({ success: true, data: { highestScore: top?.score ?? 0 } });
  } catch (error) {
    next(error);
  }
});

router.get('/leaderboard', async (_req, res, next) => {
  try {
    const leaderboard = await GameSession.aggregate([
      { $sort: { score: -1 } },
      { $group: { _id: '$userId', highestScore: { $first: '$score' } } },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      { $project: { _id: 0, userId: '$user._id', name: '$user.name', score: '$highestScore' } },
      { $sort: { score: -1 } },
      { $limit: 20 },
    ]);

    res.json({ success: true, data: leaderboard });
  } catch (error) {
    next(error);
  }
});

export default router;
