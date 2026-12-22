import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';

export const roadmapsRouter = Router();

// ── Helpers ───────────────────────────────────────
function internalError(res: Response, error: unknown): Response {
  console.error('Roadmaps route error:', error);
  return res.status(500).json({ error: 'Internal server error' });
}

function requireAuth(req: Request, res: Response): string | null {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized' });
    return null;
  }

  try {
    const payload = jwtVerify(header.slice(7));
    if (!payload) {
      res.status(401).json({ error: 'Unauthorized' });
      return null;
    }
    return payload;
  } catch {
    res.status(401).json({ error: 'Unauthorized' });
    return null;
  }
}

import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

function jwtVerify(token: string): string | null {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as { sub?: string };
    return payload.sub ?? null;
  } catch {
    return null;
  }
}

// ── Validation schemas ────────────────────────────
const trackEnum = z.enum(['FRONTEND', 'BACKEND', 'FULLSTACK', 'MOBILE', 'DEVOPS']);
const statusEnum = z.enum(['NOT_STARTED', 'IN_PROGRESS', 'COMPLETE']);

const createSchema = z.object({
  track: trackEnum,
  targetRole: z.string().min(1).max(120),
  useTemplate: z.boolean().optional(),
});

const nodeInputSchema = z.object({
  id: z.string().uuid().optional(),
  skillName: z.string().min(1).max(120),
  order: z.number().int().optional(),
  status: statusEnum.optional(),
  remove: z.boolean().optional(),
});

const updateSchema = z.object({
  track: trackEnum.optional(),
  targetRole: z.string().min(1).max(120).optional(),
  nodes: z.array(nodeInputSchema).optional(),
});

// ── Template map ──────────────────────────────────
const TEMPLATES: Record<string, string[]> = {
  FRONTEND: [
    'HTML & CSS',
    'JavaScript',
    'TypeScript',
    'React',
    'State Management',
    'Testing',
    'Performance',
  ],
  BACKEND: [
    'Programming Fundamentals',
    'Databases & SQL',
    'Node.js',
    'REST API Design',
    'Authentication & Security',
    'Caching & Queues',
    'Testing',
    'System Design',
  ],
  FULLSTACK: [
    'HTML & CSS',
    'JavaScript',
    'TypeScript',
    'React',
    'Node.js',
    'Databases & SQL',
    'Deployment & DevOps Basics',
    'System Design',
  ],
  MOBILE: [
    'Programming Fundamentals',
    'UI Fundamentals',
    'React Native',
    'State Management',
    'Native APIs & Permissions',
    'Offline Storage',
    'Testing',
    'App Store Deployment',
  ],
  DEVOPS: [
    'Linux & Networking',
    'Git & CI/CD',
    'Docker',
    'Kubernetes',
    'Infrastructure as Code',
    'Monitoring & Observability',
    'Cloud Platforms',
    'Security & Compliance',
  ],
};

// targetRole-appropriate tail nodes appended to the base template
function tailNodesFor(targetRole: string): string[] {
  const role = targetRole.toLowerCase();
  if (role.includes('lead') || role.includes('principal') || role.includes('staff')) {
    return ['Technical Leadership', 'Mentoring & Code Review'];
  }
  if (role.includes('senior')) {
    return ['Architecture & Design Patterns', 'Mentoring Basics'];
  }
  return ['Portfolio Projects', 'Interview Preparation'];
}

function buildTemplateNodes(track: string, targetRole: string): { skillName: string; order: number }[] {
  const base = TEMPLATES[track] ?? TEMPLATES.FULLSTACK;
  const skills = [...base, ...tailNodesFor(targetRole)];
  return skills.map((skillName, index) => ({ skillName, order: index }));
}

// ── Progress helper ───────────────────────────────
interface NodeLike {
  status: string;
}

function computeProgress(nodes: NodeLike[]): { total: number; completed: number; percent: number } {
  const total = nodes.length;
  const completed = nodes.filter((n) => n.status === 'COMPLETE').length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, completed, percent };
}

