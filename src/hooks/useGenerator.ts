import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { APP_CONFIG } from '../config/env';
import { copyToClipboard, downloadTextFile } from '../lib/clipboard';
import {
  generateRemixNames,
  generateSingleReplacement,
  generateTeamNames,
} from '../lib/nameEngine';
import {
  loadHistory,
  loadSavedNames,
  persistHistory,
  persistSavedNames,
} from '../lib/storage';
import { validateKeyword } from '../lib/validation';
import type {
  BatchSize,
  CategorySelection,
  GeneratedName,
  GeneratorOptions,
  HistoryBatch,
  SavedTeamName,
  ThemeSelection,
  ToneId,
} from '../types/generator';
import type { ToastMessage } from '../components/Toast';

function readInitialOptionsFromUrl(): GeneratorOptions {
  const defaults: GeneratorOptions = {
    theme: APP_CONFIG.defaultTheme,
    category: APP_CONFIG.defaultCategory,
    tone: 'clever',
    batchSize: APP_CONFIG.defaultBatchSize,
    keyword: '',
    alliteration: false,
  };

  if (typeof window === 'undefined') return defaults;

  const params = new URLSearchParams(window.location.search);
  const theme = params.get('theme');
  const category = params.get('category');
  const tone = params.get('tone');
  const keyword = params.get('q') ?? '';
  const allit = params.get('allit') === '1';

  const validatedKeyword = validateKeyword(keyword);

  return {
    theme:
      theme === 'tech' || theme === 'space' || theme === 'food' || theme === 'mix'
        ? theme
        : defaults.theme,
    category:
      category === 'hackathon' || category === 'sports' || category === 'both'
        ? category
        : defaults.category,
    tone: tone === 'clever' || tone === 'bold' || tone === 'punchy' ? tone : defaults.tone,
    batchSize: defaults.batchSize,
    keyword: validatedKeyword.valid ? validatedKeyword.sanitized : '',
    alliteration: allit,
  };
}

