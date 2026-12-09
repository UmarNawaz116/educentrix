import { v2 as cloudinary } from 'cloudinary';
import {
  StorageService,
  StorageUploadInput,
  StorageUploadResult,
  buildPublicId,
} from './storage.interface.js';

export interface CloudinaryUploaderLike {
  upload_stream(
    options: { public_id: string; resource_type: 'raw'; overwrite: boolean },
    callback: (error: unknown, result?: { secure_url: string; public_id: string }) => void,
  ): { end(buffer: Buffer): void };
  destroy(
    publicId: string,
    options: { resource_type: 'raw' },
  ): Promise<unknown>;
}

export interface CloudinaryClientLike {
  config(options: { cloud_name: string; api_key: string; api_secret: string }): void;
  uploader: CloudinaryUploaderLike;
}

export class CloudinaryStorageService implements StorageService {
  private readonly client: CloudinaryClientLike;

  constructor(client: CloudinaryClientLike = cloudinary as unknown as CloudinaryClientLike) {
    this.client = client;
    this.client.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME ?? '',
      api_key:    process.env.CLOUDINARY_API_KEY ?? '',
      api_secret: process.env.CLOUDINARY_API_SECRET ?? '',
    });
  }

  async upload(file: StorageUploadInput, folder: string): Promise<StorageUploadResult> {
    const publicId = buildPublicId(folder, file.originalName);

    return new Promise<StorageUploadResult>((resolve, reject) => {
      const stream = this.client.uploader.upload_stream(
        {
          public_id:     publicId,
          resource_type: 'raw',
          overwrite:     false,
        },
        (error, result) => {
          if (error || !result) {
            reject(error ?? new Error('Cloudinary upload failed without result.'));
            return;
          }
          resolve({
            url:      result.secure_url,
            publicId: result.public_id,
          });
        },
      );
      stream.end(file.buffer);
    });
  }

  async delete(publicId: string): Promise<void> {
    await this.client.uploader.destroy(publicId, { resource_type: 'raw' });
  }
}

