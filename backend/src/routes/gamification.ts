import { Router, type Request, type Response } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';

export const gamificationRouter = Router();

// ── Helpers ───────────────────────────────────────
function internalError(res: Response, error: unknown): Response {
  console.error('Gamification route error:', error);
  return res.status(500).json({ error: 'Internal server error' });
}

function requireAuth(req: Request, res: Response): string | null {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized' });
    return null;
  }

  try {
    const payload = jwt.verify(header.slice(7), env.JWT_SECRET) as { sub?: string };
    if (!payload.sub) {
      res.status(401).json({ error: 'Unauthorized' });
      return null;
    }
    return payload.sub;
  } catch {
    res.status(401).json({ error: 'Unauthorized' });
    return null;
  }
}

// ── Level thresholds ──────────────────────────────
const LEVEL_THRESHOLDS = [0, 101, 301, 601, 1001, 1501, 2101, 2801, 3601, 4501] as const;

const LEVEL_TITLES: Record<number, string> = {
  1: 'Novice',
  2: 'Apprentice',
  3: 'Practitioner',
  4: 'Journeyman',
  5: 'Craftsman',
  6: 'Expert',
  7: 'Master',
  8: 'Architect',
  9: 'Guru',
  10: 'Legend',
};

function computeLevel(xp: number): number {
  let level = 1;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]) level = i + 1;
  }
  return level;
}

// ── GET /gamification/status ──────────────────────
gamificationRouter.get('/status', async (req: Request, res: Response) => {
  try {
    const userId = requireAuth(req, res);
    if (!userId) return;

    const profile = await prisma.developerProfile.findUnique({ where: { userId } });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    const gamifiedLevel = computeLevel(profile.xp);
    const nextLevel = gamifiedLevel < 10 ? gamifiedLevel + 1 : null;
    const nextThreshold = nextLevel ? LEVEL_THRESHOLDS[nextLevel - 1] : null;

    return res.json({
      xp: profile.xp,
      gamifiedLevel,
      levelTitle: LEVEL_TITLES[gamifiedLevel],
      xpToNextLevel: nextThreshold ? Math.max(0, nextThreshold - profile.xp) : 0,
      nextLevel,
      streakCount: profile.streakCount,
      lastActiveDate: profile.lastActiveDate,
      assessedLevel: profile.assessedLevel,
    });
  } catch (error) {
    return internalError(res, error);
  }
});

// ── GET /gamification/achievements ────────────────
const ACHIEVEMENT_DESCRIPTIONS: Record<string, string> = {
  SEVEN_DAY_STREAK: 'Maintain a 7-day learning streak',
  THIRTY_DAY_STREAK: 'Maintain a 30-day learning streak',
  ROADMAP_50_PERCENT: 'Complete 50% of a roadmap',
  ROADMAP_100_PERCENT: 'Complete a full roadmap',
  FIRST_ASSESSMENT: 'Complete your first skill assessment',
  FIRST_CONTENT: 'Complete your first piece of daily content',
  LEVEL_UP: 'Reach a new gamified level',
};

gamificationRouter.get('/achievements', async (req: Request, res: Response) => {
  try {
    const userId = requireAuth(req, res);
    if (!userId) return;

    const profile = await prisma.developerProfile.findUnique({ where: { userId } });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    const unlocked = await prisma.achievement.findMany({ where: { userId } });
    const unlockedByType = new Map(unlocked.map((a) => [a.type, a.unlockedAt]));

    const achievements = Object.entries(ACHIEVEMENT_DESCRIPTIONS).map(([type, description]) => {
      const unlockedAt = unlockedByType.get(type as never) ?? null;
      return { type, unlocked: unlockedAt !== null, unlockedAt, description };
    });

    return res.json({
      achievements,
      unlockedCount: achievements.filter((a) => a.unlocked).length,
      totalCount: achievements.length,
    });
  } catch (error) {
    return internalError(res, error);
  }
});
