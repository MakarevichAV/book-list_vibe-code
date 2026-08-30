import { createSelector } from '@reduxjs/toolkit';
import type { Book } from '@shared/types';
import type { RootState } from '../../store';

const byNewestFirst = (a: Book, b: Book): number =>
  Date.parse(b.createdAt) - Date.parse(a.createdAt);

const selectItems = (state: RootState): Book[] => state.books.items;
const selectFilter = (state: RootState) => state.books.filter;

/**
 * Books to show: filtered by the active status (or all), newest first.
 * Memoized so an unchanged store slice returns a stable reference
 * (avoids needless re-renders; supports SC-002).
 */
export const selectVisibleBooks = createSelector(
  [selectItems, selectFilter],
  (items, filter): Book[] => {
    const filtered = filter === 'all' ? items : items.filter((book) => book.status === filter);
    return [...filtered].sort(byNewestFirst);
  },
);

export const selectBookCount = (state: RootState): number => state.books.items.length;
