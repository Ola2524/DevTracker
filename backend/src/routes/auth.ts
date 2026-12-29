import { Router, type Request, type Response, type NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env';
import { prisma } from '../config/prisma';

export const authRouter = Router();

// ── Validation schemas ─────────────────────────────
const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().max(100).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

// ── Helpers ────────────────────────────────────────
interface JwtPayload {
  sub: string;
  email?: string;
}

const issueTokens = async (
  user: { id: string; email: string },
): Promise<{ accessToken: string; refreshToken: string }> => {
  const accessToken = jwt.sign(
    { sub: user.id, email: user.email },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions,
  );
  const refreshToken = jwt.sign({ sub: user.id }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  } as jwt.SignOptions);

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      token: refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return { accessToken, refreshToken };
};

const requireAuth = (req: Request, res: Response, next: NextFunction): void => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ status: 'error', message: 'Login required' });
    return;
  }
  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    (req as Request & { userId?: string }).userId = payload.sub;
    next();
  } catch {
    res.status(401).json({ status: 'error', message: 'Invalid or expired token' });
  }
};

const getUserId = (req: Request): string =>
  (req as Request & { userId?: string }).userId as string;

// ── Routes ─────────────────────────────────────────
authRouter.post('/register', async (req: Request, res: Response) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ status: 'error', message: 'Validation failed' });
    return;
  }
  const { email, password, name } = parsed.data;

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({ status: 'error', message: 'Email already registered' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({ data: { email, passwordHash, name } });

    const tokens = await issueTokens(user);
    res.status(201).json({
      user: { id: user.id, email: user.email, name: user.name },
      ...tokens,
    });
  } catch (error) {
    console.error('[auth/register]', error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
});

authRouter.post('/login', async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ status: 'error', message: 'Validation failed' });
    return;
  }
  const { email, password } = parsed.data;

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      res.status(401).json({ status: 'error', message: 'Invalid credentials' });
      return;
    }

    const tokens = await issueTokens(user);
    res.status(200).json({
      user: { id: user.id, email: user.email, name: user.name },
      ...tokens,
    });
  } catch (error) {
    console.error('[auth/login]', error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
});

authRouter.post('/refresh', async (req: Request, res: Response) => {
  const parsed = refreshSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ status: 'error', message: 'Validation failed' });
    return;
  }
  const { refreshToken } = parsed.data;

  try {
    const stored = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });
    if (!stored || stored.revokedAt !== null || stored.expiresAt < new Date()) {
      res.status(401).json({
        status: 'error',
        message: 'Refresh token revoked, expired, or invalid',
      });
      return;
    }

    await prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    const tokens = await issueTokens(stored.user);
    res.status(200).json(tokens);
  } catch (error) {
    console.error('[auth/refresh]', error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
});

authRouter.post('/logout', requireAuth, async (req: Request, res: Response) => {
  const parsed = refreshSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ status: 'error', message: 'Validation failed' });
    return;
  }

  try {
    await prisma.refreshToken.updateMany({
      where: { token: parsed.data.refreshToken },
      data: { revokedAt: new Date() },
    });
    res.status(200).json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('[auth/logout]', error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
});

authRouter.get('/me', requireAuth, async (req: Request, res: Response) => {
  const userId = getUserId(req);
  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      res.status(401).json({ status: 'error', message: 'Invalid or expired token' });
      return;
    }
    const profile = await prisma.developerProfile.findUnique({ where: { userId } });
    res.status(200).json({
      user: { id: user.id, email: user.email, name: user.name },
      profile,
    });
  } catch (error) {
    console.error('[auth/me]', error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
});

authRouter.delete('/account', requireAuth, async (req: Request, res: Response) => {
  const userId = getUserId(req);
  try {
    await prisma.user.delete({ where: { id: userId } });
    res.status(200).json({ message: 'Account deleted successfully' });
  } catch (error) {
    console.error('[auth/account]', error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
});
