import type { HistoryBatch, SavedTeamName } from '../types/generator';

const SAVED_KEY = 'callsign:saved-names:v1';
const HISTORY_KEY = 'callsign:history:v1';

export interface StorageReadResult<T> {
  data: T;
  error: string | null;
}

function isStorageAvailable(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    const probe = '__callsign_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

export function loadSavedNames(): StorageReadResult<SavedTeamName[]> {
  if (!isStorageAvailable()) {
    return { data: [], error: 'Browser storage is unavailable; favorites will reset on reload.' };
  }
  try {
    const raw = window.localStorage.getItem(SAVED_KEY);
    if (!raw) return { data: [], error: null };
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { data: [], error: null };
    const safe = parsed.filter(
      (item): item is SavedTeamName =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.theme === 'string' &&
        typeof item.category === 'string',
    );
    return { data: safe, error: null };
  } catch {
    return { data: [], error: 'Could not read saved names from browser storage.' };
  }
}

export function persistSavedNames(names: SavedTeamName[]): string | null {
  if (!isStorageAvailable()) {
    return 'Browser storage is unavailable; changes will not persist.';
  }
  try {
    window.localStorage.setItem(SAVED_KEY, JSON.stringify(names));
    return null;
  } catch {
    return 'Storage quota exceeded; remove a few saved names to free space.';
  }
}

export function loadHistory(): HistoryBatch[] {
  if (!isStorageAvailable()) return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 10) : [];
  } catch {
    return [];
  }
}

export function persistHistory(history: HistoryBatch[]): void {
  if (!isStorageAvailable()) return;
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 10)));
  } catch {
    // Non-fatal: history is a convenience feature
  }
}
