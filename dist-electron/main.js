import { app, ipcMain, safeStorage, BrowserWindow } from "electron";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";
const defaultDB = {
  words: [],
  conversations: [],
  dailyWordEntry: [],
  preferences: { appearance: "paper", dailyRandomPoolSize: 8, geminiApiKey: null }
};
function getDbPath() {
  const dir = app.getPath("userData");
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, "phrasaDB.json");
}
function readDB() {
  const dbPath = getDbPath();
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify(defaultDB, null, 2), "utf-8");
    return defaultDB;
  }
  const raw = fs.readFileSync(dbPath, "utf-8");
  const parsed = JSON.parse(raw);
  return {
    ...defaultDB,
    ...parsed,
    preferences: { ...defaultDB.preferences, ...parsed.preferences }
  };
}
function writeDB(data) {
  const dbPath = getDbPath();
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), "utf-8");
}
function getTodayDate() {
  return (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
}
function entryDailyWords(words) {
  const uniqueWords = Array.from(
    new Set(words.map((word) => word.trim()).filter(Boolean))
  );
  if (uniqueWords.length !== 5)
    return {
      ok: false,
      reason: `no valid words provided the expected word count should be 5`
    };
  const db = readDB();
  const today = getTodayDate();
  const existing = db.dailyWordEntry.find((entry) => entry.date === today);
  if (existing) {
    return {
      ok: false,
      reason: "Today's 5 words are already locked."
    };
  }
  const newEntry = { date: today, wordIDS: uniqueWords };
  db.dailyWordEntry.push(newEntry);
  writeDB(db);
  return { ok: true, entry: newEntry };
}
function displayRandomWords() {
  const db = readDB();
  const uniqueWords = getUniqueRandomWords(
    db.words,
    db.dailyWordEntry,
    db.preferences.dailyRandomPoolSize
  );
  return { ok: true, words: uniqueWords };
}
function getUniqueRandomWords(bigWords, savedWords, count) {
  const savedSet = new Set(savedWords.flatMap((e) => e.wordIDS));
  const pickedSet = /* @__PURE__ */ new Set();
  const result = [];
  const n = bigWords.length;
  if (n === 0 || count <= 0) return result;
  const maxAttempts = count * 10;
  let attempts = 0;
  while (result.length < count && attempts < maxAttempts) {
    attempts++;
    const randomIndex = Math.floor(Math.random() * n);
    const word = bigWords[randomIndex];
    if (!savedSet.has(word.id) && !pickedSet.has(word.id)) {
      pickedSet.add(word.id);
      result.push(word);
    }
  }
  return result;
}
function getTodaysWords() {
  const db = readDB();
  const today = getTodayDate();
  const entry = db.dailyWordEntry.find((e) => e.date === today);
  if (entry) {
    const words = db.words.filter((w) => entry.wordIDS.includes(w.id));
    return { ok: true, locked: true, words };
  }
  return { ok: true, locked: false, words: displayRandomWords().words };
}
const WordService = {
  entryDailyWords,
  displayRandomWords,
  getTodaysWords
};
function registerWordIPC() {
  ipcMain.handle(
    "words:entryDailyWords",
    (_e, words) => WordService.entryDailyWords(words)
  );
  ipcMain.handle(
    "words:displayRandomWords",
    () => WordService.displayRandomWords()
  );
  ipcMain.handle("words:getTodaysWords", () => WordService.getTodaysWords());
}
function getPreferences() {
  const db = readDB();
  return {
    ok: true,
    preferences: {
      appearance: db.preferences.appearance,
      dailyRandomPoolSize: db.preferences.dailyRandomPoolSize,
      hasGeminiApiKey: Boolean(db.preferences.geminiApiKey)
    }
  };
}
function setOrUpdateApiKey(key) {
  const trimmedKey = key.trim();
  if (!trimmedKey) {
    return { ok: false, reason: "API key cannot be empty." };
  }
  if (!safeStorage.isEncryptionAvailable()) {
    return {
      ok: false,
      reason: "Secure storage encryption is not available on this system."
    };
  }
  const db = readDB();
  const encrypted = safeStorage.encryptString(trimmedKey).toString("base64");
  const isUpdate = Boolean(db.preferences.geminiApiKey);
  db.preferences.geminiApiKey = encrypted;
  writeDB(db);
  return { ok: true, updated: isUpdate };
}
function updateAppearance(mode) {
  const db = readDB();
  db.preferences.appearance = mode;
  writeDB(db);
  return { ok: true };
}
function updateDailyRandomPoolSize(count) {
  const db = readDB();
  db.preferences.dailyRandomPoolSize = count;
  writeDB(db);
  return { ok: true };
}
function registerPreferencesIPC() {
  ipcMain.handle("preferences:get", () => getPreferences());
  ipcMain.handle(
    "preferences:setOrUpdateApiKey",
    (_e, key) => setOrUpdateApiKey(key)
  );
  ipcMain.handle(
    "preferences:updateAppearance",
    (_e, mode) => updateAppearance(mode)
  );
  ipcMain.handle(
    "preferences:updateDailyRandomPoolSize",
    (_e, count) => updateDailyRandomPoolSize(count)
  );
}
function getArchive() {
  const db = readDB();
  const wordMap = new Map(db.words.map((w) => [w.id, w]));
  const days = db.dailyWordEntry.map((entry) => ({
    date: entry.date,
    words: (entry.wordIDS ?? []).map((id) => wordMap.get(id)).filter((w) => Boolean(w))
  })).sort((a, b) => b.date.localeCompare(a.date));
  return { ok: true, days };
}
function registerArchiveIPC() {
  ipcMain.handle("archive:get", () => getArchive());
}
const __dirname$1 = path.dirname(fileURLToPath(import.meta.url));
process.env.APP_ROOT = path.join(__dirname$1, "..");
const VITE_DEV_SERVER_URL = process.env["VITE_DEV_SERVER_URL"];
const MAIN_DIST = path.join(process.env.APP_ROOT, "dist-electron");
const RENDERER_DIST = path.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, "public") : RENDERER_DIST;
let win;
function createWindow() {
  win = new BrowserWindow({
    title: "Pharasa",
    width: 1200,
    height: 800,
    minWidth: 820,
    minHeight: 560,
    frame: false,
    backgroundColor: "#f6f4ef",
    autoHideMenuBar: true,
    icon: path.join(process.env.VITE_PUBLIC, "electron-vite.svg"),
    webPreferences: {
      preload: path.join(__dirname$1, "preload.mjs")
    }
  });
  win.webContents.on("did-finish-load", () => {
    win == null ? void 0 : win.webContents.send("main-process-message", (/* @__PURE__ */ new Date()).toLocaleString());
    win == null ? void 0 : win.webContents.send("window:maximized", win.isMaximized());
  });
  win.on("maximize", () => {
    win == null ? void 0 : win.webContents.send("window:maximized", true);
  });
  win.on("unmaximize", () => {
    win == null ? void 0 : win.webContents.send("window:maximized", false);
  });
  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(RENDERER_DIST, "index.html"));
  }
}
ipcMain.on("window:minimize", () => {
  win == null ? void 0 : win.minimize();
});
ipcMain.on("window:toggle-maximize", () => {
  if (!win) return;
  if (win.isMaximized()) {
    win.unmaximize();
  } else {
    win.maximize();
  }
});
ipcMain.on("window:close", () => {
  win == null ? void 0 : win.close();
});
ipcMain.handle("window:is-maximized", () => {
  return (win == null ? void 0 : win.isMaximized()) ?? false;
});
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
    win = null;
  }
});
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
app.whenReady().then(() => {
  registerWordIPC();
  registerPreferencesIPC();
  registerArchiveIPC();
  createWindow();
});
export {
  MAIN_DIST,
  RENDERER_DIST,
  VITE_DEV_SERVER_URL
};
