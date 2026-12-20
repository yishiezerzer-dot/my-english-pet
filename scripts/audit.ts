// Read-only audit of the app's data, lesson builders, saved-data migration and shipped audio. Changes nothing.
//   npm run audit              # check; exit 1 on a broken invariant or a new failure
//   npm run audit -- --update  # rewrite the snapshot fixtures after an intended change (review the diff!)
// Invariants must always hold. "Known failures" are current gaps tracked in scripts/fixtures/known-failures.json:
// they are reported, and only a failure that is not on that list (a regression) fails the audit.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { ALPHABET, BUNNY_NAMES, LETTERS, SENTENCES, SIGHT_WORDS, STORIES, WORDS, allPictureIds, decodable, huntPool, onset, picId } from '../src/content.ts'
import { PATH, PILOT_IDS, parkMiller, type Step } from '../src/curriculum.ts'
import { migrate, newDB, newProfile, type DB } from '../src/model.ts'
import { TEMPLATE_LINES } from '../src/voice-lines.ts'

const UPDATE = process.argv.includes('--update')
const FIX = new URL('./fixtures/', import.meta.url)
const read = (f: string) => JSON.parse(readFileSync(new URL(f, FIX), 'utf-8'))
const write = (f: string, v: unknown) => writeFileSync(new URL(f, FIX), JSON.stringify(v, null, 1) + '\n')
const fails: string[] = []        // invariant broken: always fatal
const current = new Set<string>() // known-failure keys seen this run
const inv = (ok: boolean, msg: string) => { if (!ok) fails.push(msg) }
const known = (key: string) => current.add(key)
const log = (s: string) => console.log(s)

// ---------- 1. lesson IDs are stable (progress is stored against them) ----------
const ids = PATH.map((l) => l.id)
if (UPDATE) write('lesson-ids.json', ids)
const savedIds: string[] = read('lesson-ids.json')
inv(JSON.stringify(ids) === JSON.stringify(savedIds), `lesson IDs changed: ${savedIds.filter((x) => !ids.includes(x)).join(', ') || 'order differs'}`)
inv(new Set(ids).size === ids.length, 'duplicate lesson IDs')
log(`lessons: ${ids.length}`)

// ---------- 2. every lesson builds, deterministically, with only real references (500 seeds) ----------
const art = new Set([...readFileSync(new URL('../src/art/pics-a.tsx', import.meta.url), 'utf-8').matchAll(/^ {2}'?([a-z][a-z-]*)'?\s*:/gm),
  ...readFileSync(new URL('../src/art/pics-b.tsx', import.meta.url), 'utf-8').matchAll(/^ {2}'?([a-z][a-z-]*)'?\s*:/gm)].map((m) => m[1]))
