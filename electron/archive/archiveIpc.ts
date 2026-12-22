import { ipcMain } from "electron";
import { getArchive } from "./archiveService";

export function registerArchiveIPC() {
  ipcMain.handle("archive:get", () => getArchive());
}
