import { FILTER_OPTIONS, statusLabel, type StatusFilter as Filter } from '../lib/status';
import { STATUS_TONE } from './statusTone';

interface StatusFilterProps {
  value: Filter;
  onChange: (next: Filter) => void;
}

function label(option: Filter): string {
  return option === 'all' ? 'All' : statusLabel(option);
}

/** Text tabs with a status-colored underline on the active one. */
export function StatusFilter({ value, onChange }: StatusFilterProps) {
  return (
    <div role="tablist" aria-label="Filter by status" className="flex gap-6 border-b border-rule">
      {FILTER_OPTIONS.map((option) => {
        const active = option === value;
        const underline = option === 'all' ? 'bg-ink' : STATUS_TONE[option].underline;
        return (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option)}
            className={`relative -mb-px pb-2 pt-1 font-mono text-[11px] uppercase tracking-micro transition-colors ${
              active ? 'text-ink' : 'text-muted hover:text-ink'
            }`}
          >
            {label(option)}
            <span
              aria-hidden
              className={`absolute inset-x-0 bottom-0 h-[2px] transition-opacity ${underline} ${
                active ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
