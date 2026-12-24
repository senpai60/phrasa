# Pharasa

A minimal, local-first desktop app for building active English vocabulary — pick **5 compulsory words each day**, generate natural everyday dialogues with Gemini, and practice speaking out loud in an animated **Red Light / Green Light** arena powered by Microsoft Neural TTS.

Built with **Electron**, **React 18**, **TypeScript**, and **Vite**.

---

## Features

### Available Now
- **Daily 5 Compulsory Words** — Draws a random pool of words from a local 150-word seeded database and locks your chosen 5 words for the day.
- **Word Detail & AI Dialogue Generator** — Click any word to view its meaning, example, difficulty, and generate natural A2–B1 everyday dialogues for random real-life situations (e.g. *Cafe*, *Job Interview*, *Airport*) using Gemini (`@google/genai`). Generated chats save locally and auto-load on revisit.
- **Red Light / Green Light Speaking Arena** — Full-screen speaking drill with illuminated traffic beacons, animated waveform, word-count-based SVG countdown timer, target-word highlighting, speed modes (`Chill` / `Flow` / `Turbo`), blind listening mode, combo scoring, confetti completion screen, and keyboard shortcuts (`Space`, `P`, `R`, `Esc`).
- **Microsoft Neural TTS (Zero API Key)** — Uses `msedge-tts` with 3 selectable Neural voices saved in Preferences:
  - `en-IN-NeerjaExpressiveNeural` *(default — India · EN)*
  - `en-US-GuyNeural` *(US · EN)*
  - `en-GB-RyanNeural` *(UK · EN)*
  - Includes background audio pre-fetching for instant playback and automatic fallback to browser `speechSynthesis` when offline.
- **Archive & Search** — Browse past locked days and search saved words by term, meaning, or category.
- **Preferences & Local Encryption** — Switch between **Paper** (light) and **Midnight Ink** (dark) themes, adjust daily pool size (`8` / `12` / `16`), preview/select TTS voices, and store your Gemini API key encrypted with Electron `safeStorage` (Windows DPAPI / macOS Keychain).
- **Custom Frameless Window** — Custom draggable header with integrated minimize, maximize/restore, and close controls.

### In Progress / UI Only
- **Interview Studio (`/interview`)** — Tab UI and Resume / LinkedIn Profile PDF upload slots in Preferences are ready; PDF parsing and AI mock interview logic are not wired yet.
- **Track Calendar** — Visual calendar rail is currently static sample layout and ready to be connected to live `dailyWordEntry` data.
- **Word Usage Notes & Pronunciation Button** — Personal note textarea and pronounce button on detail/card screens are UI placeholders.

---

## Tech Stack

- **Desktop Shell:** Electron 30 (`contextBridge` IPC, `safeStorage`, frameless window)
- **Frontend:** React 18, TypeScript, React Router (`HashRouter`), pure CSS custom properties
- **Build Tool:** Vite 5 + `vite-plugin-electron`
- **AI Dialogues:** `@google/genai` (BYO Gemini API key, stored encrypted locally)
- **Voice Synthesis:** `msedge-tts` (Microsoft Edge Neural Read Aloud)
- **Storage:** Local JSON database (`phrasaDB.json` inside OS `userData`)

---

## Getting Started

### Prerequisites
- **Node.js** 18+ (20+ recommended)
- **npm**
- A **Gemini API key** (optional — only needed to generate new dialogues; everything else works without it)

### Installation & Local Dev

```bash
git clone https://github.com/senpai60/phrasa.git
cd phrasa
npm install
npm run dev
```

### Setting Up Your Gemini API Key
You do **not** need a `.env` file. Launch the app, click the **Preferences** sliders icon in the top-right header, paste your Gemini API key, and click **Save**. The key is encrypted using your OS keychain via Electron's `safeStorage` and stored only on your machine.

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Vite dev server and launches Electron |
| `npx tsc --noEmit` | Runs strict TypeScript type checks |
| `npm run lint` | Runs ESLint (`--max-warnings 0`) |
| `npx vite build` | Builds renderer and Electron bundles |
| `npm run build` | Type-checks, builds, and packages installers via `electron-builder` |

