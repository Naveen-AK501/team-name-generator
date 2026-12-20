import { Copy, RotateCcw } from 'lucide-react';
import type { GeneratedName } from '../types/generator';
import { NameCard } from './NameCard';

interface ResultsSectionProps {
  names: GeneratedName[];
  batchKey: number;
  headingLabel: string;
  savedNameSet: Set<string>;
  copiedId: string | null;
  isRemixed: boolean;
  onCopy: (item: GeneratedName) => void;
  onCopyAll: () => void;
  onToggleSave: (item: GeneratedName) => void;
  onTogglePin: (id: string) => void;
  onRerollOne: (id: string) => void;
  onRemix: (item: GeneratedName) => void;
  onExitRemix: () => void;
}

export function ResultsSection({
  names,
  batchKey,
  headingLabel,
  savedNameSet,
  copiedId,
  isRemixed,
  onCopy,
  onCopyAll,
  onToggleSave,
  onTogglePin,
  onRerollOne,
  onRemix,
  onExitRemix,
}: ResultsSectionProps) {
  const pinnedCount = names.filter((n) => n.pinned).length;

  return (
    <section aria-label="Generated team names">
      <div className="results-header">
        <div className="results-title-wrap">
          <h2 className="results-title">{headingLabel}</h2>
          <span className="results-meta">
            {names.length} {names.length === 1 ? 'name' : 'names'}
            {pinnedCount > 0 ? ` · ${pinnedCount} pinned` : ''}
          </span>
        </div>

        <div className="results-actions">
          {isRemixed && (
            <button type="button" id="exit-remix-btn" className="ghost-btn" onClick={onExitRemix}>
              <RotateCcw size={14} />
              <span>Fresh roll</span>
            </button>
          )}
          <button
            type="button"
            id="copy-all-results-btn"
            className="ghost-btn"
            onClick={onCopyAll}
            disabled={names.length === 0}
          >
            <Copy size={14} />
            <span>Copy all</span>
          </button>
        </div>
      </div>

      <div
        key={batchKey}
        className={`names-grid ${names.length === 1 ? 'is-single' : ''}`}
      >
        {names.map((item, idx) => (
          <NameCard
            key={item.id}
            item={item}
            index={idx}
            isSaved={savedNameSet.has(item.name.toLowerCase())}
            isCopied={copiedId === item.id}
            onCopy={onCopy}
            onToggleSave={onToggleSave}
            onTogglePin={onTogglePin}
            onRerollOne={onRerollOne}
            onRemix={onRemix}
          />
        ))}
      </div>
    </section>
  );
}
