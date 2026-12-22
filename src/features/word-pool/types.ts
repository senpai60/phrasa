export type WordCategory = 'Literary' | 'Sharp' | 'Calm' | 'Abstract';

export type WordCategoryFilter = 'All' | WordCategory;

export interface WordEntry {
  id: string;
  word: string;
  phonetic: string;
  partOfSpeech: string;
  definition: string;
  example: string;
  nuance: string;
  category: WordCategory;
  isCustom?: boolean;
}
