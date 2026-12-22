import React, { createContext, useState } from "react";

type DailyFiveContextValue = {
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
  const [randomWords, setRandomWords] = useState<Word[]>([]);
  const [selectedWords, setSelectedWords] = useState<Word[]>([]);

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
    console.log(res.entry);
  };

  return (
    <DailyFiveContext.Provider
      value={{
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
