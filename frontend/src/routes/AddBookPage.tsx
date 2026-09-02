import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { BookStatus } from '@shared/types';
import { useAppDispatch, useAppSelector } from '../hooks';
import { addBook, clearError } from '../features/books/booksSlice';
import { StatusSegmented } from '../components/StatusSegmented';

const MAX_LEN = 300;

interface FieldErrors {
  title?: string;
  author?: string;
}

function validate(title: string, author: string): FieldErrors {
  const errors: FieldErrors = {};
  const t = title.trim();
  const a = author.trim();
  if (t.length === 0) errors.title = 'Title is required.';
  else if (t.length > MAX_LEN) errors.title = `Title must be at most ${MAX_LEN} characters.`;
  if (a.length === 0) errors.author = 'Author is required.';
  else if (a.length > MAX_LEN) errors.author = `Author must be at most ${MAX_LEN} characters.`;
  return errors;
}

export function AddBookPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const serverError = useAppSelector((state) => state.books.error);
  const submitting = useAppSelector((state) => state.books.requestState === 'loading');

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [status, setStatus] = useState<BookStatus>('want_to_read');
  const [errors, setErrors] = useState<FieldErrors>({});

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const found = validate(title, author);
    setErrors(found);
    if (found.title || found.author) return;

    const result = await dispatch(
      addBook({ title: title.trim(), author: author.trim(), status }),
    );
    if (addBook.fulfilled.match(result)) {
      navigate('/');
      return;
    }
    // Backend rejected: fold any per-field messages into the form so the
    // offending field is always named (SC-006), not just the top-level alert.
    const fields = addBook.rejected.match(result) ? result.payload?.fields : undefined;
    if (fields) {
      setErrors((prev) => ({
        ...prev,
        ...(fields.title ? { title: fields.title } : {}),
        ...(fields.author ? { author: fields.author } : {}),
      }));
    }
  }

  return (
    <main className="mx-auto max-w-column px-5 py-12 sm:py-16">
      <Link
        to="/"
        className="micro inline-block hover:text-ink"
        onClick={() => dispatch(clearError())}
      >
        ← Reading list
      </Link>

      <h1 className="mb-8 mt-4 font-display text-3xl font-medium tracking-tight text-ink">
        Add a book
      </h1>

      {serverError && (
        <p role="alert" className="mb-6 border-l-2 border-status-reading pl-3 text-sm text-ink">
          {serverError}
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-8">
        <div>
          <label htmlFor="title" className="micro mb-2 block">
            Title
          </label>
          <input
            id="title"
            name="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? 'title-error' : undefined}
            className="field-input"
          />
          {errors.title && (
            <p id="title-error" className="mt-1.5 text-sm text-status-reading">
              {errors.title}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="author" className="micro mb-2 block">
            Author
          </label>
          <input
            id="author"
            name="author"
            value={author}
            onChange={(event) => setAuthor(event.target.value)}
            aria-invalid={errors.author ? true : undefined}
            aria-describedby={errors.author ? 'author-error' : undefined}
            className="field-input"
          />
          {errors.author && (
            <p id="author-error" className="mt-1.5 text-sm text-status-reading">
              {errors.author}
            </p>
          )}
        </div>

        <div>
          <span className="micro mb-2 block">Status</span>
          <StatusSegmented value={status} onChange={setStatus} />
        </div>

        <div className="flex items-center gap-4">
          <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-50">
            {submitting ? 'Adding…' : 'Add to list'}
          </button>
          <Link to="/" className="text-sm text-muted hover:text-ink" onClick={() => dispatch(clearError())}>
            Cancel
          </Link>
        </div>
      </form>
    </main>
  );
}
