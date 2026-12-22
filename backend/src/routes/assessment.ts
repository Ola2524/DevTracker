import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';

export const assessmentRouter = Router();

// ── Helpers ───────────────────────────────────────
function internalError(res: Response, error: unknown): Response {
  console.error('Assessment route error:', error);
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

// ── Question bank ─────────────────────────────────
interface Question {
  readonly id: string;
  readonly question: string;
  readonly options: readonly string[];
  readonly correctIndex: number;
}

const QUESTION_BANK: Record<string, readonly Question[]> = {
  FRONTEND: [
    { id: 'fe1', question: 'Which CSS property controls the space between an element border and its content?', options: ['margin', 'padding', 'gap', 'outline-offset'], correctIndex: 1 },
    { id: 'fe2', question: 'In JavaScript, what does `Array.prototype.map` return?', options: ['The same array mutated', 'A new array of transformed values', 'undefined', 'A single accumulated value'], correctIndex: 1 },
    { id: 'fe3', question: 'What is the default value of `position` in CSS?', options: ['relative', 'absolute', 'static', 'fixed'], correctIndex: 2 },
    { id: 'fe4', question: 'Which React hook is used for side effects?', options: ['useState', 'useMemo', 'useEffect', 'useRef'], correctIndex: 2 },
    { id: 'fe5', question: 'What does `===` compare in JavaScript?', options: ['Value only', 'Value and type', 'Reference only', 'Type only'], correctIndex: 1 },
    { id: 'fe6', question: 'Which HTML element is best for standalone, self-contained content?', options: ['<div>', '<section>', '<article>', '<span>'], correctIndex: 2 },
    { id: 'fe7', question: 'What is a TypeScript "union type"?', options: ['A type combining multiple types with |', 'A merged interface', 'A generic constraint', 'An intersection of objects'], correctIndex: 0 },
    { id: 'fe8', question: 'Which attribute makes a form input required for HTML5 validation?', options: ['validate', 'required', 'mandatory', 'needed'], correctIndex: 1 },
    { id: 'fe9', question: 'What does `useMemo` do?', options: ['Triggers a re-render', 'Caches a computed value between renders', 'Subscribes to a store', 'Creates a DOM ref'], correctIndex: 1 },
    { id: 'fe10', question: 'Which is a browser storage API that persists across sessions?', options: ['sessionStorage', 'localStorage', 'cookies only', 'variables'], correctIndex: 1 },
  ],
  BACKEND: [
    { id: 'be1', question: 'What does SQL JOIN do?', options: ['Combines rows from two tables on a related column', 'Merges two databases', 'Creates an index', 'Normalizes a table'], correctIndex: 0 },
    { id: 'be2', question: 'Which HTTP status code means "Created"?', options: ['200', '201', '204', '301'], correctIndex: 1 },
    { id: 'be3', question: 'What is a database index primarily used for?', options: ['Encrypting data', 'Speeding up queries', 'Replication', 'Backups'], correctIndex: 1 },
    { id: 'be4', question: 'Which is a NoSQL document database?', options: ['PostgreSQL', 'MySQL', 'MongoDB', 'SQLite'], correctIndex: 2 },
    { id: 'be5', question: 'What does JWT stand for?', options: ['Java Web Token', 'JSON Web Token', 'JavaScript Web Transfer', 'JSON Wire Type'], correctIndex: 1 },
    { id: 'be6', question: 'What is the purpose of a connection pool?', options: ['Encrypt connections', 'Reuse database connections', 'Load balance HTTP', 'Cache queries'], correctIndex: 1 },
    { id: 'be7', question: 'Which HTTP method is idempotent and updates a resource?', options: ['POST', 'PATCH', 'PUT', 'CONNECT'], correctIndex: 2 },
    { id: 'be8', question: 'What does ACID stand for in databases?', options: ['Atomicity, Consistency, Isolation, Durability', 'Access, Control, Index, Data', 'Async, Cache, Index, Deploy', 'Aggregate, Count, Insert, Delete'], correctIndex: 0 },
    { id: 'be9', question: 'What is a REST resource?', options: ['A database table only', 'A URL-addressable entity', 'A server process', 'A cache entry'], correctIndex: 1 },
    { id: 'be10', question: 'Which is a common message queue?', options: ['Redis Streams', 'CSS Grid', 'WebGL', 'SQLite'], correctIndex: 0 },
  ],
  FULLSTACK: [
    { id: 'fs1', question: 'What does CORS control?', options: ['Cross-origin browser requests', 'CSS rendering', 'Database joins', 'Server ports'], correctIndex: 0 },
    { id: 'fs2', question: 'Which layer typically owns business logic in a fullstack app?', options: ['CSS', 'Server/backend', 'HTML', 'Browser cache'], correctIndex: 1 },
    { id: 'fs3', question: 'What is an ORM?', options: ['A CSS framework', 'A library mapping objects to database rows', 'A bundler', 'A test runner'], correctIndex: 1 },
    { id: 'fs4', question: 'Which is a benefit of server-side rendering?', options: ['Faster initial content delivery', 'More client JS', 'No SEO', 'Bigger bundles'], correctIndex: 0 },
    { id: 'fs5', question: 'What does `fetch` return?', options: ['A Promise resolving to a Response', 'The parsed JSON directly', 'A string', 'undefined'], correctIndex: 0 },
    { id: 'fs6', question: 'Where should secrets like API keys live?', options: ['In client-side code', 'In environment variables on the server', 'In localStorage', 'In the git repo'], correctIndex: 1 },
    { id: 'fs7', question: 'What is a migration in database tooling?', options: ['A versioned schema change', 'A server restart', 'A cache flush', 'A DNS update'], correctIndex: 0 },
    { id: 'fs8', question: 'Which HTTP header carries a Bearer token?', options: ['Cookie', 'Authorization', 'Content-Type', 'Referer'], correctIndex: 1 },
    { id: 'fs9', question: 'What is optimistic UI update?', options: ['Update UI before server confirms', 'Wait for server always', 'Poll every second', 'Disable the UI'], correctIndex: 0 },
    { id: 'fs10', question: 'Which tool bundles JavaScript for the browser?', options: ['Webpack', 'PostgreSQL', 'Docker', 'Nginx'], correctIndex: 0 },
  ],
  MOBILE: [
    { id: 'mb1', question: 'Which framework builds cross-platform apps with React?', options: ['React Native', 'Electron', 'Angular', 'Vue'], correctIndex: 0 },
    { id: 'mb2', question: 'What is the iOS app package format?', options: ['.apk', '.ipa', '.exe', '.deb'], correctIndex: 1 },
    { id: 'mb3', question: 'What is Android\'s primary language for modern development?', options: ['Kotlin', 'Ruby', 'PHP', 'Perl'], correctIndex: 0 },
    { id: 'mb4', question: 'What is a mobile "deep link"?', options: ['A link to a specific in-app screen', 'A database index', 'A network tunnel', 'A build artifact'], correctIndex: 0 },
    { id: 'mb5', question: 'Which storage suits small offline key-value data on mobile?', options: ['SharedPreferences / AsyncStorage', 'S3', 'LDAP', 'NFS'], correctIndex: 0 },
    { id: 'mb6', question: 'What does "responsive layout" mean on mobile?', options: ['Adapts to screen sizes', 'Fast CPU', 'Dark mode only', 'Offline mode'], correctIndex: 0 },
    { id: 'mb7', question: 'What is a push notification token?', options: ['A device address for delivering notifications', 'A JWT', 'An API key', 'A session id'], correctIndex: 0 },
    { id: 'mb8', question: 'Which lifecycle state means the app is in foreground and visible?', options: ['background', 'active/foreground', 'terminated', 'suspended only'], correctIndex: 1 },
    { id: 'mb9', question: 'What is "app store review" for?', options: ['Platform quality/policy check before release', 'Code review by peers', 'Database audit', 'Linting'], correctIndex: 0 },
    { id: 'mb10', question: 'Which is a mobile UI component library for React Native?', options: ['React Native Paper', 'Bootstrap', 'Bulma', 'Foundation Sites'], correctIndex: 0 },
  ],
  DEVOPS: [
    { id: 'dv1', question: 'What does CI stand for?', options: ['Continuous Integration', 'Code Inspection', 'Cloud Instance', 'Container Image'], correctIndex: 0 },
    { id: 'dv2', question: 'What is a Docker image?', options: ['A packaged filesystem with app + dependencies', 'A VM snapshot only', 'A git branch', 'A log file'], correctIndex: 0 },
    { id: 'dv3', question: 'What is Kubernetes primarily for?', options: ['Container orchestration', 'CSS styling', 'SQL queries', 'Image editing'], correctIndex: 0 },
    { id: 'dv4', question: 'What is Terraform used for?', options: ['Infrastructure as Code', 'Frontend testing', 'Database seeding', 'Log analysis'], correctIndex: 0 },
    { id: 'dv5', question: 'What does a load balancer do?', options: ['Distributes traffic across instances', 'Compiles code', 'Stores files', 'Runs migrations'], correctIndex: 0 },
    { id: 'dv6', question: 'What is a blue-green deployment?', options: ['Two environments with instant cutover', 'A color theme', 'A git strategy only', 'A database replica'], correctIndex: 0 },
    { id: 'dv7', question: 'Which file defines a Docker image build?', options: ['Dockerfile', 'package.json', 'tsconfig.json', '.env'], correctIndex: 0 },
    { id: 'dv8', question: 'What is observability?', options: ['Understanding system state from metrics, logs, traces', 'Screen sharing', 'Code coverage', 'Uptime only'], correctIndex: 0 },
    { id: 'dv9', question: 'What does a health check endpoint do?', options: ['Reports service liveness/readiness', 'Serves the UI', 'Runs tests', 'Rotates logs'], correctIndex: 0 },
    { id: 'dv10', question: 'What is a secret manager for?', options: ['Storing credentials securely', 'Versioning code', 'Caching responses', 'Routing traffic'], correctIndex: 0 },
  ],
};

const trackEnum = z.enum(['FRONTEND', 'BACKEND', 'FULLSTACK', 'MOBILE', 'DEVOPS']);

// ── POST /assessment/start ────────────────────────
assessmentRouter.post('/start', async (req: Request, res: Response) => {
  try {
    const userId = requireAuth(req, res);
    if (!userId) return;

    const parsed = trackEnum.safeParse(req.body?.track);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: 'track is required' });
    }
    const track = parsed.data;

    const bank = QUESTION_BANK[track] ?? [];
    // Strip correctIndex — never send answers to the client
    const questions = bank.map(({ id, question, options }) => ({ id, question, options }));

    return res.json({ track, questions });
  } catch (error) {
    return internalError(res, error);
  }
});

