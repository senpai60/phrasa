import { app, ipcMain, BrowserWindow } from "electron";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";
const defaultDB = {
  words: [],
  conversations: [],
  dailyWordEntry: [],
  preferences: { appearance: "paper", dailyRandomPoolSize: 8 }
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
  const today = Date.now().toLocaleString().split("T")[0];
  const existing = db.dailyWordEntry.filter((entry) => entry.date === today);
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
const WordService = {
  entryDailyWords,
  displayRandomWords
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
  createWindow();
});
export {
  MAIN_DIST,
  RENDERER_DIST,
  VITE_DEV_SERVER_URL
};
