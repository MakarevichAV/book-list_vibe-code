/**
 * Domain error types. The centralized error handler (see `middleware/errorHandler.ts`)
 * maps these to HTTP responses; nothing else in the app sets a status code.
 */

export class ValidationError extends Error {
  readonly fields: Record<string, string>;

  constructor(fields: Record<string, string>, message = 'Some fields are invalid.') {
    super(message);
    this.name = 'ValidationError';
    this.fields = fields;
  }
}

export class NotFoundError extends Error {
  constructor(message = 'Book not found.') {
    super(message);
    this.name = 'NotFoundError';
  }
}
