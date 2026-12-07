import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { Contact } from '../models/Contact.js';
import { SiteContent } from '../models/SiteContent.js';
import { sendContactEmail } from '../services/contactEmail.js';

export const contactRouter = Router();

const maxImageSizeBytes = 10 * 1024 * 1024;
const allowedAttachmentTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']);
const uploadContactImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxImageSizeBytes, files: 1, fieldSize: 64 * 1024 },
  fileFilter: (_request, file, callback) => {
    if (allowedAttachmentTypes.has(file.mimetype)) callback(null, true);
    else callback(new multer.MulterError('LIMIT_UNEXPECTED_FILE', file.fieldname));
  },
}).single('attachment');

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(40).default(''),
  type: z.string().trim().min(1).max(120),
  message: z.string().trim().min(10).max(5000),
  answers: z.record(z.string(), z.string().max(2000)).default({}),
}).strict();
const contactFormSchema = contactSchema.omit({ answers: true }).extend({
  answers: z.union([contactSchema.shape.answers, z.string()]).default({}),
}).strict();

export type ContactInput = z.infer<typeof contactSchema>;

function hasValidImageSignature(file: Express.Multer.File): boolean {
  const { buffer, mimetype } = file;
  switch (mimetype) {
    case 'image/jpeg':
      return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case 'image/png':
      return buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case 'image/gif': {
      const signature = buffer.toString('ascii', 0, 6);
      return signature === 'GIF87a' || signature === 'GIF89a';
    }
    case 'image/webp':
      return buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
    case 'application/pdf':
      return buffer.toString('ascii', 0, 5) === '%PDF-';
    default:
      return false;
  }
}

contactRouter.post('/', (request, response, next) => {
  uploadContactImage(request, response, (error) => {
    if (error instanceof multer.MulterError) {
      const tooLarge = error.code === 'LIMIT_FILE_SIZE';
      response.status(tooLarge ? 413 : 400).json({
        message: tooLarge ? 'The attachment must be 10 MB or smaller.' : 'Attach one JPG, PNG, WebP, GIF, or PDF file.',
      });
      return;
    }
    if (error) {
      next(error);
      return;
    }
    next();
  });
}, asyncHandler(async (request, response) => {
  const parsedForm = contactFormSchema.safeParse(request.body);
  if (!parsedForm.success) {
    response.status(400).json({ message: 'Please check the submitted details.', errors: parsedForm.error.flatten().fieldErrors });
    return;
  }

  let answers: unknown = parsedForm.data.answers;
  if (typeof answers === 'string') {
    try {
      answers = JSON.parse(answers);
    } catch {
      response.status(400).json({ message: 'Please check the additional form answers.' });
      return;
    }
  }
  const parsed = contactSchema.safeParse({ ...parsedForm.data, answers });
  if (!parsed.success) {
    response.status(400).json({ message: 'Please check the submitted details.', errors: parsed.error.flatten().fieldErrors });
    return;
  }

  if (request.file && !hasValidImageSignature(request.file)) {
    response.status(400).json({ message: 'The attachment is not a valid JPG, PNG, WebP, GIF, or PDF file.' });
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
    await sendContactEmail(parsed.data, recipientEmail, request.file);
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