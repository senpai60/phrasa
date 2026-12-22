"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("ipcRenderer", {
  on(...args) {
    const [channel, listener] = args;
    return electron.ipcRenderer.on(
      channel,
      (event, ...args2) => listener(event, ...args2)
    );
  },
  off(...args) {
    const [channel, ...omit] = args;
    return electron.ipcRenderer.off(channel, ...omit);
  },
  send(...args) {
    const [channel, ...omit] = args;
    return electron.ipcRenderer.send(channel, ...omit);
  },
  invoke(...args) {
    const [channel, ...omit] = args;
    return electron.ipcRenderer.invoke(channel, ...omit);
  }
});
electron.contextBridge.exposeInMainWorld("windowControls", {
  minimize: () => electron.ipcRenderer.send("window:minimize"),
  toggleMaximize: () => electron.ipcRenderer.send("window:toggle-maximize"),
  close: () => electron.ipcRenderer.send("window:close"),
  isMaximized: () => electron.ipcRenderer.invoke("window:is-maximized"),
  onMaximizedChange: (callback) => {
    const handler = (_event, maximized) => {
      callback(maximized);
    };
    electron.ipcRenderer.on("window:maximized", handler);
    return () => {
      electron.ipcRenderer.off("window:maximized", handler);
    };
  }
});
electron.contextBridge.exposeInMainWorld("WordsApi", {
  entryDailyWords: (words) => electron.ipcRenderer.invoke("words:entryDailyWords", words),
  displayRandomWords: () => electron.ipcRenderer.invoke("words:displayRandomWords")
});
