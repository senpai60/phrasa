import { ipcMain } from "electron";
import {
  getPreferences,
  setOrUpdateApiKey,
  updateAppearance,
  updateDailyRandomPoolSize,
  updateTtsVoice,
} from "./preferencesService";

export function registerPreferencesIPC() {
  ipcMain.handle("preferences:get", () => getPreferences());
  ipcMain.handle("preferences:setOrUpdateApiKey", (_e, key: string) =>
    setOrUpdateApiKey(key),
  );
  ipcMain.handle(
    "preferences:updateAppearance",
    (_e, mode: "paper" | "ink") => updateAppearance(mode),
  );
  ipcMain.handle(
    "preferences:updateDailyRandomPoolSize",
    (_e, count: 8 | 12 | 16) => updateDailyRandomPoolSize(count),
  );
  ipcMain.handle("preferences:updateTtsVoice", (_e, voice: TtsVoice) =>
    updateTtsVoice(voice),
  );
}
