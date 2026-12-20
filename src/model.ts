// Saved data (localStorage, per device). One profile per girl; each has her own bunny and path.
import { PATH } from './curriculum'

export type ProfileId = 'coral' | 'shanel'
export const PROFILES: { id: ProfileId; he: string }[] = [{ id: 'coral', he: 'קוֹרָל' }, { id: 'shanel', he: 'שַׁנֶל' }]

/** ok/streak/box move only on independent evidence (a check step answered right first try). guided = right first try
 *  on a modeled or supported practice step; miss = right only after a mistake or after asking for help (revisit soon). */
export interface SkillState { ok: number; miss: number; streak: number; box: number; due: number; last: number; guided?: number }
export type Evidence = 'alone' | 'guided' | 'helped'
export interface Needs { hunger: number; fun: number; clean: number; energy: number; t: number }
export interface Profile {
  id: ProfileId
  adopted: boolean
  bunny: { name: string; color: string; worn: string[] }   // worn = item ids (one per slot)
  needs: Needs
  coins: number
  xp: number                                               // from learning only: drives the bunny level
  inv: Record<string, number>                              // owned items -> count (food is used up, the rest is 1)
  home: { placed: string[]; wall: string }
  lessons: Record<string, { stars: 0 | 1 | 2 | 3; plays: number; best: number }> // best = % correct first try
  skills: Record<string, SkillState>                       // keys: letter:s, sound:s, case:s, trace:s / trace:S, word:cat, build:cat, sight:the, sentence:<text>
  days: string[]                                           // local dates (YYYY-MM-DD) with a finished lesson: streak
  todayLessons: Record<string, number>                     // date -> lessons finished that day (daily goal = 1)
  seen: string[]                                           // one-time intros already shown (tips, unlock messages)
  created: number
}
export interface Settings { narr: number; music: number; sfx: number; mic: boolean; micChosen?: boolean } // micChosen: an adult switched the mic step on or off
export interface DB { v: 2; profiles: Partial<Record<ProfileId, Profile>>; settings: Settings; current: ProfileId | null; team: { week: string; done: Record<ProfileId, number>; claimed: boolean } }

export const DAY = 864e5
export const today = () => new Date().toLocaleDateString('en-CA')
export const weekKey = (d = new Date()) => { const t = new Date(d); t.setDate(t.getDate() - t.getDay()); return t.toLocaleDateString('en-CA') } // week starts Sunday

export function newProfile(id: ProfileId): Profile {
  return {
    id, adopted: false, bunny: { name: '', color: '#fbf6ee', worn: [] },
    needs: { hunger: 70, fun: 70, clean: 80, energy: 80, t: Date.now() }, coins: 10, xp: 0,
    inv: { carrot: 1, lettuce: 1, water: 1, ball: 1 }, home: { placed: [], wall: 'cream' },
    lessons: {}, skills: {}, days: [], todayLessons: {}, seen: [], created: Date.now(),
  }
}
export const newDB = (): DB => ({ v: 2, profiles: {}, settings: { narr: 1, music: 0.25, sfx: 0.7, mic: false }, current: null, team: { week: weekKey(), done: { coral: 0, shanel: 0 }, claimed: false } })

/** Read saved data (the raw localStorage string) into a current DB. Pure and idempotent, so scripts/audit.ts can test it.
 *  Fills defaults that newer versions added, at every level, without touching anything the child earned.
 *  Unreadable data is reported (ok: false) so the caller can keep a copy before starting fresh. */
export function migrate(raw: string | null, now = Date.now()): { db: DB; ok: boolean } {
  if (!raw) return { db: newDB(), ok: true }
  let d: DB
  try { d = JSON.parse(raw) as DB } catch { return { db: newDB(), ok: false } }
  if (!d || typeof d !== 'object' || d.v !== 2) return { db: newDB(), ok: false }
  const base = newDB()
  const out: DB = { ...base, ...d, settings: { ...base.settings, ...(d.settings ?? {}) }, team: { ...base.team, ...(d.team ?? {}), done: { ...base.team.done, ...(d.team?.done ?? {}) } }, profiles: {} }
  // The mic step used to default on. It is opt-in now: keep it only if an adult chose it in settings.
  if (!out.settings.micChosen) out.settings.mic = false
  if (out.team.week !== weekKey(new Date(now))) out.team = base.team
  for (const [id, p] of Object.entries(d.profiles ?? {}) as [ProfileId, Profile | undefined][]) {
    if (!p || (id !== 'coral' && id !== 'shanel')) continue
    const f = newProfile(id)
    out.profiles[id] = { ...f, ...p, id, bunny: { ...f.bunny, ...p.bunny }, needs: { ...f.needs, ...p.needs }, home: { ...f.home, ...p.home } }
  }
  if (out.current && !out.profiles[out.current]) out.current = null
  return { db: out, ok: true }
}

