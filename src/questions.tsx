import type { ReactNode } from 'react'
import { ITEMS, LETTERS, PHRASES, VOCAB, WORDS, type Vocab } from './data'
import { choiceCount, distractorLetters, pickWeighted, shuffle, type Profile } from './engine'
import { sayEn, sayLetterName, sayLetterSound } from './audio'
import { ItemArt } from './ui'

export type GameId = 'kitchen' | 'bubble' | 'market' | 'treasure' | 'boutique' | 'phrases' | 'doctor' | 'designer'
export interface Choice { id: string; node: ReactNode }
export interface Q {
  skill: string; act: string; say: () => Promise<void>; slow?: () => Promise<void>
  choices: Choice[]; answer: string; confuse: (id: string) => string
  reveal?: ReactNode; cue: 'ear' | 'word'; wrongSay?: () => Promise<void>
}

export const vocabTile = (v: { color?: string; num?: number; emoji?: string }) =>
  v.color ? <span className="swatch" style={{ background: v.color }} />
    : v.num !== undefined ? <span className="numtile"><b>{v.num}</b><i>{'●'.repeat(v.num)}</i></span>
      : <span className="emoji">{v.emoji}</span>

const glyph = (ch: string, game: GameId) => <span className={`glyph ${game === 'kitchen' ? 'cookie' : ''}`}><b>{ch}</b></span>

function letterQuestions(p: Profile, game: 'kitchen' | 'bubble', n: number): Q[] {
  const pool = p.introduced.length >= 2 ? p.introduced : [...p.introduced, ...'sat'.split('').filter((l) => !p.introduced.includes(l))].slice(0, Math.max(3, p.introduced.length))
  const cands = pool.flatMap((l) => [{ l, m: 'name' as const }, { l, m: 'sound' as const }])
  const bias = game === 'bubble' ? 'sound' : 'name'
  const targets = pickWeighted(cands, (c) => `${c.m}:${c.l}`, p, n, false).map((t, i) => (i % 3 === 2 ? { ...t, m: bias === 'sound' ? ('name' as const) : ('sound' as const) } : { ...t, m: Math.random() < 0.65 ? bias : t.m }))
  return targets.map(({ l, m }) => {
    const key = `${m}:${l}`, k = choiceCount(p, key), upper = Math.random() < 0.5
    const ids = shuffle([l, ...distractorLetters(p, l, k - 1, pool.length >= k ? pool : [...pool, ...Object.keys(LETTERS)], m === 'sound')])
    const fmt = (x: string) => (upper ? x.toUpperCase() : x)
    return {
      skill: key, act: game, cue: 'ear', answer: fmt(l),
      say: () => (m === 'name' ? sayLetterName(l) : sayLetterSound(l, false)),
      wrongSay: () => (m === 'name' ? sayLetterName(l) : sayLetterSound(l, true)),
      choices: ids.map((x) => ({ id: fmt(x), node: glyph(fmt(x), game) })),
      confuse: (id) => `${m}:${id.toLowerCase()}`,
      reveal: <span className="reveal en" dir="ltr">{l.toUpperCase()} {l}</span>,
    }
  })
}

function vocabQuestions(p: Profile, cat: Vocab['cat'] | null, n: number): Q[] {
  const cats: Vocab['cat'][] = cat ? [cat] : ['animals', 'food', 'toys', 'body', 'family', 'school', 'furniture', 'actions', 'emotions', 'colors', 'numbers']
  const c = cats[Math.floor(Math.random() * cats.length)]
  const pool = VOCAB.filter((v) => v.cat === c)
  const targets = pickWeighted(pool, (v) => `vocab:${v.cat}:${v.en}`, p, n)
  return targets.map((t) => {
    const key = `vocab:${t.cat}:${t.en}`, k = choiceCount(p, key)
    const others = shuffle(pool.filter((v) => v.en !== t.en)).slice(0, k - 1)
    return {
      skill: key, act: 'vocab', cue: 'word', answer: t.en, say: () => sayEn(t.en), slow: () => sayEn(t.en, true),
      choices: shuffle([t, ...others]).map((v) => ({ id: v.en, node: vocabTile(v) })),
      confuse: (id) => `vocab:${t.cat}:${id}`,
      reveal: <span className="reveal en" dir="ltr">{t.en}</span>,
    }
  })
}

