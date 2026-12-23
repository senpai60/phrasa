import { app as w, ipcMain as i, safeStorage as v, BrowserWindow as k } from "electron";
import { fileURLToPath as W } from "node:url";
import u from "node:path";
import g from "node:fs";
import { GoogleGenAI as M } from "@google/genai";
import { MsEdgeTTS as _, OUTPUT_FORMAT as z } from "msedge-tts";
const S = {
  words: [],
  conversationData: [],
  dailyWordEntry: [],
  preferences: {
    appearance: "paper",
    dailyRandomPoolSize: 8,
    geminiApiKey: null,
    ttsVoice: "en-IN-NeerjaExpressiveNeural"
  }
};
function I() {
  const e = w.getPath("userData");
  return g.mkdirSync(e, { recursive: !0 }), u.join(e, "phrasaDB.json");
}
function d() {
  const e = I();
  if (!g.existsSync(e))
    return g.writeFileSync(e, JSON.stringify(S, null, 2), "utf-8"), S;
  const n = g.readFileSync(e, "utf-8"), t = JSON.parse(n);
  return {
    ...S,
    ...t,
    preferences: { ...S.preferences, ...t.preferences }
  };
}
function f(e) {
  const n = I();
  g.writeFileSync(n, JSON.stringify(e, null, 2), "utf-8");
}
function A() {
  return (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
}
function U(e) {
  const n = Array.from(
    new Set(e.map((c) => c.trim()).filter(Boolean))
  );
  if (n.length !== 5)
    return {
      ok: !1,
      reason: "no valid words provided the expected word count should be 5"
    };
  const t = d(), r = A();
  if (t.dailyWordEntry.find((c) => c.date === r))
    return {
      ok: !1,
      reason: "Today's 5 words are already locked."
    };
  const s = { date: r, wordIDS: n };
  return t.dailyWordEntry.push(s), f(t), { ok: !0, entry: s };
}
function D() {
  const e = d();
  return { ok: !0, words: L(
    e.words,
    e.dailyWordEntry,
    e.preferences.dailyRandomPoolSize
  ) };
}
function L(e, n, t) {
  const r = new Set(n.flatMap((m) => m.wordIDS)), a = /* @__PURE__ */ new Set(), s = [], c = e.length;
  if (c === 0 || t <= 0) return s;
  const l = t * 10;
  let p = 0;
  for (; s.length < t && p < l; ) {
    p++;
    const m = Math.floor(Math.random() * c), y = e[m];
    !r.has(y.id) && !a.has(y.id) && (a.add(y.id), s.push(y));
  }
  return s;
}
function V() {
  const e = d(), n = A(), t = e.dailyWordEntry.find((r) => r.date === n);
  return t ? { ok: !0, locked: !0, words: e.words.filter((a) => t.wordIDS.includes(a.id)) } : { ok: !0, locked: !1, words: D().words };
}
function G(e) {
  const t = d().words.find((r) => r.id === e);
  if (!t)
    throw new Error(`Word not found for id: ${e}`);
  return t;
}
const h = {
  entryDailyWords: U,
  displayRandomWords: D,
  getTodaysWords: V,
  getWordDataById: G
};
function j() {
  i.handle(
    "words:entryDailyWords",
    (e, n) => h.entryDailyWords(n)
  ), i.handle(
    "words:displayRandomWords",
    () => h.displayRandomWords()
  ), i.handle("words:getTodaysWords", () => h.getTodaysWords()), i.handle(
    "words:getWordDataById",
    (e, n) => h.getWordDataById(n)
  );
}
const P = [
  "en-IN-NeerjaExpressiveNeural",
  "en-US-GuyNeural",
  "en-GB-RyanNeural"
];
function $(e) {
  return e && P.includes(e) ? e : "en-IN-NeerjaExpressiveNeural";
}
function K() {
  const e = d();
  return {
    ok: !0,
    preferences: {
      appearance: e.preferences.appearance,
      dailyRandomPoolSize: e.preferences.dailyRandomPoolSize,
      hasGeminiApiKey: !!e.preferences.geminiApiKey,
      ttsVoice: $(e.preferences.ttsVoice)
    }
  };
}
function F(e) {
  const n = e.trim();
  if (!n)
    return { ok: !1, reason: "API key cannot be empty." };
  if (!v.isEncryptionAvailable())
    return {
      ok: !1,
      reason: "Secure storage encryption is not available on this system."
    };
  const t = d(), r = v.encryptString(n).toString("base64"), a = !!t.preferences.geminiApiKey;
  return t.preferences.geminiApiKey = r, f(t), { ok: !0, updated: a };
}
function H(e) {
  const n = d();
  return n.preferences.appearance = e, f(n), { ok: !0 };
}
function J(e) {
  const n = d();
  return n.preferences.dailyRandomPoolSize = e, f(n), { ok: !0 };
}
function q(e) {
  if (!P.includes(e))
    return { ok: !1, reason: "Unsupported voice." };
  const n = d();
  return n.preferences.ttsVoice = e, f(n), { ok: !0, voice: e };
}
function Y() {
  i.handle("preferences:get", () => K()), i.handle(
    "preferences:setOrUpdateApiKey",
    (e, n) => F(n)
  ), i.handle(
    "preferences:updateAppearance",
    (e, n) => H(n)
  ), i.handle(
    "preferences:updateDailyRandomPoolSize",
    (e, n) => J(n)
  ), i.handle(
    "preferences:updateTtsVoice",
    (e, n) => q(n)
  );
}
function Z() {
  const e = d(), n = new Map(e.words.map((r) => [r.id, r]));
  return { ok: !0, days: e.dailyWordEntry.map((r) => ({
    date: r.date,
    words: (r.wordIDS ?? []).map((a) => n.get(a)).filter((a) => !!a)
  })).sort((r, a) => a.date.localeCompare(r.date)) };
}
function Q() {
  i.handle("archive:get", () => Z());
}
function X() {
  const n = d().preferences.geminiApiKey;
  return !n || !v.isEncryptionAvailable() ? null : v.decryptString(Buffer.from(n, "base64"));
}
async function ee(e) {
  const n = X();
  if (!n)
    throw new Error("Gemini API key is not set.");
  const r = await new M({ apiKey: n }).interactions.create({
    model: "gemini-helium",
    input: e
  });
  if (!r.output_text)
    throw new Error("Empty response from Gemini.");
  return r.output_text;
}
const ne = (e) => {
  const { word: n, meaning: t, example: r, situation: a } = e;
  return `You are a friendly spoken English coach helping a learner truly understand and use one target word in real life.

## TARGET WORD
Word: ${n}
Meaning: ${t}
Example: ${r}

## SITUATION
${a}

## MOST IMPORTANT RULE — SIMPLE ENGLISH ONLY
The target word "${n}" must be the ONLY difficult word in the entire conversation.
- Every other word must be very simple, everyday spoken English (A2–B1 level) that anyone immediately understands.
- NEVER use rare words, literary words, fancy adjectives, heavy idioms, or slang (avoid words like "gusts", "rusty", "snagged", "cringing", "sleek", "collocations", "trade-offs", "daunting", etc.).
- Even if "${n}" is a hard word, keep ALL surrounding words basic and clear.

Compare:
- BAD: "I am shocked my rusty balcony chair managed to withstand those strong gusts." (too many hard words!)
- GOOD: "My old chair is still strong. It can withstand heavy wind and rain." (only the target word stands out!)

## CONVERSATION STYLE
1. Make it feel like a real, friendly chat two normal people actually have in "${a}".
2. Keep every single line SHORT: 1–2 simple sentences (about 8–18 words). Easy to read and speak out loud.
3. Write **10 to 12 exchanges** total — crisp, connected, and natural (not long, not rushed).
4. Use "${n}" naturally **3 to 4 times** across the conversation, including in the learner's ("green") lines so the learner practices saying it too.
5. Make each sentence around "${n}" give a clear clue about its meaning through simple real-life experience (work, weather, phone, travel, friends, food, etc.) — without giving a dictionary definition.
6. Every reply must react naturally to the previous line. Don't sound like a robotic textbook or an interview.
7. Start with a casual greeting/opening for "${a}" and end with a warm, natural goodbye.

## OUTPUT FORMAT
Return valid JSON only. No markdown, no backticks, no extra text outside the JSON.

{
  "sentences": [
    {
      "red": "Simple, natural spoken line by the AI",
      "green": "Simple, natural suggested reply for the learner"
    }
  ]
}

Rules:
- "red" is always the other person / AI speaking.
- "green" is always the learner's reply.
- Both fields must be non-empty, short, and written in basic everyday English.
`;
}, b = [
  "Airport",
  "Flight",
  "Airline Check-in",
  "Airplane",
  "Railway Station",
  "Bus Station",
  "Taxi",
  "Hotel",
  "Hotel Receptionist",
  "Hotel Manager",
  "Restaurant",
  "Cafe",
  "Coffee Shop",
  "Fast Food Restaurant",
  "Restaurant Waiter",
  "Restaurant Manager",
  "Hospital",
  "Hospital Receptionist",
  "Doctor",
  "Pharmacy",
  "Shopping Mall",
  "Clothing Store",
  "Supermarket",
  "Bank",
  "Bank Manager",
  "Post Office",
  "Police Station",
  "Gym",
  "Gym Trainer",
  "Fitness Coach",
  "Office",
  "Job Interview",
  "Boss",
  "Colleague",
  "Client",
  "Customer Support",
  "Receptionist",
  "Neighbour",
  "Landlord",
  "Roommate",
  "Best Friend",
  "Girlfriend",
  "Boyfriend",
  "Parents",
  "Sibling",
  "Childhood Friend",
  "Stranger",
  "Tourist",
  "Travel Guide",
  "Wedding",
  "Birthday Party",
  "College",
  "Classroom",
  "Teacher",
  "Professor",
  "Library",
  "University",
  "Driving School",
  "Car Dealership",
  "Mechanic",
  "Barber Shop",
  "Salon",
  "Dentist",
  "Real Estate Agent",
  "Property Dealer",
  "Customer",
  "Business Partner",
  "Startup Investor",
  "Event Manager",
  "Movie Theatre",
  "Shopping Street",
  "Beach",
  "Park",
  "Adventure Camp",
  "Immigration Office",
  "Embassy",
  "Tourist Attraction"
];
function te(e = 6) {
  const n = Math.min(e, b.length), t = /* @__PURE__ */ new Set();
  for (; t.size < n; ) {
    const r = Math.floor(Math.random() * b.length);
    t.add(b[r]);
  }
  return Array.from(t);
}
async function re(e, n) {
  const t = h.getWordDataById(e);
  if (!t) return null;
  const r = ne({
    word: t.word,
    meaning: t.meaning,
    example: t.example,
    difficulty: t.difficulty,
    situation: n
  });
  try {
    const s = (await ee(r)).trim().replace(/^```(?:json)?\s*|\s*```$/g, ""), c = JSON.parse(s), l = {
      situation: n,
      conversationId: crypto.randomUUID(),
      sentences: c.sentences
    };
    return C(e, l), l;
  } catch (a) {
    return console.log(a), null;
  }
}
function C(e, n) {
  const t = d(), r = t.conversationData.find((s) => s.wordId === e);
  if (r)
    return r.conversations.push(n), f(t), r;
  const a = { wordId: e, conversations: [n] };
  return t.conversationData.push(a), f(t), a;
}
function oe(e) {
  const t = d().conversationData.find((r) => r.wordId === e);
  return t ? t.conversations : [];
}
function ae() {
  i.handle(
    "conversation:getRandomSituations",
    (e, n) => te(n)
  ), i.handle(
    "conversation:getConversationsByWordId",
    (e, n) => oe(n)
  ), i.handle(
    "conversation:getConversation",
    (e, n, t) => re(n, t)
  ), i.handle(
    "conversation:saveConversationData",
    (e, n, t) => C(n, t)
  );
}
const T = [
  "en-IN-NeerjaExpressiveNeural",
  "en-US-GuyNeural",
  "en-GB-RyanNeural"
];
function ie(e) {
  if (!e || e === 1) return "+0%";
  const n = Math.round((e - 1) * 100);
  return `${n >= 0 ? "+" : ""}${n}%`;
}
async function se(e, n = {}) {
  const t = e.trim();
  if (!t)
    return { ok: !1, reason: "Text is empty." };
  const a = d().preferences.ttsVoice, s = n.voice && T.includes(n.voice) ? n.voice : T.includes(a) ? a : "en-IN-NeerjaExpressiveNeural", c = new _({ connectionTimeoutMs: 1e4 });
  try {
    await c.setMetadata(
      s,
      z.AUDIO_24KHZ_48KBITRATE_MONO_MP3
    );
    const { audioStream: l } = c.toStream(t, {
      rate: ie(n.rate ?? 1.08),
      pitch: "+2%"
    }), p = [];
    await new Promise((y, B) => {
      l.on("data", (E) => {
        p.push(Buffer.from(E));
      }), l.on("end", () => y()), l.on("error", (E) => B(E));
    });
    const m = Buffer.concat(p);
    return m.length === 0 ? { ok: !1, reason: "Empty audio returned by Neural TTS." } : {
      ok: !0,
      audioBase64: m.toString("base64"),
      mimeType: "audio/mpeg",
      voice: s
    };
  } catch (l) {
    const p = l instanceof Error ? l.message : String(l);
    return console.error(`TTS error (${s}):`, p), { ok: !1, reason: p };
  } finally {
    c.close();
  }
}
function de() {
  i.handle(
    "tts:synthesize",
    (e, n, t) => se(n, t)
  );
}
const O = u.dirname(W(import.meta.url));
process.env.APP_ROOT = u.join(O, "..");
const R = process.env.VITE_DEV_SERVER_URL, ye = u.join(process.env.APP_ROOT, "dist-electron"), x = u.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = R ? u.join(process.env.APP_ROOT, "public") : x;
let o;
function N() {
  o = new k({
    title: "Pharasa",
    width: 1200,
    height: 800,
    minWidth: 820,
    minHeight: 560,
    frame: !1,
    backgroundColor: "#f6f4ef",
    autoHideMenuBar: !0,
    icon: u.join(process.env.VITE_PUBLIC, "electron-vite.svg"),
    webPreferences: {
      preload: u.join(O, "preload.mjs")
    }
  }), o.webContents.on("did-finish-load", () => {
    o == null || o.webContents.send("main-process-message", (/* @__PURE__ */ new Date()).toLocaleString()), o == null || o.webContents.send("window:maximized", o.isMaximized());
  }), o.on("maximize", () => {
    o == null || o.webContents.send("window:maximized", !0);
  }), o.on("unmaximize", () => {
    o == null || o.webContents.send("window:maximized", !1);
  }), R ? o.loadURL(R) : o.loadFile(u.join(x, "index.html"));
}
i.on("window:minimize", () => {
  o == null || o.minimize();
});
i.on("window:toggle-maximize", () => {
  o && (o.isMaximized() ? o.unmaximize() : o.maximize());
});
i.on("window:close", () => {
  o == null || o.close();
});
i.handle("window:is-maximized", () => (o == null ? void 0 : o.isMaximized()) ?? !1);
w.on("window-all-closed", () => {
  process.platform !== "darwin" && (w.quit(), o = null);
});
w.on("activate", () => {
  k.getAllWindows().length === 0 && N();
});
w.whenReady().then(() => {
  j(), Y(), Q(), ae(), de(), N();
});
export {
  ye as MAIN_DIST,
  x as RENDERER_DIST,
  R as VITE_DEV_SERVER_URL
};
