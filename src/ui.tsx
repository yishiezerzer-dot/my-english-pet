import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { bus, sayHe, sfx, sayEn } from './audio'
import { ACHIEVEMENTS, WALLS, type Item } from './data'
import { useGame } from './store'

export function Icon({ n, size = 28 }: { n: 'speaker' | 'slow' | 'home' | 'next' | 'back' | 'mic' | 'gear' | 'coin' | 'star' | 'trophy' | 'lock' | 'check' | 'swap' | 'repeat'; size?: number }) {
  const s = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (n) {
    case 'speaker': return <svg {...s}><path d="M4 10v4h4l5 4V6L8 10z" fill="currentColor" /><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11" /></svg>
    case 'slow': return <svg {...s}><path d="M3 15c3-9 9-9 11-2 1 3 4 3 7 1" /><circle cx="9" cy="9" r="1" fill="currentColor" /><path d="M5 19h14" /></svg>
    case 'home': return <svg {...s}><path d="M3 11l9-8 9 8M5 10v10h14V10" /></svg>
    case 'next': return <svg {...s}><path d="M9 5l7 7-7 7" /></svg>
    case 'back': return <svg {...s}><path d="M15 5l-7 7 7 7" /></svg>
    case 'mic': return <svg {...s}><rect x="9" y="3" width="6" height="12" rx="3" fill="currentColor" /><path d="M5 11a7 7 0 0014 0M12 18v3" /></svg>
    case 'gear': return <svg {...s}><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></svg>
    case 'coin': return <svg {...s}><circle cx="12" cy="12" r="9" fill="#ffd23f" stroke="#e0a800" /><path d="M12 7v10M9 10h5a2 2 0 010 4H9" stroke="#b07d00" /></svg>
    case 'star': return <svg {...s}><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" fill="#ffb938" stroke="#e08e00" /></svg>
    case 'trophy': return <svg {...s}><path d="M7 4h10v5a5 5 0 01-10 0zM7 6H4v2a3 3 0 003 3M17 6h3v2a3 3 0 01-3 3M12 14v4M8 21h8" /></svg>
    case 'lock': return <svg {...s}><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor" /><path d="M8 11V8a4 4 0 018 0v3" /></svg>
    case 'check': return <svg {...s}><path d="M5 13l4 4 10-10" /></svg>
    case 'swap': return <svg {...s}><path d="M7 7h12l-3-3M17 17H5l3 3" /></svg>
    case 'repeat': return <svg {...s}><path d="M4 12a8 8 0 0114-5l2 2M20 12a8 8 0 01-14 5l-2-2M20 4v5h-5M4 20v-5h5" /></svg>
  }
}

export function Speaker({ onPlay, slow, big, label }: { onPlay: () => void; slow?: () => void; big?: boolean; label?: string }) {
  return (
    <span className="speaker-group">
      <button className={`btn speaker ${big ? 'big' : ''}`} onClick={() => { sfx('tap'); onPlay() }} aria-label={label || 'play sound'}><Icon n="speaker" size={big ? 44 : 30} /></button>
      {slow && <button className="btn speaker slow" onClick={() => { sfx('tap'); slow() }} aria-label="slow"><Icon n="slow" size={26} /></button>}
    </span>
  )
}
export function EnWord({ w, children, className = '' }: { w: string; children?: ReactNode; className?: string }) {
  return <button className={`en-word ${className}`} dir="ltr" onClick={() => { sfx('tap'); sayEn(w) }}>{children ?? w}</button>
}

/** Say a Hebrew instruction when the component mounts (or when `text` changes), once audio is enabled. */
export function useNarrate(text: string | null, delay = 350, deps: unknown[] = []) {
  useEffect(() => { if (!text) return; const t = setTimeout(() => sayHe(text), delay); return () => clearTimeout(t) }, [text, ...deps]) // eslint-disable-line
}

/** Animated pointing hand over an element with data-cid=<id>, to demonstrate what to tap. */
export function DemoHand({ target, show }: { target: string | null; show: boolean }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  useEffect(() => {
    if (!show || !target) { setPos(null); return }
    const upd = () => { const el = document.querySelector(`[data-cid="${CSS.escape(target)}"]`); if (el) { const r = el.getBoundingClientRect(); setPos({ x: r.left + r.width / 2, y: r.top + r.height * 0.6 }) } }
    upd(); const t = setInterval(upd, 300); return () => clearInterval(t)
  }, [target, show])
  if (!pos) return null
  return <div className="demo-hand" style={{ left: pos.x, top: pos.y }}><svg viewBox="0 0 64 64" width="72" height="72"><path d="M26 6c3 0 5 2 5 5v22l3-2c3-2 7 1 5 4l-4 15c-1 3-3 5-6 5H22c-3 0-5-2-6-4L8 34c-1-3 2-6 5-4l7 6V11c0-3 3-5 6-5z" fill="#ffe0b8" stroke="#c98a4b" strokeWidth="3" strokeLinejoin="round" /></svg></div>
}

export function Meter({ v, color, icon }: { v: number; color: string; icon: string }) {
  return <div className="meter" title={icon}><span className="meter-icon">{icon}</span><div className="meter-bar"><div style={{ width: `${Math.max(8, v)}%`, background: color }} /></div></div>
}

