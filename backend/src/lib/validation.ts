import { STATUS_VALUES, type BookStatus } from '@shared/types';

/** Maximum length for `title` and `author` after trimming (spec Edge Cases). */
export const MAX_LEN = 300;

export const MESSAGES = {
  titleRequired: 'Title is required.',
  authorRequired: 'Author is required.',
  titleTooLong: `Title must be at most ${MAX_LEN} characters.`,
  authorTooLong: `Author must be at most ${MAX_LEN} characters.`,
  statusRequired: 'Status is required.',
  statusInvalid: `Must be one of: ${STATUS_VALUES.join(', ')}.`,
} as const;

/**
 * Narrow an arbitrary value to a `BookStatus`, or `null` when it is not one of
 * the three allowed statuses. Used by the create, filter, and update paths.
 */
export function parseStatus(raw: unknown): BookStatus | null {
  return typeof raw === 'string' && (STATUS_VALUES as readonly string[]).includes(raw)
    ? (raw as BookStatus)
    : null;
}

export interface ParsedCreateBook {
  title: string;
  author: string;
  status: BookStatus;
}

export type ParseResult<T> =
  | { ok: true; value: T }
  | { ok: false; fields: Record<string, string> };

function parseRequiredText(
  raw: unknown,
  requiredMsg: string,
  tooLongMsg: string,
): { value: string } | { error: string } {
  if (typeof raw !== 'string') return { error: requiredMsg };
  const trimmed = raw.trim();
  if (trimmed.length === 0) return { error: requiredMsg };
  if (trimmed.length > MAX_LEN) return { error: tooLongMsg };
  return { value: trimmed };
}

/**
 * Validate a create-book payload. Returns the trimmed, typed value on success,
 * or a per-field error map. `status` is optional and defaults to `want_to_read`.
 */
export function parseCreateBook(input: unknown): ParseResult<ParsedCreateBook> {
  const obj: Record<string, unknown> =
    typeof input === 'object' && input !== null ? (input as Record<string, unknown>) : {};

  const fields: Record<string, string> = {};

  const title = parseRequiredText(obj.title, MESSAGES.titleRequired, MESSAGES.titleTooLong);
  if ('error' in title) fields.title = title.error;

  const author = parseRequiredText(obj.author, MESSAGES.authorRequired, MESSAGES.authorTooLong);
  if ('error' in author) fields.author = author.error;

  let status: BookStatus = 'want_to_read';
  if (obj.status !== undefined && obj.status !== null) {
    const parsed = parseStatus(obj.status);
    if (parsed === null) fields.status = MESSAGES.statusInvalid;
    else status = parsed;
  }

  if (Object.keys(fields).length > 0) return { ok: false, fields };

  return {
    ok: true,
    value: {
      title: 'value' in title ? title.value : '',
      author: 'value' in author ? author.value : '',
      status,
    },
  };
}
