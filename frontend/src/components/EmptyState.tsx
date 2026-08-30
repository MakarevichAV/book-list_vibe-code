import { statusLabel, type BookStatus } from '../lib/status';

type EmptyStateProps =
  | { variant: 'first-run' }
  | { variant: 'filtered'; status: BookStatus };

/** Fixed copy per variant (design-notes.md); asserted verbatim by ListPage tests. */
export function EmptyState(props: EmptyStateProps) {
  const message =
    props.variant === 'first-run'
      ? 'Your reading list is empty — add your first book.'
      : `No books marked "${statusLabel(props.status)}" yet.`;

  return (
    <p className="border border-dashed border-rule px-4 py-10 text-center text-sm text-muted">
      {message}
    </p>
  );
}
