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
- Recorded voice: every Hebrew line is pre-generated as MP3 into `public/audio/` with [BlueTTS](https://github.com/maxmelichov/BlueTTS) (MIT), voice "maya"; every English word, phrase and letter name with BlueTTS voice "noa" (BlueV3 voices are LibriTTS-R speakers, CC BY 4.0). All clips are listed in `public/audio/manifest.json`. After changing or adding any Hebrew line or English word, regenerate (only new lines are created):
  ```
  # once: BlueTTS next to this folder (or set BLUETTS_DIR), see its README
  cd ..; git clone https://github.com/maxmelichov/BlueTTS.git; cd BlueTTS; uv sync
  uv run python -c "from huggingface_hub import snapshot_download as d; d('notmax123/BlueV3-onnx', allow_patterns=['onnx/*', 'voices/*', 'frontend/*'], local_dir='bluev3_onnx')"
  # once: in this folder
  python -m venv .venv
  .venv\Scripts\python -m pip install edge-tts
  # every time
  .venv\Scripts\python scripts\gen_audio.py
  ```
  Without BlueTTS, the script falls back to the edge-tts voices "Hila" and "Ava". `--force-he` regenerates all Hebrew lines, `--force-en` all English, `--force` everything.
- Anything without a recording (e.g. a pet name typed by hand) falls back to browser speech synthesis.
- Hebrew narration and English words use browser speech synthesis only as that fallback. If no Hebrew voice exists, the game shows Hebrew captions and the dashboard says so.
- Isolated phoneme recordings are NOT included. Until you add them, the game uses a synthesized fallback ("buh", "sss") that is only an approximation.
- Add recorded files in `public/audio/` (see `public/audio/README.txt`): `phonemes/b.mp3` (the sound /b/), `letters/b.mp3` (the name "bee"), `words/apple.mp3`. They are picked up automatically; the parent dashboard shows how many of 26 phonemes are recorded.
- The microphone in "Listen & Repeat" only records and plays back locally. Nothing is uploaded or analysed, and nobody is graded on it.

## Layout
- `src/data.ts` letters, words, vocabulary, shop, rooms: add content here
- `src/engine.ts` adaptive logic (skills, spaced repetition, mastery, session planning inputs)
- `src/questions.tsx`, `src/Games.tsx`, `src/Play.tsx` mini-games and the daily session
- `src/Home.tsx` pet care, rooms, shop; `src/Dashboard.tsx` adult dashboard (hold the gear button for 2 seconds)
