import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { migrate, newProfile, record, refreshNeeds, starsFor, today, weekKey, COINS, XP, type DB, type Evidence, type Profile, type ProfileId } from './model'
import { setVolumes, sfx } from './audio'

const KEY = 'my-english-pet-v2'
function load(): DB {
  let raw: string | null = null
  try { raw = localStorage.getItem(KEY) } catch { /* storage blocked: play without saving */ }
  const { db, ok } = migrate(raw)
  // Never lose a child's progress to a bad read: keep the unreadable copy before the fresh DB is saved over it.
  if (!ok && raw) try { localStorage.setItem(`${KEY}-unreadable-${Date.now()}`, raw) } catch { /* */ }
  for (const p of Object.values(db.profiles)) if (p) refreshNeeds(p)
  return db
}

export interface LessonResult { lessonId: string; profileId: ProfileId; firstTry: number; total: number } // answers right on the first try / questions asked
interface Ctx {
  db: DB
  p: Profile | null                              // the girl who is playing now
  mut: (fn: (p: Profile) => void) => void        // change her profile (saved automatically)
  mutDb: (fn: (d: DB) => void) => void
  select: (id: ProfileId | null) => void
  answer: (skill: string, how: Evidence) => void   // record one answer (independent, guided or helped)
  finishLesson: (r: LessonResult) => { stars: 1 | 2 | 3; coins: number; xp: number; levelUp: boolean }
  earn: (coins: number, xp?: number) => void      // free play rewards
}
const C = createContext<Ctx>(null as unknown as Ctx)
export const useGame = () => useContext(C)

export function GameProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* storage blocked */ } }, [db])
  useEffect(() => setVolumes({ narr: db.settings.narr, music: db.settings.music, sfx: db.settings.sfx }), [db.settings])
  const mutDb = useCallback((fn: (d: DB) => void) => setDb((d) => { const n = JSON.parse(JSON.stringify(d)) as DB; fn(n); return n }), [])
  const mut = useCallback((fn: (p: Profile) => void) => mutDb((d) => { const p = d.current && d.profiles[d.current]; if (p) fn(p) }), [mutDb])
  const p = db.current ? db.profiles[db.current] ?? null : null
  const select = useCallback((id: ProfileId | null) => mutDb((d) => { d.current = id; if (id) { const pr = (d.profiles[id] ??= newProfile(id)); refreshNeeds(pr) } }), [mutDb])
  const answer = useCallback((skill: string, how: Evidence) => mut((pr) => record(pr, skill, how)), [mut])
  const earn = useCallback((coins: number, xp = 0) => { if (coins > 0) sfx('coin'); mut((pr) => { pr.coins += coins; pr.xp += xp }) }, [mut])
  const finishLesson = useCallback((r: LessonResult) => {
    const pct = r.total ? Math.round((r.firstTry / r.total) * 100) : 100
    const stars = starsFor(pct)
    const who = db.profiles[r.profileId]
    const prev = who?.lessons[r.lessonId]
    const firstTime = !prev?.stars
    const coins = COINS.lesson + stars * COINS.perStar
    const xp = firstTime ? XP.lesson + stars * XP.perStar : Math.max(0, stars - (prev?.stars ?? 0)) * XP.perStar + 5
    const lvl = (x: number) => { let l = 1, need = 40, left = x; while (left >= need) { left -= need; l++; need += 25 } return l }
    const levelUp = !!who && lvl(who.xp + xp) > lvl(who.xp)
    mutDb((d) => {
      const pr = d.profiles[r.profileId]; if (!pr) return
      const L = (pr.lessons[r.lessonId] ??= { stars: 0, plays: 0, best: 0 })
      L.plays++; L.best = Math.max(L.best, pct); L.stars = Math.max(L.stars, stars) as 1 | 2 | 3
      pr.coins += coins; pr.xp += xp
      const t = today()
      if (!pr.days.includes(t)) pr.days.push(t)
      pr.todayLessons[t] = (pr.todayLessons[t] ?? 0) + 1
      if (d.team.week !== weekKey()) d.team = { week: weekKey(), done: { coral: 0, shanel: 0 }, claimed: false }
      d.team.done[pr.id] = (d.team.done[pr.id] ?? 0) + 1
    })
    return { stars, coins, xp, levelUp }
  }, [mutDb, db])
  const v = useMemo(() => ({ db, p, mut, mutDb, select, answer, finishLesson, earn }), [db, p, mut, mutDb, select, answer, finishLesson, earn])
  return <C.Provider value={v}>{children}</C.Provider>
}
