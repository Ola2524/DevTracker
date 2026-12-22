import { Router, type Request, type Response } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';

export const profileRouter = Router();

// ── Helpers ───────────────────────────────────────
function internalError(res: Response, error: unknown): Response {
  console.error('Profile route error:', error);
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

function roadmapSummary(
  roadmap: { id: string; track: string | null; targetRole: string; nodes: { status: string }[] },
) {
  const totalNodes = roadmap.nodes.length;
  const completedNodes = roadmap.nodes.filter((n) => n.status === 'COMPLETE').length;
  return {
    id: roadmap.id,
    track: roadmap.track,
    targetRole: roadmap.targetRole,
    progress: totalNodes > 0 ? Math.round((completedNodes / totalNodes) * 100) : 0,
    completedNodes,
    totalNodes,
  };
}

// ── GET /profile ──────────────────────────────────
profileRouter.get('/', async (req: Request, res: Response) => {
  try {
    const userId = requireAuth(req, res);
    if (!userId) return;

    const profile = await prisma.developerProfile.findUnique({ where: { userId } });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    const [roadmaps, achievements] = await Promise.all([
      prisma.roadmap.findMany({ where: { userId }, include: { nodes: true } }),
      prisma.achievement.findMany({ where: { userId }, orderBy: { unlockedAt: 'asc' } }),
    ]);

    return res.json({
      assessedLevel: profile.assessedLevel,
      track: profile.track,
      xp: profile.xp,
      gamifiedLevel: profile.gamifiedLevel,
      streakCount: profile.streakCount,
      isProfilePublic: profile.isProfilePublic,
      lastActiveDate: profile.lastActiveDate,
      roadmaps: roadmaps.map(roadmapSummary),
      achievements: achievements.map((a) => ({ type: a.type, unlockedAt: a.unlockedAt })),
    });
  } catch (error) {
    return internalError(res, error);
  }
});

// ── PUT /profile/visibility ───────────────────────
const visibilitySchema = z.object({ isPublic: z.boolean() });

profileRouter.put('/visibility', async (req: Request, res: Response) => {
  try {
    const userId = requireAuth(req, res);
    if (!userId) return;

    const parsed = visibilitySchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Validation failed' });

    const profile = await prisma.developerProfile.update({
      where: { userId },
      data: { isProfilePublic: parsed.data.isPublic },
    });

    return res.json({
      isProfilePublic: profile.isProfilePublic,
      shareableLink: `https://devtrack.app/profile/${userId}`,
    });
  } catch (error) {
    return internalError(res, error);
  }
});

// ── GET /profile/:userId/public ───────────────────
profileRouter.get('/:userId/public', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const profile = await prisma.developerProfile.findUnique({
      where: { userId },
      include: { user: { select: { name: true } } },
    });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    if (!profile.isProfilePublic) {
      return res.status(403).json({ error: 'This profile is private' });
    }

    const [roadmaps, achievements] = await Promise.all([
      prisma.roadmap.findMany({ where: { userId }, include: { nodes: true } }),
      prisma.achievement.findMany({ where: { userId }, orderBy: { unlockedAt: 'asc' } }),
    ]);

    return res.json({
      userId,
      name: profile.user.name,
      assessedLevel: profile.assessedLevel,
      track: profile.track,
      gamifiedLevel: profile.gamifiedLevel,
      streakCount: profile.streakCount,
      achievements: achievements.map((a) => ({ type: a.type, unlockedAt: a.unlockedAt })),
      roadmaps: roadmaps.map((r) => {
        const summary = roadmapSummary(r);
        return { track: summary.track, targetRole: summary.targetRole, progress: summary.progress };
      }),
    });
  } catch (error) {
    return internalError(res, error);
  }
});
