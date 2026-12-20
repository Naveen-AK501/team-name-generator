import { Bookmark, Share2, Terminal } from 'lucide-react';
import { APP_CONFIG } from '../config/env';

interface HeaderProps {
  savedCount: number;
  onOpenShortlist: () => void;
  onShareLink: () => void;
}

export function Header({ savedCount, onOpenShortlist, onShareLink }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#top" className="brand" id="brand-home-link">
          <span className="brand-mark" aria-hidden="true">
            <Terminal size={18} strokeWidth={2.4} />
          </span>
          <span className="brand-text">
            <span className="brand-name">{APP_CONFIG.appName}</span>
            <span className="brand-sub">Team Name Studio</span>
          </span>
        </a>

        <div className="header-actions">
          <button
            type="button"
            id="share-setup-btn"
            className="ghost-btn"
            onClick={onShareLink}
            aria-label="Copy shareable link for current setup"
          >
            <Share2 size={15} />
            <span>Share</span>
          </button>

          <button
            type="button"
            id="open-shortlist-btn"
            className="ghost-btn"
            onClick={onOpenShortlist}
            aria-label={`Open shortlist with ${savedCount} saved ${savedCount === 1 ? 'name' : 'names'}`}
          >
            <Bookmark size={15} />
            <span>Shortlist</span>
            <span className="count-badge">{savedCount}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
