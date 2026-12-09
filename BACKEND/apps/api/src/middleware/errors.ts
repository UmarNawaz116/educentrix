import { Response } from 'express';

/** Emit a 400 Validation error. */
export function badRequest(
  res: Response,
  details?: unknown,
  message = 'Request validation failed.',
  code = 'VALIDATION_ERROR',
): void {
  const payload: { error: { code: string; message: string; details?: unknown } } = {
    error: { code, message },
  };
  if (details !== undefined && code !== 'VALIDATION_ERROR') {
    payload.error.details = details;
  }
  res.status(400).json(payload);
}

/** Generic 401 — same message for every auth failure to avoid user enumeration */
export function unauthorized(res: Response): void {
  res.status(401).json({
    error: {
      code:    'UNAUTHORIZED',
      message: 'Invalid credentials.',
    },
  });
}

/** 403 Forbidden */
export function forbidden(res: Response): void {
  res.status(403).json({
    error: {
      code:    'FORBIDDEN',
      message: 'You do not have permission to perform this action.',
    },
  });
}

/** 404 Not Found */
export function notFound(res: Response, resource = 'Resource'): void {
  res.status(404).json({
    error: {
      code:    'NOT_FOUND',
      message: `${resource} not found.`,
    },
  });
}

/** 409 Conflict */
export function conflict(res: Response, message: string): void {
  res.status(409).json({
    error: {
      code:    'CONFLICT',
      message,
    },
  });
}

/** 500 Internal Server Error */
export function internalError(res: Response, err?: unknown): void {
  if (err) console.error(err);
  res.status(500).json({
    error: {
      code:    'INTERNAL_ERROR',
      message: 'An unexpected error occurred.',
    },
  });
}
