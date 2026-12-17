// Shared storybook UI kit. Every screen builds from these (styles in theme.css).
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { bus, sayEn, sayHe, sfx, stopSpeaking } from './audio'
import { useGame } from './state'

// ---------- hand-drawn icons (slightly wobbly strokes, round caps) ----------
export type IconName = 'speaker' | 'slow' | 'home' | 'back' | 'next' | 'mic' | 'gear' | 'lock' | 'check' | 'replay' | 'map' | 'heart' | 'play' | 'close' | 'hand'
export function Icon({ n, size = 26 }: { n: IconName; size?: number }) {
  const s = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }
  switch (n) {
    case 'speaker': return <svg {...s}><path d="M3.8 9.6c1.6-.2 2.9-.1 4.1-.3L12.6 5.4c.3 4.4.4 8.8.1 13.2L7.9 14.8c-1.3-.1-2.6 0-4.1-.2-.2-1.7-.2-3.3 0-5z" fill="currentColor" /><path d="M15.6 9.2c1.3 1.6 1.4 3.9.1 5.6M18.3 6.6c2.6 3.1 2.7 7.5.1 10.9" /></svg>
    case 'slow': return <svg {...s}><path d="M3.5 16.5c.6-4.8 4.3-8.2 8.4-7.6 3.4.5 4.4 3.8 2.6 5.6-1.5 1.5-4.2.8-4.1-1.3" /><path d="M14.8 15.7c2.3.4 4.2-.4 5.6-2.2M3 19.4c5.8.4 11.8.3 17.6-.2" /><circle cx="19.4" cy="11.4" r=".9" fill="currentColor" /></svg>
    case 'home': return <svg {...s}><path d="M3.4 11.3 11.9 3.9l8.7 7.6M5.6 9.9c-.2 3.5-.1 6.9.1 10.3 4.1.2 8.3.2 12.5-.1.2-3.4.2-6.8-.1-10.2" /><path d="M10 20.1c-.1-2.2 0-3.9.1-5.4 1.3-.2 2.6-.2 3.9 0 .1 1.6.1 3.4 0 5.3" /></svg>
    case 'back': return <svg {...s}><path d="M9.2 4.8c2.2 2.4 4.4 4.7 6.6 7.1-2.2 2.5-4.3 4.9-6.5 7.3" /></svg>
    case 'next': return <svg {...s}><path d="M14.8 4.8c-2.2 2.4-4.4 4.7-6.6 7.1 2.2 2.5 4.3 4.9 6.5 7.3" /></svg>
    case 'mic': return <svg {...s}><path d="M9.3 6.1c.1-2.9 5.3-3 5.4 0 .1 2.1.1 4.2 0 6.2-.1 2.9-5.3 3-5.4 0-.1-2-.1-4.1 0-6.2z" fill="currentColor" /><path d="M5.6 11.3c.4 3.7 3.1 6.1 6.4 6.1s6-2.4 6.4-6.1M12 17.5v3.3M8.8 20.9c2.1.1 4.2.1 6.4 0" /></svg>
    case 'gear': return <svg {...s}><circle cx="12" cy="12" r="3.2" /><path d="M12 2.9v2.6M12 18.5v2.6M2.9 12h2.6M18.5 12h2.6M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8" /></svg>
    case 'lock': return <svg {...s}><path d="M5.3 11.2c4.5-.3 8.9-.3 13.4 0 .3 3 .3 6 0 9-4.5.3-8.9.3-13.4 0-.3-3-.3-6 0-9z" fill="currentColor" opacity=".9" /><path d="M8.2 11c-.3-2.6.4-6 3.8-6.1 3.4 0 4.1 3.4 3.8 6.1" /></svg>
    case 'check': return <svg {...s}><path d="M4.6 12.8c1.6 1.4 3 2.9 4.4 4.6 3.1-4 6.4-7.9 10.4-11.3" /></svg>
    case 'replay': return <svg {...s}><path d="M5.2 12.4c-.3-4 3-7.3 6.9-7.2 3.8.1 6.8 3.2 6.7 7-.1 3.9-3.3 6.8-7.1 6.7-2-.1-3.8-.9-5-2.4" /><path d="M5.4 7.4c-.2 1.8-.2 3.4-.1 5 1.6.1 3.2 0 4.8-.2" /></svg>
    case 'map': return <svg {...s}><path d="M3.6 6.2c2-.8 3.9-1.4 5.7-1.6 1.9.9 3.6 1.9 5.4 2.6 1.9-.7 3.8-1.3 5.7-1.6-.2 4.3-.1 8.6.1 12.9-2 .4-3.9 1-5.8 1.7-1.8-.8-3.6-1.7-5.5-2.6-1.9.3-3.7 1-5.6 1.8 0-4.3-.1-8.5 0-12.6z" /><path d="M9.3 4.7c-.2 4.3-.1 8.6.1 12.9M14.8 7.3c-.2 4.3-.1 8.5.1 12.6" /></svg>
    case 'heart': return <svg {...s}><path d="M12 20.1c-3.6-2.6-8.4-6.3-8.3-10.6.1-2.8 2.3-4.6 4.6-4.5 1.6.1 2.9 1 3.7 2.5.9-1.5 2.2-2.4 3.8-2.5 2.4-.1 4.6 1.8 4.6 4.6-.1 4.3-4.8 7.9-8.4 10.5z" fill="currentColor" /></svg>
    case 'play': return <svg {...s}><path d="M8.1 5.2c3.9 2.1 7.6 4.4 11.1 6.9-3.6 2.4-7.3 4.7-11.2 6.8-.3-4.6-.2-9.2.1-13.7z" fill="currentColor" /></svg>
    case 'close': return <svg {...s}><path d="M6 6.3c4 3.7 8 7.6 11.8 11.6M17.9 6.1C13.8 9.9 9.9 13.8 6.2 17.9" /></svg>
    case 'hand': return <svg {...s}><path d="M9.4 12.6V5.2c0-1.6 2.6-1.7 2.7 0v5.4M12.1 10.6V4.3c0-1.6 2.7-1.6 2.7 0v6.4M14.8 10.8V6.2c0-1.5 2.6-1.5 2.6 0v8c0 3.9-2.4 6.6-5.9 6.6-2.5 0-4-1.1-5.4-3.4l-2.2-3.7c-.8-1.4 1.1-2.6 2.2-1.4l1.5 1.7" /></svg>
  }
}

