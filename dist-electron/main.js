import { app as l, ipcMain as d, BrowserWindow as S } from "electron";
import { fileURLToPath as E } from "node:url";
import r from "node:path";
import a from "node:fs";
const f = {
  words: [],
  conversations: [],
  dailyWordEntry: [],
  preferences: { appearance: "paper", dailyRandomPoolSize: 8 }
};
function R() {
  const n = l.getPath("userData");
  return a.mkdirSync(n, { recursive: !0 }), r.join(n, "phrasaDB.json");
}
function g() {
  const n = R();
  if (!a.existsSync(n))
    return a.writeFileSync(n, JSON.stringify(f, null, 2), "utf-8"), f;
  const o = a.readFileSync(n, "utf-8"), t = JSON.parse(o);
  return {
    ...f,
    ...t,
    preferences: { ...f.preferences, ...t.preferences }
  };
}
function _(n) {
  const o = R();
  a.writeFileSync(o, JSON.stringify(n, null, 2), "utf-8");
}
function v(n) {
  const o = Array.from(
    new Set(n.map((s) => s.trim()).filter(Boolean))
  );
  if (o.length !== 5)
    return {
      ok: !1,
      reason: "no valid words provided the expected word count should be 5"
    };
  const t = g(), c = Date.now().toLocaleString().split("T")[0];
  if (t.dailyWordEntry.filter((s) => s.date === c))
    return {
      ok: !1,
      reason: "Today's 5 words are already locked."
    };
  const i = { date: c, wordIDS: o };
  return t.dailyWordEntry.push(i), _(t), { ok: !0, entry: i };
}
function z() {
  const n = g();
  return { ok: !0, words: b(
    n.words,
    n.dailyWordEntry,
    n.preferences.dailyRandomPoolSize
  ) };
}
function b(n, o, t) {
  const c = new Set(o.flatMap((p) => p.wordIDS)), u = /* @__PURE__ */ new Set(), i = [], s = n.length;
  if (s === 0 || t <= 0) return i;
  const D = t * 10;
  let h = 0;
  for (; i.length < t && h < D; ) {
    h++;
    const p = Math.floor(Math.random() * s), m = n[p];
    !c.has(m.id) && !u.has(m.id) && (u.add(m.id), i.push(m));
  }
  return i;
}
const y = {
  entryDailyWords: v,
  displayRandomWords: z
};
function I() {
  d.handle(
    "words:entryDailyWords",
    (n, o) => y.entryDailyWords(o)
  ), d.handle(
    "words:displayRandomWords",
    () => y.displayRandomWords()
  );
}
const x = r.dirname(E(import.meta.url));
process.env.APP_ROOT = r.join(x, "..");
const w = process.env.VITE_DEV_SERVER_URL, C = r.join(process.env.APP_ROOT, "dist-electron"), P = r.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = w ? r.join(process.env.APP_ROOT, "public") : P;
let e;
function W() {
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
  }), w ? e.loadURL(w) : e.loadFile(r.join(P, "index.html"));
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
l.on("window-all-closed", () => {
  process.platform !== "darwin" && (l.quit(), e = null);
});
l.on("activate", () => {
  S.getAllWindows().length === 0 && W();
});
l.whenReady().then(() => {
  I(), W();
});
export {
  C as MAIN_DIST,
  P as RENDERER_DIST,
  w as VITE_DEV_SERVER_URL
};
