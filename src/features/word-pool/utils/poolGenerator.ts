import { WordEntry } from '../types';
import { LEXICON } from '../data/lexicon';

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createRng(seed: number): () => number {
  let state = seed || 1;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(items: T[], seed: number): T[] {
  const result = [...items];
  const rng = createRng(seed);
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function generateDailyPool(
  dateKey: string,
  poolSize: number,
  shuffleSalt: number,
  customWords: WordEntry[] = [],
  pinnedIds: string[] = []
): WordEntry[] {
  const allById = new Map<string, WordEntry>();
  for (const w of [...customWords, ...LEXICON]) {
    allById.set(w.id, w);
  }

  const pinned: WordEntry[] = [];
  const pinnedSet = new Set<string>();
  for (const id of pinnedIds) {
    const found = allById.get(id);
    if (found && !pinnedSet.has(id)) {
      pinned.push(found);
      pinnedSet.add(id);
    }
  }

  const remainingCandidates = [...customWords, ...LEXICON].filter(
    (entry) => !pinnedSet.has(entry.id)
  );

  // Deduplicate remaining just in case
  const uniqueRemaining: WordEntry[] = [];
  const seen = new Set<string>();
  for (const entry of remainingCandidates) {
    if (!seen.has(entry.id)) {
      uniqueRemaining.push(entry);
      seen.add(entry.id);
    }
  }

  const seed = hashString(`${dateKey}:v1:${shuffleSalt}`);
  const shuffled = seededShuffle(uniqueRemaining, seed);

  // Always keep custom words visible in the pool, then fill remaining slots
  const customRemaining = shuffled.filter((w) => w.isCustom);
  const lexiconRemaining = shuffled.filter((w) => !w.isCustom);

  const ordered = [...pinned, ...customRemaining, ...lexiconRemaining];
  const targetSize = Math.max(poolSize, pinned.length + customRemaining.length, 5);
  return ordered.slice(0, targetSize);
}