// ── POST /assessment/submit ───────────────────────
const submitSchema = z.object({
  track: trackEnum,
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1),
        answerIndex: z.number().int().min(0).max(3),
      }),
    )
    .min(1),
});

assessmentRouter.post('/submit', async (req: Request, res: Response) => {
  try {
    const userId = requireAuth(req, res);
    if (!userId) return;

    const parsed = submitSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
    }
    const { track, answers } = parsed.data;

    const bank = QUESTION_BANK[track] ?? [];
    const byId = new Map(bank.map((q) => [q.id, q]));

    let correct = 0;
    for (const answer of answers) {
      const question = byId.get(answer.questionId);
      if (question && question.correctIndex === answer.answerIndex) correct += 1;
    }

    const score = Math.round((correct / bank.length) * 100);
    const levelAssigned = score >= 85 ? 'SENIOR' : score >= 60 ? 'MID' : 'JUNIOR';

    const isFirst = (await prisma.assessmentResult.count({ where: { userId } })) === 0;

    const result = await prisma.$transaction(async (tx) => {
      const created = await tx.assessmentResult.create({
        data: { userId, track, score, levelAssigned },
      });

      const profile = await tx.developerProfile.findUnique({ where: { userId } });
      if (profile) {
        await tx.developerProfile.update({
          where: { userId },
          data: {
            assessedLevel: levelAssigned,
            ...(profile.track === null ? { track } : {}),
          },
        });
      }

      if (isFirst) {
        await tx.achievement.create({ data: { userId, type: 'FIRST_ASSESSMENT' } }).catch(() => null);
      }

      return created;
    });

    return res.json({ score, levelAssigned, resultId: result.id });
  } catch (error) {
    return internalError(res, error);
  }
});

// ── GET /assessment/result ────────────────────────
assessmentRouter.get('/result', async (req: Request, res: Response) => {
  try {
    const userId = requireAuth(req, res);
    if (!userId) return;

    const result = await prisma.assessmentResult.findFirst({
      where: { userId },
      orderBy: { takenAt: 'desc' },
    });
    if (!result) return res.status(404).json({ error: 'No assessment result found' });

    return res.json(result);
  } catch (error) {
    return internalError(res, error);
  }
});
