import { ipcMain } from "electron";
import { synthesizeSpeech } from "./ttsService";

export function registerTtsIPC() {
  ipcMain.handle(
    "tts:synthesize",
    (_e, text: string, options?: { voice?: TtsVoice; rate?: number }) =>
      synthesizeSpeech(text, options),
  );
}
