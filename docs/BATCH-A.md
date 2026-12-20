# Batch A report: baseline, safe audio staging, mic cleanup, session guards, greeting catalog

Plan: [CLAUDE-REVIEW.md](CLAUDE-REVIEW.md), sections 0, 1C, 5 (P0). Started from commit 84c5a1e (the reviewed one). Every finding below was checked against that code before changing it; all were confirmed.

## What changed

| Area | Files | Change |
|---|---|---|
| Baseline | `scripts/audit.ts`, `scripts/fixtures/*`, `scripts/ts-hooks.mjs`, `package.json`, `.github/workflows/deploy.yml` | `npm run audit`: frozen lesson IDs, 60 lessons x 500 seeded builds checked for real references, two frozen paths (letter-s, words-1, seed 123), migration fixtures, clip checksums. Known gaps are tracked in `known-failures.json`; only new ones fail. CI runs it plus `gen_audio.py --check` before every deploy (Node 24). |
| Seeded builds | `src/curriculum.ts` | `lesson.build(rng)` takes a random source (Park-Miller for tests); picking is Fisher-Yates instead of the biased random-comparator sort. Lesson IDs and step order are unchanged. |
| Saved data | `src/model.ts`, `src/state.tsx` | Pure, idempotent `migrate()`: fills defaults at every nesting level, keeps everything earned, reports unreadable data. The app keeps an unreadable copy under `my-english-pet-v2-unreadable-<time>` before starting fresh. Lesson rewards go to the profile that played the lesson. |
| Audio staging | `scripts/gen_audio.py`, `scripts/blue.py`, `scripts/audio_lib.py`, `scripts/promote_audio.py`, `scripts/audio-ledger.json`, `.gitignore` | Generator writes only to `audio-staging/`, never deletes, requires BlueTTS (no silent Edge fallback; `--engine edge` refuses `ipa:` lines), has `--dry-run`, `--only`, `--check`. Ledger tracks checksum + exact input/voice/speed/engine/rules per clip, so a changed input shows as stale. `blue.py` decodes and checks every clip, retries with a new seed, reports failures with exit 1, seeds each take. `promote_audio.py` ships only takes listed with a reviewer in `approved.txt`, archives what they replace, rolls back. |
| Runtime audio | `src/audio.ts` | Clips report `ended / cancelled / failed / muted`; 6 s start limit and a length-based end limit, so a stalled file cannot freeze a step; a failed clip falls back to the device voice; token checks after each await. |
| Microphone | `src/audio.ts`, `src/learn/steps/SayIt.tsx`, `src/model.ts`, `src/screens/Start.tsx` | Off by default (also for existing installs, unless an adult chose it in settings). Cancellable recorder: skip/leave works during the permission prompt, while recording and during playback; tap again to stop early; up to 4 s for a word, 6 s for a sentence; track always released and URL always revoked. Visible note that the recording stays on the device. |
| Session guards | `src/learn/LessonPlayer.tsx`, `src/learn/shared.tsx`, `src/learn/steps/BuildWord.tsx` | Delayed praise/next/finish do nothing after leaving the lesson or finishing; no duplicate finish; reward pinned to the playing profile. A pending miss hint never plays over a later correct answer (useChoice, BuildWord). |
| Greetings | `src/voice-lines.ts`, `scripts/dump_content.ts`, `src/screens/Start.tsx` | Template lines live in one catalog the app and the generator share (17 variants). Adoption no longer speaks on a screen that is about to close: the hub plays one complete welcome (the adoption line for a new bunny). The greeting is marked heard only when it starts. |

## Tests and actual results

- `npm run build`: passes (the existing 560 kB chunk-size warning remains; splitting is Batch E).
- `npm run audit`: passes. 60 lessons x 500 seeds, no broken invariant. Migration: mid-path Coral (stars, coins 57, XP, purchases, worn items, needs, streak days, team count) and fresh Shanel preserved; idempotent; partial v2 and three kinds of unreadable data handled; an adult's mic choice kept. Tracked gaps: 8 greeting clips not shipped, 26 letter sounds not recorded, 39.5% of review read-match words never blended earlier in the same path (review measured 36.1% with the old shuffle; Batch C).
- Audit catches regressions: removing one tracked gap from the fixture made it exit 1 with `NEW FAILURE`.
- Generator failure injection (log kept locally): BlueTTS missing → exit 2, nothing generated; BlueTTS broken → exit 1, failure reported; unknown clip id → exit 2; edge engine with an `ipa:` line → line refused. `public/audio` checksum identical before and after all of them.
- Promote/rollback round trip: an approval without a reviewer is refused; one take promoted (manifest 1028) then rolled back: clips + manifest + ledger byte-identical to the baseline.
- Real staging run: 9 takes staged (8 daily greetings + one aria label), all passed decode/level checks. Not shipped.
- Silent browser tests (all sound stubbed): clip ok → played; clip error → device voice at once; clip stalled → device voice after 6.0 s. Microphone: allow, stop early, deny, skip during prompt, leave mid-recording, leave during playback, recorder start failure: correct result each time, every track released, URL revoked where one existed. In-app: mid-path fixture migrates with mic off and progress intact; adopting Mimi plays her adoption clip `8fd92bd4` once and completely; switching Shanel → Coral → Shanel greets each bunny by name; leaving a lesson 120 ms after a correct answer gives no coins, XP, lesson or team credit and stays on the map.
- Not tested here: real phones, real speakers, real microphone permission prompts, slow networks, VoiceOver/TalkBack. A lesson exit right after its last answer is covered by the same guards but was not driven end-to-end.

## Waiting on a listener

`audio-staging/` holds 9 candidate takes (local only, not committed):

| Clip | Line | Exact input |
|---|---|---|
| he/814f82ef.mp3 | שָׁלוֹם! אֲנִי לוּלוּ. בּוֹאִי נַעֲשֶׂה אֶת הַשִּׁעוּר שֶׁל הַיּוֹם! | ʃalˈom! ʔanˈi lˈulu. bˈoʔi naʔasˈe ʔˈet haʃiʔˈuʁ ʃˈel hajˈom! |
| he/a4092e9f.mp3 | … מִימִי … | … mˈimi … |
| he/48ca21a3.mp3 | … פּוֹפִּי … | … pˈopi … |
| he/2519e93b.mp3 | … קוּקִי … | … kˈuki … |
| he/43bb8752.mp3 | … נוּקִי … | … nˈuki … |
| he/2fdaa79f.mp3 | … בֶּלָה … | … bˈela … |
| he/181cece5.mp3 | … שׁוֹקוֹ … | … ʃˈoko … |
| he/9d54f905.mp3 | … סֻכָּרִיָּה … | … sukaʁijˈa … |
| he/05e440c1.mp3 | לַעֲצֹר (stop button label; never spoken by the app) | plain text |

The voice misread these greetings in every spelling ("haʃiuʔuʁ", "Koki", "Noki", "Bla"), so they use exact pronunciations. Listen at normal speed; approve or reject each. Until then the daily greeting uses the device voice.

## Rollback

- Whole release: tag `audio-baseline-84c5a1e` (code, 1,027 clips, manifest).
- A clip promotion: `python scripts/promote_audio.py --rollback <time>` (from `audio-archive/`).
- Saved data: migrations only add defaults; the mic default is the only value changed for existing installs, and an adult can turn it back on in settings.
