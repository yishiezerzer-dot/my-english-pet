# My English Pet – חיית האנגלית שלי

React + TypeScript + Vite. No backend, no accounts, no analytics. Progress is stored in the browser's localStorage.

## Run
```
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/ (serve it over http, not file://)
```
Use Chrome or Edge (best Hebrew and English speech voices). Tap once on the first screen to enable audio.

## Audio
- Hebrew narration and English words use browser speech synthesis. If no Hebrew voice exists, the game shows Hebrew captions and the dashboard says so.
- Isolated phoneme recordings are NOT included. Until you add them, the game uses a synthesized fallback ("buh", "sss") that is only an approximation.
- Add recorded files in `public/audio/` (see `public/audio/README.txt`): `phonemes/b.mp3` (the sound /b/), `letters/b.mp3` (the name "bee"), `words/apple.mp3`. They are picked up automatically; the parent dashboard shows how many of 26 phonemes are recorded.
- The microphone in "Listen & Repeat" only records and plays back locally. Nothing is uploaded or analysed, and nobody is graded on it.

## Layout
- `src/data.ts` letters, words, vocabulary, shop, rooms: add content here
- `src/engine.ts` adaptive logic (skills, spaced repetition, mastery, session planning inputs)
- `src/questions.tsx`, `src/Games.tsx`, `src/Play.tsx` mini-games and the daily session
- `src/Home.tsx` pet care, rooms, shop; `src/Dashboard.tsx` adult dashboard (hold the gear button for 2 seconds)
