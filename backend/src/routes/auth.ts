import { randomUUID } from 'node:crypto';
import { Router, type Request, type Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';

export const authRouter = Router();

// ── Validation schemas ────────────────────────────
const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().max(100).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

const logoutSchema = z.object({
  refreshToken: z.string().min(1),
});

// ── Helpers ───────────────────────────────────────
const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

async function issueTokens(userId: string, email: string): Promise<TokenPair> {
  const accessToken = jwt.sign({ sub: userId, email }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  } as jwt.SignOptions);
  const refreshToken = jwt.sign(
    { sub: userId, type: 'refresh', jti: randomUUID() },
    env.JWT_REFRESH_SECRET,
    {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN,
    } as jwt.SignOptions,
  );

  await prisma.refreshToken.create({
    data: {
      userId,
      token: refreshToken,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
    },
  });

  return { accessToken, refreshToken };
}

function validationError(res: Response, error: z.ZodError): Response {
  return res.status(400).json({ error: 'Validation failed', details: error.flatten().fieldErrors });
}

function internalError(res: Response, error: unknown): Response {
  console.error('Auth route error:', error);
  return res.status(500).json({ error: 'Internal server error' });
}

// ── POST /auth/register ───────────────────────────
authRouter.post('/register', async (req: Request, res: Response) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) return validationError(res, parsed.error);

    const { email, password, name } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.$transaction(async (tx) => {
      return tx.user.create({
        data: {
          email,
          passwordHash,
          name,
          profile: {
            create: {
              assessedLevel: 'UNSPECIFIED',
              xp: 0,
              gamifiedLevel: 1,
              streakCount: 0,
              isProfilePublic: false,
            },
          },
        },
      });
    });

    const tokens = await issueTokens(user.id, user.email);

    return res.status(201).json({
      user: { id: user.id, email: user.email, name: user.name },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (error) {
    return internalError(res, error);
  }
});

// ── POST /auth/login ──────────────────────────────
authRouter.post('/login', async (req: Request, res: Response) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return validationError(res, parsed.error);

    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const tokens = await issueTokens(user.id, user.email);

    return res.status(200).json({
      user: { id: user.id, email: user.email, name: user.name },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (error) {
    return internalError(res, error);
  }
});

// ── POST /auth/refresh ────────────────────────────
authRouter.post('/refresh', async (req: Request, res: Response) => {
  try {
    const parsed = refreshSchema.safeParse(req.body);
    if (!parsed.success) return validationError(res, parsed.error);

    const { refreshToken } = parsed.data;

    let payload: jwt.JwtPayload;
    try {
      payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as jwt.JwtPayload;
    } catch {
      return res.status(401).json({ error: 'Invalid refresh token' });
    }

    const stored = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
    if (!stored || stored.revokedAt !== null || stored.expiresAt <= new Date()) {
      return res.status(401).json({ error: 'Invalid refresh token' });
    }

    await prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    const userId = typeof payload.sub === 'string' ? payload.sub : stored.userId;
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(401).json({ error: 'Invalid refresh token' });

    const tokens = await issueTokens(user.id, user.email);

    return res.status(200).json({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (error) {
    return internalError(res, error);
  }
});

// ── POST /auth/logout ─────────────────────────────
authRouter.post('/logout', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const token = authHeader.slice('Bearer '.length);
    try {
      jwt.verify(token, env.JWT_SECRET);
    } catch {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const parsed = logoutSchema.safeParse(req.body);
    if (!parsed.success) return validationError(res, parsed.error);

    await prisma.refreshToken.updateMany({
      where: { token: parsed.data.refreshToken, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    return res.status(200).json({ message: 'Logged out' });
  } catch (error) {
    return internalError(res, error);
  }
});
