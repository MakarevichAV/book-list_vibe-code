import { STATUS_VALUES, type BookStatus } from '@shared/types';

export { STATUS_VALUES };
export type { BookStatus };

const LABELS: Record<BookStatus, string> = {
  want_to_read: 'want to read',
  reading: 'reading',
  done: 'done',
};

/** Human-readable label for a status slug (spec wording). */
export function statusLabel(status: BookStatus): string {
  return LABELS[status];
}

/** Runtime guard for values coming from forms / the network. */
export function isStatus(value: unknown): value is BookStatus {
  return typeof value === 'string' && (STATUS_VALUES as readonly string[]).includes(value);
}

/** The list filter can be a status or the catch-all "all". */
export type StatusFilter = 'all' | BookStatus;

export const FILTER_OPTIONS: StatusFilter[] = ['all', ...STATUS_VALUES];
