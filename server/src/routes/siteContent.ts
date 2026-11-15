import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { SiteContent } from '../models/SiteContent.js';
import { loadSiteContent } from '../services/siteContent.js';

export const siteContentRouter = Router();

siteContentRouter.get('/', asyncHandler(async (_request, response) => {
  if (SiteContent.db.readyState !== 1) {
    response.json({ content: null });
    return;
  }
  response.json({ content: await loadSiteContent() });
}));