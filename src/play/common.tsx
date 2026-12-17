// Shared bits for free play: the bunny's speech bubble, needs meters, game frame and end-of-game reward.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useGame } from '../state'
import { Btn, Coin, He, Icon, IconBtn, Pips, Star } from '../kit'
import { confetti, sayHe, sfx, stopSpeaking } from '../audio'
import { COINS, XP, type Needs } from '../model'
import type { Mood } from '../art/Bunny'
import { PIcon } from './icons'
import type { Line } from './lines'

export const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
export const pickOne = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)]
export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

const PRAISE = ['כָּל הַכָּבוֹד!', 'יָפֶה מְאוֹד!', 'מְצֻיָּן!', 'בְּדִיּוּק!', 'אַלּוּפָה!']
export const praise = () => sayHe(pickOne(PRAISE))
const HINTS = ['כִּמְעַט! נַסִּי שׁוּב.', 'עוֹד נִסָּיוֹן, אַתְּ יְכוֹלָה!', 'הַקְשִׁיבִי שׁוּב וְנַסִּי.']
export const gentle = () => sayHe(pickOne(HINTS))

export type NeedKey = 'hunger' | 'fun' | 'clean' | 'energy'
export const NEED_KEYS: NeedKey[] = ['hunger', 'fun', 'clean', 'energy']
export const NEED_HE: Record<NeedKey, string> = { hunger: 'אֹכֶל', fun: 'כֵּיף', clean: 'נִקָּיוֹן', energy: 'מֶרֶץ' }
const NEED_COLOR: Record<NeedKey, string> = { hunger: 'var(--wash-honey)', fun: 'var(--wash-rose)', clean: 'var(--wash-sky)', energy: 'var(--wash-plum)' }

export function moodOf(n: Needs): Mood {
  const low = Math.min(n.hunger, n.fun, n.clean, n.energy)
  if (low >= 80) return 'excited'
  if (low >= 45) return 'happy'
  if (n.hunger === low) return 'hungry'
  if (n.energy === low) return 'sleepy'
  return 'sad'
}
export const lowestNeed = (n: Needs): NeedKey => NEED_KEYS.reduce((a, b) => (n[b] < n[a] ? b : a))

/** Four little painted meters. Tapping one takes her to the room that helps. */
export function NeedMeters({ needs, onTap }: { needs: Needs; onTap: (k: NeedKey) => void }) {
  return (
    <div className="fp-needs">
      {NEED_KEYS.map((k) => {
        const v = Math.round(needs[k])
        return (
          <button key={k} className={`fp-need ${v < 50 ? 'low' : ''}`} aria-label={NEED_HE[k]} onClick={() => { sfx('tap'); onTap(k) }}>
            <PIcon n={k} size={30} />
            <span className="fp-meter"><i style={{ width: `${Math.max(6, v)}%`, background: NEED_COLOR[k] }} /></span>
          </button>
        )
      })}
    </div>
  )
}

/** The bunny's English line: every word tappable, a speaker to replay, and the Hebrew meaning on request. */
export function SayBubble({ line, onReplay, className = '' }: { line: Line; onReplay?: () => void; className?: string }) {
  const [he, setHe] = useState(false)
  useEffect(() => setHe(false), [line])
  return (
    <div className={`fp-bubble ${className}`}>
      <div className="row" style={{ gap: 8, alignItems: 'flex-start' }}>
        <button className="fp-replay" aria-label="שׁוּב" onClick={() => { sfx('tap'); (onReplay ?? line.play)() }}><Icon n="speaker" size={22} /></button>
        <p className="fp-en en grow">{line.t.split(' ').map((w, i) => <span key={i} className="fp-w">{w} </span>)}</p>
      </div>
      {he ? <He className="fp-he">{line.he}</He>
        : <button className="fp-he-btn" onClick={() => { sfx('tap'); setHe(true); sayHe(line.he) }}>מָה זֶה אוֹמֵר?</button>}
    </div>
  )
}

/** Frame for a mini-game: back, title, progress pips, then the reward page when `done`. */
export function GameFrame({ title, intro, rounds, at, done, onExit, onAgain, children }: {
  title: string; intro: string; rounds: number; at: number; done: boolean; onExit: () => void; onAgain: () => void; children: ReactNode
}) {
  return (
    <div className="fp-game">
      <header className="topbar">
        <IconBtn n="back" label="חֲזָרָה" onClick={() => { stopSpeaking(); onExit() }} />
        <div className="title">{title}</div>
        <span style={{ width: 52 }} />
      </header>
      {done ? <Reward rounds={rounds} onExit={onExit} onAgain={onAgain} /> : <>
        <Pips n={rounds} at={at} />
        <div className="fp-intro"><He>{intro}</He></div>
        <div className="fp-game-body">{children}</div>
      </>}
    </div>
  )
}

function Reward({ rounds, onExit, onAgain }: { rounds: number; onExit: () => void; onAgain: () => void }) {
  const { earn, p } = useGame()
  const coins = COINS.freePlayRound * rounds, xp = XP.freePlayRound * rounds
  const paid = useRef(false) // a ref survives StrictMode's double effect run, so the reward is paid once
  useEffect(() => {
    if (paid.current) return
    paid.current = true; earn(coins, xp); confetti(); sfx('cheer')
    sayHe('כָּל הַכָּבוֹד! סִיַּמְתְּ אֶת הַמִּשְׂחָק!')
  }, []) // eslint-disable-line
  return (
    <div className="col center grow enter fp-reward">
      <Star size={86} />
      <h2 className="he-title" style={{ fontSize: 36, margin: 0 }}>סִיַּמְתְּ!</h2>
      <div className="row" style={{ gap: 14 }}>
        <span className="chip"><Coin /> +{coins}</span>
        <span className="chip"><Star size={22} /> +{xp}</span>
      </div>
      <span className="muted">יֵשׁ לָךְ עַכְשָׁו {p?.coins ?? 0} מַטְבְּעוֹת</span>
      <div className="col" style={{ width: '100%', maxWidth: 320 }}>
        <Btn size="big" tone="sage" wide onClick={onAgain}><Icon n="replay" size={26} /> עוֹד פַּעַם</Btn>
        <Btn tone="paper" wide onClick={onExit}>לְמִשְׂחָק אַחֵר</Btn>
      </div>
    </div>
  )
}
