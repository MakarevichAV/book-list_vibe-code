import { describe, expect, it } from 'vitest';
import { MESSAGES, parseCreateBook, parseStatus } from '../../src/lib/validation';

describe('parseStatus', () => {
  it('returns the same value for each valid status', () => {
    expect(parseStatus('want_to_read')).toBe('want_to_read');
    expect(parseStatus('reading')).toBe('reading');
    expect(parseStatus('done')).toBe('done');
  });

  it('returns null for an unknown string', () => {
    expect(parseStatus('finished')).toBeNull();
    expect(parseStatus('Want to read')).toBeNull();
    expect(parseStatus('')).toBeNull();
  });

  it('returns null for non-string / undefined input', () => {
    expect(parseStatus(undefined)).toBeNull();
    expect(parseStatus(null)).toBeNull();
    expect(parseStatus(3)).toBeNull();
  });
});

describe('parseCreateBook', () => {
  it('accepts valid input and trims title/author', () => {
    const result = parseCreateBook({
      title: '  Dune  ',
      author: '  Frank Herbert  ',
      status: 'reading',
    });
    expect(result).toEqual({
      ok: true,
      value: { title: 'Dune', author: 'Frank Herbert', status: 'reading' },
    });
  });

  it('defaults status to want_to_read when omitted', () => {
    const result = parseCreateBook({ title: 'Dune', author: 'Frank Herbert' });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.status).toBe('want_to_read');
  });

  it('rejects a missing title', () => {
    const result = parseCreateBook({ author: 'Frank Herbert' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.fields.title).toBe(MESSAGES.titleRequired);
  });

  it('rejects a whitespace-only title', () => {
    const result = parseCreateBook({ title: '   ', author: 'Frank Herbert' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.fields.title).toBe(MESSAGES.titleRequired);
  });

  it('rejects a missing author', () => {
    const result = parseCreateBook({ title: 'Dune' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.fields.author).toBe(MESSAGES.authorRequired);
  });

  it('rejects a title longer than 300 characters', () => {
    const result = parseCreateBook({ title: 'a'.repeat(301), author: 'Frank Herbert' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.fields.title).toBe(MESSAGES.titleTooLong);
  });

  it('rejects an author longer than 300 characters', () => {
    const result = parseCreateBook({ title: 'Dune', author: 'a'.repeat(301) });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.fields.author).toBe(MESSAGES.authorTooLong);
  });

  it('rejects an invalid status', () => {
    const result = parseCreateBook({ title: 'Dune', author: 'Frank Herbert', status: 'finished' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.fields.status).toBe(MESSAGES.statusInvalid);
  });

  it('does not treat a duplicate title+author as a validation error', () => {
    const result = parseCreateBook({ title: 'Dune', author: 'Frank Herbert' });
    expect(result.ok).toBe(true);
  });

  it('rejects non-object input', () => {
    expect(parseCreateBook(null).ok).toBe(false);
    expect(parseCreateBook('nope').ok).toBe(false);
    expect(parseCreateBook(42).ok).toBe(false);
  });

  it('reports every offending field at once', () => {
    const result = parseCreateBook({ title: '', author: '' });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fields.title).toBe(MESSAGES.titleRequired);
      expect(result.fields.author).toBe(MESSAGES.authorRequired);
    }
  });
});
