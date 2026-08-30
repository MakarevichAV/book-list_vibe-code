import express, { type Express } from 'express';
import { booksRouter } from './routes/books';
import { errorHandler } from './middleware/errorHandler';

/**
 * Build the Express app without starting a listener, so tests can drive it
 * directly via Supertest. `server.ts` is the only place that calls `listen`.
 */
export function createApp(): Express {
  const app = express();

  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.use('/api/books', booksRouter);

  // Must be registered last.
  app.use(errorHandler);

  return app;
}
