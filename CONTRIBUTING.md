# Contributing to Phrasa

Thanks for helping improve Phrasa! This guide covers how the repo is organized, how to run it locally, and a few Electron-specific gotchas to keep in mind.

## Local Setup (Fork & PR Workflow)

1. **Fork** this repo on GitHub (click **Fork** in the top-right corner of [senpai60/phrasa](https://github.com/senpai60/phrasa)).
2. **Clone your fork** (replace `<your-username>` with your GitHub username):
   ```bash
   git clone https://github.com/<your-username>/phrasa.git
   cd phrasa
   ```
3. **Add the original repo as `upstream`** (so you can stay synced):
   ```bash
   git remote add upstream https://github.com/senpai60/phrasa.git
   ```
4. **Create a new branch** for your change:
   ```bash
   git checkout -b feat/short-feature-name
   ```
5. **Install dependencies & start dev mode** (Vite + Electron):
   ```bash
   npm install
   npm run dev
   ```
6. **Push your branch to your fork** and open a **Pull Request** back to `senpai60/phrasa`:
   ```bash
   git add .
   git commit -m "feat: short description of your change"
   git push -u origin feat/short-feature-name
   ```
7. *(Optional — keeping your fork synced later):*
   ```bash
   git fetch upstream
   git checkout main
   git merge upstream/main
   ```
8. If you want to test Gemini dialogue generation, open **Preferences** inside the app and save your own Gemini API key. Never commit keys or `.env` files.

## Project Conventions

### Adding a New Feature
Keep frontend and backend work organized by feature:

- **Renderer (React):** `src/features/<feature-name>/`
- **Main process (Electron):**
  - `electron/<feature>/<feature>Service.ts` — business logic and DB access
  - `electron/<feature>/<feature>Ipc.ts` — `ipcMain.handle(...)` registrations
  - Register in `electron/main.ts` inside `app.whenReady()`
  - Expose in `electron/preload.ts` via `contextBridge.exposeInMainWorld(...)`
  - Add TypeScript types in `electron/electron-env.d.ts`

### Electron Gotchas (Read Before Changing Build or IPC)
- **Use `HashRouter`, not `BrowserRouter`** — packaged Electron loads `file://.../dist/index.html`.
- **Keep native/Node-heavy packages external in `vite.config.ts`** — `@google/genai`, `msedge-tts`, `ws`, `bufferutil`, and `utf-8-validate` must stay in `rollupOptions.external` so Rollup doesn't break optional native imports.
- **Never expose secrets to the renderer** — decrypt `geminiApiKey` only in the main process (`electron/conversation/gemini.ts`). Only return booleans like `hasGeminiApiKey` over IPC.
- **Use local dates for daily features** — `new Date().toLocaleDateString("en-CA")` produces local `YYYY-MM-DD` (avoid `toISOString().split("T")[0]`, which rolls over at UTC midnight).
- **Never call `app.getPath("userData")` at module import time** — compute paths lazily inside functions after `app.whenReady()`.
- **Always call `readDB()` with defaults merged** — adding a new field to `Preferences` or `MainDb` must also be added to `defaultDB` in `electron/db/jsonDB.ts` so older local databases keep working.
- **Restart `npm run dev` after editing `electron/main.ts`, `preload.ts`, or `*Ipc.ts`** — renderer HMR reloads automatically, main/preload changes need a restart.

### Styling
- Reuse design tokens in `src/styles/tokens.css` (`--bg`, `--surface`, `--ink`, `--sage`, `--border`, `--font-serif`, `--font-sans`, `--font-mono`).
- Check your UI in **both** **Paper** (light) and **Midnight Ink** (dark) themes.

## Before Opening a Pull Request

Run these checks locally and fix any new issues:

```bash
npx tsc --noEmit
npm run lint
npx vite build
```

Then:
- Keep PRs small and focused on one feature or bug fix.
- Include screenshots or a short screen recording for UI changes.
- Explain how you tested Electron main-process or IPC changes.
- Avoid committing generated artifacts (`dist/`, `dist-electron/`, `release/`).

## Good First Areas
Check the [Roadmap in README.md](README.md#roadmap) or open an issue before tackling a larger feature so we can align on design first.
