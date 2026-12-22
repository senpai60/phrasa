import { app as m, ipcMain as d, BrowserWindow as S } from "electron";
import { fileURLToPath as v } from "node:url";
import r from "node:path";
import c from "node:fs";
const f = {
  words: [],
  conversations: [],
  dailyWordEntry: [],
  preferences: { appearance: "paper", dailyRandomPoolSize: 8 }
};
function W() {
  const o = m.getPath("userData");
  return c.mkdirSync(o, { recursive: !0 }), r.join(o, "phrasaDB.json");
}
function h() {
  const o = W();
  if (!c.existsSync(o))
    return c.writeFileSync(o, JSON.stringify(f, null, 2), "utf-8"), f;
  const n = c.readFileSync(o, "utf-8"), t = JSON.parse(n);
  return {
    ...f,
    ...t,
    preferences: { ...f.preferences, ...t.preferences }
  };
}
function z(o) {
  const n = W();
  c.writeFileSync(n, JSON.stringify(o, null, 2), "utf-8");
}
function R() {
  return (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
}
function T(o) {
  const n = Array.from(
    new Set(o.map((a) => a.trim()).filter(Boolean))
  );
  if (n.length !== 5)
    return {
      ok: !1,
      reason: "no valid words provided the expected word count should be 5"
    };
  const t = h(), i = R();
  if (t.dailyWordEntry.find((a) => a.date === i))
    return {
      ok: !1,
      reason: "Today's 5 words are already locked."
    };
  const s = { date: i, wordIDS: n };
  return t.dailyWordEntry.push(s), z(t), { ok: !0, entry: s };
}
function D() {
  const o = h();
  return { ok: !0, words: b(
    o.words,
    o.dailyWordEntry,
    o.preferences.dailyRandomPoolSize
  ) };
}
function b(o, n, t) {
  const i = new Set(n.flatMap((p) => p.wordIDS)), l = /* @__PURE__ */ new Set(), s = [], a = o.length;
  if (a === 0 || t <= 0) return s;
  const _ = t * 10;
  let g = 0;
  for (; s.length < t && g < _; ) {
    g++;
    const p = Math.floor(Math.random() * a), u = o[p];
    !i.has(u.id) && !l.has(u.id) && (l.add(u.id), s.push(u));
  }
  return s;
}
function I() {
  const o = h(), n = R(), t = o.dailyWordEntry.find((i) => i.date === n);
  return t ? { ok: !0, locked: !0, words: o.words.filter((l) => t.wordIDS.includes(l.id)) } : { ok: !0, locked: !1, words: D().words };
}
const w = {
  entryDailyWords: T,
  displayRandomWords: D,
  getTodaysWords: I
};
function k() {
  d.handle(
    "words:entryDailyWords",
    (o, n) => w.entryDailyWords(n)
  ), d.handle(
    "words:displayRandomWords",
    () => w.displayRandomWords()
  ), d.handle("words:getTodaysWords", () => w.getTodaysWords());
}
const x = r.dirname(v(import.meta.url));
process.env.APP_ROOT = r.join(x, "..");
const y = process.env.VITE_DEV_SERVER_URL, B = r.join(process.env.APP_ROOT, "dist-electron"), P = r.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = y ? r.join(process.env.APP_ROOT, "public") : P;
let e;
function E() {
  e = new S({
    title: "Pharasa",
    width: 1200,
    height: 800,
    minWidth: 820,
    minHeight: 560,
    frame: !1,
    backgroundColor: "#f6f4ef",
    autoHideMenuBar: !0,
    icon: r.join(process.env.VITE_PUBLIC, "electron-vite.svg"),
    webPreferences: {
      preload: r.join(x, "preload.mjs")
    }
  }), e.webContents.on("did-finish-load", () => {
    e == null || e.webContents.send("main-process-message", (/* @__PURE__ */ new Date()).toLocaleString()), e == null || e.webContents.send("window:maximized", e.isMaximized());
  }), e.on("maximize", () => {
    e == null || e.webContents.send("window:maximized", !0);
  }), e.on("unmaximize", () => {
    e == null || e.webContents.send("window:maximized", !1);
  }), y ? e.loadURL(y) : e.loadFile(r.join(P, "index.html"));
}
d.on("window:minimize", () => {
  e == null || e.minimize();
});
d.on("window:toggle-maximize", () => {
  e && (e.isMaximized() ? e.unmaximize() : e.maximize());
});
d.on("window:close", () => {
  e == null || e.close();
});
d.handle("window:is-maximized", () => (e == null ? void 0 : e.isMaximized()) ?? !1);
m.on("window-all-closed", () => {
  process.platform !== "darwin" && (m.quit(), e = null);
});
m.on("activate", () => {
  S.getAllWindows().length === 0 && E();
});
m.whenReady().then(() => {
  k(), E();
});
export {
  B as MAIN_DIST,
  P as RENDERER_DIST,
  y as VITE_DEV_SERVER_URL
};
