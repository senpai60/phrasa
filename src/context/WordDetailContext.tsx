import React, { createContext, useCallback, useContext, useState } from "react";

interface WordDetailContextValue {
  wordDetails: Word | null;
  getWordDetails: (wordId: string) => Promise<void>;
}

const WordDetailContext = createContext<WordDetailContextValue | null>(null);

export const WordDetailContextProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [wordDetails, setWordDetails] = useState<Word | null>(null);

  const getWordDetails = useCallback(async (wordId: string) => {
    try {
      const res = await window.WordsApi?.getWordDataById(wordId);
      if (!res) throw new Error("Could not find any words matching your query");
      setWordDetails(res);
    } catch (err) {
      console.log(err);
    }
  }, []);

  return (
    <WordDetailContext.Provider value={{ wordDetails, getWordDetails }}>
      {children}
    </WordDetailContext.Provider>
  );
};

export const useWordDetailContext = () => {
  const ctx = useContext(WordDetailContext);
  if (!ctx) {
    throw new Error(
      "useWordDetailContext must be used inside WordDetailContextProvider",
    );
  }
  return ctx;
};
