import { app as f, ipcMain as t, safeStorage as P, BrowserWindow as R } from "electron";
import { fileURLToPath as _ } from "node:url";
import s from "node:path";
import p from "node:fs";
const m = {
  words: [],
  conversations: [],
  dailyWordEntry: [],
  preferences: { appearance: "paper", dailyRandomPoolSize: 8, geminiApiKey: null }
};
function D() {
  const e = f.getPath("userData");
  return p.mkdirSync(e, { recursive: !0 }), s.join(e, "phrasaDB.json");
}
function c() {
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
function k(e) {
  const o = Array.from(
    new Set(e.map((l) => l.trim()).filter(Boolean))
  );
  if (o.length !== 5)
    return {
      ok: !1,
      reason: "no valid words provided the expected word count should be 5"
    };
  const r = c(), i = W();
  if (r.dailyWordEntry.find((l) => l.date === i))
    return {
      ok: !1,
      reason: "Today's 5 words are already locked."
    };
  const d = { date: i, wordIDS: o };
  return r.dailyWordEntry.push(d), y(r), { ok: !0, entry: d };
}
function b() {
  const e = c();
  return { ok: !0, words: v(
    e.words,
    e.dailyWordEntry,
    e.preferences.dailyRandomPoolSize
  ) };
}
function v(e, o, r) {
  const i = new Set(o.flatMap((w) => w.wordIDS)), a = /* @__PURE__ */ new Set(), d = [], l = e.length;
  if (l === 0 || r <= 0) return d;
  const E = r * 10;
  let S = 0;
  for (; d.length < r && S < E; ) {
    S++;
    const w = Math.floor(Math.random() * l), u = e[w];
    !i.has(u.id) && !a.has(u.id) && (a.add(u.id), d.push(u));
  }
  return d;
}
function I() {
  const e = c(), o = W(), r = e.dailyWordEntry.find((i) => i.date === o);
  return r ? { ok: !0, locked: !0, words: e.words.filter((a) => r.wordIDS.includes(a.id)) } : { ok: !0, locked: !1, words: b().words };
}
const h = {
  entryDailyWords: k,
  displayRandomWords: b,
  getTodaysWords: I
};
function T() {
  t.handle(
    "words:entryDailyWords",
    (e, o) => h.entryDailyWords(o)
  ), t.handle(
    "words:displayRandomWords",
    () => h.displayRandomWords()
  ), t.handle("words:getTodaysWords", () => h.getTodaysWords());
}
function O() {
  const e = c();
  return {
    ok: !0,
    preferences: {
      appearance: e.preferences.appearance,
      dailyRandomPoolSize: e.preferences.dailyRandomPoolSize,
      hasGeminiApiKey: !!e.preferences.geminiApiKey
    }
  };
}
function B(e) {
  const o = e.trim();
  if (!o)
    return { ok: !1, reason: "API key cannot be empty." };
  if (!P.isEncryptionAvailable())
    return {
      ok: !1,
      reason: "Secure storage encryption is not available on this system."
    };
  const r = c(), i = P.encryptString(o).toString("base64"), a = !!r.preferences.geminiApiKey;
  return r.preferences.geminiApiKey = i, y(r), { ok: !0, updated: a };
}
function C(e) {
  const o = c();
  return o.preferences.appearance = e, y(o), { ok: !0 };
}
function j(e) {
  const o = c();
  return o.preferences.dailyRandomPoolSize = e, y(o), { ok: !0 };
}
function U() {
  t.handle("preferences:get", () => O()), t.handle(
    "preferences:setOrUpdateApiKey",
    (e, o) => B(o)
  ), t.handle(
    "preferences:updateAppearance",
    (e, o) => C(o)
  ), t.handle(
    "preferences:updateDailyRandomPoolSize",
    (e, o) => j(o)
  );
}
const z = s.dirname(_(import.meta.url));
process.env.APP_ROOT = s.join(z, "..");
const g = process.env.VITE_DEV_SERVER_URL, q = s.join(process.env.APP_ROOT, "dist-electron"), x = s.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = g ? s.join(process.env.APP_ROOT, "public") : x;
let n;
function A() {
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
      preload: s.join(z, "preload.mjs")
    }
  }), n.webContents.on("did-finish-load", () => {
    n == null || n.webContents.send("main-process-message", (/* @__PURE__ */ new Date()).toLocaleString()), n == null || n.webContents.send("window:maximized", n.isMaximized());
  }), n.on("maximize", () => {
    n == null || n.webContents.send("window:maximized", !0);
  }), n.on("unmaximize", () => {
    n == null || n.webContents.send("window:maximized", !1);
  }), g ? n.loadURL(g) : n.loadFile(s.join(x, "index.html"));
}
t.on("window:minimize", () => {
  n == null || n.minimize();
});
t.on("window:toggle-maximize", () => {
  n && (n.isMaximized() ? n.unmaximize() : n.maximize());
});
t.on("window:close", () => {
  n == null || n.close();
});
t.handle("window:is-maximized", () => (n == null ? void 0 : n.isMaximized()) ?? !1);
f.on("window-all-closed", () => {
  process.platform !== "darwin" && (f.quit(), n = null);
});
f.on("activate", () => {
  R.getAllWindows().length === 0 && A();
});
f.whenReady().then(() => {
  T(), U(), A();
});
export {
  q as MAIN_DIST,
  x as RENDERER_DIST,
  g as VITE_DEV_SERVER_URL
};
