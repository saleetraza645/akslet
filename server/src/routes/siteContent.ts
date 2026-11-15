import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { SiteContent } from '../models/SiteContent.js';

export const siteContentRouter = Router();

siteContentRouter.get('/', asyncHandler(async (_request, response) => {
  if (SiteContent.db.readyState !== 1) {
    response.json({ content: null });
    return;
  }
  const saved = await SiteContent.findById('main').lean();
  response.json({ content: saved?.content ?? null });
}));