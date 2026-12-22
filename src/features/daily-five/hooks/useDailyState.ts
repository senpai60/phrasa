import { useCallback, useEffect, useMemo, useState } from "react";
import { getTodayKey } from "../../../shared";
import { WordEntry, generateDailyPool, WordCategory } from "../../word-pool";
import {
  ArchivedDay,
  DailyProgress,
  PersistedAppState,
  PoolSizeOption,
  REQUIRED_WORD_COUNT,
  ThemeMode,
} from "../types";

const STORAGE_KEY = "pharasa.state.v1";

function createFreshDaily(dateKey: string): DailyProgress {
  return {
    dateKey,
    shuffleSalt: 0,
    draftIds: [],
    committed: false,
    committedWords: [],
    usedIds: [],
    notes: {},
  };
}

function loadInitialState(): PersistedAppState {
  const todayKey = getTodayKey();
  const fallback: PersistedAppState = {
    theme: "paper",
    poolSize: 12,
    customWords: [],
    daily: createFreshDaily(todayKey),
    archive: [],
  };

  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedAppState>;

    const theme: ThemeMode = parsed.theme === "ink" ? "ink" : "paper";
    const poolSize: PoolSizeOption =
      parsed.poolSize === 8 || parsed.poolSize === 16 ? parsed.poolSize : 12;
    const customWords = Array.isArray(parsed.customWords)
      ? parsed.customWords
      : [];
    const archive = Array.isArray(parsed.archive) ? parsed.archive : [];

    // Roll over gracefully if a new calendar day has begun
    const daily =
      parsed.daily && parsed.daily.dateKey === todayKey
        ? {
            ...createFreshDaily(todayKey),
            ...parsed.daily,
          }
        : createFreshDaily(todayKey);

    return {
      theme,
      poolSize,
      customWords,
      daily,
      archive,
    };
  } catch {
    return fallback;
  }
}

