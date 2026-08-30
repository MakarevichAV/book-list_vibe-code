import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { BookStatus } from '@shared/types';
import { useAppDispatch, useAppSelector } from '../hooks';
import { changeStatus, fetchBooks, setFilter } from '../features/books/booksSlice';
import { selectBookCount, selectVisibleBooks } from '../features/books/selectors';
import { BookList } from '../components/BookList';
import { StatusFilter } from '../components/StatusFilter';

export function ListPage() {
  const dispatch = useAppDispatch();
  const books = useAppSelector(selectVisibleBooks);
  const totalCount = useAppSelector(selectBookCount);
  const filter = useAppSelector((state) => state.books.filter);
  const requestState = useAppSelector((state) => state.books.requestState);
  const error = useAppSelector((state) => state.books.error);

  const [pendingId, setPendingId] = useState<string | undefined>();

  useEffect(() => {
    void dispatch(fetchBooks());
  }, [dispatch]);

  async function onChangeStatus(id: string, status: BookStatus) {
    setPendingId(id);
    await dispatch(changeStatus({ id, status }));
    setPendingId(undefined);
  }

  return (
    <main className="mx-auto max-w-column px-5 py-12 sm:py-16">
      <header className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight text-ink">Reading list</h1>
          <p className="micro mt-1">
            {totalCount} {totalCount === 1 ? 'book' : 'books'}
          </p>
        </div>
        <Link to="/add" className="btn-primary">
          Add book
        </Link>
      </header>

      <div className="mb-6">
        <StatusFilter value={filter} onChange={(next) => dispatch(setFilter(next))} />
      </div>

      {error && (
        <p role="alert" className="mb-4 border-l-2 border-status-reading pl-3 text-sm text-ink">
          {error}
        </p>
      )}

      {requestState === 'loading' && totalCount === 0 ? (
        <p className="micro py-10 text-center">Loading…</p>
      ) : (
        <BookList
          books={books}
          filter={filter}
          hasAnyBooks={totalCount > 0}
          pendingId={pendingId}
          onChangeStatus={onChangeStatus}
        />
      )}
    </main>
  );
}
