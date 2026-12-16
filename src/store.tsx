import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { checkAchievements, newProfile, record, refreshNeeds, today, type DB, type Profile, type Settings } from './engine'
import { emit, setVolumes, sfx, confetti } from './audio'
import type { ProfileId } from './data'

const KEY = 'my-english-pet-v1'
const defaults = (): DB => ({ v: 1, profiles: {}, settings: { narr: 1, music: 0.3, sfx: 0.7, slow: false }, current: null })
export function loadDB(): DB {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(KEY)
    if (raw) { const d = JSON.parse(raw) as DB; if (d && d.v === 1) { for (const p of Object.values(d.profiles)) if (p) { p.cfg = { ...newProfile(p.id).cfg, ...p.cfg }; refreshNeeds(p) } const out = { ...defaults(), ...d }; if (out.current && !out.profiles[out.current]) out.current = null; return out } }
  } catch { /* corrupted: start fresh */ }
  // keep an unreadable save aside instead of silently overwriting it
  if (raw) try { localStorage.setItem(KEY + '-bak', raw) } catch { /* ignore */ }
  return defaults()
}

interface Ctx {
  db: DB; p: Profile | null
  mut: (fn: (p: Profile) => void) => void
  mutDb: (fn: (d: DB) => void) => void
  select: (id: ProfileId | null) => void
  answer: (key: string, ok: boolean, act: string, confusedWith?: string) => void
  earn: (coins: number, xp?: number, stars?: number) => void
  replaceAll: (d: DB) => void
  toast: string[]
}
const C = createContext<Ctx>(null as unknown as Ctx)
export const useGame = () => useContext(C)

export function GameProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(loadDB)
  const [toast, setToast] = useState<string[]>([])
  const ref = useRef(db); ref.current = db
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* storage full/blocked */ } }, [db])
  useEffect(() => setVolumes({ ...db.settings }), [db.settings])
  const mutDb = useCallback((fn: (d: DB) => void) => setDb((d) => { const n = JSON.parse(JSON.stringify(d)) as DB; fn(n); return n }), [])
  const mut = useCallback((fn: (p: Profile) => void) => mutDb((d) => {
    const p = d.current ? d.profiles[d.current] : undefined
    if (!p) return
    fn(p)
    for (const a of checkAchievements(p)) { emit('ach', a); setToast((t) => (t.includes(a) ? t : [...t, a])) }
  }), [mutDb])
  const p = db.current ? db.profiles[db.current] ?? null : null
  const select = useCallback((id: ProfileId | null) => mutDb((d) => { d.current = id; if (id && !d.profiles[id]) d.profiles[id] = newProfile(id); const pr = id && d.profiles[id]; if (pr) refreshNeeds(pr) }), [mutDb])
  const answer = useCallback((key: string, ok: boolean, act: string, cw?: string) => mut((pr) => record(pr, key, ok, act, cw)), [mut])
  const earn = useCallback((coins: number, xp = 0, stars = 0) => { if (coins > 0) sfx('coin'); mut((pr) => { pr.coins += coins; pr.xp += xp; pr.stars += stars }) }, [mut])
  const replaceAll = useCallback((d: DB) => setDb(d), [])
  // learning-time tracking (5 s ticks while the tab is visible and a profile is active)
  useEffect(() => {
    const t = setInterval(() => { if (!document.hidden && ref.current.current) mutDb((d) => { const pr = d.profiles[d.current!]; if (pr) (pr.daily[today()] ??= { sec: 0, ok: 0, miss: 0 }).sec += 5 }) }, 5000)
    return () => clearInterval(t)
  }, [mutDb])
  useEffect(() => { if (toast.length) { const t = setTimeout(() => setToast([]), 3500); confetti(); return () => clearTimeout(t) } }, [toast])
  const v = useMemo(() => ({ db, p, mut, mutDb, select, answer, earn, replaceAll, toast }), [db, p, mut, mutDb, select, answer, earn, replaceAll, toast])
  return <C.Provider value={v}>{children}</C.Provider>
}

