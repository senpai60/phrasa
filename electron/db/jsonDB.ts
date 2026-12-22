import { app } from "electron";
import fs from "node:fs";
import path from "node:path";

const defaultDB: MainDb = {
  words: [],
  conversations: [],
  dailyWordEntry: [],
  preferences: { appearance: "paper", dailyRandomPoolSize: 8 },
};

function getDbPath(): string {
  const dir = app.getPath("userData");
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, "phrasaDB.json");
}

export function readDB(): MainDb {
  const dbPath = getDbPath();
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify(defaultDB, null, 2), "utf-8");
    return defaultDB;
  }

  const raw = fs.readFileSync(dbPath, "utf-8");
  return JSON.parse(raw) as MainDb;
}

export function writeDB(data: MainDb): void {
  const dbPath = getDbPath();
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), "utf-8");
}
