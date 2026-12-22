import { ipcMain, IpcMain } from "electron";
import { WordService } from "./wordsService";

export function registerWordIPC() {
  ipcMain.handle("words:entryDailyWords", (_e, words: string[]) =>
    WordService.entryDailyWords(words),
  );
  ipcMain.handle(
    "words:displayRandomWords",
    () => WordService.displayRandomWords(),
  );
}
