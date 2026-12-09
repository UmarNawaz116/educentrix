
import express from 'express';
import cors from 'cors';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { HealthResponseSchema } from '@educentrix/shared';
import { pool } from './db.js';

import authRouter from './modules/auth/auth.router.js';
import adminRouter from './modules/admin/admin.router.js';
import assessmentsRouter from './modules/assessments/assessments.router.js';
import submissionsRouter from './modules/submissions/submissions.router.js';
import quizzesRouter from './modules/quizzes/quizzes.router.js';
import materialsRouter from './modules/materials/materials.router.js';
import participationRouter from './modules/participation/participation.router.js';
import progressRouter from './modules/progress/progress.router.js';
import schedulerRouter from './modules/scheduler/scheduler.router.js';
import riskRouter from './modules/risk/risk.router.js';
import plannerRouter from './modules/planner/planner.router.js';
import gamificationProfileRouter from './modules/gamification/gamification.profile.router.js';
import { HttpError } from './modules/auth/guards.js';

const app = express();

app.use(cors({ origin: process.env.WEB_ORIGIN ?? 'http://localhost:5173' }));
app.use(express.json());
app.use(express.text({ type: 'text/csv', limit: '2mb' }));

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const openApiSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: { title: 'Educentrix API', version: '1.0.0' },
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
      schemas: {
        ApiError: {
          type: 'object',
          required: ['error'],
          properties: {
            error: {
              type: 'object',
              required: ['code', 'message'],
              properties: {
                code: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
        LoginBody: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 1 },
          },
        },
        LoginResponse: {
          type: 'object',
          required: ['token', 'user'],
          properties: {
            token: { type: 'string' },
            user: {
              type: 'object',
              required: ['id', 'name', 'email', 'role'],
              properties: {
                id: { type: 'string', format: 'uuid' },
                name: { type: 'string' },
                email: { type: 'string', format: 'email' },
                role: { type: 'string', enum: ['admin', 'teacher', 'student'] },
              },
            },
          },
        },
        UserResponse: {
          type: 'object',
          required: ['id', 'name', 'email', 'role', 'isActive', 'createdAt', 'updatedAt'],
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            role: { type: 'string', enum: ['admin', 'teacher', 'student'] },
            regNo: { type: 'string', nullable: true },
            isActive: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  },
  apis: [
    fileURLToPath(import.meta.url),
    join(__dirname, 'modules', '**', '*.router.js'),
    join(__dirname, 'modules', '**', '*.router.ts'),
  ],
});

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

// Health checks

/**
 * @openapi
 * /api/health:
 *   get:
 *     summary: Check API availability
 *     responses:
 *       200:
 *         description: API is healthy
 */
export async function healthCheck(
  _req: express.Request,
  res: express.Response,
) {
  res.json(HealthResponseSchema.parse({ ok: true }));
}

export async function databaseHealthCheck(
  _req: express.Request,
  res: express.Response,
) {
  if (!process.env.DATABASE_URL) {
    return res.status(503).json({
      ok: false,
      database: 'not_configured',
    });
  }

  try {
    await pool.query('SELECT 1');
    return res.json({ ok: true, database: 'connected' });
  } catch {
    return res.status(503).json({
      ok: false,
      database: 'unavailable',
    });
  }
}

app.get('/api/health', healthCheck);
app.get('/api/health/db', databaseHealthCheck);

// API v1 routes

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/admin', adminRouter);
app.use('/api/v1', assessmentsRouter);
app.use('/api/v1', submissionsRouter);
app.use('/api/v1', quizzesRouter);
app.use('/api/v1', materialsRouter);
app.use('/api/v1', participationRouter);
app.use('/api/v1', progressRouter);
app.use('/api/v1', schedulerRouter);
app.use('/api/v1', riskRouter);
app.use('/api/v1', plannerRouter);
app.use('/api/v1', gamificationProfileRouter);
// Serve local disk uploads in development only
if ((process.env.NODE_ENV ?? 'development') === 'development') {
  app.use(
    '/uploads',
    express.static(resolve(process.cwd(), 'uploads')),
  );
}

// Error handler
app.use((
  err: unknown,
  _req: express.Request,
  res: express.Response,
  _next: express.NextFunction,
) => {
  if (err instanceof HttpError) {
    const body: {
      error: {
        code: string;
        message: string;
        details?: unknown;
      };
    } = {
      error: {
        code: err.code,
        message: err.message,
      },
    };

    if (err.details !== undefined) {
      body.error.details = err.details;
    }

    res.status(err.status).json(body);
    return;
  }

  console.error(err);

  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred.',
    },
  });
});

export default app;