// ---------- skills (spaced repetition: right answers push the next review further away) ----------
const INTERVALS = [0, 0.02, 1, 2, 4, 8, 16] // days
export function record(p: Profile, key: string, how: Evidence) {
  const s = (p.skills[key] ??= { ok: 0, miss: 0, streak: 0, box: 0, due: 0, last: 0 })
  s.last = Date.now()
  if (how === 'guided') { s.guided = (s.guided ?? 0) + 1; return } // practice with support: no change to the schedule
  if (how === 'alone') { s.ok++; s.streak++; s.box = Math.min(6, s.box + 1) } else { s.miss++; s.streak = 0; s.box = Math.max(0, s.box - 1) }
  s.due = Date.now() + INTERVALS[s.box] * DAY
}
export const known = (p: Profile, key: string) => { const s = p.skills[key]; return !!s && s.ok >= 3 && s.streak >= 2 }
/** Items due for review first (weak or overdue), then the rest. */
export function reviewOrder<T>(p: Profile, items: T[], key: (t: T) => string): T[] {
  const now = Date.now(), w = (t: T) => { const s = p.skills[key(t)]; return !s ? 2 : (s.due <= now ? 3 : 0) + (s.streak < 2 ? 2 : 0) + Math.random() }
  const ws = new Map(items.map((t) => [t, w(t)])) // weights once: a comparator that re-rolls randomness is inconsistent
  return [...items].sort((a, b) => ws.get(b)! - ws.get(a)!)
}

// ---------- path progress ----------
/** Index of the next lesson to play (first lesson without a star), or PATH.length when everything is done. */
export const nextLessonIndex = (p: Profile) => { const i = PATH.findIndex((l) => !p.lessons[l.id]?.stars); return i < 0 ? PATH.length : i }
export const isUnlocked = (p: Profile, i: number) => i <= nextLessonIndex(p)
export const lettersMet = (p: Profile): string[] => { const i = nextLessonIndex(p); return i === 0 ? [] : PATH[Math.min(i, PATH.length) - 1].letters }
export const starsFor = (pct: number): 1 | 2 | 3 => (pct >= 90 ? 3 : pct >= 65 ? 2 : 1)
export function streak(p: Profile): number {
  const set = new Set(p.days); let n = 0; const d = new Date()
  if (!set.has(today())) d.setDate(d.getDate() - 1) // today not done yet: the streak still counts until tonight
  while (set.has(d.toLocaleDateString('en-CA'))) { n++; d.setDate(d.getDate() - 1) }
  return n
}
export const dailyDone = (p: Profile) => (p.todayLessons[today()] ?? 0) >= 1

// ---------- bunny level (from learning) and needs ----------
export function bunnyLevel(xp: number) { let level = 1, need = 40, left = xp; while (left >= need) { left -= need; level++; need += 25 } return { level, into: left, need } }
export const XP = { lesson: 20, perStar: 10, freePlayRound: 3 }
export const COINS = { lesson: 8, perStar: 3, freePlayRound: 2 }
export function refreshNeeds(p: Profile) {
  const hrs = Math.min(48, (Date.now() - p.needs.t) / 36e5), n = p.needs
  // Needs drift down slowly and never below a comfortable floor: the bunny is never sick or sad for long.
  n.hunger = Math.max(35, n.hunger - hrs * 4); n.fun = Math.max(35, n.fun - hrs * 3)
  n.clean = Math.max(40, n.clean - hrs * 2); n.energy = Math.max(40, n.energy - hrs * 2); n.t = Date.now()
}
export const TEAM_GOAL = 8 // lessons per week, both girls together: unlocks a shared bunny party
