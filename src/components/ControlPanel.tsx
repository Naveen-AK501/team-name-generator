import {
  Cpu,
  Rocket,
  UtensilsCrossed,
  Shuffle,
  Code2,
  Trophy,
  Sparkles,
  Flame,
  Zap,
  X,
  RefreshCw,
} from 'lucide-react';
import { THEME_META } from '../data/wordBanks';
import type {
  BatchSize,
  CategorySelection,
  GeneratorOptions,
  ThemeSelection,
  ToneId,
} from '../types/generator';

interface ControlPanelProps {
  options: GeneratorOptions;
  keywordDraft: string;
  keywordError: string | null;
  isSpinning: boolean;
  onThemeChange: (theme: ThemeSelection) => void;
  onCategoryChange: (category: CategorySelection) => void;
  onToneChange: (tone: ToneId) => void;
  onBatchSizeChange: (size: BatchSize) => void;
  onKeywordChange: (value: string) => void;
  onAlliterationToggle: () => void;
  onGenerate: () => void;
}

const THEME_ICONS: Record<ThemeSelection, typeof Cpu> = {
  tech: Cpu,
  space: Rocket,
  food: UtensilsCrossed,
  mix: Shuffle,
};

const CATEGORIES: Array<{ id: CategorySelection; label: string; icon?: typeof Code2 }> = [
  { id: 'hackathon', label: 'Hackathon', icon: Code2 },
  { id: 'sports', label: 'Sports', icon: Trophy },
  { id: 'both', label: 'Both' },
];

const TONES: Array<{ id: ToneId; label: string; icon: typeof Sparkles }> = [
  { id: 'clever', label: 'Clever', icon: Sparkles },
  { id: 'bold', label: 'Bold', icon: Flame },
  { id: 'punchy', label: 'Short', icon: Zap },
];

const BATCH_SIZES: BatchSize[] = [1, 3, 6, 9];

export function ControlPanel({
  options,
  keywordDraft,
  keywordError,
  isSpinning,
  onThemeChange,
  onCategoryChange,
  onToneChange,
  onBatchSizeChange,
  onKeywordChange,
  onAlliterationToggle,
  onGenerate,
}: ControlPanelProps) {
  return (
    <section className="control-panel" aria-label="Team name generator controls">
      <div role="radiogroup" aria-labelledby="theme-label">
        <span id="theme-label" className="control-group-label">
          Pick a theme
        </span>
        <div className="theme-grid">
          {THEME_META.map((theme) => {
            const Icon = THEME_ICONS[theme.id];
            const isActive = options.theme === theme.id;
            return (
              <button
                key={theme.id}
                id={`theme-${theme.id}-btn`}
                type="button"
                role="radio"
                aria-checked={isActive}
                className={`theme-option ${isActive ? 'is-active' : ''}`}
                onClick={() => onThemeChange(theme.id)}
              >
                <span className="theme-option-top">
                  <span className="theme-icon-wrap" aria-hidden="true">
                    <Icon size={17} strokeWidth={2.1} />
                  </span>
                </span>
                <span>
                  <span className="theme-title">{theme.label}</span>
                  <span className="theme-desc">{theme.description}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="controls-row">
        <div>
          <span id="category-label" className="control-group-label">
            Event type
          </span>
          <div className="segmented" role="radiogroup" aria-labelledby="category-label">
            {CATEGORIES.map(({ id, label, icon: Icon }) => {
              const isActive = options.category === id;
              return (
                <button
                  key={id}
                  id={`category-${id}-btn`}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  className={`segment-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => onCategoryChange(id)}
                >
                  {Icon ? <Icon size={14} aria-hidden="true" /> : null}
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span id="tone-label" className="control-group-label">
            Tone &amp; style
          </span>
          <div className="segmented" role="radiogroup" aria-labelledby="tone-label">
            {TONES.map(({ id, label, icon: Icon }) => {
              const isActive = options.tone === id;
              return (
                <button
                  key={id}
                  id={`tone-${id}-btn`}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  className={`segment-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => onToneChange(id)}
                >
                  <Icon size={14} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="options-row">
        <div className="keyword-field">
          <label htmlFor="keyword-input" className="control-group-label">
            Custom word (optional)
          </label>
          <div className="keyword-input-wrap">
            <input
              id="keyword-input"
              type="text"
              className={`keyword-input ${keywordError ? 'is-invalid' : ''}`}
              placeholder="e.g. Pixel, Mumbai, Falcons"
              value={keywordDraft}
              onChange={(e) => onKeywordChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !keywordError) {
                  e.preventDefault();
                  onGenerate();
                }
              }}
              aria-invalid={Boolean(keywordError)}
              aria-describedby={keywordError ? 'keyword-error-msg' : undefined}
              autoComplete="off"
              spellCheck={false}
            />
            {keywordDraft && (
              <button
                type="button"
                id="keyword-clear-btn"
                className="keyword-clear"
                onClick={() => onKeywordChange('')}
                aria-label="Clear custom word"
              >
                <X size={15} />
              </button>
            )}
          </div>
          {keywordError && (
            <p id="keyword-error-msg" className="field-error" role="alert">
              {keywordError}
            </p>
          )}
        </div>

        <div className="batch-field">
          <span id="batch-label" className="control-group-label">
            Count
          </span>
          <div className="batch-pills" role="radiogroup" aria-labelledby="batch-label">
            {BATCH_SIZES.map((size) => (
              <button
                key={size}
                id={`batch-${size}-btn`}
                type="button"
                role="radio"
                aria-checked={options.batchSize === size}
                className={`batch-pill ${options.batchSize === size ? 'is-active' : ''}`}
                onClick={() => onBatchSizeChange(size)}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="control-group-label" aria-hidden="true">
            Style tweak
          </span>
          <button
            type="button"
            id="alliteration-toggle-btn"
            className={`toggle-chip ${options.alliteration ? 'is-active' : ''}`}
            onClick={onAlliterationToggle}
            aria-pressed={options.alliteration}
            title="Prefer names where words share the same starting letter"
          >
            Alliteration
          </button>
        </div>

        <button
          type="button"
          id="generate-names-btn"
          className="generate-btn"
          onClick={onGenerate}
          disabled={Boolean(keywordError)}
        >
          <RefreshCw size={16} className={isSpinning ? 'is-spinning' : ''} aria-hidden="true" />
          <span>Generate</span>
          <kbd className="kbd-hint">Space</kbd>
        </button>
      </div>
    </section>
  );
}
