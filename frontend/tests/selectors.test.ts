import { describe, expect, it } from 'vitest';
import type { Book } from '@shared/types';
import { selectVisibleBooks } from '../src/features/books/selectors';
import { initialState, type BooksState } from '../src/features/books/booksSlice';

function book(over: Partial<Book> & Pick<Book, 'id' | 'createdAt'>): Book {
  return {
    title: 'T',
    author: 'A',
    status: 'want_to_read',
    updatedAt: over.createdAt,
    ...over,
  };
}

function state(over: Partial<BooksState>): { books: BooksState } {
  return { books: { ...initialState, ...over } };
}

const older = book({ id: 'older', createdAt: '2026-08-01T00:00:00.000Z', status: 'reading' });
const newer = book({ id: 'newer', createdAt: '2026-08-20T00:00:00.000Z', status: 'done' });
const newest = book({ id: 'newest', createdAt: '2026-08-30T00:00:00.000Z', status: 'reading' });

describe('selectVisibleBooks', () => {
  it('returns all books newest-first when filter is "all"', () => {
    const result = selectVisibleBooks(state({ items: [older, newest, newer], filter: 'all' }));
    expect(result.map((b) => b.id)).toEqual(['newest', 'newer', 'older']);
  });

  it('returns only the matching status, still newest-first', () => {
    const result = selectVisibleBooks(state({ items: [older, newest, newer], filter: 'reading' }));
    expect(result.map((b) => b.id)).toEqual(['newest', 'older']);
  });

  it('returns an empty array when nothing matches', () => {
    const result = selectVisibleBooks(state({ items: [older], filter: 'done' }));
    expect(result).toEqual([]);
  });

  it('does not mutate the source array', () => {
    const items = [older, newest, newer];
    selectVisibleBooks(state({ items, filter: 'all' }));
    expect(items.map((b) => b.id)).toEqual(['older', 'newest', 'newer']);
  });
});
