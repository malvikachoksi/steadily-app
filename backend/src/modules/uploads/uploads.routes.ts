import { randomBytes } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

import { Router } from 'express';
import multer from 'multer';

import { HttpError } from '../../common/errors/http-error.js';
import { env } from '../../config/env.js';
import { currentUser } from '../../middleware/auth.js';

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/heic': '.heic',
  'image/heif': '.heif',
};

const FILE_NAME = /^[a-f\d]{32}\.(jpg|png|webp|heic|heif)$/;

const upload = multer({
  storage: multer.diskStorage({
    destination(req, _file, cb) {
      const dir = path.resolve(env.uploadDir, currentUser(req).id);
      mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename(_req, file, cb) {
      cb(null, randomBytes(16).toString('hex') + EXTENSIONS[file.mimetype]);
    },
  }),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter(_req, file, cb) {
    if (EXTENSIONS[file.mimetype]) cb(null, true);
    else cb(new HttpError(400, 'Only JPEG, PNG, WebP or HEIC images are allowed'));
  },
});

// Photos and receipts stay private: only their owner can fetch them back
export const uploadsRouter = Router();

uploadsRouter.post('/', upload.single('file'), (req, res) => {
  const user = currentUser(req);
  if (!req.file) throw new HttpError(400, 'Attach an image in the "file" field');
  res.status(201).json({ url: `/uploads/${user.id}/${req.file.filename}` });
});

uploadsRouter.get('/:userId/:file', (req, res) => {
  const user = currentUser(req);
  if (req.params.userId !== user.id || !FILE_NAME.test(req.params.file)) throw new HttpError(404, 'File not found');
  res.sendFile(path.join(user.id, req.params.file), { root: path.resolve(env.uploadDir) }, (err) => {
    if (err && !res.headersSent) res.status(404).json({ error: 'File not found' });
  });
});
