// Adaptive learning engine: per-skill tracking, spaced repetition, mastery, session planning.
import { CONFUSABLE, LETTERS, PHONICS_ORDER, WORDS, type PetKind, type ProfileId, type RoomId, type WordInfo } from './data'

export interface SkillState { ok: number; miss: number; streak: number; days: string[]; acts: string[]; due: number; box: number; last: number }
export interface Cfg { rounds: number; maxNew: number; difficulty: 'easy' | 'normal' | 'hard'; hints: boolean; sessionMin: 5 | 10 | 15 }
export interface Needs { hunger: number; fun: number; clean: number; energy: number; t: number }
export interface Profile {
  id: ProfileId; adopted: boolean
  pet: { kind: PetKind; name: string; color: string }
  needs: Needs; coins: number; stars: number; xp: number
  inv: Record<string, number>; worn: string[]; placed: string[]; wall: string; unlocked: RoomId[]
  skills: Record<string, SkillState>; introduced: string[]; introDays: Record<string, number>
  confusions: Record<string, number>; ach: string[]
  daily: Record<string, { sec: number; ok: number; miss: number }>
  cfg: Cfg; born: number; sessionsDone: Record<string, number>
}
export interface Settings { narr: number; music: number; sfx: number; slow: boolean }
export interface DB { v: 1; profiles: Partial<Record<ProfileId, Profile>>; settings: Settings; current: ProfileId | null }

export const DAY = 864e5
export const today = () => new Date().toLocaleDateString('en-CA') // local YYYY-MM-DD (UTC rolled over at 2-3am in Israel)
const INTERVALS = [0, 0.02, 1, 2, 4, 8, 16]

export function newProfile(id: ProfileId): Profile {
  return {
    id, adopted: false, pet: { kind: 'kitten', name: '', color: '#ffc58a' },
    needs: { hunger: 70, fun: 70, clean: 80, energy: 80, t: Date.now() }, coins: 10, stars: 0, xp: 0,
    inv: {}, worn: [], placed: [], wall: 'wall-pink', unlocked: ['bedroom', 'kitchen', 'bathroom', 'clothes', 'toys', 'adventure'],
    skills: {}, introduced: [], introDays: {}, confusions: {}, ach: [], daily: {},
    cfg: { rounds: 5, maxNew: 2, difficulty: 'normal', hints: true, sessionMin: 10 }, born: Date.now(), sessionsDone: {},
  }
}

export function skill(p: Profile, key: string): SkillState {
  return (p.skills[key] ??= { ok: 0, miss: 0, streak: 0, days: [], acts: [], due: 0, box: 0, last: 0 })
}
/** Record an answer. First-try correctness only counts as 'ok' so guessing after hints doesn't inflate mastery. */
export function record(p: Profile, key: string, ok: boolean, act: string, confusedWith?: string) {
  const s = skill(p, key), d = today()
  s.last = Date.now()
  const day = (p.daily[d] ??= { sec: 0, ok: 0, miss: 0 })
  if (ok) {
    s.ok++; s.streak++; day.ok++
    if (!s.days.includes(d)) s.days.push(d)
    if (!s.acts.includes(act)) s.acts.push(act)
    s.box = Math.min(6, s.box + 1)
  } else {
    s.miss++; s.streak = 0; day.miss++; s.box = Math.max(0, s.box - 1)
    if (confusedWith) { const k = key + '>' + confusedWith; p.confusions[k] = (p.confusions[k] || 0) + 1 }
  }
  s.due = Date.now() + INTERVALS[s.box] * DAY
}
export type Level = 'new' | 'learning' | 'mastered'
export function level(s?: SkillState): Level {
  if (!s || s.ok + s.miss === 0) return 'new'
  const acc = s.ok / (s.ok + s.miss)
  // Mastered needs repeated success across >1 activity AND >1 day, not one lucky answer.
  if (s.ok >= 5 && s.streak >= 3 && s.days.length >= 2 && s.acts.length >= 2 && acc >= 0.7) return 'mastered'
  return 'learning'
}
export const lvl = (p: Profile, key: string) => level(p.skills[key])
export const letterKeys = (l: string) => [`vis:${l}`, `name:${l}`, `sound:${l}`, `case:${l}`]
export const isLetterMastered = (p: Profile, l: string) => ['name', 'sound'].every((m) => lvl(p, `${m}:${l}`) === 'mastered')
export const isLetterLearning = (p: Profile, l: string) => p.introduced.includes(l)
export const masteredLetters = (p: Profile) => p.introduced.filter((l) => isLetterMastered(p, l))
export const masteredWords = (p: Profile) => WORDS.filter((w) => lvl(p, `word:${w.w}`) === 'mastered')
export const skillAcc = (s?: SkillState) => (s && s.ok + s.miss ? s.ok / (s.ok + s.miss) : 0)

/** New letter may be introduced if daily quota allows and the previous letters have some sound/name practice. */
export function canIntroduce(p: Profile): boolean {
  if (p.introduced.length >= PHONICS_ORDER.length) return false
  if ((p.introDays[today()] || 0) >= p.cfg.maxNew) return false
  const recent = p.introduced.slice(-2)
  return recent.every((l) => (p.skills[`sound:${l}`]?.ok ?? 0) >= 2 && (p.skills[`name:${l}`]?.ok ?? 0) >= 2) || p.introduced.length < 2
}
export const nextLetter = (p: Profile) => PHONICS_ORDER.find((l) => !p.introduced.includes(l)) || null
export function introduce(p: Profile, l: string) {
  if (!p.introduced.includes(l)) { p.introduced.push(l); p.introDays[today()] = (p.introDays[today()] || 0) + 1 }
}
export const buildableWords = (p: Profile): WordInfo[] => WORDS.filter((w) => w.w.split('').every((c) => p.introduced.includes(c)))

