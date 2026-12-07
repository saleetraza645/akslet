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
  phone: z.string().trim().max(40).default(''),
  type: z.string().trim().min(1).max(120),
  message: z.string().trim().min(10, 'Add a few details so we can respond usefully.').max(5000),
  answers: z.record(z.string(), z.string().max(2000)).default({}),
});

export type ContactInput = z.infer<typeof contactSchema>;

export const MAX_CONTACT_ATTACHMENT_SIZE_BYTES = 10 * 1024 * 1024;
export const CONTACT_ATTACHMENT_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'] as const;
const CONTACT_REQUEST_TIMEOUT_MS = 180_000;

export const suggestionSchema = z.object({
  name: z.string().trim().max(100).optional().default(''),
  email: z.string().trim().email('Please enter a valid email address.').max(254),
  message: z.string().trim().min(10, 'Please share a little more detail.').max(5000, 'Suggestions must be 5000 characters or fewer.'),
});

export type SuggestionInput = z.infer<typeof suggestionSchema>;

export function sendContactRequest(
  input: ContactInput,
  attachment?: File,
  onUploadProgress?: (progress: number) => void,
): Promise<void> {
  const body = new FormData();
  body.set('name', input.name);
  body.set('email', input.email);
  body.set('phone', input.phone);
  body.set('type', input.type);
  body.set('message', input.message);
  body.set('answers', JSON.stringify(input.answers));
  if (attachment) body.set('attachment', attachment);

  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('POST', apiUrl('/api/contact'));
    request.withCredentials = true;
    request.timeout = CONTACT_REQUEST_TIMEOUT_MS;
    if (onUploadProgress) {
      request.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) onUploadProgress(Math.round((event.loaded / event.total) * 100));
      });
    }
    request.addEventListener('load', () => {
      let result: { message?: string };
      try {
        result = JSON.parse(request.responseText) as { message?: string };
      } catch {
        reject(new Error(`The contact API returned an invalid response (HTTP ${request.status}).`));
        return;
      }
      if (request.status < 200 || request.status >= 300) {
        reject(new Error(result.message ?? 'Your message could not be sent. Please try again.'));
        return;
      }
      resolve();
    });
    request.addEventListener('error', () => reject(new Error('Could not reach the contact API. Please check your connection and try again.')));
    request.addEventListener('timeout', () => {
      reject(new Error('The request timed out, so we could not confirm delivery. Please check with us before retrying.'));
    });
    request.send(body);
  });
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