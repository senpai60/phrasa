import { app as u, ipcMain as a, safeStorage as P, BrowserWindow as R } from "electron";
import { fileURLToPath as k } from "node:url";
import s from "node:path";
import p from "node:fs";
const m = {
  words: [],
  conversations: [],
  dailyWordEntry: [],
  preferences: { appearance: "paper", dailyRandomPoolSize: 8, geminiApiKey: null }
};
function D() {
  const e = u.getPath("userData");
  return p.mkdirSync(e, { recursive: !0 }), s.join(e, "phrasaDB.json");
}
function d() {
  const e = D();
  if (!p.existsSync(e))
    return p.writeFileSync(e, JSON.stringify(m, null, 2), "utf-8"), m;
  const o = p.readFileSync(e, "utf-8"), r = JSON.parse(o);
  return {
    ...m,
    ...r,
    preferences: { ...m.preferences, ...r.preferences }
  };
}
function y(e) {
  const o = D();
  p.writeFileSync(o, JSON.stringify(e, null, 2), "utf-8");
}
function W() {
  return (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
}
function x(e) {
  const o = Array.from(
    new Set(e.map((l) => l.trim()).filter(Boolean))
  );
  if (o.length !== 5)
    return {
      ok: !1,
      reason: "no valid words provided the expected word count should be 5"
    };
  const r = d(), t = W();
  if (r.dailyWordEntry.find((l) => l.date === t))
    return {
      ok: !1,
      reason: "Today's 5 words are already locked."
    };
  const c = { date: t, wordIDS: o };
  return r.dailyWordEntry.push(c), y(r), { ok: !0, entry: c };
}
function b() {
  const e = d();
  return { ok: !0, words: _(
    e.words,
    e.dailyWordEntry,
    e.preferences.dailyRandomPoolSize
  ) };
}
function _(e, o, r) {
  const t = new Set(o.flatMap((w) => w.wordIDS)), i = /* @__PURE__ */ new Set(), c = [], l = e.length;
  if (l === 0 || r <= 0) return c;
  const E = r * 10;
  let S = 0;
  for (; c.length < r && S < E; ) {
    S++;
    const w = Math.floor(Math.random() * l), f = e[w];
    !t.has(f.id) && !i.has(f.id) && (i.add(f.id), c.push(f));
  }
  return c;
}
function I() {
  const e = d(), o = W(), r = e.dailyWordEntry.find((t) => t.date === o);
  return r ? { ok: !0, locked: !0, words: e.words.filter((i) => r.wordIDS.includes(i.id)) } : { ok: !0, locked: !1, words: b().words };
}
const h = {
  entryDailyWords: x,
  displayRandomWords: b,
  getTodaysWords: I
};
function T() {
  a.handle(
    "words:entryDailyWords",
    (e, o) => h.entryDailyWords(o)
  ), a.handle(
    "words:displayRandomWords",
    () => h.displayRandomWords()
  ), a.handle("words:getTodaysWords", () => h.getTodaysWords());
}
function C() {
  const e = d();
  return {
    ok: !0,
    preferences: {
      appearance: e.preferences.appearance,
      dailyRandomPoolSize: e.preferences.dailyRandomPoolSize,
      hasGeminiApiKey: !!e.preferences.geminiApiKey
    }
  };
}
function O(e) {
  const o = e.trim();
  if (!o)
    return { ok: !1, reason: "API key cannot be empty." };
  if (!P.isEncryptionAvailable())
    return {
      ok: !1,
      reason: "Secure storage encryption is not available on this system."
    };
  const r = d(), t = P.encryptString(o).toString("base64"), i = !!r.preferences.geminiApiKey;
  return r.preferences.geminiApiKey = t, y(r), { ok: !0, updated: i };
}
function B(e) {
  const o = d();
  return o.preferences.appearance = e, y(o), { ok: !0 };
}
function M(e) {
  const o = d();
  return o.preferences.dailyRandomPoolSize = e, y(o), { ok: !0 };
}
function j() {
  a.handle("preferences:get", () => C()), a.handle(
    "preferences:setOrUpdateApiKey",
    (e, o) => O(o)
  ), a.handle(
    "preferences:updateAppearance",
    (e, o) => B(o)
  ), a.handle(
    "preferences:updateDailyRandomPoolSize",
    (e, o) => M(o)
  );
}
function U() {
  const e = d(), o = new Map(e.words.map((t) => [t.id, t]));
  return { ok: !0, days: e.dailyWordEntry.map((t) => ({
    date: t.date,
    words: (t.wordIDS ?? []).map((i) => o.get(i)).filter((i) => !!i)
  })).sort((t, i) => i.date.localeCompare(t.date)) };
}
function K() {
  a.handle("archive:get", () => U());
}
const A = s.dirname(k(import.meta.url));
process.env.APP_ROOT = s.join(A, "..");
const g = process.env.VITE_DEV_SERVER_URL, F = s.join(process.env.APP_ROOT, "dist-electron"), v = s.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = g ? s.join(process.env.APP_ROOT, "public") : v;
let n;
function z() {
  n = new R({
    title: "Pharasa",
    width: 1200,
    height: 800,
    minWidth: 820,
    minHeight: 560,
    frame: !1,
    backgroundColor: "#f6f4ef",
    autoHideMenuBar: !0,
    icon: s.join(process.env.VITE_PUBLIC, "electron-vite.svg"),
    webPreferences: {
      preload: s.join(A, "preload.mjs")
    }
  }), n.webContents.on("did-finish-load", () => {
    n == null || n.webContents.send("main-process-message", (/* @__PURE__ */ new Date()).toLocaleString()), n == null || n.webContents.send("window:maximized", n.isMaximized());
  }), n.on("maximize", () => {
    n == null || n.webContents.send("window:maximized", !0);
  }), n.on("unmaximize", () => {
    n == null || n.webContents.send("window:maximized", !1);
  }), g ? n.loadURL(g) : n.loadFile(s.join(v, "index.html"));
}
a.on("window:minimize", () => {
  n == null || n.minimize();
});
a.on("window:toggle-maximize", () => {
  n && (n.isMaximized() ? n.unmaximize() : n.maximize());
});
a.on("window:close", () => {
  n == null || n.close();
});
a.handle("window:is-maximized", () => (n == null ? void 0 : n.isMaximized()) ?? !1);
u.on("window-all-closed", () => {
  process.platform !== "darwin" && (u.quit(), n = null);
});
u.on("activate", () => {
  R.getAllWindows().length === 0 && z();
});
u.whenReady().then(() => {
  T(), j(), K(), z();
});
export {
  F as MAIN_DIST,
  v as RENDERER_DIST,
  g as VITE_DEV_SERVER_URL
};
