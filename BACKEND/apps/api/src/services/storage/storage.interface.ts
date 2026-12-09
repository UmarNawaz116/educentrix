import crypto from 'node:crypto';
import path from 'node:path';

export interface StorageUploadInput {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
}

export interface StorageUploadResult {
  url: string;
  publicId: string;
}

export interface StorageService {
  upload(file: StorageUploadInput, folder: string): Promise<StorageUploadResult>;
  delete(publicId: string): Promise<void>;
}

/**
 * Sanitise an uploaded filename and build `<folder>/<uuid>-<sanitizedName>.<ext>`.
 */
export function buildPublicId(folder: string, originalName: string): string {
  const baseName = path.basename(originalName);
  const rawExt = path.extname(baseName).replace(/^\./, '').toLowerCase();
  const ext = rawExt.replace(/[^a-z0-9]/g, '') || 'bin';
  const nameWithoutExt = baseName.slice(0, baseName.length - path.extname(baseName).length);
  const sanitized =
    nameWithoutExt
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'file';

  const normalizedFolder = folder.replace(/^\/+|\/+$/g, '');
  return `${normalizedFolder}/${crypto.randomUUID()}-${sanitized}.${ext}`;
}

