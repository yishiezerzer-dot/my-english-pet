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
- Isolated phoneme recordings are NOT included. Until you add them, the game uses a synthesized fallback ("buh", "sss") that is only an approximation. Add them as `public/audio/phonemes/b.mp3` etc.; they are picked up automatically.
- The optional "say it" step (turn on in settings) only records and plays back locally. Nothing is uploaded or graded.

## Layout
- `src/content.ts` letters (phonics order), words, sight words, sentences, stories, vocabulary, shop items: add content here
- `src/curriculum.ts` the lesson path (letters, words, sight words, sentences, stories) and its step types
- `src/model.ts`, `src/state.tsx` two profiles, progress, stars, streak, coins, bunny level, spaced repetition
- `src/learn/` path map, lesson player and one component per step type (`steps/`)
- `src/play/` free play: the bunny's home, care in English, wardrobe, shop, mini-games, team party
- `src/art/` storybook watercolour SVG art: the bunny, word pictures, shop items, room scenes
- `src/screens/` start, profile, adopt, hub, settings (hold the gear for 2 seconds); `src/theme.css`, `src/kit.tsx` design system
- `docs/OVERHAUL.md` design and content rules
