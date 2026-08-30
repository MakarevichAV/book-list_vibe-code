import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { clear, close, connect } from '../helpers/db';
import { BookModel } from '../../src/models/book';
import { createBook, listBooks, updateBookStatus } from '../../src/services/bookService';
import { NotFoundError, ValidationError } from '../../src/lib/errors';

beforeAll(connect);
afterEach(clear);
afterAll(close);

describe('bookService.createBook', () => {
  it('persists a valid book and returns it in the Book wire shape', async () => {
    const book = await createBook({ title: 'Dune', author: 'Frank Herbert', status: 'reading' });
    expect(book.id).toBeTypeOf('string');
    expect(book).toMatchObject({ title: 'Dune', author: 'Frank Herbert', status: 'reading' });
    expect(Number.isNaN(Date.parse(book.createdAt))).toBe(false);
    expect(Number.isNaN(Date.parse(book.updatedAt))).toBe(false);
  });

  it('defaults status to want_to_read when omitted', async () => {
    const book = await createBook({ title: 'Dune', author: 'Frank Herbert' });
    expect(book.status).toBe('want_to_read');
  });

  it('trims title and author', async () => {
    const book = await createBook({ title: '  Piranesi  ', author: '  Susanna Clarke  ' });
    expect(book.title).toBe('Piranesi');
    expect(book.author).toBe('Susanna Clarke');
  });

  it('rejects invalid input with a ValidationError and persists nothing', async () => {
    await expect(createBook({ title: '', author: '' })).rejects.toBeInstanceOf(ValidationError);
    expect(await BookModel.countDocuments()).toBe(0);
  });

  it('allows duplicate title+author as distinct entries', async () => {
    const a = await createBook({ title: 'Dune', author: 'Frank Herbert' });
    const b = await createBook({ title: 'Dune', author: 'Frank Herbert' });
    expect(a.id).not.toBe(b.id);
    expect(await BookModel.countDocuments()).toBe(2);
  });
});

describe('bookService.listBooks', () => {
  it('returns every book sorted by createdAt descending', async () => {
    const first = await createBook({ title: 'A', author: 'A', status: 'done' });
    await new Promise((r) => setTimeout(r, 5));
    const second = await createBook({ title: 'B', author: 'B', status: 'reading' });
    await new Promise((r) => setTimeout(r, 5));
    const third = await createBook({ title: 'C', author: 'C', status: 'want_to_read' });

    const all = await listBooks();
    expect(all.map((b) => b.id)).toEqual([third.id, second.id, first.id]);
  });

  it('filters by a single status, still newest first', async () => {
    await createBook({ title: 'A', author: 'A', status: 'reading' });
    await new Promise((r) => setTimeout(r, 5));
    await createBook({ title: 'B', author: 'B', status: 'done' });
    await new Promise((r) => setTimeout(r, 5));
    const c = await createBook({ title: 'C', author: 'C', status: 'reading' });

    const reading = await listBooks('reading');
    expect(reading.map((b) => b.title)).toEqual(['C', 'A']);
    expect(reading[0]?.id).toBe(c.id);
  });

  it('returns an empty array when nothing matches', async () => {
    await createBook({ title: 'A', author: 'A', status: 'reading' });
    expect(await listBooks('done')).toEqual([]);
    expect(await listBooks()).toHaveLength(1);
  });
});

describe('bookService.updateBookStatus', () => {
  it('changes the status, bumps updatedAt, and returns the updated book', async () => {
    const created = await createBook({ title: 'Dune', author: 'Frank Herbert' });
    await new Promise((r) => setTimeout(r, 5));
    const updated = await updateBookStatus(created.id, 'reading');
    expect(updated.status).toBe('reading');
    expect(Date.parse(updated.updatedAt)).toBeGreaterThan(Date.parse(created.updatedAt));
  });

  it('accepts every status transition, including done -> want_to_read', async () => {
    const created = await createBook({ title: 'Dune', author: 'Frank Herbert', status: 'done' });
    const updated = await updateBookStatus(created.id, 'want_to_read');
    expect(updated.status).toBe('want_to_read');
  });

  it('is a no-op (no throw) when set to the current status', async () => {
    const created = await createBook({ title: 'Dune', author: 'Frank Herbert', status: 'reading' });
    const updated = await updateBookStatus(created.id, 'reading');
    expect(updated.status).toBe('reading');
  });

  it('throws NotFoundError for an unknown id', async () => {
    await expect(updateBookStatus('665f1b2c9d4e8a0012a3b4c9', 'reading')).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });

  it('throws NotFoundError for a malformed id', async () => {
    await expect(updateBookStatus('not-an-id', 'reading')).rejects.toBeInstanceOf(NotFoundError);
  });
});
