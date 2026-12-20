// The learning path: an ordered list of lessons, each a list of steps. Steps are data; src/learn renders them.
import { LETTER_GROUPS, LETTERS, SENTENCES, SENTENCE_LESSONS, SIGHT_LESSONS, STORIES, decodable, onset, WORDS } from './content'

/** check: independent evidence (answered right first try it moves the skill's schedule); other steps model or guide. */
export type Step = StepBody & { check?: boolean }
type StepBody =
  | { t: 'meet-letter'; l: string }                         // big letter (lower + upper), name, sound, key picture word, bunny explains
  | { t: 'sound-hunt'; l: string; words?: string[] }        // which picture starts with the sound? words = [target, ...others], else drawn from huntPool
  | { t: 'trace'; l: string; upper: boolean }               // trace the letter with a finger, stroke by stroke
  | { t: 'find-letter'; l: string; by: 'name' | 'sound'; pool: string[] } // hear it, tap the right letter
  | { t: 'match-case'; letters: string[] }                  // pair upper with lower case
  | { t: 'say-it'; en: string }                             // OPTIONAL: record yourself and compare with Noa (skippable, never graded)
  | { t: 'blend'; w: string }                               // sound by sound, then the whole word, then its picture
  | { t: 'build-word'; w: string; pool: string[] }          // hear the word, put its letters in order
  | { t: 'read-match'; w: string; choices: string[] }       // read a word, pick its picture
  | { t: 'sight-meet'; w: string }                          // meet a sight word inside its example sentence
  | { t: 'sight-find'; w: string; choices: string[]; key?: 'word' } // hear a word, tap its printed card (key: skill prefix, default sight)
  | { t: 'word-pick'; w: string; choices: string[] }        // see a picture, read the printed words (no audio) and pick the one it shows
  | { t: 'sentence-read'; s: string; choices: string[] }    // tap words to hear them, then pick the matching picture (choices = picture ids)
  | { t: 'sentence-build'; s: string }                      // put shuffled word tiles in order
  | { t: 'story'; id: string }                              // read a short picture book, then answer one question
  | { t: 'alphabet-song' }                                  // A to Z sing-along with every letter shown
  | { t: 'alphabet-order'; from: string; n: number }        // tap letters in A-Z order

export type LessonKind = 'letter' | 'words' | 'review' | 'alphabet' | 'sight' | 'sentences' | 'story'
export interface Lesson {
  id: string
  kind: LessonKind
  chapter: 1 | 2 | 3 | 4             // 1 letters & first words, 2 sight words, 3 sentences, 4 stories
  titleHe: string                    // shown on the map
  titleEn: string                    // the English focus (a letter, words, a story title)
  letters: string[]                  // letters met up to and including this lesson
  build: (rng?: Rng) => Step[]       // fresh (shuffled) steps every time the lesson is played
}

/** Random source for lesson building. build(rng) swaps in a seeded one (tests, scripts/audit.ts); the app uses Math.random. */
export type Rng = () => number
let rnd: Rng = Math.random
const seeded = <T,>(rng: Rng, fn: () => T): T => { const was = rnd; rnd = rng; try { return fn() } finally { rnd = was } }
/** Park-Miller generator, the one docs/CLAUDE-REVIEW.md uses for its path simulation. */
export const parkMiller = (seed: number): Rng => { let s = seed % 2147483647 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647 }
/** n items in random order without replacement (Fisher-Yates; the old sort-by-random comparator was biased). */
const pick = <T,>(a: T[], n: number): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b.slice(0, n) }
const others = (target: string, pool: string[], n: number) => pick(pool.filter((x) => x !== target), n)
const withTarget = (target: string, pool: string[], n: number) => pick([target, ...others(target, pool, n - 1)], n)
/** Letters to offer with l in a "which letter makes this sound?" question: never two that sound the same (c, k, q). */
const bySound = (l: string, pool: string[]) => pool.filter((x) => x === l || onset(x) !== onset(l))

