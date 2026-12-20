# Batch C report: remaining sounds, word segments, titles, scheduled retrieval, play vocabulary

Date: 2026-12-20. Scope from docs/CLAUDE-REVIEW.md sections 1A (items 1-3), 2 ("Words and review"), 4 and 6 (row C).

## Heard, verified automatically, still needs people

- **Heard by a person:** the Batch B picks. They shipped before this batch: sounds a n p s t, 26 letter names, 9 Hebrew lines. Nothing from this batch has been heard yet.
- **Verified automatically:**
  - build and `npm run audit` (500 seeds of all 60 lessons);
  - the segment table for all 61 bank words;
  - core-word, title and review checks;
  - fake-clock retrieval tests;
  - a silent walkthrough of words-8 (mistake, re-presentation, quiz built from qu|i|z);
  - the four games on a fresh profile.
- **Needs people:**
  - choosing takes for 19 more sounds, plus i;
  - the new Hebrew line `he/4cb25381` ("הִנֵּה מִילָּה חֲדָשָׁה!");
  - the real-device walkthrough;
  - the family pilot questions.

## Changed files

| Area | Files | What changed |
|---|---|---|
| Sound ids and segments | `src/content.ts`, `src/audio.ts` | `soundOf` maps each letter to its recording: c uses k, q is /kw/ for qu, x is /ks/. `segments(w)` gives one grapheme per sound (quiz = qu \| i \| z) and `segSound` names its recording. `keyMark` marks the sound in a key word (box: the final x; queen: qu). `hasSound`, `sayLetterSound`, `blendWord` and `recordedPhonemes` all go through sound ids, so a tap on "qu" plays /kw/. |
| Steps | `Blend.tsx`, `BuildWord.tsx`, `ReadMatch.tsx`, `MeetLetter.tsx`, `SoundHunt.tsx` | Letters are shown and lit per segment. BuildWord deals one tile per segment (a "qu" tile). MeetLetter and the sound-hunt answer bold x at the end and qu together. |
| Bank words | `src/content.ts` | Dropped two accent-dependent hunt words: orange (US /ɔ/, not the /ɑ/ of octopus) and envelope (/ɛ/ or /ɑ/ by speaker). |
| Core words and titles | `src/content.ts` (`CORE_WORDS`, `coreUpTo`), `src/curriculum.ts` | Four core words per group. Each words lesson works on them in order: four blends, then a guided read, a guided build, an independent read, and an independent build of a different word. Then comes one other decodable word as an unchecked "new word to try". The map title is the core list, e.g. "van yes box quiz". Reviews ask only for letters met and core words already practiced; "at" is never asked from a picture. A letter lesson's name question and the last two sight-word questions are now independent checks. |
| Scheduled retrieval | `src/curriculum.ts` (`retrieval`, `Learner`, `Taught`), `src/learn/LessonPlayer.tsx` | Every lesson knows what was taught before it. `build(rng, learner)` puts up to two of her own items first: fresh misses, then due items, then items not yet solid, with weights computed once and ties broken by key. Only taught items come back, never one the lesson already checks. The player builds once per visit with her skills. A check she needed help with is shown again after two other steps (once, as practice). |
| Evidence fixes | `MatchCase.tsx`, `shared.tsx`, `Trace.tsx`, `src/model.ts` | One mix-up in case matching marks only the two letters involved as helped. Tracing logs `trace:s` and `trace:S` separately. `reviewOrder` computes weights once (its comparator re-rolled randomness). |
| Play vocabulary | `src/play/vocab.ts` (new), `games.tsx`, `care.tsx`, `play.css` | See the next section. |
| Audit | `scripts/audit.ts`, `scripts/fixtures/segments.json` (new), `known-failures.json` | New section 2d covers segments, core words and titles, review and words-lesson contents over 500 seeds, and retrieval tests with a fake clock. The pilot snapshot is unchanged. |
| Docs | `README.md`, `public/audio/README.txt` | Sound ids, segments, core words, retrieval, play vocabulary. |

## Play vocabulary

