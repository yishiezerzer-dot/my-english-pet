// Shared round logic for the pet mini-games: audio-first prompts, gentle retry, hint after 2 misses,
// first-try mastery recording via the engine, coins/xp via the store.
import { useEffect, useRef, useState } from 'react'
import { sayHe, sfx, stopSpeaking, waitMs } from '../audio'
import { useGame } from '../store'
import { firstIntro } from '../audio'
import './games.css'

export const GENTLE = ['כמעט! בואי ננסה שוב.', 'בואי נקשיב עוד פעם.', 'עוד ניסיון קטן!']
export const PRAISE = ['כל הכבוד!', 'יפה מאוד!', 'מצוין!', 'וואו, נכון!']
export const rnd = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]

export interface Round {
  skill: string; answer: string; choices: string[]
  say: () => Promise<void>; slow?: () => Promise<void>
  /** What to say after a wrong answer (defaults to say). */
  hintSay?: () => Promise<void>
  /** Extra skill keys to credit on a first-try success (e.g. name:<l> for an introduced letter). */
  also?: string[]
}

/** Mounted flag that survives StrictMode's double mount; stops speech on unmount. */
export function useAlive() {
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false; stopSpeaking() } }, [])
  return alive
}

export function useRounds<R extends Round>(rounds: R[], o: {
  act: string; intro: string
  /** Runs once after the Hebrew intro, before the first target (e.g. model the answer). */
  preface?: () => Promise<void>
  onCorrect?: (r: R, first: boolean) => Promise<void> | void
  onWrong?: (r: R, id: string) => void
  /** Called after the last round is solved, before the summary shows. */
  onFinish?: () => Promise<void> | void
}) {
  const { p, answer, earn } = useGame()
  const [i, setI] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [hidden, setHidden] = useState<string[]>([])
  const [locked, setLocked] = useState(false)
  const [demo, setDemo] = useState(false)
  const [solved, setSolved] = useState<string | null>(null)
  const [ok, setOk] = useState(0)
  const [done, setDone] = useState(false)
  const [ready, setReady] = useState(false)
  const alive = useAlive()
  const r: R | undefined = rounds[i]

  // speak the intro (first round) and the target
  useEffect(() => {
    if (!r) return
    setAttempt(0); setHidden([]); setLocked(false); setDemo(false); setSolved(null); setReady(false)
    const t = setTimeout(async () => {
      if (i === 0) { if (firstIntro(o.act)) await sayHe(o.intro); if (alive.current) await o.preface?.() }
      if (alive.current) await r.say()
      if (alive.current) setReady(true)
    }, 450)
    return () => clearTimeout(t)
  }, [i]) // eslint-disable-line

  // idle: repeat the target after 9 s, show the pointing hand after 17 s
  const sayRef = useRef(r?.say); sayRef.current = r?.say
  useEffect(() => {
    if (!r || !ready || locked || done) return
    const a = setTimeout(() => sayRef.current?.(), 9000), b = setTimeout(() => { setDemo(true); sayRef.current?.() }, 17000)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [i, attempt, ready, locked, done]) // eslint-disable-line

  const pick = async (id: string) => {
    if (!r || locked || done || hidden.includes(id)) return
    if (id === r.answer) {
      setLocked(true); setSolved(id); setDemo(false)
      const first = attempt === 0
      if (first) { answer(r.skill, true, o.act); r.also?.forEach((k) => answer(k, true, o.act)); setOk((n) => n + 1) }
      earn(first ? 2 : 1, first ? 3 : 1)
      await o.onCorrect?.(r, first)
      if (!alive.current) return
      await waitMs(500)
      if (!alive.current) return
      if (i + 1 >= rounds.length) { await o.onFinish?.(); if (alive.current) setDone(true) }
      else setI(i + 1)
    } else {
      sfx('oops'); const n = attempt + 1; setAttempt(n)
      if (attempt === 0) answer(r.skill, false, o.act, id)
      o.onWrong?.(r, id)
      setHidden((h) => [...h, id])
      if (n >= 2 || r.choices.length - hidden.length - 1 <= 1) setDemo(true)
      // no screen freeze while she listens; a new tap simply interrupts the hint
      sayHe(rnd(GENTLE)).then(() => { if (alive.current) (r.hintSay ?? r.say)() })
    }
  }
  /** Hint glow: after a miss (or for a brand-new skill once the demo hand shows). */
  const glow = (id: string) => !!r && id === r.answer && !!p?.cfg.hints && (attempt >= 2 || demo)
  return { p: p!, r, i, attempt, hidden, locked, demo, solved, ok, done, pick, glow, alive, total: rounds.length }
}
