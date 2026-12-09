import {
  StorageService,
  StorageUploadInput,
  StorageUploadResult,
  buildPublicId,
} from './storage.interface.js';

export interface InMemoryStoredFile extends StorageUploadInput {
  folder: string;
  url: string;
}

export class InMemoryStorageService implements StorageService {
  public readonly files = new Map<string, InMemoryStoredFile>();

  async upload(file: StorageUploadInput, folder: string): Promise<StorageUploadResult> {
    const publicId = buildPublicId(folder, file.originalName);
    const url = `memory://${publicId}`;
    this.files.set(publicId, {
      ...file,
      folder,
      url,
    });
    return { url, publicId };
  }

  async delete(publicId: string): Promise<void> {
    this.files.delete(publicId);
  }

  clear(): void {
    this.files.clear();
  }
}