for (const id of allPictureIds()) inv(art.has(id), `picture "${id}" is used but not drawn`)
const words = new Set(WORDS.map((w) => w.w)), sight = new Set(SIGHT_WORDS.map((w) => w.w)), sents = new Set(SENTENCES.map((s) => s.s))
const pics = new Set(SENTENCES.map((s) => s.pic)), stories = new Set(STORIES.map((s) => s.id))
const startsWith = (w: string, l: string) => (l === 'x' ? /x$/.test(w) : onset(w) === onset(l))
function checkStep(s: Step, where: string) {
  const L = (l: string) => inv(!!LETTERS[l], `${where}: unknown letter ${l}`)
  const distinct = (a: string[]) => inv(new Set(a).size === a.length, `${where}: repeated choices ${a}`)
  switch (s.t) {
    case 'meet-letter': case 'trace': L(s.l); break
    case 'sound-hunt': L(s.l)
      if (s.words) { // explicit choices: the first starts with the sound, no other does (by sound, not spelling)
        distinct(s.words); s.words.forEach((w) => inv(art.has(picId(w)), `${where}: no picture for ${w}`))
        inv(startsWith(s.words[0], s.l), `${where}: target ${s.words[0]} does not start with /${s.l}/`)
        s.words.slice(1).forEach((w) => inv(!startsWith(w, s.l), `${where}: ${w} also starts with /${s.l}/`))
      } break
    case 'find-letter': L(s.l); s.pool.forEach(L); inv(s.pool.includes(s.l), `${where}: target ${s.l} not offered`); distinct(s.pool)
      if (s.by === 'sound') inv(s.pool.filter((x) => x !== s.l && onset(x) === onset(s.l)).length === 0, `${where}: two letters make the sound of ${s.l}`) // FindLetter also drops them
      break
    case 'word-pick': inv(words.has(s.w), `${where}: unknown word ${s.w}`); inv(s.choices.includes(s.w), `${where}: ${s.w} not offered`); distinct(s.choices)
      s.choices.forEach((c) => inv(words.has(c), `${where}: ${c} is not a bank word`)); inv(art.has(picId(s.w)), `${where}: no picture for ${s.w}`); break
    case 'match-case': s.letters.forEach(L); distinct(s.letters); break
    case 'blend': inv(words.has(s.w), `${where}: unknown word ${s.w}`); break
    case 'build-word': inv(words.has(s.w), `${where}: unknown word ${s.w}`); s.pool.forEach(L); break // BuildWord always deals every letter of the word; pool only adds distractors
    case 'read-match': inv(s.choices.includes(s.w), `${where}: ${s.w} not offered`); distinct(s.choices); s.choices.forEach((c) => inv(art.has(picId(c)), `${where}: no picture for ${c}`)); break
    case 'sight-meet': inv(sight.has(s.w), `${where}: unknown sight word ${s.w}`); break
    case 'sight-find': inv(s.choices.includes(s.w), `${where}: ${s.w} not offered`); distinct(s.choices)
      s.choices.forEach((c) => inv(s.key === 'word' ? words.has(c) : sight.has(c), `${where}: unknown ${s.key ?? 'sight'} word ${c}`)); break
    case 'sentence-read': inv(sents.has(s.s), `${where}: unknown sentence`); s.choices.forEach((c) => inv(pics.has(c) && art.has(c), `${where}: bad picture ${c}`)); distinct(s.choices)
      inv(s.choices.includes(SENTENCES.find((x) => x.s === s.s)!.pic), `${where}: the sentence's own picture is not offered`); break
    case 'sentence-build': inv(sents.has(s.s), `${where}: unknown sentence`); break
    case 'story': inv(stories.has(s.id), `${where}: unknown story ${s.id}`); break
    case 'alphabet-order': L(s.from); break
  }
}
const shippedClips = new Set<string>(JSON.parse(readFileSync(new URL('../public/audio/manifest.json', import.meta.url), 'utf-8')))
const SEEDS = 500
for (const l of PATH) {
  const a = JSON.stringify(l.build(parkMiller(7))), b = JSON.stringify(l.build(parkMiller(7)))
  inv(a === b, `${l.id}: same seed gave different steps`)
  for (let seed = 1; seed <= SEEDS; seed++) l.build(parkMiller(seed)).forEach((s, i) => checkStep(s, `${l.id}#${seed} step ${i + 1}`))
}
// the six pilot sessions, frozen: a change here means lesson content or order changed on purpose
const reps = Object.fromEntries(PILOT_IDS.map((id) => [id, PATH.find((l) => l.id === id)!.build(parkMiller(123))]))
if (UPDATE) write('paths-seed123.json', reps)
inv(JSON.stringify(reps) === JSON.stringify(read('paths-seed123.json')), 'the pilot sessions (seed 123) differ from the snapshot')
log(`builds: ${PATH.length} lessons x ${SEEDS} seeds checked`)

// ---------- 2b. sound hunts can only have one right answer (every letter, every target, every distractor) ----------
{ let pairs = 0
  for (const l of ALPHABET) {
    const { targets, distractors } = huntPool(l)
    LETTERS[l].hunt.filter((w) => !w.includes('-')).forEach((t) => inv(startsWith(t, l), `hunt word ${t} does not start with /${l}/`))
    for (const t of targets) for (const d of distractors) { pairs++; inv(!startsWith(d, l), `sound hunt ${l}: ${d} competes with ${t}`) }
    inv(distractors.length >= 3, `sound hunt ${l}: fewer than 3 distractors`)
  }
  log(`sound hunts: ${pairs} target/distractor pairs, none share the target sound`)
}

