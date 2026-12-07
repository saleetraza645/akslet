import { z } from 'zod';

const API_BASE_URL = (import.meta.env.DEV ? '' : import.meta.env.VITE_API_URL || 'https://akslet.onrender.com')
  .replace(/\/+$/, '');

export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://akslet.com').replace(/\/+$/, '');

export function apiUrl(path: string): string {
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function apiAssetUrl(url: string): string {
  return url.startsWith('/api/') ? apiUrl(url) : url;
}

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(100),
  email: z.string().trim().email('Please enter a valid email address.').max(254),
  type: z.string().trim().min(1).max(120),
  message: z.string().trim().min(10, 'Add a few details so we can respond usefully.').max(5000),
  answers: z.record(z.string(), z.string().max(2000)).default({}),
});

export type ContactInput = z.infer<typeof contactSchema>;

const CONTACT_REQUEST_TIMEOUT_MS = 60_000;

export const suggestionSchema = z.object({
  name: z.string().trim().max(100).optional().default(''),
  email: z.string().trim().email('Please enter a valid email address.').max(254),
  message: z.string().trim().min(10, 'Please share a little more detail.').max(5000, 'Suggestions must be 5000 characters or fewer.'),
});

export type SuggestionInput = z.infer<typeof suggestionSchema>;

export async function sendContactRequest(input: ContactInput): Promise<void> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), CONTACT_REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(apiUrl('/api/contact'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      credentials: 'include',
      signal: controller.signal,
    });
    const result: { message?: string } = await response.json();
    if (!response.ok) throw new Error(result.message ?? 'Your message could not be sent. Please try again.');
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error('The request timed out, so we could not confirm delivery. Please email info@akslet.com before retrying.');
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}

export async function sendSuggestion(input: SuggestionInput): Promise<void> {
  const response = await fetch(apiUrl('/api/suggestions'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
    credentials: 'include',
  });
  const result: { message?: string } = await response.json();
  if (!response.ok) throw new Error(result.message ?? 'Your suggestion could not be sent. Please try again.');
}