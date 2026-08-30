import { STATUS_VALUES, statusLabel, type BookStatus } from '../lib/status';
import { STATUS_TONE } from './statusTone';

interface StatusSegmentedProps {
  value: BookStatus;
  onChange: (next: BookStatus) => void;
}

/** Three-way segmented control for the add-book form (only 3 statuses exist). */
export function StatusSegmented({ value, onChange }: StatusSegmentedProps) {
  return (
    <div role="radiogroup" aria-label="Status" className="flex border border-rule">
      {STATUS_VALUES.map((status, index) => {
        const active = status === value;
        return (
          <button
            key={status}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(status)}
            className={`flex-1 px-3 py-2 font-mono text-[11px] uppercase tracking-micro transition-colors ${
              index > 0 ? 'border-l border-rule' : ''
            } ${active ? `bg-ink text-paper` : 'text-muted hover:text-ink'}`}
          >
            <span className={active ? '' : STATUS_TONE[status].text}>{statusLabel(status)}</span>
          </button>
        );
      })}
    </div>
  );
}