// ---------- 2c. the first six sessions: taught letters only, independent checks, the audio they need ----------
{ const need = new Map<string, Set<string>>() // clip path -> lessons that request it
  const want = (clip: string, id: string) => { if (!need.has(clip)) need.set(clip, new Set()); need.get(clip)!.add(id) }
  for (const id of PILOT_IDS) {
    const lesson = PATH.find((l) => l.id === id)!, k = lesson.letters
    for (let seed = 1; seed <= SEEDS; seed++) {
      const steps = lesson.build(parkMiller(seed)), where = `${id}#${seed}`
      inv(steps.some((s) => s.check), `${where}: no independent check`)
      for (const s of steps) {
        const ws: string[] = s.t === 'blend' || s.t === 'build-word' ? [s.w] : s.t === 'read-match' || s.t === 'word-pick' || s.t === 'sight-find' ? [s.w, ...s.choices] : []
        ws.forEach((w) => { inv(w.split('').every((c) => k.includes(c)), `${where}: ${w} uses a letter not taught yet`); want(`words/${w}.mp3`, id) })
        if ('l' in s) inv(k.includes(s.l), `${where}: letter ${s.l} not taught yet`)
        if (s.t === 'find-letter' || s.t === 'match-case') (s.t === 'find-letter' ? s.pool : s.letters).forEach((x) => inv(k.includes(x), `${where}: letter ${x} not taught yet`))
        if (s.t === 'sound-hunt') (s.words ?? []).forEach((w) => want(`words/${w}.mp3`, id))
        if (s.t === 'meet-letter') want(`words/${LETTERS[s.l].word}.mp3`, id)
        const sounds = s.t === 'blend' || s.t === 'build-word' || s.t === 'read-match' ? s.w.split('') : s.t === 'sound-hunt' || s.t === 'meet-letter' || (s.t === 'find-letter' && s.by === 'sound') ? [s.l] : []
        sounds.forEach((c) => want(`phonemes/${c}.mp3`, id))
        if (s.t === 'meet-letter' || s.t === 'match-case' || (s.t === 'find-letter' && s.by === 'name')) ('l' in s ? [s.l] : s.letters).forEach((c) => want(`letters/${c}.mp3`, id))
      }
    }
  }
  const missing = [...need.keys()].filter((c) => !shippedClips.has(c)).sort()
  missing.forEach((c) => known(`pilot-audio-missing:${c}`))
  log(`pilot: ${PILOT_IDS.length} sessions x ${SEEDS} seeds use ${need.size} English clips; not shipped yet: ${missing.join(' ') || 'none'}`)
  log('pilot (seed 123): ' + PILOT_IDS.map((id) => `${id} [${reps[id].map((s: Step) => s.t + (s.check ? '*' : '')).join(' ')}]`).join('  '))
}

// measured gap (CLAUDE-REVIEW.md "What was checked"): review read-match words never blended earlier in the same path
{ let unseen = 0, total = 0
  for (let seed = 1; seed <= SEEDS; seed++) {
    const r = parkMiller(seed), blended = new Set<string>()
    for (const l of PATH) for (const s of l.build(r)) {
      if (s.t === 'blend') blended.add(s.w)
      if (l.kind === 'review' && s.t === 'read-match') { total++; if (!blended.has(s.w)) unseen++ }
    }
  }
  log(`gap: ${(100 * unseen / total).toFixed(1)}% of review read-match targets were not blended earlier (${unseen}/${total}; Batch C)`)
  if (unseen) known('review-targets-not-taught')
}
{ const words1 = decodable(PATH.find((l) => l.id === 'words-1')!.letters).length
  log(`words-1 can choose from ${words1} decodable words`) }

