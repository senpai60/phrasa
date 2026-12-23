import { app as m, ipcMain as i, safeStorage as w, BrowserWindow as D } from "electron";
import { fileURLToPath as W } from "node:url";
import c from "node:path";
import f from "node:fs";
import { GoogleGenAI as x } from "@google/genai";
const g = {
  words: [],
  conversationData: [],
  dailyWordEntry: [],
  preferences: { appearance: "paper", dailyRandomPoolSize: 8, geminiApiKey: null }
};
function E() {
  const n = m.getPath("userData");
  return f.mkdirSync(n, { recursive: !0 }), c.join(n, "phrasaDB.json");
}
function s() {
  const n = E();
  if (!f.existsSync(n))
    return f.writeFileSync(n, JSON.stringify(g, null, 2), "utf-8"), g;
  const e = f.readFileSync(n, "utf-8"), t = JSON.parse(e);
  return {
    ...g,
    ...t,
    preferences: { ...g.preferences, ...t.preferences }
  };
}
function u(n) {
  const e = E();
  f.writeFileSync(e, JSON.stringify(n, null, 2), "utf-8");
}
function k() {
  return (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
}
function B(n) {
  const e = Array.from(
    new Set(n.map((l) => l.trim()).filter(Boolean))
  );
  if (e.length !== 5)
    return {
      ok: !1,
      reason: "no valid words provided the expected word count should be 5"
    };
  const t = s(), r = k();
  if (t.dailyWordEntry.find((l) => l.date === r))
    return {
      ok: !1,
      reason: "Today's 5 words are already locked."
    };
  const d = { date: r, wordIDS: e };
  return t.dailyWordEntry.push(d), u(t), { ok: !0, entry: d };
}
function A() {
  const n = s();
  return { ok: !0, words: O(
    n.words,
    n.dailyWordEntry,
    n.preferences.dailyRandomPoolSize
  ) };
}
function O(n, e, t) {
  const r = new Set(e.flatMap((v) => v.wordIDS)), a = /* @__PURE__ */ new Set(), d = [], l = n.length;
  if (l === 0 || t <= 0) return d;
  const y = t * 10;
  let R = 0;
  for (; d.length < t && R < y; ) {
    R++;
    const v = Math.floor(Math.random() * l), h = n[v];
    !r.has(h.id) && !a.has(h.id) && (a.add(h.id), d.push(h));
  }
  return d;
}
function M() {
  const n = s(), e = k(), t = n.dailyWordEntry.find((r) => r.date === e);
  return t ? { ok: !0, locked: !0, words: n.words.filter((a) => t.wordIDS.includes(a.id)) } : { ok: !0, locked: !1, words: A().words };
}
function _(n) {
  const t = s().words.find((r) => r.id === n);
  if (!t)
    throw new Error(`Word not found for id: ${n}`);
  return t;
}
const p = {
  entryDailyWords: B,
  displayRandomWords: A,
  getTodaysWords: M,
  getWordDataById: _
};
function z() {
  i.handle(
    "words:entryDailyWords",
    (n, e) => p.entryDailyWords(e)
  ), i.handle(
    "words:displayRandomWords",
    () => p.displayRandomWords()
  ), i.handle("words:getTodaysWords", () => p.getTodaysWords()), i.handle(
    "words:getWordDataById",
    (n, e) => p.getWordDataById(e)
  );
}
function L() {
  const n = s();
  return {
    ok: !0,
    preferences: {
      appearance: n.preferences.appearance,
      dailyRandomPoolSize: n.preferences.dailyRandomPoolSize,
      hasGeminiApiKey: !!n.preferences.geminiApiKey
    }
  };
}
function N(n) {
  const e = n.trim();
  if (!e)
    return { ok: !1, reason: "API key cannot be empty." };
  if (!w.isEncryptionAvailable())
    return {
      ok: !1,
      reason: "Secure storage encryption is not available on this system."
    };
  const t = s(), r = w.encryptString(e).toString("base64"), a = !!t.preferences.geminiApiKey;
  return t.preferences.geminiApiKey = r, u(t), { ok: !0, updated: a };
}
function U(n) {
  const e = s();
  return e.preferences.appearance = n, u(e), { ok: !0 };
}
function G(n) {
  const e = s();
  return e.preferences.dailyRandomPoolSize = n, u(e), { ok: !0 };
}
function $() {
  i.handle("preferences:get", () => L()), i.handle(
    "preferences:setOrUpdateApiKey",
    (n, e) => N(e)
  ), i.handle(
    "preferences:updateAppearance",
    (n, e) => U(e)
  ), i.handle(
    "preferences:updateDailyRandomPoolSize",
    (n, e) => G(e)
  );
}
function j() {
  const n = s(), e = new Map(n.words.map((r) => [r.id, r]));
  return { ok: !0, days: n.dailyWordEntry.map((r) => ({
    date: r.date,
    words: (r.wordIDS ?? []).map((a) => e.get(a)).filter((a) => !!a)
  })).sort((r, a) => a.date.localeCompare(r.date)) };
}
function K() {
  i.handle("archive:get", () => j());
}
function F() {
  const e = s().preferences.geminiApiKey;
  return !e || !w.isEncryptionAvailable() ? null : w.decryptString(Buffer.from(e, "base64"));
}
async function V(n) {
  const e = F();
  if (!e)
    throw new Error("Gemini API key is not set.");
  const r = await new x({ apiKey: e }).interactions.create({
    model: "gemini-helium",
    input: n
  });
  if (!r.output_text)
    throw new Error("Empty response from Gemini.");
  return r.output_text;
}
const H = (n) => {
  const { word: e, meaning: t, example: r, situation: a } = n;
  return `You are a friendly spoken English coach helping a learner truly understand and use one target word in real life.

## TARGET WORD
Word: ${e}
Meaning: ${t}
Example: ${r}

## SITUATION
${a}

## MOST IMPORTANT RULE — SIMPLE ENGLISH ONLY
The target word "${e}" must be the ONLY difficult word in the entire conversation.
- Every other word must be very simple, everyday spoken English (A2–B1 level) that anyone immediately understands.
- NEVER use rare words, literary words, fancy adjectives, heavy idioms, or slang (avoid words like "gusts", "rusty", "snagged", "cringing", "sleek", "collocations", "trade-offs", "daunting", etc.).
- Even if "${e}" is a hard word, keep ALL surrounding words basic and clear.

Compare:
- BAD: "I am shocked my rusty balcony chair managed to withstand those strong gusts." (too many hard words!)
- GOOD: "My old chair is still strong. It can withstand heavy wind and rain." (only the target word stands out!)

## CONVERSATION STYLE
1. Make it feel like a real, friendly chat two normal people actually have in "${a}".
2. Keep every single line SHORT: 1–2 simple sentences (about 8–18 words). Easy to read and speak out loud.
3. Write **10 to 12 exchanges** total — crisp, connected, and natural (not long, not rushed).
4. Use "${e}" naturally **3 to 4 times** across the conversation, including in the learner's ("green") lines so the learner practices saying it too.
5. Make each sentence around "${e}" give a clear clue about its meaning through simple real-life experience (work, weather, phone, travel, friends, food, etc.) — without giving a dictionary definition.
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
}, S = [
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
function J(n = 6) {
  const e = Math.min(n, S.length), t = /* @__PURE__ */ new Set();
  for (; t.size < e; ) {
    const r = Math.floor(Math.random() * S.length);
    t.add(S[r]);
  }
  return Array.from(t);
}
async function q(n, e) {
  const t = p.getWordDataById(n);
  if (!t) return null;
  const r = H({
    word: t.word,
    meaning: t.meaning,
    example: t.example,
    difficulty: t.difficulty,
    situation: e
  });
  try {
    const d = (await V(r)).trim().replace(/^```(?:json)?\s*|\s*```$/g, ""), l = JSON.parse(d), y = {
      situation: e,
      conversationId: crypto.randomUUID(),
      sentences: l.sentences
    };
    return P(n, y), y;
  } catch (a) {
    return console.log(a), null;
  }
}
function P(n, e) {
  const t = s(), r = t.conversationData.find((d) => d.wordId === n);
  if (r)
    return r.conversations.push(e), u(t), r;
  const a = { wordId: n, conversations: [e] };
  return t.conversationData.push(a), u(t), a;
}
function Y(n) {
  const t = s().conversationData.find((r) => r.wordId === n);
  return t ? t.conversations : [];
}
function Q() {
  i.handle(
    "conversation:getRandomSituations",
    (n, e) => J(e)
  ), i.handle(
    "conversation:getConversationsByWordId",
    (n, e) => Y(e)
  ), i.handle(
    "conversation:getConversation",
    (n, e, t) => q(e, t)
  ), i.handle(
    "conversation:saveConversationData",
    (n, e, t) => P(e, t)
  );
}
const I = c.dirname(W(import.meta.url));
process.env.APP_ROOT = c.join(I, "..");
const b = process.env.VITE_DEV_SERVER_URL, re = c.join(process.env.APP_ROOT, "dist-electron"), C = c.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = b ? c.join(process.env.APP_ROOT, "public") : C;
let o;
function T() {
  o = new D({
    title: "Pharasa",
    width: 1200,
    height: 800,
    minWidth: 820,
    minHeight: 560,
    frame: !1,
    backgroundColor: "#f6f4ef",
    autoHideMenuBar: !0,
    icon: c.join(process.env.VITE_PUBLIC, "electron-vite.svg"),
    webPreferences: {
      preload: c.join(I, "preload.mjs")
    }
  }), o.webContents.on("did-finish-load", () => {
    o == null || o.webContents.send("main-process-message", (/* @__PURE__ */ new Date()).toLocaleString()), o == null || o.webContents.send("window:maximized", o.isMaximized());
  }), o.on("maximize", () => {
    o == null || o.webContents.send("window:maximized", !0);
  }), o.on("unmaximize", () => {
    o == null || o.webContents.send("window:maximized", !1);
  }), b ? o.loadURL(b) : o.loadFile(c.join(C, "index.html"));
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
m.on("window-all-closed", () => {
  process.platform !== "darwin" && (m.quit(), o = null);
});
m.on("activate", () => {
  D.getAllWindows().length === 0 && T();
});
m.whenReady().then(() => {
  z(), $(), K(), Q(), T();
});
export {
  re as MAIN_DIST,
  C as RENDERER_DIST,
  b as VITE_DEV_SERVER_URL
};