function letterLesson(l: string, known: string[]): Step[] {
  const pool = known.length >= 3 ? known : ['s', 'a', 't', 'p', 'm', 'o']
  return [
    { t: 'meet-letter', l },
    { t: 'sound-hunt', l },
    { t: 'trace', l, upper: false },
    { t: 'find-letter', l, by: 'sound', pool: withTarget(l, bySound(l, pool), 3) },
    { t: 'trace', l, upper: true },
    { t: 'find-letter', l, by: 'name', pool: withTarget(l, pool, 4) },
    { t: 'match-case', letters: withTarget(l, known.length ? known : [l], Math.min(4, Math.max(1, known.length))) },
    { t: 'say-it', en: LETTERS[l].word },
  ]
}
// ---------- the first six sessions (docs/CLAUDE-REVIEW.md section 2): model, guided practice, then independent checks ----------
const alone = (s: StepBody): Step => ({ ...s, check: true })
const PILOT: Record<string, () => Step[]> = {
  's': () => [
    { t: 'meet-letter', l: 's' },
    { t: 'sound-hunt', l: 's', words: ['sock', ...pick(['pig', 'moon', 'tiger'], 2)] },
    { t: 'trace', l: 's', upper: false },
    { t: 'trace', l: 's', upper: true },
    { t: 'match-case', letters: ['s'] }, // one pair: a demonstration, not scored
    alone({ t: 'sound-hunt', l: 's', words: [...pick(['sun', 'sock'], 1), ...pick(['pig', 'moon'], 1)] }),
    { t: 'say-it', en: 'sun' },
  ],
  'a': () => [
    alone({ t: 'sound-hunt', l: 's', words: [...pick(['sun', 'sock'], 1), ...pick(['pig', 'moon'], 1)] }), // recall s
    { t: 'meet-letter', l: 'a' },
    { t: 'sound-hunt', l: 'a', words: ['ant', 'sun', ...pick(['pig', 'moon'], 1)] },
    { t: 'trace', l: 'a', upper: false },
    { t: 'trace', l: 'a', upper: true },
    ...pick<StepBody[]>([[{ t: 'find-letter', l: 'a', by: 'name', pool: ['a', 's'] }, { t: 'find-letter', l: 's', by: 'sound', pool: ['a', 's'] }],
      [{ t: 'find-letter', l: 'a', by: 'sound', pool: ['a', 's'] }, { t: 'find-letter', l: 's', by: 'name', pool: ['a', 's'] }]], 1)[0].map(alone),
    { t: 'match-case', letters: ['a', 's'] },
    { t: 'say-it', en: 'apple' },
  ],
  't': () => [
    alone({ t: 'find-letter', l: 'a', by: 'sound', pool: ['a', 's'] }), // recall a
    { t: 'meet-letter', l: 't' },
    { t: 'blend', w: 'at' },
    { t: 'blend', w: 'sat' },
    { t: 'trace', l: 't', upper: false },
    { t: 'trace', l: 't', upper: true },
    alone({ t: 'sight-find', w: pick(['at', 'sat'], 1)[0], choices: ['at', 'sat'], key: 'word' }),
    alone({ t: 'find-letter', l: 't', by: 'name', pool: ['s', 'a', 't'] }),
    alone({ t: 'word-pick', w: 'sat', choices: ['sat', 'at'] }),
    { t: 'say-it', en: 'tiger' },
  ],
  'p': () => [
    { t: 'meet-letter', l: 'p' },
    ...pick(['p', 't'], 2).map((x): Step => ({ t: 'find-letter', l: x, by: 'sound', pool: ['p', 't'] })), // /p/ against /t/
    { t: 'blend', w: 'pat' },
    { t: 'blend', w: 'tap' },
    { t: 'trace', l: 'p', upper: false },
    { t: 'trace', l: 'p', upper: true },
    alone({ t: 'build-word', w: 'pat', pool: ['s'] }),
    alone({ t: 'sight-find', w: pick(['pat', 'sat'], 1)[0], choices: ['sat', 'pat'], key: 'word' }),
    { t: 'say-it', en: 'pig' },
  ],
}
function pilotWords(): Step[] {
  const [w1, w2, w3] = pick(['sat', 'pat', 'tap'], 3)
  return [
    ...['at', 'sat', 'pat', 'tap'].map((w): Step => ({ t: 'blend', w })),
    { t: 'read-match', w: w1, choices: ['sat', 'pat', 'tap'] },
    alone({ t: 'read-match', w: w2, choices: ['sat', 'pat', 'tap'] }), // read on her own, then
    alone({ t: 'build-word', w: w3, pool: ['s', 'p'] }),               // build a different word: logged as word: and build:
    { t: 'say-it', en: w1 },
  ]
}
function pilotReview(): Step[] {
  const [a, b] = pick(['s', 'a', 't', 'p'], 2)
  return [
    alone({ t: 'find-letter', l: pick(['p', 't'], 1)[0], by: 'sound', pool: ['p', 't'] }), // the contrast from session p
    alone({ t: 'find-letter', l: a, by: 'name', pool: ['s', 'a', 't', 'p'] }),
    alone({ t: 'sound-hunt', l: 'a', words: [...pick(['alligator', 'astronaut'], 1), ...pick(['pig', 'moon'], 1)] }), // a new picture for a
    { t: 'match-case', letters: ['s', 'a', 't', 'p'] },
    alone({ t: 'word-pick', w: 'tap', choices: ['tap', 'pat', 'sat'] }),
    alone({ t: 'find-letter', l: b, by: 'sound', pool: ['s', 'a', 't', 'p'] }),
  ]
}
/** Lesson ids built by the pilot plans above. */
export const PILOT_IDS = ['letter-s', 'letter-a', 'letter-t', 'letter-p', 'words-1', 'review-1']