/** Priority score for picking review targets: unseen/weak/overdue first, with jitter. */
export function weight(p: Profile, key: string): number {
  const s = p.skills[key], now = Date.now()
  let w = 1 + Math.random()
  if (!s) return w + 3
  w += Math.max(0, 2.5 - s.streak * 0.6) + (s.due <= now ? 2 : 0) + s.miss * 0.2
  if (level(s) === 'mastered' && s.due > now) w -= 1.5
  return w
}
export function pickWeighted<T>(items: T[], keyOf: (t: T) => string, p: Profile, n: number, avoidRepeat = true): T[] {
  const pool = [...items].map((t) => ({ t, w: weight(p, keyOf(t)) })).sort((a, b) => b.w - a.w)
  const out: T[] = []
  while (out.length < n && pool.length) {
    let i = 0
    if (!avoidRepeat) { // weighted draw (weak/overdue skills more often), never the same item twice in a row
      const cand = pool.filter((x) => pool.length < 2 || x.t !== out[out.length - 1])
      let r = Math.random() * cand.reduce((s, x) => s + Math.max(0.1, x.w), 0)
      const hit = cand.find((x) => (r -= Math.max(0.1, x.w)) <= 0) ?? cand[cand.length - 1]
      i = pool.indexOf(hit)
    }
    out.push(pool[i].t)
    if (avoidRepeat) pool.splice(i, 1)
    if (!pool.length && out.length < n) pool.push(...items.map((t) => ({ t, w: 1 })))
  }
  return out
}
/** How many answer choices to show: fewer when struggling, more as the skill streak grows. */
export function choiceCount(p: Profile, key: string): number {
  const s = p.skills[key], st = s?.streak ?? 0
  const base = st < 2 ? 2 : st < 5 ? 3 : 4
  const adj = p.cfg.difficulty === 'easy' ? -1 : p.cfg.difficulty === 'hard' ? 1 : 0
  const recentMiss = s && s.miss > 0 && Date.now() - s.last < 3 * 60e3 && s.streak === 0
  return Math.max(2, Math.min(4, base + adj - (recentMiss ? 1 : 0)))
}
export function distractorLetters(p: Profile, target: string, n: number, pool: string[], bySound = false): string[] {
  // in sound questions, letters that make the same sound (c/k) would also be correct: never offer them
  const same = (l: string) => bySound && LETTERS[l] && LETTERS[target] && LETTERS[l].sound === LETTERS[target].sound
  pool = pool.filter((l) => !same(l))
  const conf = CONFUSABLE.filter((c) => c.includes(target)).map((c) => c.replace(target, '')).filter((c) => pool.includes(c))
  const hard = p.cfg.difficulty === 'hard' || (p.skills[`vis:${target}`]?.streak ?? 0) >= 4
  const others = pool.filter((l) => l !== target && !(hard && conf.includes(l)))
  const out: string[] = hard ? [...conf] : []
  for (const l of shuffle(others)) if (out.length < n && !out.includes(l)) out.push(l)
  return out.slice(0, n)
}
export function shuffle<T>(a: T[]): T[] { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] } return r }

export function dueCount(p: Profile) { const n = Date.now(); return Object.values(p.skills).filter((s) => s.due <= n && s.ok + s.miss > 0 && level(s) !== 'mastered').length }
export function xpLevel(xp: number) { let l = 1, need = 30, left = xp; while (left >= need) { left -= need; l++; need += 20 } return { level: l, into: left, need } }
export function refreshNeeds(p: Profile) {
  const hrs = Math.min(48, (Date.now() - p.needs.t) / 36e5), n = p.needs
  // Needs drift down slowly but never below a comfortable floor; the pet is never sick or punished.
  n.hunger = Math.max(35, n.hunger - hrs * 4); n.fun = Math.max(35, n.fun - hrs * 3)
  n.clean = Math.max(40, n.clean - hrs * 2); n.energy = Math.max(40, n.energy - hrs * 2); n.t = Date.now()
}
export function weakSkills(p: Profile) {
  return Object.entries(p.skills).filter(([, s]) => s.ok + s.miss >= 3 && s.miss / (s.ok + s.miss) > 0.35).map(([k, s]) => ({ k, s })).sort((a, b) => b.s.miss - a.s.miss)
}
export function checkAchievements(p: Profile): string[] {
  const g: string[] = [], add = (id: string, c: boolean) => { if (c && !p.ach.includes(id)) { p.ach.push(id); g.push(id) } }
  add('first-letter', p.introduced.length >= 1); add('five-letters', p.introduced.length >= 5)
  add('first-master', masteredLetters(p).length >= 1); add('first-word', Object.keys(p.skills).some((k) => k.startsWith('word:') && p.skills[k].ok > 0))
  add('coins-50', p.coins >= 50); add('first-buy', Object.keys(p.inv).some((k) => !['bread', 'water', 'ball'].includes(k)))
  add('dressed', p.worn.length > 0); add('three-days', Object.keys(p.daily).filter((d) => p.daily[d].ok + p.daily[d].miss > 0).length >= 3)
  add('try-again', Object.values(p.skills).some((s) => s.miss > 0 && s.streak >= 2))
  return g
}
