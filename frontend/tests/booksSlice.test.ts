import { describe, expect, it } from 'vitest';
import type { Book } from '@shared/types';
import reducer, {
  addBook,
  changeStatus,
  fetchBooks,
  initialState,
  setFilter,
} from '../src/features/books/booksSlice';

function book(over: Partial<Book> = {}): Book {
  return {
    id: '1',
    title: 'Dune',
    author: 'Frank Herbert',
    status: 'want_to_read',
    createdAt: '2026-08-30T10:00:00.000Z',
    updatedAt: '2026-08-30T10:00:00.000Z',
    ...over,
  };
}

describe('booksSlice: setFilter', () => {
  it('updates the active filter', () => {
    const state = reducer(initialState, setFilter('reading'));
    expect(state.filter).toBe('reading');
  });
});

describe('booksSlice: fetchBooks', () => {
  it('marks loading on pending', () => {
    const state = reducer(initialState, fetchBooks.pending('req', undefined));
    expect(state.requestState).toBe('loading');
  });

  it('replaces items and returns to idle on fulfilled', () => {
    const items = [book({ id: 'a' }), book({ id: 'b' })];
    const state = reducer(
      { ...initialState, requestState: 'loading' },
      fetchBooks.fulfilled(items, 'req', undefined),
    );
    expect(state.items.map((b) => b.id)).toEqual(['a', 'b']);
    expect(state.requestState).toBe('idle');
  });

  it('records an error on rejected', () => {
    const state = reducer(
      initialState,
      fetchBooks.rejected(new Error('offline'), 'req', undefined),
    );
    expect(state.requestState).toBe('error');
    expect(state.error).toBe('offline');
  });
});

describe('booksSlice: addBook', () => {
  it('prepends the created book on fulfilled (newest first)', () => {
    const existing = book({ id: 'old' });
    const created = book({ id: 'new' });
    const state = reducer(
      { ...initialState, items: [existing] },
      addBook.fulfilled(created, 'req', { title: 't', author: 'a' }),
    );
    expect(state.items.map((b) => b.id)).toEqual(['new', 'old']);
    expect(state.requestState).toBe('idle');
  });

  it('records an error on rejected', () => {
    const state = reducer(
      initialState,
      addBook.rejected(new Error('bad request'), 'req', { title: 't', author: 'a' }),
    );
    expect(state.requestState).toBe('error');
    expect(state.error).toBe('bad request');
  });
});

describe('booksSlice: changeStatus', () => {
  it('replaces the matching book with the server response', () => {
    const before = book({ id: 'x', status: 'want_to_read' });
    const after = book({ id: 'x', status: 'reading', updatedAt: '2026-08-30T11:00:00.000Z' });
    const state = reducer(
      { ...initialState, items: [before] },
      changeStatus.fulfilled(after, 'req', { id: 'x', status: 'reading' }),
    );
    expect(state.items[0]?.status).toBe('reading');
  });

  it('leaves items untouched when the id is unknown', () => {
    const existing = book({ id: 'x' });
    const other = book({ id: 'y', status: 'done' });
    const state = reducer(
      { ...initialState, items: [existing] },
      changeStatus.fulfilled(other, 'req', { id: 'y', status: 'done' }),
    );
    expect(state.items).toEqual([existing]);
  });

  it('records an error on rejected', () => {
    const state = reducer(
      { ...initialState, items: [book()] },
      changeStatus.rejected(new Error('boom'), 'req', { id: '1', status: 'done' }),
    );
    expect(state.requestState).toBe('error');
    expect(state.error).toBe('boom');
  });
});
