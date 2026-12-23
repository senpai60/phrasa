import { GoogleGenAI } from "@google/genai";
import { safeStorage } from "electron";
import { readDB } from "../db/jsonDB";

export function getGeminiApiKey(): string | null {
  const db = readDB();
  const encrypted = db.preferences.geminiApiKey;
  if (!encrypted) return null;

  if (!safeStorage.isEncryptionAvailable()) {
    return null;
  }

  return safeStorage.decryptString(Buffer.from(encrypted, "base64"));
}

export async function GeminiApiCall(prompt: string): Promise<string> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error("Gemini API key is not set.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const interaction = await ai.interactions.create({
    model: "gemini-helium",
    input: prompt,
  });

  if (!interaction.output_text) {
    throw new Error("Empty response from Gemini.");
  }

  return interaction.output_text;
}
