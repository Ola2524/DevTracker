import { Router, type Request, type Response } from 'express';
import { marketRouter } from './market';
import { authRouter } from './auth';

export const router = Router();

// ── Health check for the API v1 namespace ─────────
router.get('/', (_req: Request, res: Response) => {
  res.json({
    name: 'DevTrack API',
    version: 'v1',
    docs: '/api/v1/docs',
  });
});

router.use('/market', marketRouter);
router.use('/auth', authRouter);
// TODO: Mount feature routers as they are implemented:
// router.use('/assessment', assessmentRouter);
// router.use('/roadmaps', roadmapsRouter);
// router.use('/feed', feedRouter);
// router.use('/gamification', gamificationRouter);
