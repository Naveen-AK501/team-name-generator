export type ThemeId = 'tech' | 'space' | 'food';
export type ThemeSelection = ThemeId | 'mix';
export type CategoryId = 'hackathon' | 'sports';
export type CategorySelection = CategoryId | 'both';
export type ToneId = 'clever' | 'bold' | 'punchy';
export type BatchSize = 1 | 3 | 6 | 9;

export interface GeneratorOptions {
  theme: ThemeSelection;
  category: CategorySelection;
  tone: ToneId;
  batchSize: BatchSize;
  keyword: string;
  alliteration: boolean;
}

export interface GeneratedName {
  id: string;
  name: string;
  theme: ThemeId;
  category: CategoryId;
  tone: ToneId;
  tagline: string;
  createdAt: number;
  pinned?: boolean;
}

export interface SavedTeamName extends GeneratedName {
  votes: number;
  note: string;
}

export interface HistoryBatch {
  id: string;
  createdAt: number;
  options: Pick<GeneratorOptions, 'theme' | 'category' | 'tone' | 'keyword'>;
  names: GeneratedName[];
}

export interface ValidationResult {
  valid: boolean;
  sanitized: string;
  error: string | null;
}

export interface ThemeMeta {
  id: ThemeSelection;
  label: string;
  shortLabel: string;
  description: string;
  sample: string;
}
