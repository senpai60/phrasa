import { readDB, writeDB } from "../db/jsonDB";

function getTodayDate(): string {
  return new Date().toLocaleDateString("en-CA"); // local YYYY-MM-DD
}

function entryDailyWords(words: string[]): SavedDailyResult {
  const uniqueWords = Array.from(
    new Set(words.map((word) => word.trim()).filter(Boolean)),
  );

  if (uniqueWords.length !== 5)
    return {
      ok: false,
      reason: `no valid words provided the expected word count should be 5`,
    };

  const db = readDB();
  const today = getTodayDate();

  const existing = db.dailyWordEntry.find((entry) => entry.date === today);

  if (existing) {
    return {
      ok: false,
      reason: "Today's 5 words are already locked.",
    };
  }

  const newEntry: DailyWordEntry = { date: today, wordIDS: uniqueWords };
  db.dailyWordEntry.push(newEntry);
  writeDB(db);

  return { ok: true, entry: newEntry };
}

function displayRandomWords(): DisplayRandomWordsResult {
  const db = readDB();
  const uniqueWords = getUniqueRandomWords(
    db.words,
    db.dailyWordEntry,
    db.preferences.dailyRandomPoolSize,
  );
  return { ok: true, words: uniqueWords };
}

function getUniqueRandomWords(
  bigWords: Word[],
  savedWords: DailyWordEntry[],
  count: number,
): Word[] {
  const savedSet = new Set(savedWords.flatMap((e) => e.wordIDS));
  const pickedSet = new Set();
  const result: Word[] = [];

  const n = bigWords.length;
  if (n === 0 || count <= 0) return result;

  const maxAttempts = count * 10;
  let attempts = 0;

  while (result.length < count && attempts < maxAttempts) {
    attempts++;
    const randomIndex = Math.floor(Math.random() * n);
    const word = bigWords[randomIndex];
    if (!savedSet.has(word.id) && !pickedSet.has(word.id)) {
      pickedSet.add(word.id);
      result.push(word);
    }
  }

  return result;
}

function getTodaysWords(): TodaysWordsResult {
  const db = readDB();
  const today = getTodayDate();
  const entry = db.dailyWordEntry.find((e) => e.date === today);

  if (entry) {
    const words = db.words.filter((w) => entry.wordIDS.includes(w.id));
    return { ok: true, locked: true, words };
  }

  return { ok: true, locked: false, words: displayRandomWords().words };
}

function getWordDataById(id: string): Word {
  const db = readDB();
  const wordData = db.words.find((w) => w.id === id);
  if (!wordData) {
    throw new Error(`Word not found for id: ${id}`);
  }
  return wordData;
}

export const WordService = {
  entryDailyWords,
  displayRandomWords,
  getTodaysWords,
  getWordDataById,
};
