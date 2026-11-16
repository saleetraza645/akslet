import { createHash, timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { clearAdminCookie, createAdminSession, requireAdmin } from '../middleware/requireAdmin.js';
import { SiteContent } from '../models/SiteContent.js';
import { loadSiteContent } from '../services/siteContent.js';

export const adminRouter = Router();
const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (_request, response) => {
    response.status(429).json({ message: 'Too many sign-in attempts. Wait 15 minutes before trying again.' });
  },
});
const loginSchema = z.object({ email: z.string().email().max(254), password: z.string().min(1).max(256) }).strict();
const contentSchema = z.record(z.string(), z.unknown());

adminRouter.post('/login', loginLimit, (request, response) => {
  const parsed = loginSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ message: 'Enter a valid email and password.' });
    return;
  }

  const adminEmail = (process.env.ADMIN_EMAIL ?? 'saleetraza645@gmail.com').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const sessionKey = process.env.ADMIN_SESSION_SECRET;
  if (!adminPassword || !sessionKey || sessionKey.length < 32) {
    response.status(503).json({ message: 'Admin login is not configured. Set ADMIN_PASSWORD and a 32-character ADMIN_SESSION_SECRET in .env.' });
    return;
  }

  const receivedEmail = createHash('sha256').update(parsed.data.email.trim().toLowerCase()).digest();
  const expectedEmail = createHash('sha256').update(adminEmail).digest();
  const receivedPassword = createHash('sha256').update(parsed.data.password).digest();
  const expectedPassword = createHash('sha256').update(adminPassword).digest();
  const valid = timingSafeEqual(receivedEmail, expectedEmail) && timingSafeEqual(receivedPassword, expectedPassword);
  if (!valid) {
    response.status(401).json({ message: 'Email or password is incorrect.' });
    return;
  }

  const session = createAdminSession(adminEmail);
  response.cookie(session.name, session.value, session.options).json({ authenticated: true, email: adminEmail });
});

adminRouter.get('/session', requireAdmin, (_request, response) => {
  response.json({ authenticated: true, email: (process.env.ADMIN_EMAIL ?? 'saleetraza645@gmail.com').trim().toLowerCase() });
});

adminRouter.post('/logout', requireAdmin, (_request, response) => {
  clearAdminCookie(response);
  response.status(204).end();
});

adminRouter.get('/content', requireAdmin, asyncHandler(async (_request, response) => {
  if (SiteContent.db.readyState !== 1) {
    response.status(503).json({ message: 'Connect MongoDB before saving or managing site content.' });
    return;
  }
  response.json({ content: await loadSiteContent() });
}));

adminRouter.put('/content', requireAdmin, asyncHandler(async (request, response) => {
  const parsed = contentSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ message: 'Site content must be a JSON object.' });
    return;
  }
  if (SiteContent.db.readyState !== 1) {
    response.status(503).json({ message: 'Connect MongoDB before saving site content.' });
    return;
  }
  await SiteContent.findByIdAndUpdate('main', { $set: { content: parsed.data } }, { upsert: true, new: true, runValidators: true });
  response.json({ saved: true, message: 'Website content saved.' });
}));