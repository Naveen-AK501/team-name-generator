import { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Download,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import type { SavedTeamName } from '../types/generator';

interface ShortlistDrawerProps {
  open: boolean;
  items: SavedTeamName[];
  maxItems: number;
  copiedId: string | null;
  onClose: () => void;
  onCopy: (item: SavedTeamName) => void;
  onCopyAll: () => void;
  onRemove: (id: string) => void;
  onVote: (id: string) => void;
  onUpdateNote: (id: string, note: string) => void;
  onExport: (format: 'txt' | 'csv' | 'json') => void;
  onClearAll: () => void;
}

export function ShortlistDrawer({
  open,
  items,
  maxItems,
  copiedId,
  onClose,
  onCopy,
  onCopyAll,
  onRemove,
  onVote,
  onUpdateNote,
  onExport,
  onClearAll,
}: ShortlistDrawerProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...items].sort((a, b) => b.votes - a.votes || b.createdAt - a.createdAt);
    if (!q) return sorted;
    return sorted.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.theme.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q),
    );
  }, [items, query]);

  if (!open) return null;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortlist-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer-panel">
        <div className="drawer-header">
          <div>
            <h2 id="shortlist-title">Shortlist</h2>
            <span className="results-meta">
              {items.length} / {maxItems} saved · ranked by votes
            </span>
          </div>
          <button
            type="button"
            id="close-shortlist-btn"
            className="icon-action-btn"
            onClick={onClose}
            aria-label="Close shortlist drawer"
          >
            <X size={18} />
          </button>
        </div>

        {items.length > 0 && (
          <div className="drawer-toolbar">
            <input
              id="shortlist-search-input"
              type="search"
              className="drawer-search"
              placeholder="Filter saved names, theme, or notes..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className="drawer-export-row">
              <button
                type="button"
                id="shortlist-copy-all-btn"
                className="ghost-btn"
                style={{ padding: '6px 11px', fontSize: '0.78rem' }}
                onClick={onCopyAll}
              >
                <Copy size={13} />
                <span>Copy all</span>
              </button>
              <button
                type="button"
                id="shortlist-export-txt-btn"
                className="ghost-btn"
                style={{ padding: '6px 11px', fontSize: '0.78rem' }}
                onClick={() => onExport('txt')}
              >
                <Download size={13} />
                <span>TXT</span>
              </button>
              <button
                type="button"
                id="shortlist-export-csv-btn"
                className="ghost-btn"
                style={{ padding: '6px 11px', fontSize: '0.78rem' }}
                onClick={() => onExport('csv')}
              >
                <Download size={13} />
                <span>CSV</span>
              </button>
              <button
                type="button"
                id="shortlist-export-json-btn"
                className="ghost-btn"
                style={{ padding: '6px 11px', fontSize: '0.78rem' }}
                onClick={() => onExport('json')}
              >
                <Download size={13} />
                <span>JSON</span>
              </button>
              <button
                type="button"
                id="shortlist-clear-btn"
                className="icon-action-btn"
                style={{ marginLeft: 'auto', color: 'var(--danger)' }}
                onClick={onClearAll}
                title="Clear all saved names"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        )}

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="empty-state">
              <Bookmark size={28} />
              <h3>Your shortlist is empty</h3>
              <p>Bookmark any generated name to compare favorites, vote with teammates, and export.</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <h3>No matches for “{query}”</h3>
              <p>Try clearing your filter to view all {items.length} saved names.</p>
            </div>
          ) : (
            filtered.map((item) => (
              <div key={item.id} className="saved-item">
                <div className="saved-item-top">
                  <div>
                    <h3 className="saved-item-name">{item.name}</h3>
                    <div className="card-tags" style={{ marginTop: 6 }}>
                      <span className="tag-label" data-pill-theme={item.theme}>
                        {item.theme}
                      </span>
                      <span className="tag-label">{item.category}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="icon-action-btn"
                    onClick={() => onRemove(item.id)}
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <input
                  type="text"
                  className="saved-item-note"
                  placeholder="Add a note (e.g. finalist, great logo idea)..."
                  value={item.note}
                  maxLength={120}
                  onChange={(e) => onUpdateNote(item.id, e.target.value)}
                  aria-label={`Note for ${item.name}`}
                />

                <div className="saved-item-footer">
                  <button
                    type="button"
                    className="vote-btn"
                    onClick={() => onVote(item.id)}
                    aria-label={`Upvote ${item.name}, current votes ${item.votes}`}
                  >
                    <ThumbsUp size={12} />
                    <span>{item.votes}</span>
                  </button>

                  <button
                    type="button"
                    className={`icon-action-btn ${copiedId === item.id ? 'is-copied' : ''}`}
                    onClick={() => onCopy(item)}
                  >
                    {copiedId === item.id ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copiedId === item.id ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
