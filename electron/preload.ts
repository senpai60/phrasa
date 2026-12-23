import { ipcRenderer, contextBridge } from "electron";

// --------- Expose some API to the Renderer process ---------
contextBridge.exposeInMainWorld("ipcRenderer", {
  on(...args: Parameters<typeof ipcRenderer.on>) {
    const [channel, listener] = args;
    return ipcRenderer.on(channel, (event, ...args) =>
      listener(event, ...args),
    );
  },
  off(...args: Parameters<typeof ipcRenderer.off>) {
    const [channel, ...omit] = args;
    return ipcRenderer.off(channel, ...omit);
  },
  send(...args: Parameters<typeof ipcRenderer.send>) {
    const [channel, ...omit] = args;
    return ipcRenderer.send(channel, ...omit);
  },
  invoke(...args: Parameters<typeof ipcRenderer.invoke>) {
    const [channel, ...omit] = args;
    return ipcRenderer.invoke(channel, ...omit);
  },
});

// Dedicated typed API for custom frameless window controls
contextBridge.exposeInMainWorld("windowControls", {
  minimize: () => ipcRenderer.send("window:minimize"),
  toggleMaximize: () => ipcRenderer.send("window:toggle-maximize"),
  close: () => ipcRenderer.send("window:close"),
  isMaximized: () =>
    ipcRenderer.invoke("window:is-maximized") as Promise<boolean>,
  onMaximizedChange: (callback: (maximized: boolean) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, maximized: boolean) => {
      callback(maximized);
    };
    ipcRenderer.on("window:maximized", handler);
    return () => {
      ipcRenderer.off("window:maximized", handler);
    };
  },
});

contextBridge.exposeInMainWorld("WordsApi", {
  entryDailyWords: (words: string[]) =>
    ipcRenderer.invoke("words:entryDailyWords", words),
  displayRandomWords: () => ipcRenderer.invoke("words:displayRandomWords"),
  getTodaysWords: () => ipcRenderer.invoke("words:getTodaysWords"),
  getWordDataById: (wordId: string) =>
    ipcRenderer.invoke("words:getWordDataById", wordId),
});

contextBridge.exposeInMainWorld("PreferencesApi", {
  get: () => ipcRenderer.invoke("preferences:get"),
  setOrUpdateApiKey: (key: string) =>
    ipcRenderer.invoke("preferences:setOrUpdateApiKey", key),
  updateAppearance: (mode: "paper" | "ink") =>
    ipcRenderer.invoke("preferences:updateAppearance", mode),
  updateDailyRandomPoolSize: (count: 8 | 12 | 16) =>
    ipcRenderer.invoke("preferences:updateDailyRandomPoolSize", count),
  updateTtsVoice: (voice: TtsVoice) =>
    ipcRenderer.invoke("preferences:updateTtsVoice", voice),
});

contextBridge.exposeInMainWorld("TtsApi", {
  synthesize: (text: string, options?: { voice?: TtsVoice; rate?: number }) =>
    ipcRenderer.invoke("tts:synthesize", text, options),
});

contextBridge.exposeInMainWorld("ArchiveApi", {
  get: () => ipcRenderer.invoke("archive:get"),
});

contextBridge.exposeInMainWorld("ConversationApi", {
  getRandomSituations: (count?: number) =>
    ipcRenderer.invoke("conversation:getRandomSituations", count),
  getConversationsByWordId: (wordId: string) =>
    ipcRenderer.invoke("conversation:getConversationsByWordId", wordId),
  getConversation: (wordId: string, situation: string) =>
    ipcRenderer.invoke("conversation:getConversation", wordId, situation),
  saveConversationData: (wordId: string, data: Conversation) =>
    ipcRenderer.invoke("conversation:saveConversationData", wordId, data),
});
