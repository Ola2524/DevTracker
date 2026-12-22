import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';

export const marketRouter = Router();

// ── Helpers ───────────────────────────────────────
function internalError(res: Response, error: unknown): Response {
  console.error('Market route error:', error);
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

const trackEnum = z.enum(['FRONTEND', 'BACKEND', 'FULLSTACK', 'MOBILE', 'DEVOPS']);

interface SkillNode {
  skillName: string;
  status: string;
}

// Map skillName -> best node status across the user's roadmaps of a track
function buildSkillStatusMap(nodes: SkillNode[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const node of nodes) {
    const existing = map.get(node.skillName);
    // Prefer COMPLETE > IN_PROGRESS > NOT_STARTED
    const rank: Record<string, number> = { COMPLETE: 3, IN_PROGRESS: 2, NOT_STARTED: 1 };
    if (!existing || (rank[node.status] ?? 0) > (rank[existing] ?? 0)) {
      map.set(node.skillName, node.status);
    }
  }
  return map;
}

// ── GET /market/skills?track=FRONTEND ─────────────
marketRouter.get('/skills', async (req: Request, res: Response) => {
  try {
    const userId = requireAuth(req, res);
    if (!userId) return;

    const parsed = trackEnum.safeParse(req.query.track);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: 'track query param is required' });
    }
    const track = parsed.data;

    const [skills, roadmaps] = await Promise.all([
      prisma.marketSkillData.findMany({ where: { track }, orderBy: { demandRank: 'asc' } }),
      prisma.roadmap.findMany({
        where: { userId, track },
        include: { nodes: { select: { skillName: true, status: true } } },
      }),
    ]);

    const statusMap = buildSkillStatusMap(roadmaps.flatMap((r) => r.nodes));

    return res.json({
      track,
      skills: skills.map((skill) => {
        const status = statusMap.get(skill.skillName) ?? null;
        return {
          skillName: skill.skillName,
          demandRank: skill.demandRank,
          source: skill.source,
          inUserRoadmap: status !== null,
          userNodeStatus: status,
        };
      }),
    });
  } catch (error) {
    return internalError(res, error);
  }
});

// ── GET /market/insights ──────────────────────────
marketRouter.get('/insights', async (req: Request, res: Response) => {
  try {
    const userId = requireAuth(req, res);
    if (!userId) return;

    const allSkills = await prisma.marketSkillData.findMany({ orderBy: { demandRank: 'asc' } });

    // Aggregate per track: top 5 skills by demandRank + count
    const byTrack = new Map<string, typeof allSkills>();
    for (const skill of allSkills) {
      const list = byTrack.get(skill.track) ?? [];
      list.push(skill);
      byTrack.set(skill.track, list);
    }

    const userRoadmaps = await prisma.roadmap.findMany({
      where: { userId },
      include: { nodes: { select: { skillName: true } } },
    });
    const userSkills = new Set(userRoadmaps.flatMap((r) => r.nodes.map((n) => n.skillName)));

    const tracks = [...byTrack.entries()].map(([track, skills]) => ({
      track,
      skillCount: skills.length,
      topSkills: skills.slice(0, 5).map((s) => ({ skillName: s.skillName, demandRank: s.demandRank })),
    }));

    // Gap analysis: top-10 demand skills for the user's tracks not in any roadmap
    const userTracks = [...new Set(userRoadmaps.map((r) => r.track))];
    const userGaps = userTracks.flatMap((track) =>
      (byTrack.get(track) ?? [])
        .slice(0, 10)
        .filter((s) => !userSkills.has(s.skillName))
        .map((s) => ({ track, skillName: s.skillName, demandRank: s.demandRank })),
    );

    return res.json({ tracks, userGaps });
  } catch (error) {
    return internalError(res, error);
  }
});

// ── GET /market/gaps ──────────────────────────────
marketRouter.get('/gaps', async (req: Request, res: Response) => {
  try {
    const userId = requireAuth(req, res);
    if (!userId) return;

    // Primary track: profile.track, else most recent roadmap track
    const profile = await prisma.developerProfile.findUnique({ where: { userId } });
    let track = profile?.track ?? null;
    if (!track) {
      const latestRoadmap = await prisma.roadmap.findFirst({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        select: { track: true },
      });
      track = latestRoadmap?.track ?? null;
    }
    if (!track) {
      return res.json({ track: null, gaps: [], hasGaps: false });
    }

    const [skills, roadmaps] = await Promise.all([
      prisma.marketSkillData.findMany({ where: { track }, orderBy: { demandRank: 'asc' } }),
      prisma.roadmap.findMany({
        where: { userId, track },
        include: { nodes: { select: { skillName: true } } },
      }),
    ]);

    const userSkills = new Set(roadmaps.flatMap((r) => r.nodes.map((n) => n.skillName)));

    const gaps = skills
      .filter((s) => !userSkills.has(s.skillName))
      .map((s) => ({ skillName: s.skillName, demandRank: s.demandRank, inUserRoadmap: false }));

    return res.json({ track, gaps, hasGaps: gaps.length > 0 });
  } catch (error) {
    return internalError(res, error);
  }
});
