import type {
  ApiError,
  Book,
  BookStatus,
  CreateBookRequest,
} from '@shared/types';

/** Error thrown for any non-2xx response; carries the parsed field messages when present. */
export class ApiRequestError extends Error {
  readonly fields?: Record<string, string>;

  constructor(message: string, fields?: Record<string, string>) {
    super(message);
    this.name = 'ApiRequestError';
    this.fields = fields;
  }
}

async function toError(res: Response): Promise<ApiRequestError> {
  try {
    const body = (await res.json()) as ApiError;
    return new ApiRequestError(body.error?.message ?? res.statusText, body.error?.fields);
  } catch {
    return new ApiRequestError(res.statusText || 'Request failed');
  }
}

export async function getBooks(status?: BookStatus): Promise<Book[]> {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  const res = await fetch(`/api/books${query}`);
  if (!res.ok) throw await toError(res);
  return (await res.json()) as Book[];
}

export async function createBook(body: CreateBookRequest): Promise<Book> {
  const res = await fetch('/api/books', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw await toError(res);
  return (await res.json()) as Book;
}

export async function updateBookStatus(id: string, status: BookStatus): Promise<Book> {
  const res = await fetch(`/api/books/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw await toError(res);
  return (await res.json()) as Book;
}
