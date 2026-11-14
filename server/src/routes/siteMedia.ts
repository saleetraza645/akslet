import { randomUUID } from 'node:crypto';
import { Readable } from 'node:stream';
import { Router } from 'express';
import multer from 'multer';
import mongoose from 'mongoose';
import { requireAdmin } from '../middleware/requireAdmin.js';

export const siteMediaRouter = Router();
export const adminMediaRouter = Router();
const bucketName = 'siteMedia';
const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_request, file, callback) => {
    if (allowedTypes.has(file.mimetype)) callback(null, true);
    else callback(new Error('Choose a JPG, PNG, WebP, or GIF image.'));
  },
});

adminMediaRouter.post('/upload', requireAdmin, (request, response) => {
  upload.single('file')(request, response, (error) => {
    if (error) {
      const tooLarge = error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE';
      response.status(tooLarge ? 413 : 400).json({ message: tooLarge ? 'Image must be 5 MB or smaller.' : error.message });
      return;
    }
    void saveUploadedImage(request, response);
  });
});

async function saveUploadedImage(request: import('express').Request, response: import('express').Response): Promise<void> {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    response.status(503).json({ message: 'MongoDB must be connected before uploading images.' });
    return;
  }
  const file = request.file;
  if (!file) {
    response.status(400).json({ message: 'Select an image to upload.' });
    return;
  }

  const extension = file.mimetype.split('/')[1]?.replace('jpeg', 'jpg') ?? 'img';
  const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName });
  const stream = bucket.openUploadStream(`${randomUUID()}.${extension}`, {
    contentType: file.mimetype,
    metadata: { uploadedBy: 'site-admin' },
  });

  try {
    await new Promise<void>((resolve, reject) => {
      stream.once('finish', resolve);
      stream.once('error', reject);
      Readable.from(file.buffer).pipe(stream);
    });
    response.status(201).json({ url: `/api/site-media/${stream.id.toString()}` });
  } catch (error) {
    console.error('Project image upload failed:', error);
    response.status(500).json({ message: 'Image upload failed. Please try again.' });
  }
}

siteMediaRouter.get('/:id', async (request, response) => {
  if (!/^[\da-f]{24}$/i.test(request.params.id) || !mongoose.connection.db) {
    response.status(404).end();
    return;
  }

  try {
    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName });
    const id = new mongoose.mongo.ObjectId(request.params.id);
    const file = await mongoose.connection.db.collection(`${bucketName}.files`).findOne({ _id: id });
    if (!file) {
      response.status(404).end();
      return;
    }

    const contentType = typeof file.contentType === 'string' && allowedTypes.has(file.contentType) ? file.contentType : 'application/octet-stream';
    response.setHeader('Content-Type', contentType);
    response.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    bucket.openDownloadStream(id).on('error', () => {
      if (!response.headersSent) response.status(404).end();
      else response.destroy();
    }).pipe(response);
  } catch (error) {
    console.error('Project image read failed:', error);
    if (!response.headersSent) response.status(500).end();
  }
});