// ---------- painted star & coin ----------
export function Star({ on = true, size = 26 }: { on?: boolean; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden><path d="M12 2.6c1 2 1.9 3.9 2.9 5.8 2.1.3 4.2.6 6.3 1-1.5 1.5-3.1 3-4.6 4.4.4 2.1.7 4.2 1.1 6.3-1.9-1-3.8-2-5.7-3-1.9 1-3.8 2-5.7 3 .4-2.1.7-4.2 1.1-6.3C5.9 12.4 4.3 10.9 2.8 9.4c2.1-.4 4.2-.7 6.3-1C10.1 6.5 11 4.6 12 2.6z" fill={on ? 'var(--gold)' : 'var(--paper-3)'} stroke={on ? 'var(--gold-d)' : 'var(--edge)'} strokeWidth="1.6" strokeLinejoin="round" /></svg>
}
export function Stars({ n, of = 3, size = 26 }: { n: number; of?: number; size?: number }) {
  return <span className="row" style={{ gap: 2, direction: 'ltr' }} aria-label={`${n} / ${of}`}>{Array.from({ length: of }, (_, i) => <Star key={i} on={i < n} size={size} />)}</span>
}
export function Coin({ size = 24 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r="9.3" fill="var(--gold)" stroke="var(--gold-d)" strokeWidth="1.8" /><path d="M8.4 9.4c1.9-.2 3.8-.2 5.6.1M8.6 12.2c2.1-.1 4.2-.1 6.3.1M9.2 15c1.6.1 3.3.1 4.9-.1" stroke="var(--gold-d)" strokeWidth="1.6" strokeLinecap="round" /></svg>
}
export function CoinChip() { const { p } = useGame(); return <span className="chip"><Coin /> {p?.coins ?? 0}</span> }

// ---------- buttons ----------
type BtnProps = { children: ReactNode; onClick?: () => void; tone?: 'honey' | 'sage' | 'sky' | 'rose' | 'plum' | 'terra' | 'paper'; size?: 'small' | 'big'; wide?: boolean; disabled?: boolean; className?: string; style?: CSSProperties; label?: string }
export function Btn({ children, onClick, tone = 'honey', size, wide, disabled, className = '', style, label }: BtnProps) {
  const t = tone === 'honey' ? '' : tone === 'paper' ? 'paper-btn' : tone
  return <button className={`btn ${t} ${size ?? ''} ${wide ? 'wide' : ''} ${className}`} disabled={disabled} style={style} aria-label={label} onClick={() => { sfx('tap'); onClick?.() }}>{children}</button>
}
export function IconBtn({ n, onClick, label, className = '' }: { n: IconName; onClick: () => void; label: string; className?: string }) {
  return <button className={`icon-btn ${className}`} aria-label={label} onClick={() => { sfx('tap'); onClick() }}><Icon n={n} /></button>
}
/** Big speaker: plays `play` (an English word or a sequence); optional slow replay. */
export function SpeakBtn({ play, slow, big = false, label = 'שְׁמִיעָה' }: { play: () => Promise<void> | void; slow?: () => Promise<void> | void; big?: boolean; label?: string }) {
  const [on, setOn] = useState(false)
  const go = async (f: () => Promise<void> | void) => { sfx('tap'); setOn(true); try { await f() } finally { setOn(false) } }
  return (
    <span className="row" style={{ gap: 8 }}>
      <button className={`icon-btn speak ${big ? 'big' : ''} ${on ? 'playing' : ''}`} aria-label={label} onClick={() => go(play)}><Icon n="speaker" size={big ? 38 : 26} /></button>
      {slow && <button className="icon-btn" aria-label="לְאַט" onClick={() => go(slow)}><Icon n="slow" /></button>}
    </span>
  )
}

// ---------- text ----------
/** Hebrew text (with niqqud). Tapping it reads it aloud with Maya. `say` also reads it once when it appears. */
export function He({ children, say = false, tap = true, className = '', style }: { children: string; say?: boolean; tap?: boolean; className?: string; style?: CSSProperties }) {
  useEffect(() => { if (!say) return; const t = setTimeout(() => sayHe(children), 350); return () => clearTimeout(t) }, [children, say])
  if (!tap) return <span className={`he-text ${className}`} style={style}>{children}</span>
  return <span role="button" tabIndex={0} className={`he-text say ${className}`} style={style} onClick={() => sayHe(children)}>{children}<span className="say-dot"><Icon n="speaker" size={18} /></span></span>
}
/** English word or phrase: tap to hear Noa. */
export function En({ children, w, className = '', style, lit = false }: { children?: ReactNode; w: string; className?: string; style?: CSSProperties; lit?: boolean }) {
  return <button className={`en-word ${lit ? 'lit' : ''} ${className}`} style={style} dir="ltr" onClick={() => { sfx('tap'); sayEn(w) }}>{children ?? w}</button>
}
/** A sentence whose every word can be tapped; `lit` highlights word index i (karaoke while reading aloud). */
export function EnSentence({ s, lit = -1, size = 30 }: { s: string; lit?: number; size?: number }) {
  const words = s.split(' ')
  return <p className="en" style={{ fontSize: size, margin: 0, lineHeight: 1.5, display: 'flex', flexWrap: 'wrap', gap: '0 .3em', justifyContent: 'center' }}>
    {words.map((w, i) => <En key={i} w={w.replace(/[^A-Za-z']/g, '')} lit={i === lit}>{w}</En>)}
  </p>
}

// ---------- layout ----------
export function Screen({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <main className={`paper ${className}`}>{children}</main>
}
export function TopBar({ title, onBack, backIcon = 'back', right }: { title?: string; onBack?: () => void; backIcon?: IconName; right?: ReactNode }) {
  return (
    <header className="topbar">
      {onBack ? <IconBtn n={backIcon} label="חֲזָרָה" onClick={() => { stopSpeaking(); onBack() }} /> : <span style={{ width: 52 }} />}
      <div className="title">{title}</div>
      {right ?? <span style={{ width: 52 }} />}
    </header>
  )
}
export function Pips({ n, at }: { n: number; at: number }) {
  return <div className="pips" aria-label={`${at + 1} / ${n}`}>{Array.from({ length: n }, (_, i) => <i key={i} className={i < at ? 'done' : i === at ? 'now' : ''} />)}</div>
}
export function Bar({ v }: { v: number }) { return <div className="bar"><i style={{ width: `${Math.max(4, Math.min(100, v))}%` }} /></div> }
export function Modal({ children, onClose }: { children: ReactNode; onClose?: () => void }) {
  return <div className="modal-back" onClick={(e) => { if (e.target === e.currentTarget) onClose?.() }}><div className="sheet">{children}</div></div>
}

/** Grown-ups only: hold the button for 2 seconds (a 9-year-old won't stumble in by accident). */
export function ParentGate({ onOpen }: { onOpen: () => void }) {
  const t = useRef<number | undefined>(undefined)
  const [hold, setHold] = useState(false)
  const start = () => { setHold(true); t.current = window.setTimeout(() => { setHold(false); onOpen() }, 2000) }
  const stop = () => { setHold(false); clearTimeout(t.current) }
  return <button className="icon-btn" aria-label="הַגְדָּרוֹת (לְהַחֲזִיק 2 שְׁנִיּוֹת)" style={hold ? { background: 'var(--paper-3)' } : undefined}
    onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}><Icon n="gear" /></button>
}

// ---------- global hosts ----------
export function CaptionHost() {
  const [t, setT] = useState('')
  useEffect(() => { const h = (e: Event) => setT((e as CustomEvent<string>).detail); bus.addEventListener('caption', h); return () => bus.removeEventListener('caption', h) }, [])
  return t ? <div className="caption" aria-live="polite">{t}</div> : null
}
/** Celebration: watercolour petals drift down (emit('confetti')). */
export function PetalHost() {
  const [bits, setBits] = useState<{ id: number; x: number; c: string; d: number; r: number; s: number }[]>([])
  const n = useRef(0)
  useEffect(() => {
    const h = () => {
      const colors = ['#e8adbb', '#f7cf9a', '#c4dcb0', '#a3c7da', '#ddcbe8', '#e8b64a']
      const mk = Array.from({ length: 34 }, () => ({ id: n.current++, x: Math.random() * 100, c: colors[Math.floor(Math.random() * colors.length)], d: 2.2 + Math.random() * 1.8, r: 200 + Math.random() * 600, s: 10 + Math.random() * 10 }))
      setBits((b) => [...b, ...mk]); setTimeout(() => setBits((b) => b.filter((x) => !mk.includes(x))), 4200)
    }
    bus.addEventListener('confetti', h); return () => bus.removeEventListener('confetti', h)
  }, [])
  return <div className="petals" aria-hidden>{bits.map((b) => <i key={b.id} style={{ left: `${b.x}%`, background: b.c, width: b.s, height: b.s * 0.7, animationDuration: `${b.d}s`, ['--r' as string]: `${b.r}deg` } as CSSProperties} />)}</div>
}
