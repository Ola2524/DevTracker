import { Router, type Request, type Response } from 'express';
import { prisma } from '../config/prisma.js';
import { z } from 'zod';

export const marketRouter = Router();

// ── Validation ────────────────────────────────────
const trackSchema = z.enum(['FRONTEND', 'BACKEND', 'FULLSTACK', 'MOBILE', 'DEVOPS']);
const limitSchema = z.coerce.number().int().positive().default(20);

// GET /market/skills?track=BACKEND&limit=20
marketRouter.get('/skills', async (req: Request, res: Response): Promise<void> => {
  try {
    const parsedTrack = trackSchema.safeParse(req.query.track);
    if (!parsedTrack.success) {
      res.status(400).json({ error: 'Invalid or missing track parameter' });
      return;
    }
    const parsedLimit = limitSchema.safeParse(req.query.limit ?? 20);
    if (!parsedLimit.success) {
      res.status(400).json({ error: 'Invalid limit parameter' });
      return;
    }
    const track = parsedTrack.data;
    const limit = parsedLimit.data;

    const rows = await prisma.marketSkillData.findMany({
      where: { track },
      orderBy: { demandRank: 'asc' },
      take: limit,
    });

    const lastUpdated =
      rows.length > 0
        ? rows.reduce((max, r) => (r.updatedAt > max ? r.updatedAt : max), rows[0].updatedAt).toISOString()
        : new Date().toISOString();

    res.status(200).json({
      track,
      lastUpdated,
      isStale: false,
      skills: rows.map((r) => ({
        skillName: r.skillName,
        demandRank: r.demandRank,
        inUserRoadmap: false,
        userNodeStatus: null,
      })),
    });
  } catch (error) {
    console.error('GET /market/skills failed', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /market/insights?track=BACKEND
marketRouter.get('/insights', async (req: Request, res: Response): Promise<void> => {
  try {
    const parsedTrack = trackSchema.safeParse(req.query.track ?? 'BACKEND');
    if (!parsedTrack.success) {
      res.status(400).json({ error: 'Invalid track parameter' });
      return;
    }
    const track = parsedTrack.data;

    const rows = await prisma.marketSkillData.findMany({
      where: { track },
      orderBy: { demandRank: 'asc' },
      take: 5,
    });

    const lastUpdated =
      rows.length > 0
        ? rows.reduce((max, r) => (r.updatedAt > max ? r.updatedAt : max), rows[0].updatedAt).toISOString()
        : new Date().toISOString();

    res.status(200).json({
      track,
      lastUpdated,
      isStale: false,
      topSkills: rows.map((r) => ({
        skillName: r.skillName,
        demandRank: r.demandRank,
      })),
      missingFromRoadmap: [],
    });
  } catch (error) {
    console.error('GET /market/insights failed', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