// ---------- 3. saved data: migrations keep everything a child earned, and are idempotent ----------
const mid: DB = read('db-midpath.json')
const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
{ const { db, ok } = migrate(JSON.stringify(mid), Date.parse('2026-12-20T12:00:00'))
  inv(ok, 'mid-path fixture did not load')
  const before = mid.profiles.coral!, after = db.profiles.coral!
  for (const k of ['coins', 'xp', 'lessons', 'skills', 'days', 'todayLessons', 'inv', 'seen', 'created', 'adopted'] as const) inv(eq(after[k], before[k]), `migration changed coral.${k}`)
  inv(eq(after.bunny, before.bunny) && eq(after.home, before.home), 'migration changed the bunny or her home (purchases, equipment)')
  inv(eq(after.needs, before.needs), 'migration changed needs')
  inv(eq(db.profiles.shanel, { ...newProfile('shanel'), ...mid.profiles.shanel }), 'migration changed the fresh second profile')
  inv(db.current === 'coral', 'migration lost the current profile')
  inv(eq(db.team, mid.team), 'migration reset the team challenge in its own week')
  inv(db.settings.mic === false, 'mic step should be off unless an adult chose it')
  const again = migrate(JSON.stringify(db), Date.parse('2026-12-20T12:00:00')).db
  inv(eq(again, db), 'migration is not idempotent')
  const chosen = migrate(JSON.stringify({ ...mid, settings: { ...mid.settings, mic: true, micChosen: true } })).db
  inv(chosen.settings.mic === true, 'an adult\'s mic choice was not kept')
  // partial v2 (an older build): missing nested fields get defaults, earned values stay
  const partial = JSON.parse(JSON.stringify(mid)); delete partial.profiles.coral.needs; delete partial.profiles.coral.home; delete partial.settings
  const p2 = migrate(JSON.stringify(partial)).db.profiles.coral!
  inv(p2.coins === before.coins && !!p2.needs && !!p2.home && eq(p2.lessons, before.lessons), 'partial v2 data did not migrate cleanly')
  // unreadable data is reported (the app keeps a copy) instead of silently replaced
  for (const bad of ['{not json', '{"v":1}', 'null']) inv(!migrate(bad).ok && eq(migrate(bad).db.profiles, {}), `bad data "${bad}" not reported`)
  inv(migrate(null).ok && eq(migrate(null).db.profiles, {}) && eq(migrate(null).db.settings, newDB().settings), 'empty storage should give a fresh DB')
  log('migration: mid-path + fresh profile preserved, idempotent, partial/unreadable handled')
}

// ---------- 4. audio: catalog keys, manifest and ledger agree ----------
const heKey = (t: string) => { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(t.replace(/[\u0591-\u05C7]/g, '').trim().replace(/\s+/g, ' '))) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0 } return h.toString(16).padStart(8, '0') }
inv(heKey(`שָׁלוֹם! אֲנִי ${BUNNY_NAMES[0]}. בּוֹאִי נַעֲשֶׂה אֶת הַשִּׁעוּר שֶׁל הַיּוֹם!`) === '814f82ef', 'heKey no longer matches the review\'s Lulu greeting key 814f82ef')
const AUD = new URL('../public/audio/', import.meta.url)
const manifest: string[] = JSON.parse(readFileSync(new URL('manifest.json', AUD), 'utf-8'))
const shipped = new Set(manifest)
const ledger = existsSync(new URL('./audio-ledger.json', import.meta.url)) ? JSON.parse(readFileSync(new URL('./audio-ledger.json', import.meta.url), 'utf-8')).clips : {}
for (const f of manifest) {
  const p = new URL(f, AUD)
  inv(existsSync(p), `manifest lists a missing file ${f}`)
  if (!existsSync(p)) continue
  const buf = readFileSync(p)
  inv(buf.length > 1000, `${f} is empty or truncated`)
  inv(ledger[f]?.sha256 === createHash('sha256').update(buf).digest('hex'), `${f} changed outside scripts/promote_audio.py (or is not in the ledger)`)
}
for (const t of TEMPLATE_LINES) if (!shipped.has(`he/${heKey(t)}.mp3`)) known(`audio-missing:he/${heKey(t)}.mp3`)
for (const l of ALPHABET) { inv(shipped.has(`letters/${l}.mp3`), `letter name clip missing: ${l}`); if (!shipped.has(`phonemes/${l}.mp3`)) known(`phoneme-missing:${l}`) }
const statuses: Record<string, number> = {}
for (const v of Object.values(ledger) as { status: string }[]) statuses[v.status] = (statuses[v.status] ?? 0) + 1
log(`audio: ${manifest.length} shipped clips, ledger ${JSON.stringify(statuses)}, ${[...current].filter((k) => k.startsWith('audio-missing')).length} greeting clips not shipped yet, ${[...current].filter((k) => k.startsWith('phoneme')).length} letter sounds not recorded`)

// ---------- verdict ----------
if (UPDATE) write('known-failures.json', [...current].sort())
const allowed = new Set<string>(read('known-failures.json'))
const regressions = [...current].filter((k) => !allowed.has(k))
const fixed = [...allowed].filter((k) => !current.has(k))
if (fixed.length) log(`fixed since the snapshot (remove from known-failures.json with --update): ${fixed.join(', ')}`)
log(`known failures: ${current.size} (tracked)`)
for (const f of [...new Set(fails)].slice(0, 40)) console.error('FAIL', f)
for (const r of regressions) console.error('NEW FAILURE', r)
if (fails.length || regressions.length) { console.error(`audit failed: ${new Set(fails).size} broken invariants, ${regressions.length} new failures`); process.exit(1) }
log('audit passed')
