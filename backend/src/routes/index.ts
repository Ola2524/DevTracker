import { Router, type Request, type Response } from 'express';
import { authRouter } from './auth.js';
import { profileRouter } from './profile.js';
import { gamificationRouter } from './gamification.js';
import { roadmapsRouter } from './roadmaps.js';
import { feedRouter } from './feed.js';
import { assessmentRouter } from './assessment.js';
import { marketRouter } from './market.js';

export const router = Router();

// ── Health check for the API v1 namespace ─────────
router.get('/', (_req: Request, res: Response) => {
  res.json({
    name: 'DevTrack API',
    version: 'v1',
    docs: '/api/v1/docs',
  });
});

// TODO: Mount feature routers as they are implemented:
router.use('/auth', authRouter);
router.use('/profile', profileRouter);
router.use('/gamification', gamificationRouter);
router.use('/roadmaps', roadmapsRouter);
router.use('/feed', feedRouter);
router.use('/assessment', assessmentRouter);
router.use('/market', marketRouter);
