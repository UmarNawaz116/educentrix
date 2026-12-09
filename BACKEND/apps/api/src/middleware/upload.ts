import path from 'node:path';
import { Request, Response, NextFunction } from 'express';
import multer, { MulterError } from 'multer';
import {
  ALLOWED_UPLOAD_EXTENSIONS,
  ALLOWED_UPLOAD_MIME_BY_EXT,
  MAX_UPLOAD_BYTES,
} from '../config/constants.js';
import { HttpError } from '../modules/auth/guards.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).replace(/^\./, '').toLowerCase();
    if (!(ALLOWED_UPLOAD_EXTENSIONS as readonly string[]).includes(ext)) {
      cb(
        new HttpError(
          400,
          'INVALID_FILE_TYPE',
          `File extension ".${ext || 'unknown'}" is not allowed.`,
        ),
      );
      return;
    }

    const allowedMimes = ALLOWED_UPLOAD_MIME_BY_EXT[ext] ?? [];
    if (!allowedMimes.includes(file.mimetype.toLowerCase())) {
      cb(
        new HttpError(
          400,
          'INVALID_FILE_TYPE',
          `MIME type "${file.mimetype}" does not match extension ".${ext}".`,
        ),
      );
      return;
    }

    cb(null, true);
  },
});

/**
 * Wraps multer single-file upload on field `file` so Multer errors are
 * converted into standard `{ error: { code, message } }` responses (400 or 413).
 */
export function uploadSingleFile(fieldName = 'file') {
  const middleware = upload.single(fieldName);
  return (req: Request, res: Response, next: NextFunction): void => {
    middleware(req, res, (err: unknown) => {
      if (!err) {
        next();
        return;
      }
      if (err instanceof MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          next(new HttpError(413, 'PAYLOAD_TOO_LARGE', 'Uploaded file exceeds the 10 MB limit.'));
          return;
        }
        next(new HttpError(400, 'VALIDATION_ERROR', err.message));
        return;
      }
      next(err);
    });
  };
}

