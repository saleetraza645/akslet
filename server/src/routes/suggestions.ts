import { Router } from 'express';
import { z } from 'zod';
import { sendSuggestionEmail } from '../services/contactEmail.js';

export const suggestionsRouter = Router();

const suggestionSchema = z.object({
  name: z.string().trim().max(100).default(''),
  email: z.string().trim().email().max(254),
  message: z.string().trim().min(10).max(5000),
}).strict();

suggestionsRouter.post('/', async (request, response) => {
  const parsed = suggestionSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ message: 'Please enter a valid email address and a suggestion of at least 10 characters. Name is optional.' });
    return;
  }

  try {
    await sendSuggestionEmail(parsed.data);
  } catch (error) {
    const emailNotConfigured = error instanceof Error && error.message.startsWith('SMTP_HOST, SMTP_USER, SMTP_PASS');
    if (!emailNotConfigured) console.error('Suggestion email delivery failed:', error);
    response.status(503).json({
      message: emailNotConfigured
        ? 'Suggestion email is not configured yet. Please try again later.'
        : 'We could not deliver your suggestion right now. Please try again shortly.',
    });
    return;
  }

  response.status(201).json({ message: 'Suggestion sent to akslet.' });
});