function wordsLesson(known: string[], fresh: string[]): Step[] {
  const can = decodable(known).map((x) => x.w)
  const focus = pick(can.filter((w) => w.split('').some((c) => fresh.includes(c))), 4)
  const steps: Step[] = []
  focus.forEach((w, i) => {
    steps.push({ t: 'blend', w })
    if (i % 2 === 0) steps.push({ t: 'build-word', w, pool: pick([...new Set([...w.split(''), ...others('', known, 2)])], 5) })
    steps.push({ t: 'read-match', w, choices: withTarget(w, can.length >= 3 ? can : WORDS.slice(0, 6).map((x) => x.w), 3) })
  })
  steps.push({ t: 'say-it', en: focus[0] ?? 'sat' })
  return steps
}
function reviewLesson(known: string[]): Step[] {
  const ls = pick(known, 4)
  const can = decodable(known).map((x) => x.w)
  return [
    ...ls.map((l, i): Step => (i % 2 ? { t: 'find-letter', l, by: 'name', pool: withTarget(l, known, 4) } : { t: 'find-letter', l, by: 'sound', pool: withTarget(l, bySound(l, known), 4) })),
    { t: 'match-case', letters: pick(known, 4) },
    ...pick(can, 3).map((w): Step => ({ t: 'read-match', w, choices: withTarget(w, can, 3) })),
    ...pick(can, 1).map((w): Step => ({ t: 'build-word', w, pool: pick([...new Set([...w.split(''), ...others('', known, 2)])], 5) })),
  ]
}

