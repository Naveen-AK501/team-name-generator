import { Bookmark, Check, Copy, Pin, RefreshCw, Wand2 } from 'lucide-react';
import type { GeneratedName } from '../types/generator';

interface NameCardProps {
  item: GeneratedName;
  index: number;
  isSaved: boolean;
  isCopied: boolean;
  onCopy: (item: GeneratedName) => void;
  onToggleSave: (item: GeneratedName) => void;
  onTogglePin: (id: string) => void;
  onRerollOne: (id: string) => void;
  onRemix: (item: GeneratedName) => void;
}

export function NameCard({
  item,
  index,
  isSaved,
  isCopied,
  onCopy,
  onToggleSave,
  onTogglePin,
  onRerollOne,
  onRemix,
}: NameCardProps) {
  return (
    <article
      className={`name-card ${item.pinned ? 'is-pinned' : ''}`}
      style={{ animationDelay: `${Math.min(index * 45, 280)}ms` }}
    >
      <div className="card-top">
        <div className="card-tags">
          <span className="tag-label" data-pill-theme={item.theme}>
            {item.theme}
          </span>
          <span className="tag-label">{item.category}</span>
        </div>

        <button
          type="button"
          id={`pin-btn-${item.id}`}
          className={`pin-btn ${item.pinned ? 'is-active' : ''}`}
          onClick={() => onTogglePin(item.id)}
          aria-pressed={Boolean(item.pinned)}
          aria-label={item.pinned ? `Unpin ${item.name}` : `Pin ${item.name} to keep during rerolls`}
          title={item.pinned ? 'Unpin' : 'Pin to keep on next generate'}
        >
          <Pin size={14} fill={item.pinned ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="card-body">
        <h3 className="team-name">{item.name}</h3>
        <p className="team-tagline">{item.tagline}</p>
      </div>

      <div className="card-actions">
        <button
          type="button"
          id={`copy-btn-${item.id}`}
          className={`icon-action-btn ${isCopied ? 'is-copied' : ''}`}
          onClick={() => onCopy(item)}
          aria-label={`Copy ${item.name}`}
        >
          {isCopied ? <Check size={14} /> : <Copy size={14} />}
          <span>{isCopied ? 'Copied' : 'Copy'}</span>
        </button>

        <div className="card-actions-group">
          <button
            type="button"
            id={`remix-btn-${item.id}`}
            className="icon-action-btn"
            onClick={() => onRemix(item)}
            aria-label={`Remix variations inspired by ${item.name}`}
            title="Remix similar names"
          >
            <Wand2 size={14} />
          </button>

          <button
            type="button"
            id={`reroll-btn-${item.id}`}
            className="icon-action-btn"
            onClick={() => onRerollOne(item.id)}
            aria-label={`Replace ${item.name} with a new name`}
            title="Swap this name"
          >
            <RefreshCw size={14} />
          </button>

          <button
            type="button"
            id={`save-btn-${item.id}`}
            className={`icon-action-btn ${isSaved ? 'is-saved' : ''}`}
            onClick={() => onToggleSave(item)}
            aria-pressed={isSaved}
            aria-label={isSaved ? `Remove ${item.name} from shortlist` : `Save ${item.name} to shortlist`}
            title={isSaved ? 'Saved' : 'Save to shortlist'}
          >
            <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>
    </article>
  );
}
