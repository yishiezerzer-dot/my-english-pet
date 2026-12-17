# My English Bunny: overhaul spec

Two Hebrew-speaking girls, **9 years old**, beginners in English and still building Hebrew reading. The app teaches English
from letters to words, sight words, sentences and short stories, with a bunny who guides them and who they care for in free play.
Phone-first PWA (Vite + React 19 + TS, plain CSS, no new npm packages). Progress only in localStorage. No server.

## Decisions (agreed with the parent)
- **Mixed structure**: a guided path (one lesson a day, ~10 min, day streak) + free play with the bunny that still teaches.
- **Phonics order** for letters (s a t p i n ...), plus an alphabet song and A to Z ordering.
- Each letter: name, sound, lower + upper case, a picture word ("B is for ball"), finger tracing. Lower case first.
- Path ends with sight words, sentences and short picture stories.
- **Age-appropriate tone**: a game for 9-year-olds (levels, stars, collecting, challenges). Content starts from basics but never babyish
  ("כל הכבוד!" is fine; no baby talk, no "yay little one").
- **Bunny only** (no other pets). Each girl names her and picks her fur colour. She levels up from learning XP, unlocks clothes/toys/home items.
- Free play: feed, dress, wash, play with the bunny **in English** using words already met; mini-games; shop with coins.
- **Hebrew throughout** for instructions, always spoken by Maya (tap any Hebrew text to hear it again), written **with niqqud** so the girls
  practise reading Hebrew too. Keep on-screen Hebrew short.
- **Saying words aloud (microphone) is optional only**, always skippable, never graded, can be turned off in settings.
- No parent statistics screen. Only a small settings page behind a 2-second hold (volumes, mic step, reset).
- Two profiles (coral = קוֹרָל, shanel = שַׁנֶל), each at her own pace; a light shared weekly challenge (TEAM_GOAL lessons together), no competition.
- **Storybook design**: warm paper, watercolour washes, sepia ink, hand-cut imperfect shapes, painted stars. Nothing should look like
  flat geometric clip-art or emoji. **No emoji anywhere in the UI**: pictures come from `<Pic id>` (word pictures) and `<Bunny>` / `<ItemArt>`.

## Files and ownership
| area | files | owner |
|---|---|---|
| content | `src/content.ts` (letters, words, sight words, sentences, stories, vocab, shop items, picture ids) | lead (agents may ADD entries if a screen needs one; never rename) |
| path | `src/curriculum.ts` (lessons as data: `Step` union), `src/model.ts` (profile, skills, stars, XP, coins, streak) | lead |
| state | `src/state.tsx`: `useGame()` -> `{ p, mut, answer(skill, ok), finishLesson({lessonId, firstTry, total}), earn(coins, xp) }` | lead |
| design system | `src/theme.css` (tokens + base classes) and `src/kit.tsx` (Btn, IconBtn, SpeakBtn, He, En, EnSentence, Screen, TopBar, Pips, Bar, Modal, Stars, Coin, CoinChip, Icon) | lead |
| audio | `src/audio.ts`: `sayHe(text)`, `sayEn(text, slow?)`, `sayLetterName(l)`, `sayLetterSound(l, withWord?)`, `blendWord(word, onStep)`, `sfx(name)`, `confetti()`, `stopSpeaking()`, `recordAndPlayback(ms)` | lead |
| shell | `src/App.tsx`, `src/screens/*` (splash, profile, adopt, hub, settings) | lead |
| word pictures | `src/art/pics-a.tsx` (ids a..l), `src/art/pics-b.tsx` (ids m..z) | art agents |
| bunny & world | `src/art/Bunny.tsx`, `src/art/items.tsx` (`ItemArt`), `src/art/scenes.tsx` (room backgrounds) | bunny agent |
| learning path | `src/learn/**` (exports `PathMap`, `LessonPlayer` from `src/learn/index.tsx`) | learn agent |
| free play | `src/play/**` (exports `BunnyHome` from `src/play/index.tsx`) | free-play agent |

`legacy-src/` holds the previous app for reference only (ideas, tracing code, mini-games). Never import from it.
Each agent edits **only its own files**. If you need something from a lead-owned file, add it inside your own area or note it in your report.

