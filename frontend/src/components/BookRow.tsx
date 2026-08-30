import type { Book, BookStatus } from '@shared/types';
import { StatusSelect } from './StatusSelect';
import { STATUS_TONE } from './statusTone';

interface BookRowProps {
  book: Book;
  pending?: boolean;
  onChangeStatus: (id: string, status: BookStatus) => void;
}

/** A catalog slip: status-colored left spine, title, author, status control. */
export function BookRow({ book, pending, onChangeStatus }: BookRowProps) {
  return (
    <li className="relative flex items-start justify-between gap-4 border border-rule bg-white/40 py-4 pl-5 pr-4">
      <span aria-hidden className={`absolute inset-y-0 left-0 w-[3px] ${STATUS_TONE[book.status].spine}`} />
      <div className="min-w-0">
        <p className="truncate font-sans font-medium text-ink">{book.title}</p>
        <p className="truncate text-sm text-muted">{book.author}</p>
      </div>
      <StatusSelect
        value={book.status}
        disabled={pending}
        bookTitle={book.title}
        onChange={(status) => onChangeStatus(book.id, status)}
      />
    </li>
  );
}
