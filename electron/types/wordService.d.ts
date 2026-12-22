type SavedDailyResult =
  | { ok: true; entry: DailyWordEntry }
  | { ok: false; reason: string };
type DisplayRandomWordsResult = { ok: true; words: Word[] };
type TodaysWordsResult =
  | { ok: true; locked: true; words: Word[] }
  | { ok: true; locked: false; words: Word[] };