- **Starting words:** every kind starts from two familiar words: carrot/water, jump/eat, red/blue and one/two.
- **New words:** each game adds at most one new word per kind, the next one in bank order. A card shows it first: Maya says "הִנֵּה מִילָּה חֲדָשָׁה!", then Noa says the word. It is then asked right away and again as the fourth question.
- **Choices:** come only from the words in play.
- **How a food is asked:** a food she has picked right fewer than two times is asked by its word alone ("lettuce"), in the game and in the kitchen. After that the bunny uses the full request.
- **Logging:** listening is logged as `listen:<word>`:
  - right first try: alone (guided for the new word);
  - after a mistake: helped.
- **Memory:** uses only pictured words she has met: key words of her letters, core words she practiced, and words she knows from play.
- **Not done:**
  - the middle step "a carrot, please" needs new English recordings;
  - the garden counting room still uses the full colour and number banks.

## Tests and actual results

- **Type-check and build:** `tsc --noEmit` passes clean. `npm run build` passes, with the existing chunk-size warning.
- **`npm run audit`:**
  - 60 lessons × 500 seeds;
  - sound hunts: 9,403 target/distractor pairs, none ambiguous;
  - segments: 61 bank words, 25 sound ids, the only multi-letter segment is quiz = qu|i|z (table frozen in `segments.json`);
  - titles: "at sat pat tap", "pin sit nap tin", "cat hen kit net", "rat map red dad", "dog sun pot leg", "fan bed bus fig", "jam zip web jug", "van yes box quiz";
  - no review asks for a word that was not practiced first. The Batch B gap "review targets not blended earlier" is gone from known failures.
- **Retrieval, fake clock:**
  - Coral's missed /s/ opens letter-t, and Shanel's letter-t is identical to the plain build.
  - In words-2, six candidates (including quiz, which is not taught yet) give exactly two retrieval steps, both independent checks. Misses come before merely due items, and a seed gives the same result every time.
- **Pilot sessions (seed 123):** identical to the Batch B snapshot.
- **Silent walkthrough** (muted browser, script answering), profile with everything before words-8 done, plus a missed /s/ and a missed "sat":
  - **Map title:** "van yes box quiz".
  - **Opening steps:** the lesson opened with the /s/ question (s, v, c) and then "sat".
  - **Deliberate mistake on /s/:** logged as helped (`sound:s miss 2`). The same question came back as the fourth step, logged as guided.
  - **The words lesson ran as designed:** four blends, guided read and build, independent read and build, then "fox" as the new word.
  - **Audio:** no device speech at all. Only approved sounds played (s, a, n); the unrecorded segments were lit silently.
  - **Results:** 2 stars with the mistake.
  - **Replay:** "quiz" was built from a qu tile (`build:quiz` logged), 3 stars.
- **Games** (Shanel, no play history):
  - **Feed:** game instructions, then the new-word card for lettuce, then "lettuce" asked alone with water, carrot and lettuce offered.
  - **Balloons:** the new word yellow, then 3 balloons.
  - **Bunny says:** the new word nose, then 3 choices.
  - **Memory:** 4 pairs.
  - **Errors:** 0 console errors.
  - **Fixed during the test:** the new-word line was cut off by the game instructions on the first round. It now waits for them.

## Listener decisions needed

Open `audio-staging/review.html` (62 takes, 22 clips). Pick at most one take per clip.

- **Sounds** k e h r m d g o u l f b j z w v y x q, plus i (still open from Batch B). k is also the sound of c. q should be /kw/ and x /ks/. Compare vowels across takes (sat/sit, hot/hat, cup/cap). o~3 is much shorter than the others.
- **Hebrew:** `he/4cb25381` "הִנֵּה מִילָּה חֲדָשָׁה!". The voice reads it as "hine mila chadasha". The aria label `he/05e440c1` is still open.

## Not done in this batch

- The middle request step ("a carrot, please") needs English recordings.
- The garden room's numbers and colours are not limited to familiar words.
- "Two independent successes on different days move an item to maintenance" is not done. The box schedule still advances one step per independent success.
- Trace direction and the tap-based alternative after repeated difficulty: these are Batch E (motor and access).
- Sentences, sight frames, story questions and the Hebrew pass: these are Batch D.

## Rollback

- **Code:** `git revert` of the Batch C commit. Lesson IDs are unchanged. Saved data only gains new skill keys (`listen:`, `build:`, `trace:S`), which older builds ignore.
- **Audio:** nothing new shipped in this batch. The Batch B promotion rolls back with `python scripts/promote_audio.py --rollback 20261220-145319`.
