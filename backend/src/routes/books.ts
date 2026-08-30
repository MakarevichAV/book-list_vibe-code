import { Router } from 'express';
import type { BookStatus } from '@shared/types';
import { createBook, listBooks, updateBookStatus } from '../services/bookService';
import { ValidationError } from '../lib/errors';
import { MESSAGES, parseStatus } from '../lib/validation';

/**
 * Books API router, mounted at `/api/books` in `app.ts`.
 * Handlers stay thin: parse/validate, delegate to the service, map the result.
 */
export const booksRouter = Router();

// US2 — list, newest-first, optional ?status= filter
booksRouter.get('/', (req, res, next) => {
  const raw = req.query.status;
  let status: BookStatus | undefined;
  if (raw !== undefined) {
    const parsed = parseStatus(raw);
    if (parsed === null) {
      next(new ValidationError({ status: MESSAGES.statusInvalid }));
      return;
    }
    status = parsed;
  }
  listBooks(status)
    .then((books) => res.json(books))
    .catch(next);
});

// US1 — add a book
booksRouter.post('/', (req, res, next) => {
  createBook(req.body)
    .then((book) => res.status(201).json(book))
    .catch(next);
});

// US3 — change a book's status
booksRouter.patch('/:id', (req, res, next) => {
  const status = parseStatus((req.body as { status?: unknown } | undefined)?.status);
  if (status === null) {
    next(new ValidationError({ status: MESSAGES.statusRequired }));
    return;
  }
  updateBookStatus(req.params.id, status)
    .then((book) => res.json(book))
    .catch(next);
});
