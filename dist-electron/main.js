import { ipcMain as n, app as o, BrowserWindow as t } from "electron";
import { fileURLToPath as d } from "node:url";
import i from "node:path";
const a = i.dirname(d(import.meta.url));
process.env.APP_ROOT = i.join(a, "..");
const s = process.env.VITE_DEV_SERVER_URL, f = i.join(process.env.APP_ROOT, "dist-electron"), m = i.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = s ? i.join(process.env.APP_ROOT, "public") : m;
let e;
function r() {
  e = new t({
    title: "Pharasa",
    width: 1200,
    height: 800,
    minWidth: 820,
    minHeight: 560,
    frame: !1,
    backgroundColor: "#f6f4ef",
    autoHideMenuBar: !0,
    icon: i.join(process.env.VITE_PUBLIC, "electron-vite.svg"),
    webPreferences: {
      preload: i.join(a, "preload.mjs")
    }
  }), e.webContents.on("did-finish-load", () => {
    e == null || e.webContents.send("main-process-message", (/* @__PURE__ */ new Date()).toLocaleString()), e == null || e.webContents.send("window:maximized", e.isMaximized());
  }), e.on("maximize", () => {
    e == null || e.webContents.send("window:maximized", !0);
  }), e.on("unmaximize", () => {
    e == null || e.webContents.send("window:maximized", !1);
  }), s ? e.loadURL(s) : e.loadFile(i.join(m, "index.html"));
}
n.on("window:minimize", () => {
  e == null || e.minimize();
});
n.on("window:toggle-maximize", () => {
  e && (e.isMaximized() ? e.unmaximize() : e.maximize());
});
n.on("window:close", () => {
  e == null || e.close();
});
n.handle("window:is-maximized", () => (e == null ? void 0 : e.isMaximized()) ?? !1);
o.on("window-all-closed", () => {
  process.platform !== "darwin" && (o.quit(), e = null);
});
o.on("activate", () => {
  t.getAllWindows().length === 0 && r();
});
o.whenReady().then(r);
export {
  f as MAIN_DIST,
  m as RENDERER_DIST,
  s as VITE_DEV_SERVER_URL
};
