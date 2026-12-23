import { ipcMain } from "electron";
import { WordService } from "./wordsService";

export function registerWordIPC() {
  ipcMain.handle("words:entryDailyWords", (_e, words: string[]) =>
    WordService.entryDailyWords(words),
  );
  ipcMain.handle("words:displayRandomWords", () =>
    WordService.displayRandomWords(),
  );
  ipcMain.handle("words:getTodaysWords", () => WordService.getTodaysWords());
  ipcMain.handle("words:getWordDataById", (_e, wordId: string) =>
    WordService.getWordDataById(wordId),
  );
}
