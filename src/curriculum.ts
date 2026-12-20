// The learning path: an ordered list of lessons, each a list of steps. Steps are data; src/learn renders them.
import { LETTER_GROUPS, LETTERS, SENTENCES, SENTENCE_LESSONS, SIGHT_LESSONS, STORIES, decodable, WORDS } from './content'

export type Step =
  | { t: 'meet-letter'; l: string }                         // big letter (lower + upper), name, sound, key picture word, bunny explains
  | { t: 'sound-hunt'; l: string }                          // which picture starts with the sound? (3-4 pictures)
  | { t: 'trace'; l: string; upper: boolean }               // trace the letter with a finger, stroke by stroke
  | { t: 'find-letter'; l: string; by: 'name' | 'sound'; pool: string[] } // hear it, tap the right letter
  | { t: 'match-case'; letters: string[] }                  // pair upper with lower case
  | { t: 'say-it'; en: string }                             // OPTIONAL: record yourself and compare with Noa (skippable, never graded)
  | { t: 'blend'; w: string }                               // sound by sound, then the whole word, then its picture
  | { t: 'build-word'; w: string; pool: string[] }          // hear the word, put its letters in order
  | { t: 'read-match'; w: string; choices: string[] }       // read a word, pick its picture
  | { t: 'sight-meet'; w: string }                          // meet a sight word inside its example sentence
  | { t: 'sight-find'; w: string; choices: string[] }       // hear a sight word, tap it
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

function letterLesson(l: string, known: string[]): Step[] {
  const pool = known.length >= 3 ? known : ['s', 'a', 't', 'p', 'm', 'o']
  return [
    { t: 'meet-letter', l },
    { t: 'sound-hunt', l },
    { t: 'trace', l, upper: false },
    { t: 'find-letter', l, by: 'sound', pool: withTarget(l, pool, 3) },
    { t: 'trace', l, upper: true },
    { t: 'find-letter', l, by: 'name', pool: withTarget(l, pool, 4) },
    { t: 'match-case', letters: withTarget(l, known.length ? known : [l], Math.min(4, Math.max(1, known.length))) },
    { t: 'say-it', en: LETTERS[l].word },
  ]
}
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
    ...ls.map((l, i): Step => ({ t: 'find-letter', l, by: i % 2 ? 'name' : 'sound', pool: withTarget(l, known, 4) })),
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
      out.push({ id: `letter-${l}`, kind: 'letter', chapter: 1, titleHe: `הָאוֹת ${l.toUpperCase()}`, titleEn: `${l.toUpperCase()} ${l}`, letters: k, build: (rng = Math.random) => seeded(rng, () => letterLesson(l, k)) })
    }
    const k = [...known], fresh = g.split('')
    out.push({ id: `words-${gi + 1}`, kind: 'words', chapter: 1, titleHe: 'קוֹרְאִים מִלִּים', titleEn: decodable(k).slice(-3).map((x) => x.w).join(' '), letters: k, build: (rng = Math.random) => seeded(rng, () => wordsLesson(k, fresh)) })
    out.push({ id: `review-${gi + 1}`, kind: 'review', chapter: 1, titleHe: 'חֲזָרָה', titleEn: fresh.join(' '), letters: k, build: (rng = Math.random) => seeded(rng, () => reviewLesson(k)) })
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
