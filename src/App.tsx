import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ControlPanel } from './components/ControlPanel';
import { Header } from './components/Header';
import { HistoryBar } from './components/HistoryBar';
import { ResultsSection } from './components/ResultsSection';
import { ShortlistDrawer } from './components/ShortlistDrawer';
import { Toast } from './components/Toast';
import { APP_CONFIG } from './config/env';
import { useGenerator } from './hooks/useGenerator';

export function App() {
  const [shortlistOpen, setShortlistOpen] = useState(false);
  const g = useGenerator();

  // Keep dynamic theme accent synced to root element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', g.options.theme);
  }, [g.options.theme]);

  // Update page title with configured app name
  useEffect(() => {
    document.title = `${APP_CONFIG.appName} — Random Team Name Generator`;
  }, []);

  // Spacebar shortcut to generate fresh names when not typing in inputs
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (shortlistOpen && event.key === 'Escape') {
        setShortlistOpen(false);
        return;
      }

      if (event.code !== 'Space' || shortlistOpen) return;

      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        tag === 'button' ||
        target?.isContentEditable
      ) {
        return;
      }

      event.preventDefault();
      if (!g.keywordError) {
        g.runGenerate();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [g, shortlistOpen]);

  const headingLabel = g.remixedFrom
    ? `Remixes from “${g.remixedFrom}”`
    : g.options.keyword
      ? `Names with “${g.options.keyword}”`
      : 'Fresh picks';

  return (
    <div className="app-shell" id="top">
      <Header
        savedCount={g.savedNames.length}
        onOpenShortlist={() => setShortlistOpen(true)}
        onShareLink={g.shareSetupLink}
      />

      <main className="main-content">
        <div className="container">
          <section className="hero">
            <h1>Clever team names, zero brainstorming stall.</h1>
            <p className="hero-lead">
              Pick a theme, tune the vibe for hackathons or sports, and pin your favorites until the whole squad agrees.
            </p>
          </section>

          {g.storageError && (
            <div className="status-banner" role="alert">
              <span>{g.storageError}</span>
              <button
                type="button"
                onClick={g.dismissStorageError}
                aria-label="Dismiss storage notice"
              >
                <X size={16} />
              </button>
            </div>
          )}

          <ControlPanel
            options={g.options}
            keywordDraft={g.keywordDraft}
            keywordError={g.keywordError}
            isSpinning={g.isSpinning}
            onThemeChange={g.setTheme}
            onCategoryChange={g.setCategory}
            onToneChange={g.setTone}
            onBatchSizeChange={g.setBatchSize}
            onKeywordChange={g.handleKeywordChange}
            onAlliterationToggle={g.toggleAlliteration}
            onGenerate={() => g.runGenerate()}
          />

          <ResultsSection
            names={g.results}
            batchKey={g.batchKey}
            headingLabel={headingLabel}
            savedNameSet={g.savedNameSet}
            copiedId={g.copiedId}
            isRemixed={Boolean(g.remixedFrom)}
            onCopy={g.copySingle}
            onCopyAll={() => g.copyList(g.results, 'team names')}
            onToggleSave={g.toggleSave}
            onTogglePin={g.togglePin}
            onRerollOne={g.rerollOne}
            onRemix={g.remixName}
            onExitRemix={() => g.runGenerate(undefined, false)}
          />

          <HistoryBar history={g.history} onRestore={g.restoreBatch} />
        </div>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>{APP_CONFIG.appName} — Runs 100% locally in your browser. No tracking, no sign-in.</span>
          <span>Press Space anytime to roll a fresh batch.</span>
        </div>
      </footer>

      <ShortlistDrawer
        open={shortlistOpen}
        items={g.savedNames}
        maxItems={APP_CONFIG.maxSavedNames}
        copiedId={g.copiedId}
        onClose={() => setShortlistOpen(false)}
        onCopy={g.copySingle}
        onCopyAll={() => g.copyList(g.savedNames, 'saved names')}
        onRemove={g.removeSaved}
        onVote={g.voteSaved}
        onUpdateNote={g.updateSavedNote}
        onExport={g.exportShortlist}
        onClearAll={g.clearSaved}
      />

      <Toast toast={g.toast} />
    </div>
  );
}

export default App;