## Voice and text rules
- Every Hebrew line spoken must be a **string literal** in the code (`sayHe('...')`, `<He say>...</He>`) so the audio script can pre-record it.
  Template strings with `${}` cannot be pre-recorded: avoid them for speech, except the bunny's name (handled by the script).
- English words/phrases spoken with `sayEn('...')` must appear as literals or in `content.ts`, for the same reason.
- Hebrew addresses the girl in the **feminine** (לְחִצִי, מָצָאת, בּוֹאִי). Write Hebrew with niqqud.
- Praise: short and varied (כָּל הַכָּבוֹד!, יָפֶה מְאוֹד!, מְצֻיָּן!, בְּדִיּוּק!). After a mistake: gentle, then a hint (never "wrong").

## Art rules (all drawings are SVG in code)
- Watercolour look: fills with soft radial gradients or two overlapping translucent shapes, `filter="url(#wc)"` (or `#wc-soft` for small
  parts) on main fills, sepia ink outlines (`#6e5640` / darker tone of the fill), `strokeWidth` 2-3 with `filter="url(#ink)"`,
  `strokeLinecap/Join round`. Slightly imperfect paths, no perfect circles/rects for main shapes. A paper-white highlight, a soft
  ground shadow ellipse. Palette: the theme tokens and soft naturals (see theme.css). Friendly faces where it fits (sun, animals),
  but not on everything.
- `viewBox 0 0 100 100`, subject centred with ~8 px margin, readable at 56 px and beautiful at 220 px.
- Each picture must be instantly recognisable to a 9-year-old as *that word*. Abstract words (at, up, under, quiet, question, sit, nap,
  hot, run, yes, no...) get a tiny scene that shows the meaning (a ball **under** a table, a girl sitting, a steaming pot...).
- Keep each drawing compact (~10-40 elements). Shared helpers inside your file are fine.

## Lessons (learn agent)
`curriculum.ts` gives `PATH: Lesson[]`; `lesson.build()` returns fresh `Step[]`. Render every `Step` type. Each answer: `answer(skillKey, firstTry)`.
Skill keys: `letter:<l>` (name), `sound:<l>`, `case:<l>`, `trace:<l>`, `word:<w>`, `sight:<w>`, `sentence:<s>`.
Count first-try correct answers; at the end call `finishLesson({ lessonId, firstTry, total })` and show a reward page (stars, coins, XP,
bunny level-up moment). The bunny appears in lessons as the guide (corner, speech bubble, reacts to answers).
`say-it` steps: only if `db.settings.mic`; always a big "skip" button; uses `recordAndPlayback`; no grading.
The path map: a winding storybook trail with lesson stops (painted stones/flowers), chapter signposts, stars under done lessons,
the bunny standing at the next lesson, locked lessons faded. Scroll so the current lesson is in view.

## Free play (free-play agent)
Bunny's home with rooms (living room, kitchen, bathroom, garden). Care actions **in English**: the bunny asks in English
("I am hungry. I want a carrot!") and the girl taps the right item; washing, dressing ("Put on the red hat!"), playing.
Use words she has met when possible (`lettersMet`, lesson progress) plus everyday vocab. Rewards: `earn(coins, xp)` small.
Wardrobe: dress with owned clothes (slots). Shop: buy with coins, items locked by bunny level (`minLevel`), English names spoken.
Mini-games (reuse ideas from legacy-src/games and Games.tsx, redrawn): feed the bunny, alphabet hop (A to Z), bunny says (commands),
balloons (colours/numbers), word memory. Team challenge reward when `db.team` goal is reached (a bunny party scene).

## Testing (all agents)
- `npx tsc --noEmit` must pass. Do not run `npm install`, do not add packages, do not commit (the lead commits).
- **Never play sound on this computer.** The parent asked for silent testing. Use the Playwright MCP only with audio blocked:
  run `page.addInitScript` before loading that stubs `speechSynthesis.speak`, makes `HTMLMediaElement.prototype.play` resolve and
  dispatch `ended` after 50 ms without playing, and stubs `AudioContext.prototype.resume` / `OscillatorNode.prototype.start`.
  Or use a headless Chromium launched with `--mute-audio`. Close your browser when done.
- Dev server: `node node_modules/vite/bin/vite.js --port <your port> --strictPort` from the project folder (each agent its own port).
- Check at 390x844 (phone). Screenshot your screens and fix what looks off before reporting.
