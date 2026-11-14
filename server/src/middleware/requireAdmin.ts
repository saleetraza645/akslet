import { createHmac, timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

const cookieName = 'akslet_admin';
const sessionDuration = 8 * 60 * 60 * 1000;

function sessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error('ADMIN_SESSION_SECRET must contain at least 32 characters.');
  return secret;
}

function sign(payload: string): string {
  return createHmac('sha256', sessionSecret()).update(payload).digest('base64url');
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' as const : 'strict' as const,
    path: '/api/admin',
  };
}

export function createAdminSession(email: string): { name: string; value: string; options: ReturnType<typeof cookieOptions> & { maxAge: number } } {
  const payload = Buffer.from(JSON.stringify({ email, expiresAt: Date.now() + sessionDuration })).toString('base64url');
  return { name: cookieName, value: `${payload}.${sign(payload)}`, options: { ...cookieOptions(), maxAge: sessionDuration } };
}

function getCookie(request: Request, name: string): string | undefined {
  const cookies = request.headers.cookie?.split(';') ?? [];
  const cookie = cookies.find((part) => part.trim().startsWith(`${name}=`));
  return cookie?.trim().slice(name.length + 1);
}

export function requireAdmin(request: Request, response: Response, next: NextFunction): void {
  try {
    const token = getCookie(request, cookieName);
    if (!token) {
      response.status(401).json({ message: 'Please sign in to continue.' });
      return;
    }

    const [payload, signature] = token.split('.');
    if (!payload || !signature) {
      response.status(401).json({ message: 'Your admin session is invalid.' });
      return;
    }

    const expected = Buffer.from(sign(payload));
    const received = Buffer.from(signature);
    if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
      response.status(401).json({ message: 'Your admin session is invalid.' });
      return;
    }

    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { email?: string; expiresAt?: number };
    const adminEmail = (process.env.ADMIN_EMAIL ?? 'saleetraza645@gmail.com').trim().toLowerCase();
    if (session.email !== adminEmail || !session.expiresAt || session.expiresAt < Date.now()) {
      response.status(401).json({ message: 'Your admin session has expired.' });
      return;
    }
    next();
  } catch {
    response.status(503).json({ message: 'Admin authentication is not configured correctly.' });
  }
}

export function clearAdminCookie(response: Response): void {
  response.clearCookie(cookieName, cookieOptions());
}