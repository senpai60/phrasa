import { ipcMain, IpcMain } from "electron";
import { WordService } from "./wordsService";

export function registerWordIPC() {
  ipcMain.handle("words:entryDailyWords", () => WordService.entryDailyWords);
  ipcMain.handle(
    "words:displayRandomWords",
    () => WordService.displayRandomWords,
  );
}
