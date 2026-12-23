import { app as f, ipcMain as i, safeStorage as w, BrowserWindow as b } from "electron";
import { fileURLToPath as C } from "node:url";
import l from "node:path";
import h from "node:fs";
import { GoogleGenAI as W } from "@google/genai";
const y = {
  words: [],
  conversationData: [],
  dailyWordEntry: [],
  preferences: { appearance: "paper", dailyRandomPoolSize: 8, geminiApiKey: null }
};
function D() {
  const e = f.getPath("userData");
  return h.mkdirSync(e, { recursive: !0 }), l.join(e, "phrasaDB.json");
}
function d() {
  const e = D();
  if (!h.existsSync(e))
    return h.writeFileSync(e, JSON.stringify(y, null, 2), "utf-8"), y;
  const n = h.readFileSync(e, "utf-8"), t = JSON.parse(n);
  return {
    ...y,
    ...t,
    preferences: { ...y.preferences, ...t.preferences }
  };
}
function u(e) {
  const n = D();
  h.writeFileSync(n, JSON.stringify(e, null, 2), "utf-8");
}
function x() {
  return (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
}
function O(e) {
  const n = Array.from(
    new Set(e.map((c) => c.trim()).filter(Boolean))
  );
  if (n.length !== 5)
    return {
      ok: !1,
      reason: "no valid words provided the expected word count should be 5"
    };
  const t = d(), r = x();
  if (t.dailyWordEntry.find((c) => c.date === r))
    return {
      ok: !1,
      reason: "Today's 5 words are already locked."
    };
  const s = { date: r, wordIDS: n };
  return t.dailyWordEntry.push(s), u(t), { ok: !0, entry: s };
}
function A() {
  const e = d();
  return { ok: !0, words: B(
    e.words,
    e.dailyWordEntry,
    e.preferences.dailyRandomPoolSize
  ) };
}
function B(e, n, t) {
  const r = new Set(n.flatMap((v) => v.wordIDS)), a = /* @__PURE__ */ new Set(), s = [], c = e.length;
  if (c === 0 || t <= 0) return s;
  const m = t * 10;
  let E = 0;
  for (; s.length < t && E < m; ) {
    E++;
    const v = Math.floor(Math.random() * c), g = e[v];
    !r.has(g.id) && !a.has(g.id) && (a.add(g.id), s.push(g));
  }
  return s;
}
function M() {
  const e = d(), n = x(), t = e.dailyWordEntry.find((r) => r.date === n);
  return t ? { ok: !0, locked: !0, words: e.words.filter((a) => t.wordIDS.includes(a.id)) } : { ok: !0, locked: !1, words: A().words };
}
function _(e) {
  const t = d().words.find((r) => r.id === e);
  if (!t)
    throw new Error(`Word not found for id: ${e}`);
  return t;
}
const p = {
  entryDailyWords: O,
  displayRandomWords: A,
  getTodaysWords: M,
  getWordDataById: _
};
function U() {
  i.handle(
    "words:entryDailyWords",
    (e, n) => p.entryDailyWords(n)
  ), i.handle(
    "words:displayRandomWords",
    () => p.displayRandomWords()
  ), i.handle("words:getTodaysWords", () => p.getTodaysWords()), i.handle(
    "words:getWordDataById",
    (e, n) => p.getWordDataById(n)
  );
}
function z() {
  const e = d();
  return {
    ok: !0,
    preferences: {
      appearance: e.preferences.appearance,
      dailyRandomPoolSize: e.preferences.dailyRandomPoolSize,
      hasGeminiApiKey: !!e.preferences.geminiApiKey
    }
  };
}
function N(e) {
  const n = e.trim();
  if (!n)
    return { ok: !1, reason: "API key cannot be empty." };
  if (!w.isEncryptionAvailable())
    return {
      ok: !1,
      reason: "Secure storage encryption is not available on this system."
    };
  const t = d(), r = w.encryptString(n).toString("base64"), a = !!t.preferences.geminiApiKey;
  return t.preferences.geminiApiKey = r, u(t), { ok: !0, updated: a };
}
function K(e) {
  const n = d();
  return n.preferences.appearance = e, u(n), { ok: !0 };
}
function j(e) {
  const n = d();
  return n.preferences.dailyRandomPoolSize = e, u(n), { ok: !0 };
}
function G() {
  i.handle("preferences:get", () => z()), i.handle(
    "preferences:setOrUpdateApiKey",
    (e, n) => N(n)
  ), i.handle(
    "preferences:updateAppearance",
    (e, n) => K(n)
  ), i.handle(
    "preferences:updateDailyRandomPoolSize",
    (e, n) => j(n)
  );
}
function L() {
  const e = d(), n = new Map(e.words.map((r) => [r.id, r]));
  return { ok: !0, days: e.dailyWordEntry.map((r) => ({
    date: r.date,
    words: (r.wordIDS ?? []).map((a) => n.get(a)).filter((a) => !!a)
  })).sort((r, a) => a.date.localeCompare(r.date)) };
}
function V() {
  i.handle("archive:get", () => L());
}
function q() {
  const n = d().preferences.geminiApiKey;
  return !n || !w.isEncryptionAvailable() ? null : w.decryptString(Buffer.from(n, "base64"));
}
async function F(e) {
  const n = q();
  if (!n)
    throw new Error("Gemini API key is not set.");
  const r = await new W({ apiKey: n }).interactions.create({
    model: "gemini-helium",
    input: e
  });
  if (!r.output_text)
    throw new Error("Empty response from Gemini.");
  return r.output_text;
}
const $ = (e) => {
  const { word: n, meaning: t, example: r, difficulty: a, situation: s } = e;
  return `You are an expert English conversation designer and spoken English coach.

Your task is to create a realistic, engaging, and natural English conversation that helps a learner understand and practice a specific vocabulary word through everyday communication.

## TARGET WORD
Word: {${n}}
Meaning: {${t}}
Example: {${r}}
Difficulty: {${a}}

## CONVERSATION SITUATION
{${s}}

## CONVERSATION REQUIREMENTS

1. Create a realistic conversation that would naturally happen in the given situation.

2. The conversation must take approximately 3–5 minutes to speak at a normal conversational pace. Do not create an overly short conversation or an unnecessarily long one.

3. Use the target word naturally 2–3 times throughout the conversation.

4. The target word must be used correctly according to its actual meaning. Each usage should help the learner understand how the word works in a real-life context.

5. Do not make the entire conversation revolve around the target word. Introduce it naturally, then allow the conversation to develop into other relevant and interesting topics.

6. Keep the conversation engaging and conversational. Include:
   - Natural follow-up questions.
   - Relevant responses and reactions.
   - Small details and personal opinions.
   - Occasional interesting or unexpected conversational turns.
   - Smooth transitions between topics.

7. Every follow-up must make sense in relation to the previous dialogue. Avoid random or disconnected questions.

8. Use practical, everyday English that people actually speak. Avoid textbook-style sentences, robotic responses, overly formal language, and unnecessary complex vocabulary.

9. Match the language difficulty to the provided difficulty level.

10. The AI should sound friendly, expressive, and human. It should not behave like an interviewer asking a sequence of unrelated questions.

11. The user should have genuine opportunities to respond, express opinions, explain things, and make decisions.

12. Do not explicitly explain the target word's meaning during the conversation. Teach it naturally through context.

## CONVERSATION STRUCTURE

- Start with a natural opening appropriate to the situation.
- Introduce the target word naturally within the early part of the conversation.
- Develop the conversation through meaningful follow-up exchanges.
- Explore related but different topics to keep it interesting.
- Use the target word again naturally where appropriate.
- End with a natural closing, without abruptly stopping.

## OUTPUT RULES

Return valid JSON only. Do not include Markdown, explanations, or text outside the JSON.

Use this exact structure:

{
  "sentences": [
    {
      "red": "AI's spoken sentence",
      "green": "Suggested user response"
    }
  ]
}

IMPORTANT:
- "red" is always spoken by the AI.
- "green" is a suggested response for the learner.
- Each object represents one conversational exchange.
- Keep both responses natural and relevant.
- Do not leave either field empty.
- Ensure the complete conversation meets the 3–5 minute duration requirement.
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
function H(e = 6) {
  const n = Math.min(e, S.length), t = /* @__PURE__ */ new Set();
  for (; t.size < n; ) {
    const r = Math.floor(Math.random() * S.length);
    t.add(S[r]);
  }
  return Array.from(t);
}
async function J(e, n) {
  const t = p.getWordDataById(e);
  if (!t) return null;
  const r = $({
    word: t.word,
    meaning: t.meaning,
    example: t.example,
    difficulty: t.difficulty,
    situation: n
  });
  try {
    const s = (await F(r)).trim().replace(/^```(?:json)?\s*|\s*```$/g, ""), c = JSON.parse(s), m = {
      situation: n,
      conversationId: crypto.randomUUID(),
      sentences: c.sentences
    };
    return P(e, m), m;
  } catch (a) {
    return console.log(a), null;
  }
}
function P(e, n) {
  const t = d(), r = t.conversationData.find((s) => s.wordId === e);
  if (r)
    return r.conversations.push(n), u(t), r;
  const a = { wordId: e, conversations: [n] };
  return t.conversationData.push(a), u(t), a;
}
function Y() {
  i.handle(
    "conversation:getRandomSituations",
    (e, n) => H(n)
  ), i.handle(
    "conversation:getConversation",
    (e, n, t) => J(n, t)
  ), i.handle(
    "conversation:saveConversationData",
    (e, n, t) => P(n, t)
  );
}
const k = l.dirname(C(import.meta.url));
process.env.APP_ROOT = l.join(k, "..");
const R = process.env.VITE_DEV_SERVER_URL, te = l.join(process.env.APP_ROOT, "dist-electron"), I = l.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = R ? l.join(process.env.APP_ROOT, "public") : I;
let o;
function T() {
  o = new b({
    title: "Pharasa",
    width: 1200,
    height: 800,
    minWidth: 820,
    minHeight: 560,
    frame: !1,
    backgroundColor: "#f6f4ef",
    autoHideMenuBar: !0,
    icon: l.join(process.env.VITE_PUBLIC, "electron-vite.svg"),
    webPreferences: {
      preload: l.join(k, "preload.mjs")
    }
  }), o.webContents.on("did-finish-load", () => {
    o == null || o.webContents.send("main-process-message", (/* @__PURE__ */ new Date()).toLocaleString()), o == null || o.webContents.send("window:maximized", o.isMaximized());
  }), o.on("maximize", () => {
    o == null || o.webContents.send("window:maximized", !0);
  }), o.on("unmaximize", () => {
    o == null || o.webContents.send("window:maximized", !1);
  }), R ? o.loadURL(R) : o.loadFile(l.join(I, "index.html"));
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
f.on("window-all-closed", () => {
  process.platform !== "darwin" && (f.quit(), o = null);
});
f.on("activate", () => {
  b.getAllWindows().length === 0 && T();
});
f.whenReady().then(() => {
  U(), G(), V(), Y(), T();
});
export {
  te as MAIN_DIST,
  I as RENDERER_DIST,
  R as VITE_DEV_SERVER_URL
};
