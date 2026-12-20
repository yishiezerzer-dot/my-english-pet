# Batch B report: first sounds, name retakes, first six sessions, unambiguous choices, guided/independent split

Date: 2026-12-20. Scope from docs/CLAUDE-REVIEW.md sections 1A, 1B (first rows), 2 and 6.

## Heard, verified automatically, still needs people

- **Heard by a person:** nothing yet. Every new take is in `audio-staging/` waiting for a listener. Nothing in `public/audio` changed.
- **Verified automatically:** builds, `npm run audit`, 500 seeds of each pilot session, every sound-hunt target against every distractor, a silent walkthrough of all six sessions, promote and rollback of a chosen take.
- **Needs people:**
  - listening decisions for 106 takes (42 clips);
  - the real-device walkthrough;
  - the family pilot questions in CLAUDE-REVIEW section 6.

## Changed files

| Area | Files | What changed |
|---|---|---|
| Letter sounds | `src/audio.ts` | `sayLetterSound` never sends a spelling to the device voice. Without an approved clip it plays the key word ("sun") and returns `failed`. `hasSound(l)` added. `blendWord` plays separate sounds, then (only when every sound is recorded) a closer pass, then the natural word. A missing sound is lit, not synthesised. |
| Candidate takes | `scripts/gen_phonics.py` (new) | Three takes per clip from Noa via exact IPA. Sounds are cut by the method the English research measured cleanest per letter. Names are trimmed to one utterance (drops lead-in murmur and trailing breath). |
| Approval | `scripts/promote_audio.py`, `scripts/review_page.py` (new) | `phonemes/s~2.mp3` ships as `phonemes/s.mp3`. Two approved takes for one clip are refused. Sibling takes leave staging. `review_page.py` writes `audio-staging/review.html` for listening and picking. |
| First six sessions | `src/curriculum.ts` | Explicit plans for `letter-s`, `letter-a`, `letter-t`, `letter-p`, `words-1`, `review-1` (IDs unchanged), following the session table. Steps carry `check: true` for independent evidence. Sound questions never offer two letters with the same sound (c/k/q), in every lesson. |
| Evidence | `src/model.ts`, `src/state.tsx`, `src/learn/LessonPlayer.tsx`, `src/learn/shared.tsx` | `record(p, key, 'alone' \| 'guided' \| 'helped')`. Only independent first-try answers move the schedule (`ok`, `streak`, `box`). Practice counts as `guided`. A mistake or the help button makes the answer `helped` (revisit soon). `api.right(..., { free })` scores nothing (demonstrations, questions whose sound is not recorded). `api.helped()` added. |
| Unambiguous choices | `src/content.ts`, `src/learn/steps/SoundHunt.tsx`, `FindLetter.tsx` | `onset()` compares first sounds, not spellings, so queen no longer competes with cat or kite. `huntPool()` is shared by the app and the audit. SoundHunt says each picture's word first, gives each picture its own speaker button (listening and choosing are separate taps), and marks the x at the end of a word. |
| New step | `src/learn/steps/WordPick.tsx` (new) | Picture shown, printed words stay silent until answered. This is the "which word tells what the bunny did" check. |
| Other steps | `MatchCase.tsx`, `ReadMatch.tsx`, `BuildWord.tsx`, `SightFind.tsx` | One-pair case match is a demonstration. The sound-it-out button marks help. Building logs `build:<word>` apart from reading `word:<word>`. SightFind also serves "hear a word, pick the printed one". |
| Audit | `scripts/audit.ts`, `scripts/fixtures/*` | Adds sound-hunt checks for all letters, pilot checks (only taught letters and words, at least one independent check per session, the English clips each session needs), and seed-123 snapshots of all six sessions. |
| Docs | `README.md`, `public/audio/README.txt` | Letter-sound takes, approval of one take, evidence logging. |

## Session plans (seed 123; `*` = independent check)

| Session | Steps |
|---|---|
| letter-s | meet-letter, sound-hunt (sock + 2 modeled words), trace s, trace S, match-case [s] demo, sound-hunt* (sun or sock vs one familiar word), say-it |
| letter-a | sound-hunt* (recall s), meet-letter a, sound-hunt (ant vs sun and one more), trace a, trace A, find-letter* name / find-letter* sound alternating a and s, match-case [a s], say-it |
| letter-t | find-letter* (recall a by sound), meet-letter t, blend at, blend sat, trace t, trace T, sight-find* (hear at or sat, pick the printed one), find-letter* t by name, word-pick* (picture of sat), say-it |
| letter-p | meet-letter p, find-letter /p/ vs /t/ (both), blend pat, blend tap, trace p, trace P, build-word* pat, sight-find* (pat or sat, new order), say-it |
| words-1 | blend at, sat, pat, tap; read-match (guided); read-match* one word; build-word* a different word; say-it |
| review-1 | find-letter* p/t contrast, find-letter* by name, sound-hunt* a with a new picture (alligator or astronaut), match-case s a t p, word-pick* tap, find-letter* by sound |

