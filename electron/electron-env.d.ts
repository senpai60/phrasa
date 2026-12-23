/// <reference types="vite-plugin-electron/electron-env" />

declare namespace NodeJS {
  interface ProcessEnv {
    /**
     * The built directory structure
     *
     * ```tree
     * ├─┬─┬ dist
     * │ │ └── index.html
     * │ │
     * │ ├─┬ dist-electron
     * │ │ ├── main.js
     * │ │ └── preload.js
     * │
     * ```
     */
    APP_ROOT: string;
    /** /dist/ or /public/ */
    VITE_PUBLIC: string;
  }
}

interface WindowControlsAPI {
  minimize: () => void;
  toggleMaximize: () => void;
  close: () => void;
  isMaximized: () => Promise<boolean>;
  onMaximizedChange: (callback: (maximized: boolean) => void) => () => void;
}

// Used in Renderer process, expose in `preload.ts`
interface Window {
  ipcRenderer: import("electron").IpcRenderer;
  windowControls?: WindowControlsAPI;
  WordsApi?: WordsApi;
  PreferencesApi?: PreferencesApi;
  ArchiveApi?: ArchiveApi;
  ConversationApi?: ConversationApi;
}

interface WordsApi {
  entryDailyWords: (words: string[]) => Promise<SavedDailyResult>;
  displayRandomWords: () => Promise<DisplayRandomWordsResult>;
  getTodaysWords: () => Promise<TodaysWordsResult>;
  getWordDataById: (wordId: string) => Promise<Word | null>;
}

interface PreferencesData {
  appearance: "paper" | "ink";
  dailyRandomPoolSize: 8 | 12 | 16;
  hasGeminiApiKey: boolean;
}

interface PreferencesApi {
  get: () => Promise<{ ok: true; preferences: PreferencesData }>;
  setOrUpdateApiKey: (
    key: string,
  ) => Promise<{ ok: true; updated: boolean } | { ok: false; reason: string }>;
  updateAppearance: (mode: "paper" | "ink") => Promise<{ ok: true }>;
  updateDailyRandomPoolSize: (count: 8 | 12 | 16) => Promise<{ ok: true }>;
}

interface ArchiveDay {
  date: string;
  words: Word[];
}

interface ArchiveApi {
  get: () => Promise<{ ok: true; days: ArchiveDay[] }>;
}

interface ConversationApi {
  getRandomSituations: (count?: number) => Promise<string[]>;
  getConversationsByWordId: (wordId: string) => Promise<Conversation[]>;
  getConversation: (
    wordId: string,
    situation: string,
  ) => Promise<Conversation | null>;
  saveConversationData: (
    wordId: string,
    data: Conversation,
  ) => Promise<ConversationData>;
}
