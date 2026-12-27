import { Router, type Request, type Response, type NextFunction } from 'express';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

export const authRouter = Router();

// ── Token helpers ─────────────────────────────────
const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function issueAccessToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

async function issueRefreshToken(userId: string): Promise<string> {
  const refreshToken = jwt.sign({ sub: userId, type: 'refresh' }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
  await prisma.refreshToken.create({
    data: {
      userId,
      token: refreshToken,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
    },
  });
  return refreshToken;
}

// ── Auth middleware ───────────────────────────────
function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ status: 'error', message: 'Unauthorized' });
    return;
  }
  try {
    const decoded = jwt.verify(header.slice('Bearer '.length), env.JWT_SECRET);
    if (typeof decoded === 'string' || !decoded.sub) {
      res.status(401).json({ status: 'error', message: 'Unauthorized' });
      return;
    }
    (req as Request & { userId: string }).userId = decoded.sub;
    next();
  } catch {
    res.status(401).json({ status: 'error', message: 'Unauthorized' });
  }
}

// ── POST /register ────────────────────────────────
const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().max(100).optional(),
});

authRouter.post('/register', async (req: Request, res: Response) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ status: 'error', message: 'Invalid input' });
      return;
    }
    const { email, password, name } = parsed.data;

    let user;
    try {
      user = await prisma.user.create({
        data: {
          email,
          passwordHash: bcrypt.hashSync(password, 10),
          name,
        },
      });
    } catch (err: unknown) {
      if (
        typeof err === 'object' &&
        err !== null &&
        'code' in err &&
        (err as { code?: string }).code === 'P2002'
      ) {
        res.status(409).json({ status: 'error', message: 'Email already registered' });
        return;
      }
      throw err;
    }

    await prisma.developerProfile.create({ data: { userId: user.id } });

    const accessToken = issueAccessToken(user.id);
    const refreshToken = await issueRefreshToken(user.id);

    res.status(201).json({
      user: { id: user.id, email: user.email, name: user.name },
      accessToken,
      refreshToken,
    });
  } catch {
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
});

// ── POST /login ───────────────────────────────────
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

authRouter.post('/login', async (req: Request, res: Response) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ status: 'error', message: 'Invalid input' });
      return;
    }
    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
      res.status(401).json({ status: 'error', message: 'Invalid credentials' });
      return;
    }

    const accessToken = issueAccessToken(user.id);
    const refreshToken = await issueRefreshToken(user.id);

    res.status(200).json({
      user: { id: user.id, email: user.email, name: user.name },
      accessToken,
      refreshToken,
    });
  } catch {
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
});

// ── POST /refresh ─────────────────────────────────
const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

authRouter.post('/refresh', async (req: Request, res: Response) => {
  try {
    const parsed = refreshSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ status: 'error', message: 'Invalid input' });
      return;
    }
    const { refreshToken } = parsed.data;

    let decoded: jwt.JwtPayload;
    try {
      decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as jwt.JwtPayload;
    } catch {
      res.status(401).json({ status: 'error', message: 'Invalid refresh token' });
      return;
    }

    const stored = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
      res.status(401).json({ status: 'error', message: 'Invalid refresh token' });
      return;
    }

    await prisma.refreshToken.update({
      where: { token: refreshToken },
      data: { revokedAt: new Date() },
    });

    const userId = decoded.sub as string;
    const accessToken = issueAccessToken(userId);
    const newRefreshToken = await issueRefreshToken(userId);

    res.status(200).json({ accessToken, refreshToken: newRefreshToken });
  } catch {
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
});

// ── POST /logout ──────────────────────────────────
authRouter.post('/logout', requireAuth, async (req: Request, res: Response) => {
  try {
    const parsed = refreshSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ status: 'error', message: 'Invalid input' });
      return;
    }
    await prisma.refreshToken.updateMany({
      where: { token: parsed.data.refreshToken, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    res.status(200).json({ message: 'Logged out successfully' });
  } catch {
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
});

// ── GET /me ───────────────────────────────────────
authRouter.get('/me', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req as Request & { userId: string }).userId;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });
    if (!user) {
      res.status(401).json({ status: 'error', message: 'Unauthorized' });
      return;
    }
    res.status(200).json({
      user: { id: user.id, email: user.email, name: user.name },
      profile: user.profile
        ? {
            assessedLevel: user.profile.assessedLevel,
            track: user.profile.track,
            xp: user.profile.xp,
            gamifiedLevel: user.profile.gamifiedLevel,
            streakCount: user.profile.streakCount,
            lastActiveDate: user.profile.lastActiveDate,
            isProfilePublic: user.profile.isProfilePublic,
          }
        : null,
    });
  } catch {
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
});
