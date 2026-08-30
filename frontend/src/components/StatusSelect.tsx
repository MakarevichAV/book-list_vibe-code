import { useId } from 'react';
import { STATUS_VALUES, statusLabel, type BookStatus } from '../lib/status';
import { STATUS_TONE } from './statusTone';

interface StatusSelectProps {
  value: BookStatus;
  onChange: (next: BookStatus) => void;
  disabled?: boolean;
  bookTitle: string;
}

/** Per-book status changer, styled as a monospace tag rather than a chunky dropdown. */
export function StatusSelect({ value, onChange, disabled, bookTitle }: StatusSelectProps) {
  const id = useId();
  return (
    <div className="flex items-center gap-2">
      <label htmlFor={id} className="sr-only">
        Status for {bookTitle}
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value as BookStatus)}
        className={`cursor-pointer border-0 bg-transparent font-mono text-[11px] uppercase tracking-micro ${STATUS_TONE[value].text} focus:outline-none focus-visible:outline-2 disabled:cursor-wait disabled:opacity-50`}
      >
        {STATUS_VALUES.map((status) => (
          <option key={status} value={status} className="text-ink">
            {statusLabel(status)}
          </option>
        ))}
      </select>
    </div>
  );
}
