import type { ErrorRequestHandler } from 'express';
import type { ApiError } from '@shared/types';
import { NotFoundError, ValidationError } from '../lib/errors';

/**
 * Centralized error handler. Every error path in the app flows through here so
 * status codes and the JSON error shape live in exactly one place, and stack
 * traces are never sent to the client (project constitution, Principle IV).
 */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ValidationError) {
    const body: ApiError = { error: { message: err.message, fields: err.fields } };
    res.status(400).json(body);
    return;
  }

  if (err instanceof NotFoundError) {
    const body: ApiError = { error: { message: err.message } };
    res.status(404).json(body);
    return;
  }

  // Unexpected: log server-side, return an opaque message.
  console.error('Unhandled error:', err);
  const body: ApiError = { error: { message: 'Internal server error.' } };
  res.status(500).json(body);
};
