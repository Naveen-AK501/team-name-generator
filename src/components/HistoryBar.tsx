import { Clock } from 'lucide-react';
import type { HistoryBatch } from '../types/generator';

interface HistoryBarProps {
  history: HistoryBatch[];
  onRestore: (batch: HistoryBatch) => void;
}

export function HistoryBar({ history, onRestore }: HistoryBarProps) {
  if (history.length === 0) return null;

  return (
    <section className="history-section" aria-label="Recent batches">
      <div className="history-header">
        <span className="control-group-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, margin: 0 }}>
          <Clock size={13} aria-hidden="true" />
          Recent rolls
        </span>
      </div>

      <div className="history-list">
        {history.map((batch) => {
          const lead = batch.names[0]?.name ?? 'Batch';
          const more = batch.names.length > 1 ? ` +${batch.names.length - 1}` : '';
          return (
            <button
              key={batch.id}
              type="button"
              className="history-chip"
              onClick={() => onRestore(batch)}
              title={`Restore ${batch.names.length} names from this roll`}
            >
              <span className="history-chip-title">
                {lead}
                {more}
              </span>
              <span className="history-chip-meta">
                {batch.options.theme} · {batch.options.category}
                {batch.options.keyword ? ` · "${batch.options.keyword}"` : ''}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