export function useDailyState() {
  const [state, setState] = useState<PersistedAppState>(loadInitialState);

  const DIFFICULTY_TO_CATEGORY: Record<Word["difficulty"], WordCategory> = {
    easy: "Calm",
    medium: "Sharp",
    hard: "Literary",
  };

  function toWordEntry(word: Word) {
    return {
      id: word.id,
      word: word.word,
      phonetic: word.difficulty,
      partOfSpeech: word.category[0] ?? "word",
      definition: word.meaning,
      example: word.example,
      nuance: "",
      category: DIFFICULTY_TO_CATEGORY[word.difficulty],
    };
  }
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", state.theme);
  }, [state.theme]);

  const [pool, setPool] = useState<WordEntry[]>([]);

  useEffect(() => {
    window.WordsApi?.displayRandomWords().then((res) => {
      if (res.ok) {
        setPool(res.words.map(toWordEntry));
      }
    });
  }, [state.daily.shuffleSalt]);

  const selectedWords = useMemo(() => {
    const byId = new Map<string, WordEntry>();
    for (const word of pool) byId.set(word.id, word);
    for (const word of state.customWords) byId.set(word.id, word);
    return state.daily.draftIds
      .map((id) => byId.get(id))
      .filter((entry): entry is WordEntry => Boolean(entry));
  }, [pool, state.customWords, state.daily.draftIds]);

  const toggleDraftWord = useCallback((entry: WordEntry) => {
    setState((prev) => {
      if (prev.daily.committed) return prev;
      const exists = prev.daily.draftIds.includes(entry.id);
      if (exists) {
        return {
          ...prev,
          daily: {
            ...prev.daily,
            draftIds: prev.daily.draftIds.filter((id) => id !== entry.id),
          },
        };
      }
      if (prev.daily.draftIds.length >= REQUIRED_WORD_COUNT) {
        return prev;
      }
      return {
        ...prev,
        daily: {
          ...prev.daily,
          draftIds: [...prev.daily.draftIds, entry.id],
        },
      };
    });
  }, []);

  const clearDraft = useCallback(() => {
    setState((prev) => ({
      ...prev,
      daily: {
        ...prev.daily,
        draftIds: [],
      },
    }));
  }, []);

  const shufflePool = useCallback(() => {
    setState((prev) => ({
      ...prev,
      daily: {
        ...prev.daily,
        shuffleSalt: prev.daily.shuffleSalt + 1,
      },
    }));
  }, []);

  const commitDailyFive = useCallback(() => {
    setState((prev) => {
      if (prev.daily.draftIds.length !== REQUIRED_WORD_COUNT) return prev;

      const currentPool = generateDailyPool(
        prev.daily.dateKey,
        prev.poolSize,
        prev.daily.shuffleSalt,
        prev.customWords,
        prev.daily.draftIds,
      );
      const byId = new Map<string, WordEntry>();
      for (const word of currentPool) byId.set(word.id, word);
      for (const word of prev.customWords) byId.set(word.id, word);

      const committedWords = prev.daily.draftIds
        .map((id) => byId.get(id))
        .filter((entry): entry is WordEntry => Boolean(entry));

      if (committedWords.length !== REQUIRED_WORD_COUNT) return prev;

      const entry: ArchivedDay = {
        dateKey: prev.daily.dateKey,
        words: committedWords,
        usedIds: prev.daily.usedIds.filter((id) =>
          prev.daily.draftIds.includes(id),
        ),
        notes: prev.daily.notes,
        committedAt: new Date().toISOString(),
      };

      const filteredArchive = prev.archive.filter(
        (d) => d.dateKey !== prev.daily.dateKey,
      );
      const nextArchive = [entry, ...filteredArchive].sort((a, b) =>
        b.dateKey.localeCompare(a.dateKey),
      );

      return {
        ...prev,
        daily: {
          ...prev.daily,
          committed: true,
          committedWords,
          usedIds: entry.usedIds,
        },
        archive: nextArchive,
      };
    });
  }, []);

  const reopenSelection = useCallback(() => {
    setState((prev) => ({
      ...prev,
      daily: {
        ...prev.daily,
        committed: false,
        draftIds:
          prev.daily.committedWords.length === REQUIRED_WORD_COUNT
            ? prev.daily.committedWords.map((w) => w.id)
            : prev.daily.draftIds,
      },
    }));
  }, []);

  const toggleUsedWord = useCallback((wordId: string) => {
    setState((prev) => {
      const exists = prev.daily.usedIds.includes(wordId);
      const nextUsedIds = exists
        ? prev.daily.usedIds.filter((id) => id !== wordId)
        : [...prev.daily.usedIds, wordId];

      const nextArchive = prev.archive.map((day) =>
        day.dateKey === prev.daily.dateKey
          ? { ...day, usedIds: nextUsedIds }
          : day,
      );

      return {
        ...prev,
        daily: {
          ...prev.daily,
          usedIds: nextUsedIds,
        },
        archive: nextArchive,
      };
    });
  }, []);

  const updateWordNote = useCallback((wordId: string, note: string) => {
    setState((prev) => {
      const nextNotes = { ...prev.daily.notes, [wordId]: note };
      const nextArchive = prev.archive.map((day) =>
        day.dateKey === prev.daily.dateKey ? { ...day, notes: nextNotes } : day,
      );
      return {
        ...prev,
        daily: {
          ...prev.daily,
          notes: nextNotes,
        },
        archive: nextArchive,
      };
    });
  }, []);

  const addCustomWord = useCallback((entry: WordEntry, autoSelect: boolean) => {
    setState((prev) => {
      const shouldSelect =
        autoSelect &&
        !prev.daily.committed &&
        prev.daily.draftIds.length < REQUIRED_WORD_COUNT &&
        !prev.daily.draftIds.includes(entry.id);

      return {
        ...prev,
        customWords: [entry, ...prev.customWords],
        daily: shouldSelect
          ? {
              ...prev.daily,
              draftIds: [...prev.daily.draftIds, entry.id],
            }
          : prev.daily,
      };
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === "paper" ? "ink" : "paper",
    }));
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const setPoolSize = useCallback((poolSize: PoolSizeOption) => {
    setState((prev) => ({ ...prev, poolSize }));
  }, []);

  const resetToday = useCallback(() => {
    setState((prev) => ({
      ...prev,
      daily: createFreshDaily(prev.daily.dateKey),
      archive: prev.archive.filter((d) => d.dateKey !== prev.daily.dateKey),
    }));
  }, []);

  const clearArchive = useCallback(() => {
    setState((prev) => ({
      ...prev,
      archive: prev.daily.committed
        ? prev.archive.filter((d) => d.dateKey === prev.daily.dateKey)
        : [],
    }));
  }, []);

  return {
    theme: state.theme,
    poolSize: state.poolSize,
    daily: state.daily,
    archive: state.archive,
    pool,
    selectedWords,
    toggleDraftWord,
    clearDraft,
    shufflePool,
    commitDailyFive,
    reopenSelection,
    toggleUsedWord,
    updateWordNote,
    addCustomWord,
    toggleTheme,
    setTheme,
    setPoolSize,
    resetToday,
    clearArchive,
  };
}
