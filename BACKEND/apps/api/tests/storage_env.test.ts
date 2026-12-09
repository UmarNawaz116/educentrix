/**
 * Unit tests for CloudinaryStorageService (mocked client) and validateEnv.
 */
import { describe, it, expect, vi } from 'vitest';
import {
  CloudinaryStorageService,
  CloudinaryClientLike,
} from '../src/services/storage/cloudinary.storage.js';
import { validateEnv } from '../src/config/env.js';

describe('CloudinaryStorageService (mocked client)', () => {
  it('uploads with resource_type "raw" and <folder>/<uuid>-<sanitizedName>.<ext>, and deletes with resource_type "raw"', async () => {
    const uploadStreamSpy = vi.fn(
      (
        options: { public_id: string; resource_type: 'raw'; overwrite: boolean },
        cb: (err: unknown, result?: { secure_url: string; public_id: string }) => void,
      ) => ({
        end: (_buf: Buffer) => {
          cb(null, {
            secure_url: `https://res.cloudinary.com/demo/raw/upload/${options.public_id}`,
            public_id: options.public_id,
          });
        },
      }),
    );
    const destroySpy = vi.fn(async () => ({ result: 'ok' }));
    const configSpy = vi.fn();

    const mockClient: CloudinaryClientLike = {
      config: configSpy,
      uploader: {
        upload_stream: uploadStreamSpy,
        destroy: destroySpy,
      },
    };

    const svc = new CloudinaryStorageService(mockClient);
    const uploaded = await svc.upload(
      {
        buffer: Buffer.from('%PDF-1.4 test'),
        originalName: '../../my unsafe report (final).PDF',
        mimeType: 'application/pdf',
      },
      'educentrix/production/submissions',
    );

    expect(uploadStreamSpy).toHaveBeenCalledTimes(1);
    const uploadOpts = uploadStreamSpy.mock.calls[0][0];
    expect(uploadOpts.resource_type).toBe('raw');
    expect(uploadOpts.public_id).toMatch(
      /^educentrix\/production\/submissions\/[0-9a-f-]{36}-my-unsafe-report-final\.pdf$/,
    );
    expect(uploaded.publicId).toBe(uploadOpts.public_id);

    await svc.delete(uploaded.publicId);
    expect(destroySpy).toHaveBeenCalledWith(uploaded.publicId, { resource_type: 'raw' });
  });
});

describe('validateEnv (Cloudinary keys in production vs development/test)', () => {
  const validJwt = 'a'.repeat(32);

  it('passes in development and test without Cloudinary keys', () => {
    expect(() => validateEnv({ NODE_ENV: 'development', JWT_SECRET: validJwt })).not.toThrow();
    expect(() => validateEnv({ NODE_ENV: 'test', JWT_SECRET: validJwt })).not.toThrow();
  });

  it('fails in production when any Cloudinary key is missing', () => {
    expect(() => validateEnv({ NODE_ENV: 'production', JWT_SECRET: validJwt })).toThrow(
      /CLOUDINARY_CLOUD_NAME/,
    );
    expect(() =>
      validateEnv({
        NODE_ENV: 'production',
        JWT_SECRET: validJwt,
        CLOUDINARY_CLOUD_NAME: 'cloud',
      }),
    ).toThrow(/CLOUDINARY_API_KEY/);
  });

  it('passes in production when JWT_SECRET and all Cloudinary keys are set', () => {
    expect(() =>
      validateEnv({
        NODE_ENV: 'production',
        JWT_SECRET: validJwt,
        CLOUDINARY_CLOUD_NAME: 'cloud',
        CLOUDINARY_API_KEY: 'key',
        CLOUDINARY_API_SECRET: 'secret',
      }),
    ).not.toThrow();
  });
});