function buildPath(): Lesson[] {
  const out: Lesson[] = []
  const known: string[] = []
  LETTER_GROUPS.forEach((g, gi) => {
    for (const l of g) {
      known.push(l)
      const k = [...known]
      out.push({ id: `letter-${l}`, kind: 'letter', chapter: 1, titleHe: `הָאוֹת ${l.toUpperCase()}`, titleEn: `${l.toUpperCase()} ${l}`, letters: k, build: (rng = Math.random) => seeded(rng, () => PILOT[l]?.() ?? letterLesson(l, k)) })
    }
    const k = [...known], fresh = g.split('')
    out.push({ id: `words-${gi + 1}`, kind: 'words', chapter: 1, titleHe: 'קוֹרְאִים מִלִּים', titleEn: decodable(k).slice(-3).map((x) => x.w).join(' '), letters: k, build: (rng = Math.random) => seeded(rng, () => (gi === 0 ? pilotWords() : wordsLesson(k, fresh))) })
    out.push({ id: `review-${gi + 1}`, kind: 'review', chapter: 1, titleHe: 'חֲזָרָה', titleEn: fresh.join(' '), letters: k, build: (rng = Math.random) => seeded(rng, () => (gi === 0 ? pilotReview() : reviewLesson(k))) })
  })
  const all = [...known]
  out.push({ id: 'alphabet-song', kind: 'alphabet', chapter: 1, titleHe: 'שִׁיר הָאָלֶף־בֵּית', titleEn: 'A B C', letters: all, build: (rng = Math.random) => seeded(rng, () => [
    { t: 'alphabet-song' }, { t: 'alphabet-order', from: 'a', n: 9 }, { t: 'alphabet-order', from: 'j', n: 9 }, { t: 'alphabet-order', from: 'r', n: 9 }]) })
  const sightAll = SIGHT_LESSONS.flat()
  SIGHT_LESSONS.forEach((ws, i) => out.push({ id: `sight-${i + 1}`, kind: 'sight', chapter: 2, titleHe: 'מִלִּים שֶׁזּוֹכְרִים בְּעַל פֶּה', titleEn: ws.join(' '), letters: all, build: (rng = Math.random) => seeded(rng, () => [
    ...ws.flatMap((w): Step[] => [{ t: 'sight-meet', w }, { t: 'sight-find', w, choices: withTarget(w, sightAll.slice(0, (i + 1) * 4), 3) }]),
    ...pick(ws, 2).map((w): Step => ({ t: 'sight-find', w, choices: withTarget(w, sightAll.slice(0, (i + 1) * 4), 4) })),
    { t: 'say-it', en: ws[0] }]) }))
  for (let n = 1; n <= SENTENCE_LESSONS; n++) {
    const ss = SENTENCES.filter((x) => x.lesson === n)
    const pics = [...new Set(SENTENCES.map((x) => x.pic))]
    out.push({ id: `sentences-${n}`, kind: 'sentences', chapter: 3, titleHe: 'קוֹרְאִים מִשְׁפָּטִים', titleEn: ss[0].s, letters: all, build: (rng = Math.random) => seeded(rng, () => [
      ...ss.flatMap((x, i): Step[] => i % 2 === 0 ? [{ t: 'sentence-read', s: x.s, choices: withTarget(x.pic, pics, 3) }] : [{ t: 'sentence-read', s: x.s, choices: withTarget(x.pic, pics, 3) }, { t: 'sentence-build', s: x.s }]),
      { t: 'say-it', en: ss[0].s }]) })
  }
  STORIES.forEach((st) => out.push({ id: `story-${st.id}`, kind: 'story', chapter: 4, titleHe: st.titleHe, titleEn: st.title, letters: all, build: (rng = Math.random) => seeded(rng, () => [{ t: 'story', id: st.id }]) }))
  return out
}
export const PATH: Lesson[] = buildPath()
export const lessonById = (id: string) => PATH.find((l) => l.id === id)
export const CHAPTERS = [
  { n: 1, he: 'אוֹתִיּוֹת וּמִלִּים רִאשׁוֹנוֹת' }, { n: 2, he: 'מִלִּים שֶׁזּוֹכְרִים בְּעַל פֶּה' },
  { n: 3, he: 'מִשְׁפָּטִים' }, { n: 4, he: 'סִפּוּרִים' },
] as const
