import {
  ALL_CATEGORIES,
  ALL_THEMES,
  KEYWORD_TEMPLATES,
  WORD_BANKS,
} from '../data/wordBanks';
import type {
  CategoryId,
  GeneratedName,
  GeneratorOptions,
  ThemeId,
  ToneId,
} from '../types/generator';
import { titleCaseWord } from './validation';

function pickRandom<T>(items: T[], rng: () => number): T {
  return items[Math.floor(rng() * items.length)];
}

function createId(rng: () => number): string {
  const rand = Math.floor(rng() * 1_000_000)
    .toString(36)
    .padStart(4, '0');
  return `nm_${Date.now().toString(36)}_${rand}`;
}

function resolveTheme(selection: GeneratorOptions['theme'], rng: () => number): ThemeId {
  return selection === 'mix' ? pickRandom(ALL_THEMES, rng) : selection;
}

function resolveCategory(selection: GeneratorOptions['category'], rng: () => number): CategoryId {
  return selection === 'both' ? pickRandom(ALL_CATEGORIES, rng) : selection;
}

function buildAlliterativePair(
  theme: ThemeId,
  category: CategoryId,
  tone: ToneId,
  rng: () => number,
): string | null {
  const bank = WORD_BANKS[theme];
  const adjectives = bank.adjectives[tone];
  const nouns = bank.nouns[category];

  const candidates: string[] = [];
  for (const adj of adjectives) {
    const first = adj[0]?.toLowerCase();
    for (const noun of nouns) {
      if (noun[0]?.toLowerCase() === first) {
        candidates.push(`${adj} ${noun}`);
      }
    }
  }

  if (candidates.length === 0) return null;
  return pickRandom(candidates, rng);
}

function buildCrossThemeMashup(category: CategoryId, tone: ToneId, rng: () => number): {
  name: string;
  primaryTheme: ThemeId;
} {
  const themeA = pickRandom(ALL_THEMES, rng);
  const others = ALL_THEMES.filter((t) => t !== themeA);
  const themeB = pickRandom(others, rng);
  const adj = pickRandom(WORD_BANKS[themeA].adjectives[tone], rng);
  const noun = pickRandom(WORD_BANKS[themeB].nouns[category], rng);
  return {
    name: `${adj} ${noun}`,
    primaryTheme: themeA,
  };
}

function buildProceduralName(
  theme: ThemeId,
  category: CategoryId,
  tone: ToneId,
  keyword: string,
  alliteration: boolean,
  rng: () => number,
): string {
  const bank = WORD_BANKS[theme];

  if (keyword) {
    const formatted = titleCaseWord(keyword);
    const roll = rng();
    if (roll < 0.48) {
      const tpl = pickRandom(KEYWORD_TEMPLATES[category][tone], rng);
      return tpl.replace('{K}', formatted);
    }
    if (roll < 0.78) {
      const adj = pickRandom(bank.adjectives[tone], rng);
      return `${adj} ${formatted}`;
    }
    const noun = pickRandom(bank.nouns[category], rng);
    return `${formatted} ${noun}`;
  }

  if (alliteration) {
    const pair = buildAlliterativePair(theme, category, tone, rng);
    if (pair && rng() < 0.8) {
      return pair;
    }
  }

  const roll = rng();
  const curatedPool = bank.curated[category][tone];

  // Weighted variety across curated gems, adjective+noun, and prefix compounds
  if (roll < 0.42 && curatedPool.length > 0) {
    return pickRandom(curatedPool, rng);
  }

  if (roll < 0.56 && tone === 'punchy') {
    return pickRandom(bank.punchySingle[category], rng);
  }

  if (roll < 0.84) {
    const adj = pickRandom(bank.adjectives[tone], rng);
    const noun = pickRandom(bank.nouns[category], rng);
    return `${adj} ${noun}`;
  }

  const prefix = pickRandom(bank.prefixes, rng);
  const noun = pickRandom(bank.nouns[category], rng);
  return `${prefix} ${noun}`;
}

function buildTagline(
  theme: ThemeId,
  category: CategoryId,
  rng: () => number,
  usedTaglines?: Set<string>,
): string {
  const pool = WORD_BANKS[theme].taglines[category];
  if (!usedTaglines) return pickRandom(pool, rng);
  const available = pool.filter((t) => !usedTaglines.has(t));
  const chosen = pickRandom(available.length > 0 ? available : pool, rng);
  usedTaglines.add(chosen);
  return chosen;
}

export function generateTeamNames(
  options: GeneratorOptions,
  existingNames: string[] = [],
  rng: () => number = Math.random,
): GeneratedName[] {
  const results: GeneratedName[] = [];
  const used = new Set(existingNames.map((n) => n.toLowerCase()));
  const usedTaglines = new Set<string>();
  const cleanKeyword = options.keyword.trim();

  const maxAttempts = options.batchSize * 18;
  let attempts = 0;

  while (results.length < options.batchSize && attempts < maxAttempts) {
    attempts += 1;

    const category = resolveCategory(options.category, rng);
    let theme = resolveTheme(options.theme, rng);
    let candidate: string;

    if (options.theme === 'mix' && !cleanKeyword && rng() < 0.42) {
      const mash = buildCrossThemeMashup(category, options.tone, rng);
      theme = mash.primaryTheme;
      candidate = mash.name;
    } else {
      candidate = buildProceduralName(
        theme,
        category,
        options.tone,
        cleanKeyword,
        options.alliteration,
        rng,
      );
    }

    const normalized = candidate.toLowerCase();
    if (used.has(normalized)) continue;

    used.add(normalized);
    results.push({
      id: createId(rng),
      name: candidate,
      theme,
      category,
      tone: options.tone,
      tagline: buildTagline(theme, category, rng, usedTaglines),
      createdAt: Date.now(),
    });
  }

  return results;
}

export function generateSingleReplacement(
  options: GeneratorOptions,
  excludeNames: string[],
  rng: () => number = Math.random,
): GeneratedName {
  const batch = generateTeamNames({ ...options, batchSize: 1 }, excludeNames, rng);
  if (batch.length > 0) return batch[0];

  const fallbackTheme = resolveTheme(options.theme, rng);
  const fallbackCategory = resolveCategory(options.category, rng);
  return {
    id: createId(rng),
    name: `${titleCaseWord(options.keyword || 'Wildcard')} ${pickRandom(WORD_BANKS[fallbackTheme].nouns[fallbackCategory], rng)}`,
    theme: fallbackTheme,
    category: fallbackCategory,
    tone: options.tone,
    tagline: buildTagline(fallbackTheme, fallbackCategory, rng),
    createdAt: Date.now(),
  };
}

export function generateRemixNames(
  source: GeneratedName,
  count: number = 3,
  excludeNames: string[] = [],
  rng: () => number = Math.random,
): GeneratedName[] {
  const words = source.name
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !['the', 'and', 'for', 'not'].includes(w.toLowerCase()));

  const anchor = words.length > 0 ? pickRandom(words, rng) : '';
  return generateTeamNames(
    {
      theme: source.theme,
      category: source.category,
      tone: source.tone,
      batchSize: (count === 1 || count === 3 || count === 6 || count === 9 ? count : 3),
      keyword: anchor,
      alliteration: false,
    },
    [source.name, ...excludeNames],
    rng,
  );
}
