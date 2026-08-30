import { isValidObjectId } from 'mongoose';
import type { Book, BookStatus, CreateBookRequest } from '@shared/types';
import { BookModel, serializeBook } from '../models/book';
import { NotFoundError, ValidationError } from '../lib/errors';
import { parseCreateBook } from '../lib/validation';

/** Add a book. Validates input, then persists. */
export async function createBook(input: CreateBookRequest): Promise<Book> {
  const parsed = parseCreateBook(input);
  if (!parsed.ok) throw new ValidationError(parsed.fields);

  const doc = await BookModel.create(parsed.value);
  return serializeBook(doc);
}

/** List books newest-first, optionally restricted to a single status. */
export async function listBooks(status?: BookStatus): Promise<Book[]> {
  const filter = status ? { status } : {};
  const docs = await BookModel.find(filter).sort({ createdAt: -1 }).exec();
  return docs.map(serializeBook);
}

/**
 * Change a book's status. Any status is reachable from any other (FR-009).
 * Concurrent edits resolve last-write-wins (spec Edge Case "concurrent edits").
 */
export async function updateBookStatus(id: string, status: BookStatus): Promise<Book> {
  if (!isValidObjectId(id)) throw new NotFoundError();

  const doc = await BookModel.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true },
  ).exec();

  if (!doc) throw new NotFoundError();
  return serializeBook(doc);
}