(say-it appears only when an adult turned the mic step on.)

## Tests and actual results

- `npx tsc --noEmit`: no errors. `npm run build`: passes; the existing 560 kB chunk warning remains.
- `npm run audit`: passes.
  - 60 lessons × 500 seeds checked.
  - Sound hunts: 9,791 target/distractor pairs, none starting with the target sound.
  - The six sessions use 21 English clips. Not shipped yet: phonemes a, p, s, t (tracked as known failures until approved).
  - The c/k check found a real issue first: letter-k could offer c and k together in a sound question (466 seeds). The component used to hide one tile at runtime; the lesson data now never offers both.
- Silent walkthrough (Playwright, sound fully blocked, a script answering), fresh profile, with staged takes served under their approved names:
  - all six sessions reached 3 stars;
  - device speech used 0 times;
  - clip load errors: 0;
  - evidence recorded as designed: e.g. `sound:s ok2 guided1`, `word:sat ok3`, `build:pat ok2`, `case:s guided2`, one-pair `case:s` in letter-s not scored.
- Silent walkthrough, second fresh profile, nothing approved, one deliberate mistake on every check:
  - the sound button played "sun" (words/sun.mp3), never a spelled sound;
  - sound questions were played and not scored;
  - mistakes were logged as `helped` (`letter:a helped1`, `word:sat helped2`) and lowered the stars (letter-a 2, letter-t 1);
  - the only device speech was the new Hebrew line `he/7b1ef3ad`, which is still waiting for approval.
- `gen_phonics.py`: 18 sound takes (s a t p i n) and 78 name takes. All decode. Durations are in `takes.json`. p and t takes are very short (0.09 to 0.19 s) by design: listen for whether they are audible on a phone.
- Promotion in a copy of the project: chose `phonemes/s~2.mp3` and `letters/m~1.mp3`. The shipped file is byte-identical to the chosen take, the ledger says approved with the take name, and the siblings left staging. Rollback left `public/audio` byte-identical. Two takes for one clip were refused.

## Listener decisions needed

Open `audio-staging/review.html` (run `python scripts/review_page.py` to refresh it). Use headphones, then a phone at normal volume. Pick at most one take per clip, or none.

- **Sounds s, a, t, p** (then i, n). They should be a clean sustained /s/, short /æ/ as in apple, brief /t/ and /p/ with no "uh". A listener should identify each without seeing the letter.
- **Names:** all 26.
  - Priority: M and N (no "em em"), T and Z (no separate trailing vowel), A (no breathy lead-in), then D E F G H V.
  - Compare with the current clip in `public/audio/letters/`. Keep the current one if no take is better.
- **Hebrew:** 8 daily greetings and the aria label `he/05e440c1` from Batch A, plus the new word-pick instruction `he/7b1ef3ad` ("אֵיזוֹ מִילָּה מַתְאִימָה לַתְּמוּנָה?").

## Not done in this batch (and where it goes)

- Segments for qu, x and digraphs, and sound-tag audio for picture words: Batch C (word segments).
- Using a girl's own missed items in review-1 ("bring back one missed contrast"): this needs the profile passed into lesson building, which is Batch C (scheduled retrieval). review-1 now brings back the taught p/t contrast.
- "at" in a short phrase with a location, and a novel blend as an ungraded challenge: satp has only four bank words with audio and pictures (at, sat, pat, tap). Both are in Batch C/D (play vocabulary, sentence scenes).
- Hebrew wording changes suggested for SoundHunt and misses: Batch D (Hebrew pass). Only one new Hebrew line was added.

## Rollback

- Code: `git revert` of the Batch B commit. Lesson IDs did not change, and saved skills only gained an optional `guided` counter, so older builds read the new data.
- Audio: nothing shipped. After a promotion, run `python scripts/promote_audio.py --rollback <time>` (listed with `--list`). The Batch A tag `audio-baseline-84c5a1e` still marks the full original audio set.