interface Pic { en: string; emoji: string }
function firstSoundQuestions(p: Profile, n: number): Q[] | null {
  const pics: Pic[] = []
  const seen = new Set<string>()
  // words whose first SOUND isn't the first letter's sound (eye, shirt, chair...) would teach the wrong thing
  const NOT_FIRST = new Set(['eye', 'ear', 'eight', 'shirt', 'shoes', 'shoe', 'sheep', 'chair', 'cheese', 'chicken', 'thumb', 'three', 'whale', 'white', 'phone', 'knee', 'unicorn', 'one', 'orange', 'owl', 'ice', 'icecream', 'ice-cream'])
  const add = (en: string, emoji?: string) => { if (emoji && !seen.has(en) && /^[a-z]/.test(en) && !en.includes(' ') && !NOT_FIRST.has(en) && !/^(sh|ch|th|wh|ph|kn)/.test(en)) { seen.add(en); pics.push({ en, emoji }) } }
  const sameSound = (a: string, b: string) => a === b || (!!LETTERS[a] && !!LETTERS[b] && LETTERS[a].sound === LETTERS[b].sound)
  VOCAB.forEach((v) => add(v.en, v.emoji)); WORDS.forEach((w) => add(w.w, w.emoji)); Object.values(LETTERS).forEach((l) => add(l.word, l.emoji))
  const usable = p.introduced.filter((l) => pics.some((x) => x.en[0] === l))
  if (usable.length < 2) return null
  const targets = pickWeighted(usable, (l) => `first:${l}`, p, n, false)
  return targets.map((l) => {
    const key = `first:${l}`, k = choiceCount(p, key)
    const ans = shuffle(pics.filter((x) => x.en[0] === l))[0]
    const dis = shuffle(pics.filter((x) => !sameSound(x.en[0], l) && usable.includes(x.en[0]))).slice(0, k - 1)
    return {
      skill: key, act: 'treasure', cue: 'ear', answer: ans.en,
      say: () => sayLetterSound(l, false), wrongSay: () => sayLetterSound(l, true),
      choices: shuffle([ans, ...dis]).map((x) => ({ id: x.en, node: <span className="emoji">{x.emoji}</span> })),
      confuse: (id) => `first:${id[0]}`,
      reveal: <span className="reveal en" dir="ltr">{ans.en}</span>,
    }
  })
}

function boutiqueQuestions(p: Profile, n: number): Q[] {
  const cloth = ITEMS.filter((i) => i.cat === 'cloth')
  return pickWeighted(cloth, (i) => `cloth:${i.id}`, p, n).map((t) => {
    const key = `cloth:${t.id}`, k = choiceCount(p, key)
    return {
      skill: key, act: 'boutique', cue: 'word', answer: t.id, say: () => sayEn(t.en), slow: () => sayEn(t.en, true),
      choices: shuffle([t, ...shuffle(cloth.filter((c) => c.id !== t.id)).slice(0, k - 1)]).map((i) => ({ id: i.id, node: <ItemArt item={i} size={78} /> })),
      confuse: (id) => `cloth:${id}`, reveal: <span className="reveal en" dir="ltr">{t.en}</span>,
    }
  })
}

function phraseQuestions(p: Profile, n: number): Q[] {
  return pickWeighted(PHRASES, (x) => `phrase:${x.en}`, p, n).map((t) => {
    const key = `phrase:${t.en}`, k = choiceCount(p, key)
    return {
      skill: key, act: 'phrases', cue: 'ear', answer: t.en, say: () => sayEn(t.en), slow: () => sayEn(t.en, true),
      choices: shuffle([t, ...shuffle(PHRASES.filter((x) => x.en !== t.en)).slice(0, k - 1)]).map((x) => ({ id: x.en, node: <span className="emoji">{x.emoji}</span> })),
      confuse: (id) => `phrase:${id}`, reveal: <span className="reveal en" dir="ltr">{t.en}</span>,
    }
  })
}

export function makeQuestions(p: Profile, game: GameId, n: number): Q[] {
  switch (game) {
    case 'kitchen': case 'bubble': return letterQuestions(p, game, n)
    case 'market': return vocabQuestions(p, null, n)
    case 'doctor': return vocabQuestions(p, 'body', n)
    case 'designer': return vocabQuestions(p, 'furniture', n)
    case 'treasure': return firstSoundQuestions(p, n) ?? vocabQuestions(p, 'toys', n)
    case 'boutique': return boutiqueQuestions(p, n)
    case 'phrases': return phraseQuestions(p, n)
  }
}
