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
- Recorded voice: Hebrew lines are MP3s in `public/audio/he/` made with [BlueTTS](https://github.com/maxmelichov/BlueTTS) (MIT), voice "maya"; English words, phrases and letter names use BlueTTS voice "noa" (BlueV3 voices are LibriTTS-R speakers, CC BY 4.0). Shipped clips are listed in `public/audio/manifest.json`, and `scripts/audio-ledger.json` records each clip's checksum, the exact input that made it and its review status.
- New or changed lines never go straight into the app. The generator stages takes; a person listens; only approved takes ship:
  ```
  # once: BlueTTS next to this folder (or set BLUETTS_DIR), see its README
  cd ..; git clone https://github.com/maxmelichov/BlueTTS.git; cd BlueTTS; uv sync
  uv run python -c "from huggingface_hub import snapshot_download as d; d('notmax123/BlueV3-onnx', allow_patterns=['onnx/*', 'voices/*', 'frontend/*'], local_dir='bluev3_onnx')"
  # every time (from this folder)
  python scripts/gen_audio.py --dry-run      # what is missing or has a changed input
  python scripts/gen_audio.py                # stage takes in audio-staging/ (public/audio is never touched)
  python scripts/gen_audio.py --only he/814f82ef.mp3   # retake one clip
  # letter sounds and letter names: three candidate takes each (phonemes/s~1.mp3, ~2, ~3), cut from Noa's output
  uv run --project ../BlueTTS python scripts/gen_phonics.py --sounds satpin --names abcdefghijklmnopqrstuvwxyz
  #   approve ONE take per clip (phonemes/s~2.mp3<TAB>your name): it ships as phonemes/s.mp3
  # listen to the takes in audio-staging/, then list the approved ones in audio-staging/approved.txt:
  #   he/814f82ef.mp3<TAB>your name<TAB>optional note
  python scripts/promote_audio.py --dry-run
  python scripts/promote_audio.py            # ships them; replaced clips are kept in audio-archive/<time>/
  python scripts/promote_audio.py --rollback <time>
  ```
  BlueTTS is required; there is no automatic fallback. `--engine edge` uses the Microsoft voices "Hila"/"Ava" (needs `pip install edge-tts`) only when asked for, and it cannot read exact pronunciations (`ipa:` lines are left out). A take that fails its decode/level checks is reported and nothing ships. Generating or decoding cleanly never counts as approval.
- `npm run audit` (also run in CI before every deploy) checks lesson IDs, 500 seeded builds of every lesson, saved-data migration fixtures, and that every shipped clip still matches its ledger checksum. `python scripts/gen_audio.py --check` checks the ledger and manifest from the generator side.
- Anything without a recording (e.g. a line not approved yet) falls back to the device's speech voice; so does a clip that fails to load or stalls (after 6 seconds).
- Letter sounds are stored by sound, not by letter: c plays `phonemes/k.mp3` (no c.mp3), `q.mp3` is /kw/ for qu, `x.mp3` is /ks/ (end of box). Words are split into one segment per sound (`segments()` in src/content.ts: quiz = qu | i | z); blending, building and the sound-it-out button use those segments. The reviewed table of all bank words is `scripts/fixtures/segments.json`, checked by `npm run audit`.
- Each letter group has four core words (`CORE_WORDS`): its words lesson models, practices and checks them, its title on the map is that list, and reviews only ask for core words already practiced. Other decodable words appear once as a supported "new word to try".
- A lesson starts with up to two of the girl's own items that are due, misses first (only items taught before that lesson). A check she needed help with comes back two steps later as practice. In free play each game uses words she already knows plus one new word, shown first; a new food is asked by its word alone until she has picked it twice. Listening in play is logged as `listen:<word>`.
- Letter sounds (`public/audio/phonemes/<letter>.mp3`) are never synthesised from a spelling (the device voice reads "sssss" as "ess ess ess"). Until a letter's sound is approved, its sound button plays the key word ("sun") instead, and questions about that sound are played but not scored.
- Answers are logged as evidence: right first try on an independent check (`check` steps) moves a skill's review schedule; right first try on a practice step counts as guided; right after a mistake or after the sound-it-out button counts as helped. Reading (`word:`) and building (`build:`) a word are logged apart.
- The optional "say it" step is off unless an adult turns it on in settings. It records and plays back locally only; nothing is uploaded, kept or graded, and the microphone is released when the step ends.
- The release before this pipeline is tagged `audio-baseline-84c5a1e` (all 1,027 clips and the manifest) for rollback.

## Layout
- `src/content.ts` letters (phonics order), words, sight words, sentences, stories, vocabulary, shop items: add content here
- `src/voice-lines.ts` Hebrew lines built from templates (greetings with the bunny's name); every variant gets a recording
- `src/curriculum.ts` the lesson path (letters, words, sight words, sentences, stories) and its step types
- `src/model.ts`, `src/state.tsx` two profiles, progress, stars, streak, coins, bunny level, spaced repetition
- `src/learn/` path map, lesson player and one component per step type (`steps/`)
- `src/play/` free play: the bunny's home, care in English, wardrobe, shop, mini-games, team party
- `src/art/` storybook watercolour SVG art: the bunny, word pictures, shop items, room scenes
- `src/screens/` start, profile, adopt, hub, settings (hold the gear for 2 seconds); `src/theme.css`, `src/kit.tsx` design system
- `docs/OVERHAUL.md` design and content rules
