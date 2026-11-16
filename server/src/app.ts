import { createRequire } from 'node:module';
import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import { adminRouter } from './routes/admin.js';
import { contactRouter } from './routes/contact.js';
import { siteContentRouter } from './routes/siteContent.js';
import { adminMediaRouter, siteMediaRouter } from './routes/siteMedia.js';
import { suggestionsRouter } from './routes/suggestions.js';

const helmet = createRequire(import.meta.url)('helmet') as () => express.RequestHandler;

export const app = express();
const configuredClientOrigins = (process.env.CLIENT_ORIGIN ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
const configuredAdminPanelOrigins = (process.env.ADMIN_PANEL_ORIGIN ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
const developmentOrigins = process.env.NODE_ENV === 'production'
  ? []
  : ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:5174', 'http://127.0.0.1:5174'];
const allowedClientOrigins = new Set([...configuredClientOrigins, ...configuredAdminPanelOrigins, ...developmentOrigins]);
const databaseStates: Record<number, string> = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({
  origin: (origin, callback) => callback(null, !origin || allowedClientOrigins.has(origin)),
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use('/api/contact', rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false }));
app.use('/api/suggestions', rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false }));

app.get('/', (_request, response) => {
  response.redirect('https://aksletfrontend.netlify.app');
});

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', database: databaseStates[mongoose.connection.readyState] ?? 'unknown' });
});
app.use('/api/site-content', siteContentRouter);
app.use('/api/site-media', siteMediaRouter);
app.use('/api/admin', (request, response, next) => {
  const origin = request.get('Origin');
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method) && origin && !allowedClientOrigins.has(origin)) {
    response.status(403).json({ message: 'This website origin is not allowed to manage site content.' });
    return;
  }
  next();
});
app.use('/api/admin/media', adminMediaRouter);
app.use('/api/admin', adminRouter);
app.use('/api/contact', contactRouter);
app.use('/api/suggestions', suggestionsRouter);

app.use((_request, response) => {
  response.status(404).json({ message: 'Route not found.' });
});

app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled API error:', error);
  response.status(500).json({ message: 'An unexpected error occurred.' });
});