// ── POST /roadmaps ────────────────────────────────
roadmapsRouter.post('/', async (req: Request, res: Response) => {
  try {
    const userId = requireAuth(req, res);
    if (!userId) return;

    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
    }
    const { track, targetRole, useTemplate } = parsed.data;

    const roadmap = await prisma.roadmap.create({
      data: {
        userId,
        track,
        targetRole,
        ...(useTemplate
          ? { nodes: { create: buildTemplateNodes(track, targetRole) } }
          : {}),
      },
      include: { nodes: { orderBy: { order: 'asc' } } },
    });

    return res.status(201).json(roadmap);
  } catch (error) {
    return internalError(res, error);
  }
});

// ── GET /roadmaps ─────────────────────────────────
roadmapsRouter.get('/', async (req: Request, res: Response) => {
  try {
    const userId = requireAuth(req, res);
    if (!userId) return;

    const roadmaps = await prisma.roadmap.findMany({
      where: { userId },
      include: { nodes: { select: { status: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({
      roadmaps: roadmaps.map(({ nodes, ...roadmap }) => {
        const progress = computeProgress(nodes);
        return {
          ...roadmap,
          progress: progress.percent,
          nodeCount: progress.total,
          completedCount: progress.completed,
        };
      }),
    });
  } catch (error) {
    return internalError(res, error);
  }
});

// ── GET /roadmaps/:id ─────────────────────────────
roadmapsRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const userId = requireAuth(req, res);
    if (!userId) return;

    const roadmap = await prisma.roadmap.findFirst({
      where: { id: req.params.id, userId },
      include: { nodes: { orderBy: { order: 'asc' } } },
    });
    if (!roadmap) return res.status(404).json({ error: 'Roadmap not found' });

    const progress = computeProgress(roadmap.nodes);
    return res.json({ ...roadmap, progress: progress.percent });
  } catch (error) {
    return internalError(res, error);
  }
});

// ── PUT /roadmaps/:id ─────────────────────────────
roadmapsRouter.put('/:id', async (req: Request, res: Response) => {
  try {
    const userId = requireAuth(req, res);
    if (!userId) return;

    const parsed = updateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
    }
    const { track, targetRole, nodes } = parsed.data;

    const existing = await prisma.roadmap.findFirst({
      where: { id: req.params.id, userId },
      include: { nodes: true },
    });
    if (!existing) return res.status(404).json({ error: 'Roadmap not found' });

    await prisma.$transaction(async (tx) => {
      if (track !== undefined || targetRole !== undefined) {
        await tx.roadmap.update({
          where: { id: existing.id },
          data: {
            ...(track !== undefined ? { track } : {}),
            ...(targetRole !== undefined ? { targetRole } : {}),
          },
        });
      }

      if (nodes) {
        const payloadIds = new Set(nodes.filter((n) => n.id && !n.remove).map((n) => n.id as string));

        // Delete nodes not present in the payload (or explicitly removed)
        const toDelete = existing.nodes.filter((n) => !payloadIds.has(n.id));
        if (toDelete.length > 0) {
          await tx.roadmapNode.deleteMany({ where: { id: { in: toDelete.map((n) => n.id) } } });
        }

        for (const [index, node] of nodes.entries()) {
          const order = node.order ?? index;
          if (node.remove && node.id) {
            continue; // already handled above
          }
          if (node.id) {
            await tx.roadmapNode.update({
              where: { id: node.id },
              data: {
                skillName: node.skillName,
                order,
                ...(node.status !== undefined ? { status: node.status } : {}),
              },
            });
          } else {
            await tx.roadmapNode.create({
              data: {
                roadmapId: existing.id,
                skillName: node.skillName,
                order,
                ...(node.status !== undefined ? { status: node.status } : {}),
              },
            });
          }
        }
      }
    });

    const updated = await prisma.roadmap.findFirst({
      where: { id: existing.id, userId },
      include: { nodes: { orderBy: { order: 'asc' } } },
    });
    if (!updated) return res.status(404).json({ error: 'Roadmap not found' });

    const progress = computeProgress(updated.nodes);
    return res.json({ ...updated, progress: progress.percent });
  } catch (error) {
    return internalError(res, error);
  }
});
