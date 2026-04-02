import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { validateBody } from '../middleware/validate';
import { ApiError } from '../middleware/errorHandler';
import { User } from '../models/User';
import { GameSession } from '../models/GameSession';

const router = Router();

const startSchema = z.object({ userId: z.string().min(1) });
const endSchema = z.object({
  userId: z.string().min(1),
  score: z.number().int().min(0),
  duration: z.number().min(0),
});

router.post('/start', validateBody(startSchema), async (req, res, next) => {
  try {
    const { userId } = req.body as z.infer<typeof startSchema>;
    const user = await User.findById(userId);

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    res.json({ success: true, data: { sessionId: randomUUID(), startedAt: new Date().toISOString() } });
  } catch (error) {
    next(error);
  }
});

router.post('/end', validateBody(endSchema), async (req, res, next) => {
  try {
    const { userId, score, duration } = req.body as z.infer<typeof endSchema>;
    const user = await User.findById(userId);

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    const session = await GameSession.create({ userId, score, duration });
    await User.findByIdAndUpdate(userId, { lastPlayedAt: session.createdAt });

    res.status(201).json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
});

export default router;
