import { readDB, writeDB } from "../db/jsonDB";
import { safeStorage } from "electron";

const ALLOWED_VOICES: TtsVoice[] = [
  "en-IN-NeerjaExpressiveNeural",
  "en-US-GuyNeural",
  "en-GB-RyanNeural",
];

function normalizeVoice(voice: string | undefined): TtsVoice {
  if (voice && ALLOWED_VOICES.includes(voice as TtsVoice)) {
    return voice as TtsVoice;
  }
  return "en-IN-NeerjaExpressiveNeural";
}

export function getPreferences() {
  const db = readDB();
  return {
    ok: true as const,
    preferences: {
      appearance: db.preferences.appearance,
      dailyRandomPoolSize: db.preferences.dailyRandomPoolSize,
      hasGeminiApiKey: Boolean(db.preferences.geminiApiKey),
      ttsVoice: normalizeVoice(db.preferences.ttsVoice),
    },
  };
}

export function setOrUpdateApiKey(key: string) {
  const trimmedKey = key.trim();
  if (!trimmedKey) {
    return { ok: false as const, reason: "API key cannot be empty." };
  }

  if (!safeStorage.isEncryptionAvailable()) {
    return {
      ok: false as const,
      reason: "Secure storage encryption is not available on this system.",
    };
  }

  const db = readDB();
  const encrypted = safeStorage.encryptString(trimmedKey).toString("base64");
  const isUpdate = Boolean(db.preferences.geminiApiKey);

  db.preferences.geminiApiKey = encrypted;
  writeDB(db);

  return { ok: true as const, updated: isUpdate };
}

export function updateAppearance(mode: "paper" | "ink") {
  const db = readDB();
  db.preferences.appearance = mode;
  writeDB(db);
  return { ok: true as const };
}

export function updateDailyRandomPoolSize(count: 8 | 12 | 16) {
  const db = readDB();
  db.preferences.dailyRandomPoolSize = count;
  writeDB(db);
  return { ok: true as const };
}

export function updateTtsVoice(voice: TtsVoice) {
  if (!ALLOWED_VOICES.includes(voice)) {
    return { ok: false as const, reason: "Unsupported voice." };
  }
  const db = readDB();
  db.preferences.ttsVoice = voice;
  writeDB(db);
  return { ok: true as const, voice };
}
