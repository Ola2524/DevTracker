import { Router, type Request, type Response } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';

export const feedRouter = Router();

// ── Helpers ───────────────────────────────────────
function internalError(res: Response, error: unknown): Response {
  console.error('Feed route error:', error);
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

// ── Level thresholds (re-implemented locally) ─────
const LEVEL_THRESHOLDS = [0, 101, 301, 601, 1001, 1501, 2101, 2801, 3601, 4501] as const;

function computeLevel(xp: number): number {
  let level = 1;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]) level = i + 1;
  }
  return level;
}

// ── XP per content type ───────────────────────────
const XP_BY_TYPE: Record<string, number> = {
  ARTICLE: 10,
  VIDEO: 15,
  QUIZ: 20,
  EXERCISE: 25,
};

function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function isYesterday(date: Date): boolean {
  const yesterday = new Date(startOfToday());
  yesterday.setDate(yesterday.getDate() - 1);
  return date >= yesterday && date < startOfToday();
}

function isToday(date: Date): boolean {
  const today = startOfToday();
  return date >= today;
}

// ── GET /feed/daily ───────────────────────────────
feedRouter.get('/daily', async (req: Request, res: Response) => {
  try {
    const userId = requireAuth(req, res);
    if (!userId) return;

    const today = startOfToday();

    // Active roadmap: most recently updated roadmap with an IN_PROGRESS node
    const activeNode = await prisma.roadmapNode.findFirst({
      where: { status: 'IN_PROGRESS', roadmap: { userId } },
      orderBy: { roadmap: { updatedAt: 'desc' } },
      include: { roadmap: { select: { track: true } } },
    });
    const activeTrack = activeNode?.roadmap.track ?? null;

    const completions = await prisma.contentCompletion.findMany({
      where: { userId },
      select: { contentId: true },
    });
    const completedIds = new Set(completions.map((c) => c.contentId));

    // Content for today matching the active track (or latest <= today); fall back to general content
    let content = await prisma.dailyContent.findMany({
      where: {
        ...(activeTrack ? { track: activeTrack } : {}),
        publishedDate: { lte: today },
      },
      orderBy: { publishedDate: 'desc' },
      take: 5,
    });

    if (content.length === 0) {
      content = await prisma.dailyContent.findMany({
        where: { publishedDate: { lte: today } },
        orderBy: { publishedDate: 'desc' },
        take: 5,
      });
    }

    const profile = await prisma.developerProfile.findUnique({ where: { userId } });
    const completedToday = profile?.lastActiveDate ? isToday(profile.lastActiveDate) : false;

    return res.json({
      date: today.toISOString().slice(0, 10),
      content: content.map((item) => ({
        id: item.id,
        title: item.title,
        type: item.type,
        bodyRef: item.bodyRef,
        track: item.track,
        isCompleted: completedIds.has(item.id),
        xpReward: XP_BY_TYPE[item.type] ?? 10,
      })),
      streakInfo: {
        streakCount: profile?.streakCount ?? 0,
        lastActiveDate: profile?.lastActiveDate ?? null,
        completedToday,
      },
    });
  } catch (error) {
    return internalError(res, error);
  }
});

// ── POST /feed/:contentId/complete ────────────────
feedRouter.post('/:contentId/complete', async (req: Request, res: Response) => {
  try {
    const userId = requireAuth(req, res);
    if (!userId) return;

    const content = await prisma.dailyContent.findUnique({ where: { id: req.params.contentId } });
    if (!content) return res.status(404).json({ error: 'Content not found' });

    const xpAwarded = XP_BY_TYPE[content.type] ?? 10;
    const today = startOfToday();

    const existing = await prisma.contentCompletion.findUnique({
      where: { userId_contentId: { userId, contentId: content.id } },
    });
    if (existing) {
      return res.status(409).json({ error: 'Content already completed' });
    }

    const profile = await prisma.developerProfile.findUnique({ where: { userId } });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    const prevLevel = profile.gamifiedLevel;

    // Streak logic
    let streakCount = profile.streakCount;
    if (profile.lastActiveDate && isToday(profile.lastActiveDate)) {
      // unchanged
    } else if (profile.lastActiveDate && isYesterday(profile.lastActiveDate)) {
      streakCount += 1;
    } else {
      streakCount = 1;
    }

    const newAchievements: { type: string; unlockedAt: Date }[] = [];
    const now = new Date();

    const result = await prisma.$transaction(async (tx) => {
      const completion = await tx.contentCompletion.create({
        data: { userId, contentId: content.id, xpAwarded },
      });

      const newXp = profile.xp + xpAwarded;
      const gamifiedLevel = computeLevel(newXp);

      await tx.developerProfile.update({
        where: { userId },
        data: {
          xp: newXp,
          gamifiedLevel,
          streakCount,
          lastActiveDate: today,
        },
      });

      // Achievements
      const unlock = async (type: Parameters<typeof tx.achievement.create>[0]['data']['type']) => {
        const created = await tx.achievement
          .create({ data: { userId, type } })
          .catch(() => null); // unique constraint -> already unlocked
        if (created) newAchievements.push({ type, unlockedAt: created.unlockedAt });
      };

      const totalCompletions = await tx.contentCompletion.count({ where: { userId } });
      if (totalCompletions === 1) await unlock('FIRST_CONTENT');
      if (streakCount >= 7) await unlock('SEVEN_DAY_STREAK');
      if (streakCount >= 30) await unlock('THIRTY_DAY_STREAK');
      if (gamifiedLevel > prevLevel) await unlock('LEVEL_UP');

      return { completion, newXp, gamifiedLevel };
    });

    return res.json({
      completion: {
        contentId: result.completion.contentId,
        completedAt: result.completion.completedAt,
        xpAwarded,
      },
      xpAwarded,
      xp: result.newXp,
      gamifiedLevel: result.gamifiedLevel,
      streakCount,
      newAchievements,
      unlockedAt: now,
    });
  } catch (error) {
    return internalError(res, error);
  }
});

// ── GET /feed/history ─────────────────────────────
feedRouter.get('/history', async (req: Request, res: Response) => {
  try {
    const userId = requireAuth(req, res);
    if (!userId) return;

    const page = Math.max(1, parseInt(String(req.query.page ?? '1'), 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit ?? '20'), 10) || 20));
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      prisma.contentCompletion.findMany({
        where: { userId },
        orderBy: { completedAt: 'desc' },
        skip,
        take: limit,
        include: { content: { select: { title: true, type: true } } },
      }),
      prisma.contentCompletion.count({ where: { userId } }),
    ]);

    return res.json({
      items: items.map(({ content, ...item }) => ({
        ...item,
        title: content.title,
        type: content.type,
      })),
      page,
      limit,
      total,
    });
  } catch (error) {
    return internalError(res, error);
  }
});
