import { describe, expect, it } from 'vitest';
import {
  generateRemixNames,
  generateSingleReplacement,
  generateTeamNames,
} from './nameEngine';
import type { GeneratorOptions } from '../types/generator';

function seededRng(seed = 42): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

describe('generateTeamNames', () => {
  it('generates requested batch size of unique names', () => {
    const options: GeneratorOptions = {
      theme: 'tech',
      category: 'hackathon',
      tone: 'clever',
      batchSize: 9,
      keyword: '',
      alliteration: false,
    };

    const batch = generateTeamNames(options, [], seededRng(101));
    expect(batch).toHaveLength(9);

    const uniqueNames = new Set(batch.map((b) => b.name.toLowerCase()));
    expect(uniqueNames.size).toBe(9);
    expect(batch.every((b) => b.theme === 'tech' && b.category === 'hackathon')).toBe(true);
    expect(batch.every((b) => b.tagline.length > 0)).toBe(true);
  });

  it('respects space and food theme selections', () => {
    const spaceBatch = generateTeamNames(
      {
        theme: 'space',
        category: 'sports',
        tone: 'bold',
        batchSize: 6,
        keyword: '',
        alliteration: false,
      },
      [],
      seededRng(7),
    );
    expect(spaceBatch.every((b) => b.theme === 'space' && b.category === 'sports')).toBe(true);

    const foodBatch = generateTeamNames(
      {
        theme: 'food',
        category: 'hackathon',
        tone: 'punchy',
        batchSize: 6,
        keyword: '',
        alliteration: false,
      },
      [],
      seededRng(11),
    );
    expect(foodBatch.every((b) => b.theme === 'food' && b.category === 'hackathon')).toBe(true);
  });

  it('weaves custom keyword into every generated name', () => {
    const batch = generateTeamNames(
      {
        theme: 'mix',
        category: 'both',
        tone: 'clever',
        batchSize: 6,
        keyword: 'Orion',
        alliteration: false,
      },
      [],
      seededRng(55),
    );

    expect(batch).toHaveLength(6);
    expect(batch.every((b) => b.name.toLowerCase().includes('orion'))).toBe(true);
  });

  it('excludes previously shown names when generating replacements', () => {
    const baseOpts: GeneratorOptions = {
      theme: 'food',
      category: 'sports',
      tone: 'clever',
      batchSize: 3,
      keyword: '',
      alliteration: false,
    };

    const first = generateTeamNames(baseOpts, [], seededRng(21));
    const replacement = generateSingleReplacement(
      baseOpts,
      first.map((f) => f.name),
      seededRng(99),
    );

    expect(first.some((f) => f.name.toLowerCase() === replacement.name.toLowerCase())).toBe(false);
  });

  it('generates remix variations from a source name', () => {
    const [source] = generateTeamNames(
      {
        theme: 'space',
        category: 'hackathon',
        tone: 'clever',
        batchSize: 1,
        keyword: 'Apollo',
        alliteration: false,
      },
      [],
      seededRng(12),
    );

    const remixes = generateRemixNames(source, 3, [], seededRng(34));
    expect(remixes).toHaveLength(3);
    expect(remixes.every((r) => r.name.toLowerCase() !== source.name.toLowerCase())).toBe(true);
  });
});
