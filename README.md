# Arcade

A clean, modern browser hub for **Snake**, **Sudoku**, and **Tic-Tac-Toe**, built with Vite and React.

## Run locally

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

## Build for production

```bash
npm run build
npm run preview
```

Static files are output to `dist/` and can be hosted on any static file host.

## Railway public access

Production uses `PAUSE_PUBLIC_ACCESS=true` via `railway.toml` (`environments.production.deploy`) to show a maintenance page instead of the games.

To **resume** public play, remove that production `startCommand` override (or set `startCommand = "npm run start"` without the env var) and redeploy. You can also toggle `sleepApplication` on the Railway service via the GraphQL API if you have a project token.

## Games

- **Snake** — Arrow keys or WASD; Space to pause; on-screen D-pad for touch. High score is saved in `localStorage`.
- **Sudoku** — Easy / medium puzzles; Check, Hint (3 per puzzle), New puzzle, Reset.
- **Tic-Tac-Toe** — Two players or vs unbeatable AI (you play X).

## Audio

- **Music** and **FX** toggles in the header. Ambient music is generated in the browser (no audio files). Click anywhere once to allow playback (browser policy).
- Preferences are stored in `localStorage`.