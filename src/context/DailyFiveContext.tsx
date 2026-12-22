import React, { createContext, useEffect, useState } from "react";

type DailyFiveContextValue = {
  locked: boolean;
  todaysWords: Word[];
  randomWords: Word[];
  selectedWords: Word[];
  shuffleBatch: () => Promise<void>;
  selectWordInBatch: (wordItem: Word) => void;
  entryDailyWords: (words: string[]) => Promise<void>;
};

export const DailyFiveContext = createContext<DailyFiveContextValue | null>(
  null,
);

export const DailyFiveProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [locked, setLocked] = useState(false);
  const [todaysWords, setTodaysWords] = useState<Word[]>([]);
  const [randomWords, setRandomWords] = useState<Word[]>([]);
  const [selectedWords, setSelectedWords] = useState<Word[]>([]);

  useEffect(() => {
    window.WordsApi?.getTodaysWords().then((res) => {
      if (!res?.ok) return;
      if (res.locked) {
        setLocked(true);
        setTodaysWords(res.words);
      } else {
        setLocked(false);
        setRandomWords(res.words);
      }
    });
  }, []);

  const shuffleBatch = async () => {
    const res = await window.WordsApi?.displayRandomWords();
    if (res?.ok) {
      setRandomWords(res.words);
    }
  };

  const selectWordInBatch = (wordItem: Word) => {
    setSelectedWords((prev) => {
      const alreadySelected = prev.some((w) => w.id === wordItem.id);
      if (alreadySelected) {
        return prev.filter((w) => w.id !== wordItem.id);
      }
      if (prev.length >= 5) {
        return prev;
      }
      return [...prev, wordItem];
    });
  };

  const entryDailyWords = async (words: string[]) => {
    const res = await window.WordsApi?.entryDailyWords(words);
    if (!res) return;
    if (!res.ok) {
      console.log(res.reason);
      return;
    }

    const saved = selectedWords.filter((w) => res.entry.wordIDS.includes(w.id));
    setTodaysWords(saved);
    setSelectedWords([]);
    setLocked(true);
  };

  return (
    <DailyFiveContext.Provider
      value={{
        locked,
        todaysWords,
        randomWords,
        selectedWords,
        shuffleBatch,
        selectWordInBatch,
        entryDailyWords,
      }}
    >
      {children}
    </DailyFiveContext.Provider>
  );
};