---

## Project Structure

```text
pharasa/
├── electron/                     # Electron main process & preload bridge
│   ├── main.ts                   # BrowserWindow setup, frameless controls, IPC registration
│   ├── preload.ts                # contextBridge APIs (WordsApi, PreferencesApi, ArchiveApi, ConversationApi, TtsApi)
│   ├── electron-env.d.ts         # Global Window API TypeScript declarations
│   ├── db/
│   │   ├── jsonDB.ts             # Local phrasaDB.json read/write with safe default merging
│   │   └── wordDB.ts             # 150 seeded vocabulary words
│   ├── words/                    # Daily draw, lock 5 words, lookup by ID (service + IPC)
│   ├── archive/                  # Join dailyWordEntry with words, sorted newest first
│   ├── conversation/             # Random situations, Gemini prompt, JSON parse & save
│   ├── preferences/              # Theme, pool size, TTS voice, encrypted API key
│   ├── tts/                      # Microsoft Neural TTS synthesis via msedge-tts
│   └── types/                    # Shared ambient backend types (db.d.ts, wordService.d.ts)
│
└── src/                          # React renderer
    ├── App.tsx                   # HashRouter routes (/, /archive, /interview, /word/:wordId)
    ├── context/                  # DailyFiveContext, WordDetailContext
    ├── hooks/                    # useDailyFive
    ├── shared/                   # Icons.tsx, voices.ts
    ├── styles/tokens.css         # Paper & Midnight Ink CSS design tokens
    └── features/
        ├── header/               # Frameless top bar, nav tabs, theme toggle, window controls
        ├── daily-five/           # CompulsoryTray (picker) & TodaysWords (locked view)
        ├── words/                # WordPool & WordCard
        ├── word-detail/          # WordDetailView, ConversationSim, SituationPicker, ConversationMessages
        ├── simulator/            # SimulatorArena (Red/Green game), speakingTime.ts, simulator.css
        ├── archive/              # ArchiveView with search
        ├── interview/            # InterviewView (UI scaffold)
        ├── calendar/             # TrackCalendar (static visual rail)
        └── preferences/          # PreferencesModal
```

---

## Architecture & Data Storage

All backend calls go through Electron's `contextBridge` in `electron/preload.ts`:

```text
React (src/) ──▶ window.*Api (preload.ts) ──▶ ipcMain.handle (*Ipc.ts) ──▶ *Service.ts ──▶ phrasaDB.json
```

- **Local database location:**
  - Windows: `%APPDATA%\pharasa\phrasaDB.json`
  - macOS: `~/Library/Application Support/pharasa/phrasaDB.json`
  - Linux: `~/.config/pharasa/phrasaDB.json`
- **Privacy:** Your words, saved conversations, preferences, and encrypted Gemini API key stay strictly on your local machine. Decrypted API keys are read only inside the Electron main process and are never sent back to the renderer.

---

## Roadmap

- [ ] Wire **TrackCalendar** and header streak badge to real `dailyWordEntry` history
- [ ] Save personal word notes & mark-as-used states per day
- [ ] Track completed **Simulator Arena** practice sessions in the DB
- [ ] Persist Resume & LinkedIn PDFs and implement **AI Interview Studio**
- [ ] Clean up unused `SAMPLE_WORDS` in `WordPool.tsx` and unused `bcrypt` dependency
- [ ] Add custom app icons and installer branding in `electron-builder.json5`
- [ ] Add automated tests for backend services and speaking timer helpers

---

## Contributing

Contributions, bug reports, and ideas are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md) before opening a pull request.

For security concerns (especially around API key storage or Electron IPC), see [SECURITY.md](SECURITY.md).

## License

Licensed under the [MIT License](LICENSE).