// ---------- global hosts ----------
export function CaptionHost() {
  const [t, setT] = useState('')
  useEffect(() => { const h = (e: Event) => setT((e as CustomEvent<string>).detail); bus.addEventListener('caption', h); return () => bus.removeEventListener('caption', h) }, [])
  return t ? <div className="caption" aria-live="polite">{t}</div> : null
}
export function ConfettiHost() {
  const [bits, setBits] = useState<{ id: number; x: number; c: string; d: number; r: number; s: number }[]>([])
  const n = useRef(0)
  useEffect(() => {
    const h = () => {
      const colors = ['#ff7eb6', '#ffd23f', '#7fd6a0', '#6ec1ff', '#b69cff', '#ff9f68']
      const mk = Array.from({ length: 46 }, () => ({ id: n.current++, x: Math.random() * 100, c: colors[Math.floor(Math.random() * colors.length)], d: 1.6 + Math.random() * 1.6, r: Math.random() * 720, s: 8 + Math.random() * 8 }))
      setBits((b) => [...b, ...mk]); setTimeout(() => setBits((b) => b.filter((x) => !mk.includes(x))), 3500)
    }
    bus.addEventListener('confetti', h); return () => bus.removeEventListener('confetti', h)
  }, [])
  return <div className="confetti" aria-hidden>{bits.map((b) => <i key={b.id} style={{ left: `${b.x}%`, background: b.c, width: b.s, height: b.s * 0.6, animationDuration: `${b.d}s`, ['--r' as string]: `${b.r}deg` } as CSSProperties} />)}</div>
}
export function ToastHost() {
  const { toast } = useGame()
  if (!toast.length) return null
  return <div className="toasts">{toast.map((id, i) => { const a = ACHIEVEMENTS.find((x) => x.id === id); return a ? <div key={i} className="toast"><span>{a.icon}</span><b>{a.he}</b></div> : null })}</div>
}

export function ItemArt({ item, size = 64 }: { item: Item; size?: number }) {
  if (item.emoji) return <span className="emoji" style={{ fontSize: size }}>{item.emoji}</span>
  if (item.kind === 'wall') { const w = WALLS[item.id]; return <span className="wall-swatch" style={{ width: size, height: size, background: `linear-gradient(${w.a},${w.b})` }} /> }
  const c = item.color || '#999'
  const common = { width: size, height: size, viewBox: '0 0 64 64' }
  switch (item.kind) {
    case 'bow': return <svg {...common}><polygon points="32,32 8,16 8,48" fill={c} /><polygon points="32,32 56,16 56,48" fill={c} /><circle cx="32" cy="32" r="8" fill="#0003" /></svg>
    case 'partyhat': return <svg {...common}><polygon points="12,56 32,6 52,56" fill={c} /><circle cx="32" cy="8" r="6" fill="#fff" /><path d="M20 40h24M25 26h14" stroke="#fff" strokeWidth="4" /></svg>
    case 'crown': return <svg {...common}><polygon points="8,50 10,18 24,34 32,12 40,34 54,18 56,50" fill={c} stroke="#e0a800" strokeWidth="3" /></svg>
    case 'glasses': return <svg {...common} fill="none" stroke={c} strokeWidth="5"><circle cx="18" cy="34" r="12" /><circle cx="46" cy="34" r="12" /><path d="M30 34h4" /></svg>
    case 'scarf': return <svg {...common}><rect x="6" y="18" width="52" height="16" rx="8" fill={c} /><rect x="36" y="26" width="14" height="30" rx="6" fill={c} stroke="#0003" /></svg>
    case 'bowtie': return <svg {...common}><polygon points="32,32 8,18 8,46" fill={c} /><polygon points="32,32 56,18 56,46" fill={c} /><circle cx="32" cy="32" r="6" fill="#0003" /></svg>
    case 'cape': return <svg {...common}><path d="M16 8h32l10 48H6z" fill={c} /><circle cx="32" cy="12" r="5" fill="#ffd23f" /></svg>
    case 'flowers': return <svg {...common}>{[14, 32, 50].map((x) => <g key={x}><circle cx={x} cy={32} r="10" fill={c} /><circle cx={x} cy={32} r="4" fill="#ffe066" /></g>)}</svg>
    case 'rug': return <svg {...common}><ellipse cx="32" cy="34" rx="28" ry="16" fill="#ffb3c7" stroke="#ff7eb6" strokeWidth="3" /><ellipse cx="32" cy="34" rx="16" ry="8" fill="#fff" opacity=".6" /></svg>
    case 'lamp': return <svg {...common}><polygon points="18,10 46,10 52,32 12,32" fill="#ffd23f" /><rect x="29" y="32" width="6" height="20" fill="#9a8c98" /><rect x="20" y="52" width="24" height="6" rx="3" fill="#9a8c98" /></svg>
    case 'plant': return <svg {...common}><path d="M32 40C14 36 10 16 12 8c14 0 22 12 20 32zM32 40c18-4 22-24 20-32-14 0-22 12-20 32z" fill="#4ecb8d" /><path d="M20 40h24l-4 18H24z" fill="#e07a5f" /></svg>
    case 'poster': return <svg {...common}><rect x="10" y="6" width="44" height="52" rx="4" fill="#fff" stroke="#b69cff" strokeWidth="4" /><circle cx="26" cy="24" r="6" fill="#ffd23f" /><path d="M12 54l16-18 10 10 8-8 8 10z" fill="#7fd6a0" /></svg>
    case 'books': return <svg {...common}><rect x="8" y="16" width="14" height="40" fill="#ff7eb6" /><rect x="24" y="8" width="14" height="48" fill="#6ec1ff" /><rect x="40" y="20" width="16" height="36" fill="#ffd23f" /></svg>
  }
  return null
}
