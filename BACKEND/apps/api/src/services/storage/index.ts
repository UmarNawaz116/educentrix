import { StorageService } from './storage.interface.js';
import { CloudinaryStorageService } from './cloudinary.storage.js';
import { LocalDiskStorageService } from './localDisk.storage.js';
import { InMemoryStorageService } from './inMemory.storage.js';

export type { StorageService, StorageUploadInput, StorageUploadResult } from './storage.interface.js';
export { buildPublicId } from './storage.interface.js';
export { CloudinaryStorageService } from './cloudinary.storage.js';
export { LocalDiskStorageService } from './localDisk.storage.js';
export { InMemoryStorageService } from './inMemory.storage.js';

let instance: StorageService | null = null;

export function resolveStorageFolder(kind: string): string {
  const envName = process.env.NODE_ENV ?? 'development';
  return `educentrix/${envName}/${kind}`;
}

export function getStorageService(): StorageService {
  if (instance) return instance;

  if (process.env.NODE_ENV === 'test') {
    instance = new InMemoryStorageService();
    return instance;
  }

  const hasCloudinary =
    Boolean(process.env.CLOUDINARY_CLOUD_NAME) &&
    Boolean(process.env.CLOUDINARY_API_KEY) &&
    Boolean(process.env.CLOUDINARY_API_SECRET);

  if (hasCloudinary) {
    instance = new CloudinaryStorageService();
    return instance;
  }

  console.warn(
    '[storage] Cloudinary env vars not set; using LocalDiskStorageService (uploads/) in development.',
  );
  instance = new LocalDiskStorageService();
  return instance;
}

export function setStorageService(svc: StorageService | null): void {
  instance = svc;
}

