import type { BookStatus } from '@shared/types';

/** Tailwind class fragments per status. The spine + tag are the only colored elements. */
export const STATUS_TONE: Record<BookStatus, { spine: string; text: string; underline: string }> = {
  want_to_read: {
    spine: 'bg-status-want',
    text: 'text-status-want',
    underline: 'bg-status-want',
  },
  reading: {
    spine: 'bg-status-reading',
    text: 'text-status-reading',
    underline: 'bg-status-reading',
  },
  done: {
    spine: 'bg-status-done',
    text: 'text-status-done',
    underline: 'bg-status-done',
  },
};
