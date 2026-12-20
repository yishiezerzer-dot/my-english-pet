// Shared pieces for lesson steps: the step API the player hands to every step, small hooks and helpers.
import { useEffect, useRef, useState } from 'react'
import { sayEn, waitMs } from '../audio'
import { Btn, En, Icon } from '../kit'

export interface StepApi {
  /** Show a Hebrew line in the bunny's bubble and speak it (Maya). Resolves when spoken. */
  say: (he: string) => Promise<void>
  /** A correct answer: praise + bunny cheer, then moves on unless `stay`. Counts one question for the stars and records
   *  the skills (independent on a check step answered first try, guided on a practice step, helped after a miss or help);
   *  `free` = a demonstration or an unscorable question (e.g. its sound is not recorded): nothing is counted.
   *  `helped` = the step itself names which of the skills needed help (the rest count as first try). */
  right: (skills: string[], o?: { say?: () => Promise<unknown>; stay?: boolean; free?: boolean; helped?: string[] }) => void
  /** The child asked for help (e.g. the sound-it-out button): the answer to this question is no longer independent. */
  helped: () => void
  /** A mistake: gentle Hebrew line (spoken), marks the current question as not first-try. Resolves when spoken. */
  miss: (hint: string) => Promise<void>
  /** Small "that's a match" feedback without counting a question. */
  pop: () => void
  next: () => void
}
export type StepProps<T> = { step: T; api: StepApi }

export const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }

/** Run an async intro once after mount; `live()` turns false on unmount so long sequences stop. */
export function useIntro(fn: (live: () => boolean) => unknown, delay = 280) {
  useEffect(() => {
    let on = true
    const t = setTimeout(() => { void fn(() => on) }, delay)
    return () => { on = false; clearTimeout(t) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
}

/** Read a sentence aloud with Noa while lighting each word (karaoke). */
export async function readAloud(s: string, setLit: (i: number) => void, live: () => boolean = () => true) {
  const words = s.split(' ')
  const light = (async () => {
    for (let i = 0; i < words.length; i++) {
      if (!live()) return
      setLit(i)
      await waitMs(300 + words[i].replace(/[^A-Za-z]/g, '').length * 85)
    }
  })()
  await Promise.all([sayEn(s), light])
  if (live()) setLit(-1)
}

/** Choice state for "tap the right one" questions. */
export function useChoice(target: string, api: StepApi, o: { skills: string[]; hint: string; onMiss?: () => void; sayRight?: () => Promise<unknown>; free?: boolean }) {
  const [wrong, setWrong] = useState<string[]>([])
  const [won, setWon] = useState(false)
  const wonRef = useRef(false), tries = useRef(0)
  const pick = (id: string) => {
    if (wonRef.current) return
    const n = ++tries.current
    if (id === target) { wonRef.current = true; setWon(true); api.right(o.skills, { say: o.sayRight, free: o.free }) }
    // the follow-up cue (e.g. replaying the sound) only if nothing was tapped meanwhile: never over a later right answer
    else { setWrong((w) => (w.includes(id) ? w : [...w, id])); void api.miss(o.hint).then(() => { if (!wonRef.current && tries.current === n) o.onMiss?.() }) }
  }
  const cls = (id: string) => (won ? (id === target ? 'right' : 'dim') : wrong.includes(id) ? 'wrong dim' : '')
  return { pick, cls, won }
}

/** Primary "continue" button shown at the bottom of explore steps. */
export function NextBtn({ onClick, show = true }: { onClick: () => void; show?: boolean }) {
  return (
    <div className={`ln-next ${show ? 'on' : ''}`}>
      <Btn tone="sage" size="big" wide disabled={!show} onClick={onClick}>מַמְשִׁיכוֹת <Icon n="next" size={28} /></Btn>
    </div>
  )
}

/** A sentence with tap-to-hear words; `lit` = karaoke word, `mark` = a word to underline (the sight word). */
export function Words({ s, lit = -1, size = 30, mark }: { s: string; lit?: number; size?: number; mark?: string }) {
  return (
    <p className="en ln-words" style={{ fontSize: size }} dir="ltr">
      {s.split(' ').map((w, i) => {
        const bare = w.replace(/[^A-Za-z']/g, '')
        return <En key={i} w={bare} lit={i === lit} className={mark && bare.toLowerCase() === mark.toLowerCase() ? 'ln-mark' : ''}>{w}</En>
      })}
    </p>
  )
}

export const PRAISE = ['כָּל הַכָּבוֹד!', 'יָפֶה מְאוֹד!', 'מְצֻיָּן!', 'בְּדִיּוּק!', 'אַלּוּפָה!', 'נָכוֹן מְאוֹד!']
