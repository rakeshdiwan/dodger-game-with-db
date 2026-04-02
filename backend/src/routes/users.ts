import { Router } from 'express';
import { z } from 'zod';
import { User } from '../models/User';
import { validateBody } from '../middleware/validate';

const router = Router();

const loginSchema = z.object({
  name: z.string().trim().min(2).max(20),
});

const logoutSchema = z.object({
  userId: z.string().min(1),
});

router.post('/login', validateBody(loginSchema), async (req, res, next) => {
  try {
    const { name } = req.body as z.infer<typeof loginSchema>;
    let user = await User.findOne({ name });

    if (!user) {
      user = await User.create({ name });
    }

    const bestSession = await (await import('../models/GameSession')).GameSession.findOne({ userId: user._id })
      .sort({ score: -1 })
      .select({ score: 1 })
      .lean();

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          createdAt: user.createdAt,
          lastPlayedAt: user.lastPlayedAt,
        },
        bestScore: bestSession?.score ?? 0,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/logout', validateBody(logoutSchema), async (req, res, next) => {
  try {
    const { userId } = req.body as z.infer<typeof logoutSchema>;
    await User.findByIdAndUpdate(userId, { lastPlayedAt: new Date() });
    res.json({ success: true, data: { loggedOut: true } });
  } catch (error) {
    next(error);
  }
});

export default router;
