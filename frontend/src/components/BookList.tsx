import type { Book, BookStatus } from '@shared/types';
import { isStatus, type StatusFilter } from '../lib/status';
import { BookRow } from './BookRow';
import { EmptyState } from './EmptyState';

interface BookListProps {
  books: Book[];
  filter: StatusFilter;
  hasAnyBooks: boolean;
  pendingId?: string;
  onChangeStatus: (id: string, status: BookStatus) => void;
}

export function BookList({ books, filter, hasAnyBooks, pendingId, onChangeStatus }: BookListProps) {
  if (books.length === 0) {
    if (!hasAnyBooks) return <EmptyState variant="first-run" />;
    if (isStatus(filter)) return <EmptyState variant="filtered" status={filter} />;
    return <EmptyState variant="first-run" />;
  }

  return (
    <ul className="flex flex-col gap-3">
      {books.map((book) => (
        <BookRow
          key={book.id}
          book={book}
          pending={pendingId === book.id}
          onChangeStatus={onChangeStatus}
        />
      ))}
    </ul>
  );
}
