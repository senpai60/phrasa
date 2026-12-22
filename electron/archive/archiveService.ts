import { readDB } from "../db/jsonDB";
interface ArchiveDay {
  date: string;
  words: Word[];
}

export function getArchive(): { ok: true; days: ArchiveDay[] } {
  const db = readDB();
  const wordMap = new Map(db.words.map((w) => [w.id, w]));

  const days: ArchiveDay[] = db.dailyWordEntry
    .map((entry) => ({
      date: entry.date,
      words: (entry.wordIDS ?? [])
        .map((id) => wordMap.get(id))
        .filter((w): w is Word => Boolean(w)),
    }))
    .sort((a, b) => b.date.localeCompare(a.date));

  return { ok: true, days };
}
