import fs from 'node:fs/promises';
import path from 'node:path';
import {
  StorageService,
  StorageUploadInput,
  StorageUploadResult,
  buildPublicId,
} from './storage.interface.js';

export class LocalDiskStorageService implements StorageService {
  private readonly rootDir: string;

  constructor(rootDir = path.resolve(process.cwd(), 'uploads')) {
    this.rootDir = rootDir;
  }

  async upload(file: StorageUploadInput, folder: string): Promise<StorageUploadResult> {
    const publicId = buildPublicId(folder, file.originalName);
    const fullPath = path.resolve(this.rootDir, publicId);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, file.buffer);
    return {
      url: `/uploads/${publicId}`,
      publicId,
    };
  }

  async delete(publicId: string): Promise<void> {
    const fullPath = path.resolve(this.rootDir, publicId);
    try {
      await fs.unlink(fullPath);
    } catch (err: unknown) {
      if ((err as NodeJS.ErrnoException)?.code !== 'ENOENT') {
        throw err;
      }
    }
  }
}

