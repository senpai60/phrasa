import { ipcMain } from "electron";
import {
  getConversation,
  getRandomSituations,
  saveConversationData,
} from "./conversationService";

export function registerConversationIPC() {
  ipcMain.handle("conversation:getRandomSituations", (_e, count?: number) =>
    getRandomSituations(count),
  );
  ipcMain.handle(
    "conversation:getConversation",
    (_e, wordId: string, situation: string) =>
      getConversation(wordId, situation),
  );
  ipcMain.handle(
    "conversation:saveConversationData",
    (_e, wordId: string, data: Conversation) =>
      saveConversationData(wordId, data),
  );
}
