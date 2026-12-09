import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  loginHandler,
  meHandler,
  updateMeHandler,
  changePasswordHandler,
} from './auth.controller.js';
import { authenticate } from '../../middleware/authenticate.js';

export function createLoginRateLimiter(max?: number) {
  const limit = max ?? Number(process.env.LOGIN_RATE_LIMIT_MAX ?? 10);
  return rateLimit({
    windowMs: 60 * 1000,
    max: limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many login attempts. Please try again later.',
      },
    },
  });
}

export function createAuthRouter(loginRateLimitMax?: number): Router {
  const router = Router();
  const loginLimiter = createLoginRateLimiter(loginRateLimitMax);

  /**
   * @openapi
   * /api/v1/auth/login:
   *   post:
   *     summary: Authenticate and receive a JWT
   *     tags: [Auth]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/LoginBody'
   *     responses:
   *       200:
   *         description: Login successful
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/LoginResponse'
   *       400:
   *         description: Validation error
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ApiError'
   *       401:
   *         description: Invalid credentials or inactive account
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ApiError'
   *       429:
   *         description: Too many login attempts
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ApiError'
   */
  router.post('/login', loginLimiter, loginHandler);

  /**
   * @openapi
   * /api/v1/auth/me:
   *   get:
   *     summary: Return the authenticated user's profile
   *     tags: [Auth]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Authenticated user object (no passwordHash)
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/UserResponse'
   *       401:
   *         description: Missing, invalid or expired token; or account deactivated
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ApiError'
   */
  router.get('/me', authenticate, meHandler);

  /**
   * @openapi
   * /api/v1/auth/me:
   *   patch:
   *     summary: Update authenticated user's display name
   *     tags: [Auth]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [name]
   *             additionalProperties: false
   *             properties:
   *               name: { type: string, minLength: 1, maxLength: 150 }
   *     responses:
   *       200:
   *         description: Updated user object (no passwordHash)
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/UserResponse'
   *       400:
   *         description: Validation error (e.g. disallowed field)
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ApiError'
   *       401:
   *         description: Unauthorized
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ApiError'
   */
  router.patch('/me', authenticate, updateMeHandler);

  /**
   * @openapi
   * /api/v1/auth/change-password:
   *   post:
   *     summary: Change password for the authenticated user
   *     tags: [Auth]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [currentPassword, newPassword]
   *             properties:
   *               currentPassword: { type: string }
   *               newPassword: { type: string, minLength: 8 }
   *     responses:
   *       200:
   *         description: Password updated
   *       400:
   *         description: Validation error
   *       401:
   *         description: Current password incorrect or unauthorized
   */
  router.post('/change-password', authenticate, changePasswordHandler);

  return router;
}

export default createAuthRouter();
