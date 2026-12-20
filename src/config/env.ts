import type { BatchSize, CategorySelection, ThemeSelection } from '../types/generator';

const VALID_THEMES: ThemeSelection[] = ['tech', 'space', 'food', 'mix'];
const VALID_CATEGORIES: CategorySelection[] = ['hackathon', 'sports', 'both'];
const VALID_BATCH_SIZES: BatchSize[] = [1, 3, 6, 9];

function parseTheme(value: string | undefined): ThemeSelection {
  if (value && VALID_THEMES.includes(value as ThemeSelection)) {
    return value as ThemeSelection;
  }
  return 'tech';
}

function parseCategory(value: string | undefined): CategorySelection {
  if (value && VALID_CATEGORIES.includes(value as CategorySelection)) {
    return value as CategorySelection;
  }
  return 'hackathon';
}

function parseBatchSize(value: string | undefined): BatchSize {
  const num = Number(value);
  if (VALID_BATCH_SIZES.includes(num as BatchSize)) {
    return num as BatchSize;
  }
  return 6;
}

function parsePositiveInt(value: string | undefined, fallback: number): number {
  const num = Number(value);
  if (Number.isFinite(num) && num >= 1 && num <= 500) {
    return Math.floor(num);
  }
  return fallback;
}

export const APP_CONFIG = {
  appName: (import.meta.env.VITE_APP_NAME || 'Callsign').trim(),
  defaultTheme: parseTheme(import.meta.env.VITE_DEFAULT_THEME),
  defaultCategory: parseCategory(import.meta.env.VITE_DEFAULT_CATEGORY),
  defaultBatchSize: parseBatchSize(import.meta.env.VITE_DEFAULT_BATCH_SIZE),
  maxSavedNames: parsePositiveInt(import.meta.env.VITE_MAX_SAVED_NAMES, 50),
  aiEndpoint: (import.meta.env.VITE_AI_API_ENDPOINT || '').trim(),
} as const;
