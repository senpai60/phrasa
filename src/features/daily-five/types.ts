import { WordEntry } from '../word-pool';

export interface ArchivedDay {
  dateKey: string;
  words: WordEntry[];
  usedIds: string[];
  notes: Record<string, string>;
  committedAt: string;
}

export interface DailyProgress {
  dateKey: string;
  shuffleSalt: number;
  draftIds: string[];
  committed: boolean;
  committedWords: WordEntry[];
  usedIds: string[];
  notes: Record<string, string>;
}

export type ThemeMode = 'paper' | 'ink';
export type PoolSizeOption = 8 | 12 | 16;

export interface PersistedAppState {
  theme: ThemeMode;
  poolSize: PoolSizeOption;
  customWords: WordEntry[];
  daily: DailyProgress;
  archive: ArchivedDay[];
}

export const REQUIRED_WORD_COUNT = 5;
