/**
 * Shared API/domain types for the Reading List Tracker.
 * Imported by both `backend/` and `frontend/` so the contract is expressed once.
 * Mirrors `specs/001-reading-list/data-model.md`.
 */

export const STATUS_VALUES = ['want_to_read', 'reading', 'done'] as const;

export type BookStatus = (typeof STATUS_VALUES)[number];

export interface Book {
  id: string;
  title: string;
  author: string;
  status: BookStatus;
  /** ISO 8601 timestamp. */
  createdAt: string;
  /** ISO 8601 timestamp. */
  updatedAt: string;
}

export interface CreateBookRequest {
  title: string;
  author: string;
  /** Omitted => defaults to 'want_to_read'. */
  status?: BookStatus;
}

export interface UpdateBookStatusRequest {
  status: BookStatus;
}

export interface ApiError {
  error: {
    message: string;
    fields?: Record<string, string>;
  };
}
