import { JWT_MIN_SECRET_LENGTH } from './constants.js';

/**
 * Validates required environment variables at startup.
 * - Always requires JWT_SECRET >= 32 characters.
 * - When NODE_ENV === 'production', also requires Cloudinary credentials.
 */
export function validateEnv(env: NodeJS.ProcessEnv = process.env): void {
  const jwtSecret = env.JWT_SECRET ?? '';
  if (jwtSecret.length < JWT_MIN_SECRET_LENGTH) {
    throw new Error(
      `FATAL: JWT_SECRET is missing or shorter than ${JWT_MIN_SECRET_LENGTH} characters. ` +
      `Set a secure secret in .env before starting the server.`,
    );
  }

  if (env.NODE_ENV === 'production') {
    const missing = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'].filter(
      (k) => !env[k] || env[k]!.trim().length === 0,
    );
    if (missing.length > 0) {
      throw new Error(
        `FATAL: Missing required Cloudinary environment variables in production: ${missing.join(', ')}.`,
      );
    }
  }
}
