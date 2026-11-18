import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { Contact } from '../models/Contact.js';
import { SiteContent } from '../models/SiteContent.js';
import { sendContactEmail } from '../services/contactEmail.js';

export const contactRouter = Router();

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  type: z.string().trim().min(1).max(120),
  message: z.string().trim().min(10).max(5000),
  answers: z.record(z.string(), z.string().max(2000)).default({}),
}).strict();

export type ContactInput = z.infer<typeof contactSchema>;

contactRouter.post('/', asyncHandler(async (request, response) => {
  const parsed = contactSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ message: 'Please check the submitted details.', errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const configuredRecipient = process.env.CONTACT_EMAIL?.trim();
  let recipientEmail = configuredRecipient || 'info@akslet.com';
  if (SiteContent.db.readyState === 1) {
    const saved = await SiteContent.findById('main').lean();
    const savedContent = saved?.content && typeof saved.content === 'object'
      ? saved.content as { brand?: { email?: unknown }; contact?: { projectOptions?: unknown; extraQuestions?: unknown } }
      : undefined;
    const contact = savedContent?.contact;
    if (!configuredRecipient && typeof savedContent?.brand?.email === 'string' && savedContent.brand.email.trim()) {
      recipientEmail = savedContent.brand.email.trim();
    }
    const projectOptions = Array.isArray(contact?.projectOptions) ? contact.projectOptions.filter((option): option is string => typeof option === 'string') : [];
    if (projectOptions.length && !projectOptions.includes(parsed.data.type)) {
      response.status(400).json({ message: 'Please select one of the listed project types.' });
      return;
    }
    const extraQuestions = Array.isArray(contact?.extraQuestions) ? contact.extraQuestions : [];
    for (const question of extraQuestions) {
      if (!question || typeof question !== 'object') continue;
      const field = question as { label?: unknown; required?: unknown };
      if (field.required === true && typeof field.label === 'string' && !parsed.data.answers[field.label]?.trim()) {
        response.status(400).json({ message: `Please answer: ${field.label}` });
        return;
      }
    }
  }

  try {
    await sendContactEmail(parsed.data, recipientEmail);
  } catch (error) {
    console.error('Contact email delivery failed:', error);
    response.status(503).json({ message: 'We could not deliver your message right now. Please try again shortly.' });
    return;
  }

  if (Contact.db.readyState === 1) {
    try {
      await Contact.create(parsed.data);
    } catch (error) {
      console.error('Contact email was sent, but database storage failed:', error);
    }
  }

  response.status(201).json({ message: 'Contact request sent to akslet.' });
}));