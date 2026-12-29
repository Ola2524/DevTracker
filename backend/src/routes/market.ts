import { Router, type Request, type Response } from 'express';
import { z } from 'zod';

export const marketRouter = Router();

const TRACKS = ['FRONTEND', 'BACKEND', 'FULLSTACK', 'MOBILE', 'DEVOPS'] as const;
type Track = (typeof TRACKS)[number];

const skillsQuerySchema = z.object({
  track: z.preprocess((v) => (typeof v === 'string' ? v.toUpperCase() : v), z.enum(TRACKS)),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

const insightsQuerySchema = z.object({
  track: z.preprocess((v) => (typeof v === 'string' ? v.toUpperCase() : v), z.enum(TRACKS)),
});

interface MarketSkill {
  skillName: string;
  demandRank: number;
  inUserRoadmap: boolean;
  userNodeStatus: string | null;
}

interface MarketSkillsResponse {
  track: Track;
  lastUpdated: string;
  isStale: boolean;
  skills: MarketSkill[];
}

interface MarketInsightsResponse {
  track: Track;
  lastUpdated: string;
  isStale: boolean;
  topSkills: MarketSkill[];
  missingFromRoadmap: MarketSkill[];
  roadmapCoverage: number;
}

// Static, realistic per-track skill demand data (no database dependency yet).
const SKILLS_BY_TRACK: Record<Track, readonly string[]> = {
  FRONTEND: [
    'React', 'TypeScript', 'CSS', 'Next.js', 'Testing (Jest/Vitest)',
    'State Management (Redux/Zustand)', 'Accessibility (a11y)', 'Tailwind CSS',
    'Performance Optimization', 'GraphQL', 'Web Performance (Core Web Vitals)',
    'Build Tooling (Vite/Webpack)', 'Vue.js', 'Angular', 'Design Systems',
  ],
  BACKEND: [
    'Node.js', 'PostgreSQL', 'Docker', 'Kubernetes', 'System Design',
    'Redis', 'REST API Design', 'GraphQL', 'Terraform', 'Message Queues (Kafka/RabbitMQ)',
    'Python', 'Go', 'CI/CD', 'Observability', 'Security Fundamentals',
  ],
  FULLSTACK: [
    'TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Next.js',
    'Docker', 'GraphQL', 'CI/CD', 'System Design', 'Testing',
    'Tailwind CSS', 'Redis', 'AWS', 'Prisma', 'Security Fundamentals',
  ],
  MOBILE: [
    'React Native', 'Swift', 'Kotlin', 'Flutter', 'TypeScript',
    'Mobile UI/UX', 'Offline Sync', 'Push Notifications', 'App Store Deployment', 'GraphQL',
    'Native Modules', 'Mobile Testing', 'Performance Profiling', 'Firebase', 'CI/CD (Mobile)',
  ],
  DEVOPS: [
    'Kubernetes', 'Terraform', 'Docker', 'AWS', 'CI/CD',
    'Observability (Prometheus/Grafana)', 'Linux', 'Bash/Scripting', 'Ansible', 'Helm',
    'GitOps (ArgoCD)', 'Python', 'Cloud Security', 'Networking', 'Go',
  ],
};

function buildSkills(track: Track, limit: number): MarketSkill[] {
  return SKILLS_BY_TRACK[track].slice(0, limit).map((skillName, index) => ({
    skillName,
    demandRank: index + 1,
    inUserRoadmap: false,
    userNodeStatus: null,
  }));
}

function lastUpdated(): string {
  return new Date().toISOString();
}

marketRouter.get('/skills', (req: Request, res: Response) => {
  const parsed = skillsQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const { track, limit } = parsed.data;
  const body: MarketSkillsResponse = {
    track,
    lastUpdated: lastUpdated(),
    isStale: false,
    skills: buildSkills(track, limit),
  };
  res.json(body);
});

marketRouter.get('/insights', (req: Request, res: Response) => {
  const parsed = insightsQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const { track } = parsed.data;
  const topSkills = buildSkills(track, 10);
  const body: MarketInsightsResponse = {
    track,
    lastUpdated: lastUpdated(),
    isStale: false,
    topSkills,
    missingFromRoadmap: topSkills,
    roadmapCoverage: 0,
  };
  res.json(body);
});