export function useGenerator() {
  const initialOptions = useMemo(() => readInitialOptionsFromUrl(), []);
  const [options, setOptions] = useState<GeneratorOptions>(initialOptions);
  const [keywordDraft, setKeywordDraft] = useState<string>(initialOptions.keyword);
  const [keywordError, setKeywordError] = useState<string | null>(null);

  const [results, setResults] = useState<GeneratedName[]>(() =>
    generateTeamNames(initialOptions),
  );
  const [batchKey, setBatchKey] = useState<number>(1);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [remixedFrom, setRemixedFrom] = useState<string | null>(null);

  const initialStorage = useMemo(() => loadSavedNames(), []);
  const [savedNames, setSavedNames] = useState<SavedTeamName[]>(initialStorage.data);
  const [storageError, setStorageError] = useState<string | null>(initialStorage.error);
  const [history, setHistory] = useState<HistoryBatch[]>(() => loadHistory());

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const showToast = useCallback((text: string, tone: 'default' | 'error' = 'default') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const pushHistory = useCallback((nextNames: GeneratedName[], opts: GeneratorOptions) => {
    if (nextNames.length === 0) return;
    const batch: HistoryBatch = {
      id: `hb_${Date.now().toString(36)}`,
      createdAt: Date.now(),
      options: {
        theme: opts.theme,
        category: opts.category,
        tone: opts.tone,
        keyword: opts.keyword,
      },
      names: nextNames,
    };
    setHistory((prev) => {
      const updated = [batch, ...prev].slice(0, 10);
      persistHistory(updated);
      return updated;
    });
  }, []);

  const triggerSpin = useCallback(() => {
    setIsSpinning(true);
    window.setTimeout(() => setIsSpinning(false), 450);
  }, []);

  const runGenerate = useCallback(
    (override?: Partial<GeneratorOptions>, keepPinned = true) => {
      const nextOpts: GeneratorOptions = { ...options, ...override };
      const check = validateKeyword(nextOpts.keyword);
      if (!check.valid) {
        setKeywordError(check.error);
        return;
      }

      const pinned = keepPinned ? results.filter((item) => item.pinned) : [];
      const pinnedLimited = pinned.slice(0, nextOpts.batchSize);
      const needed = Math.max(0, nextOpts.batchSize - pinnedLimited.length);

      const excludeNames = [
        ...results.map((r) => r.name),
      ];

      const fresh =
        needed > 0
          ? generateTeamNames(
              { ...nextOpts, keyword: check.sanitized, batchSize: (needed as BatchSize) },
              excludeNames,
            )
          : [];

      const combined = [...pinnedLimited, ...fresh];
      setResults(combined);
      setBatchKey((k) => k + 1);
      setRemixedFrom(null);
      triggerSpin();
      pushHistory(combined, nextOpts);
    },
    [options, pushHistory, results, triggerSpin],
  );

  const setTheme = useCallback(
    (theme: ThemeSelection) => {
      setOptions((prev) => ({ ...prev, theme }));
      runGenerate({ theme }, false);
    },
    [runGenerate],
  );

  const setCategory = useCallback(
    (category: CategorySelection) => {
      setOptions((prev) => ({ ...prev, category }));
      runGenerate({ category }, false);
    },
    [runGenerate],
  );

  const setTone = useCallback(
    (tone: ToneId) => {
      setOptions((prev) => ({ ...prev, tone }));
      runGenerate({ tone }, false);
    },
    [runGenerate],
  );

  const setBatchSize = useCallback(
    (batchSize: BatchSize) => {
      setOptions((prev) => ({ ...prev, batchSize }));
      runGenerate({ batchSize }, true);
    },
    [runGenerate],
  );

  const handleKeywordChange = useCallback((raw: string) => {
    setKeywordDraft(raw);
    const result = validateKeyword(raw);
    setKeywordError(result.error);
    if (result.valid) {
      setOptions((prev) => ({ ...prev, keyword: result.sanitized }));
    }
  }, []);

  const toggleAlliteration = useCallback(() => {
    const next = !options.alliteration;
    setOptions((prev) => ({ ...prev, alliteration: next }));
    runGenerate({ alliteration: next }, true);
  }, [options.alliteration, runGenerate]);

  const togglePin = useCallback((id: string) => {
    setResults((prev) =>
      prev.map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item)),
    );
  }, []);

  const rerollOne = useCallback(
    (id: string) => {
      const existing = results.map((r) => r.name);
      const replacement = generateSingleReplacement(options, existing);
      setResults((prev) => prev.map((item) => (item.id === id ? replacement : item)));
    },
    [options, results],
  );

  const remixName = useCallback(
    (source: GeneratedName) => {
      const count = options.batchSize === 1 ? 3 : Math.min(options.batchSize, 6);
      const variations = generateRemixNames(
        source,
        count,
        results.map((r) => r.name),
      );
      setResults(variations);
      setRemixedFrom(source.name);
      setBatchKey((k) => k + 1);
      showToast(`Remixed ideas from “${source.name}”`);
    },
    [options.batchSize, results, showToast],
  );

  const restoreBatch = useCallback(
    (batch: HistoryBatch) => {
      setResults(batch.names);
      setRemixedFrom(null);
      setBatchKey((k) => k + 1);
      showToast('Restored previous roll');
    },
    [showToast],
  );

  const savedNameSet = useMemo(
    () => new Set(savedNames.map((n) => n.name.toLowerCase())),
    [savedNames],
  );

  const updateSavedList = useCallback((updater: (prev: SavedTeamName[]) => SavedTeamName[]) => {
    setSavedNames((prev) => {
      const next = updater(prev);
      const err = persistSavedNames(next);
      setStorageError(err);
      return next;
    });
  }, []);

  const toggleSave = useCallback(
    (item: GeneratedName) => {
      const key = item.name.toLowerCase();
      if (savedNameSet.has(key)) {
        updateSavedList((prev) => prev.filter((n) => n.name.toLowerCase() !== key));
        showToast(`Removed “${item.name}”`);
        return;
      }

      if (savedNames.length >= APP_CONFIG.maxSavedNames) {
        showToast(`Shortlist limit (${APP_CONFIG.maxSavedNames}) reached`, 'error');
        return;
      }

      const entry: SavedTeamName = {
        ...item,
        votes: 1,
        note: '',
      };
      updateSavedList((prev) => [entry, ...prev]);
      showToast(`Saved “${item.name}”`);
    },
    [savedNameSet, savedNames.length, showToast, updateSavedList],
  );

  const removeSaved = useCallback(
    (id: string) => {
      updateSavedList((prev) => prev.filter((item) => item.id !== id));
    },
    [updateSavedList],
  );

  const voteSaved = useCallback(
    (id: string) => {
      updateSavedList((prev) =>
        prev.map((item) => (item.id === id ? { ...item, votes: item.votes + 1 } : item)),
      );
    },
    [updateSavedList],
  );

  const updateSavedNote = useCallback(
    (id: string, note: string) => {
      updateSavedList((prev) =>
        prev.map((item) => (item.id === id ? { ...item, note } : item)),
      );
    },
    [updateSavedList],
  );

  const clearSaved = useCallback(() => {
    updateSavedList(() => []);
    showToast('Shortlist cleared');
  }, [showToast, updateSavedList]);

  const copySingle = useCallback(
    async (item: GeneratedName) => {
      const ok = await copyToClipboard(item.name);
      if (ok) {
        setCopiedId(item.id);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1600);
        showToast(`Copied “${item.name}”`);
      } else {
        showToast('Clipboard access blocked — select and copy manually', 'error');
      }
    },
    [showToast],
  );

  const copyList = useCallback(
    async (items: Array<{ name: string }>, label: string) => {
      const ok = await copyToClipboard(items.map((i) => i.name).join('\n'));
      if (ok) {
        showToast(`Copied ${items.length} ${label}`);
      } else {
        showToast('Clipboard access blocked', 'error');
      }
    },
    [showToast],
  );

  const exportShortlist = useCallback(
    (format: 'txt' | 'csv' | 'json') => {
      if (savedNames.length === 0) return;

      const sorted = [...savedNames].sort((a, b) => b.votes - a.votes);
      if (format === 'txt') {
        const body = sorted.map((n) => `${n.name} (${n.theme}/${n.category}) — ${n.votes} votes`).join('\n');
        downloadTextFile('team-name-shortlist.txt', body, 'text/plain;charset=utf-8');
      } else if (format === 'csv') {
        const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;
        const rows = [
          'Name,Theme,Category,Votes,Tagline,Note',
          ...sorted.map((n) =>
            [n.name, n.theme, n.category, String(n.votes), n.tagline, n.note]
              .map(escapeCsv)
              .join(','),
          ),
        ];
        downloadTextFile('team-name-shortlist.csv', rows.join('\n'), 'text/csv;charset=utf-8');
      } else {
        const payload = sorted.map(({ name, theme, category, tone, tagline, votes, note }) => ({
          name,
          theme,
          category,
          tone,
          tagline,
          votes,
          note,
        }));
        downloadTextFile(
          'team-name-shortlist.json',
          JSON.stringify(payload, null, 2),
          'application/json;charset=utf-8',
        );
      }
      showToast(`Exported shortlist as ${format.toUpperCase()}`);
    },
    [savedNames, showToast],
  );

  const shareSetupLink = useCallback(async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('theme', options.theme);
    url.searchParams.set('category', options.category);
    url.searchParams.set('tone', options.tone);
    if (options.keyword) {
      url.searchParams.set('q', options.keyword);
    } else {
      url.searchParams.delete('q');
    }
    if (options.alliteration) {
      url.searchParams.set('allit', '1');
    } else {
      url.searchParams.delete('allit');
    }

    const ok = await copyToClipboard(url.toString());
    if (ok) {
      showToast('Shareable link copied to clipboard');
    } else {
      showToast('Could not copy link', 'error');
    }
  }, [options, showToast]);

  return {
    options,
    keywordDraft,
    keywordError,
    results,
    batchKey,
    isSpinning,
    remixedFrom,
    savedNames,
    savedNameSet,
    storageError,
    dismissStorageError: () => setStorageError(null),
    history,
    copiedId,
    toast,
    setTheme,
    setCategory,
    setTone,
    setBatchSize,
    handleKeywordChange,
    toggleAlliteration,
    runGenerate,
    togglePin,
    rerollOne,
    remixName,
    restoreBatch,
    toggleSave,
    removeSaved,
    voteSaved,
    updateSavedNote,
    clearSaved,
    copySingle,
    copyList,
    exportShortlist,
    shareSetupLink,
  };
}
