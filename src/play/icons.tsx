// Small painted icons for free play (needs, dock, rooms) and a few garden/bath props. Watercolour fills, sepia ink.
import type { CSSProperties } from 'react'

const INK = '#6e5640'
const ink = { stroke: INK, strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, filter: 'url(#ink)' }
const wc = { filter: 'url(#wc-soft)' }

export type PlayIconName = 'hunger' | 'fun' | 'clean' | 'energy' | 'wardrobe' | 'shop' | 'games' | 'party' | 'living' | 'kitchen' | 'bath' | 'garden' | 'decor' | 'sponge' | 'light'
export function PIcon({ n, size = 34, style }: { n: PlayIconName; size?: number; style?: CSSProperties }) {
  return <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden style={style}>{draw(n)}</svg>
}
function draw(n: PlayIconName) {
  switch (n) {
    case 'hunger': return <g>
      <path d="M12.5 15.8c3.6-2.4 8.3-1.6 9.9 1.8 1.7 3.6-3.8 11.6-10.4 18.4-1.9-1-2.5-2.1-1.8-4.3 1.2-5.4.4-13.2 2.3-15.9z" fill="#ec9443" {...wc} />
      <path d="M12.5 15.8c3.6-2.4 8.3-1.6 9.9 1.8 1.7 3.6-3.8 11.6-10.4 18.4-1.9-1-2.5-2.1-1.8-4.3 1.2-5.4.4-13.2 2.3-15.9zM13.4 22.6l3 .8M12.6 28.2l2.4.5" fill="none" {...ink} />
      <path d="M17.6 15.4c-.4-3.8 1-7.4 3.9-9.6M19.8 16.1c2.2-3.2 5.6-4.9 9.6-4.6M18.6 15.6c1.2-4.4 4.1-6.6 6.4-7.8" fill="none" stroke="#58814b" strokeWidth="2.6" strokeLinecap="round" /></g>
    case 'fun': return <g>
      <path d="M20 5.6c8.2-.2 14.6 6.3 14.4 14.5-.2 8.1-6.7 14.3-14.7 14.2C11.6 34.1 5.4 27.6 5.6 19.6 5.8 11.6 12 5.8 20 5.6z" fill="#e8adbb" {...wc} />
      <path d="M6.4 16.4c9.4 3.6 18.6 3.4 27.6-.6M8.3 27.2c7.6-2.6 15.6-2.4 23.6.4" fill="none" stroke="#fdfaf3" strokeWidth="3.4" strokeLinecap="round" opacity=".9" />
      <path d="M20 5.6c8.2-.2 14.6 6.3 14.4 14.5-.2 8.1-6.7 14.3-14.7 14.2C11.6 34.1 5.4 27.6 5.6 19.6 5.8 11.6 12 5.8 20 5.6z" fill="none" {...ink} />
      <ellipse cx="14" cy="12.5" rx="3.2" ry="2" fill="#fff" opacity=".7" /></g>
    case 'clean': return <g>
      {[[14, 22, 9], [27, 14, 6.5], [27.5, 28, 5]].map(([x, y, r], i) => <g key={i}>
        <circle cx={x} cy={y} r={r} fill="#cfe3ee" opacity=".85" {...wc} />
        <circle cx={x} cy={y} r={r} fill="none" stroke="#567f97" strokeWidth="1.8" filter="url(#ink)" />
        <ellipse cx={x - r * 0.35} cy={y - r * 0.4} rx={r * 0.3} ry={r * 0.2} fill="#fff" /></g>)}</g>
    case 'energy': return <g>
      <path d="M24.6 5.8c-7.8 1.2-12.6 8-11.6 15.4 1 7.4 7.8 12.6 15.6 11.4 1.6-.2 3-.7 4.4-1.4-2.8 3.6-7.4 5.8-12.4 5.2-8.2-1-14-8.4-13-16.6.9-7.4 7.2-13 14.6-13.4.8 0 1.6 0 2.4-.6z" fill="#e8b64a" {...wc} />
      <path d="M24.6 5.8c-7.8 1.2-12.6 8-11.6 15.4 1 7.4 7.8 12.6 15.6 11.4 1.6-.2 3-.7 4.4-1.4-2.8 3.6-7.4 5.8-12.4 5.2-8.2-1-14-8.4-13-16.6.9-7.4 7.2-13 14.6-13.4.8 0 1.6 0 2.4-.6z" fill="none" {...ink} />
      <path d="M30 9.6l.8 2 2 .7-2 .8-.8 2-.7-2-2-.8 2-.7z" fill="#e8b64a" stroke="#b8872a" strokeWidth="1" /></g>
    case 'wardrobe': return <g>
      <path d="M20 7.4c2.6-.1 3.6 2.6 1.6 4.2-1.2.9-1.7 1.5-1.6 3" fill="none" {...ink} />
      <path d="M20 14.6c-5.2 3.2-10.4 6.4-15 10-1.4 1.2-.6 3.2 1.2 3.2h27.6c1.8 0 2.6-2 1.2-3.2-4.6-3.6-9.8-6.8-15-10z" fill="#ddcbe8" {...wc} />
      <path d="M20 14.6c-5.2 3.2-10.4 6.4-15 10-1.4 1.2-.6 3.2 1.2 3.2h27.6c1.8 0 2.6-2 1.2-3.2-4.6-3.6-9.8-6.8-15-10z" fill="none" {...ink} />
      <path d="M12 28c.4 2.6 1.6 5 3.2 6.4h9.6c1.6-1.4 2.8-3.8 3.2-6.4" fill="#e8adbb" opacity=".9" {...wc} /></g>
    case 'shop': return <g>
      <path d="M7.4 14.2c8.4-.6 16.8-.6 25.2 0 .2 6.6-.2 13.2-1.2 19.6-7.6.6-15.2.6-22.8 0-1-6.4-1.4-13-1.2-19.6z" fill="#f7cf9a" {...wc} />
      <path d="M7.4 14.2c8.4-.6 16.8-.6 25.2 0 .2 6.6-.2 13.2-1.2 19.6-7.6.6-15.2.6-22.8 0-1-6.4-1.4-13-1.2-19.6z" fill="none" {...ink} />
      <path d="M14 17.4c-.6-6.4 2-10.4 6-10.4s6.6 4 6 10.4" fill="none" {...ink} />
      <path d="M17.4 23.4c1-2 4.2-2 5 .2.8 2.4-2.6 4.2-2.6 4.2s-3.4-1.8-2.4-4.4z" fill="#d8889a" /></g>
    case 'games': return <g>
      <path d="M8.6 13.6c7.6-1.6 15.2-1.6 22.8 0 2.6.6 4 3 3.8 5.6l-.6 8c-.2 3-3.6 4.4-5.8 2.4l-3.2-3c-3.6-.6-7.6-.6-11.2 0l-3.2 3c-2.2 2-5.6.6-5.8-2.4l-.6-8c-.2-2.6 1.2-5 3.8-5.6z" fill="#a3c7da" {...wc} />
      <path d="M8.6 13.6c7.6-1.6 15.2-1.6 22.8 0 2.6.6 4 3 3.8 5.6l-.6 8c-.2 3-3.6 4.4-5.8 2.4l-3.2-3c-3.6-.6-7.6-.6-11.2 0l-3.2 3c-2.2 2-5.6.6-5.8-2.4l-.6-8c-.2-2.6 1.2-5 3.8-5.6z" fill="none" {...ink} />
      <path d="M11.6 17.4v5.2M9 20h5.2" {...ink} fill="none" /><circle cx="27" cy="18" r="1.8" fill="#d8889a" /><circle cx="30.4" cy="21.6" r="1.8" fill="#e8b64a" /></g>
    case 'party': return <g>
      <path d="M15.6 5.4c5.4-.2 8.8 4.4 8.2 9.6-.6 4.6-4.2 7.8-8 7.8s-7.4-3.4-8-7.8c-.6-5.2 2.4-9.4 7.8-9.6z" fill="#e8adbb" {...wc} />
      <path d="M15.6 5.4c5.4-.2 8.8 4.4 8.2 9.6-.6 4.6-4.2 7.8-8 7.8s-7.4-3.4-8-7.8c-.6-5.2 2.4-9.4 7.8-9.6z" fill="none" {...ink} />
      <path d="M26.4 9.6c4-.2 6.6 3.2 6.2 7-.4 3.4-3 5.8-6 5.8" fill="#cfe3ee" {...wc} />
      <path d="M26.4 9.6c4-.2 6.6 3.2 6.2 7-.4 3.4-3 5.8-6 5.8M15.8 22.8c-1 4 1.2 6.6-.4 11M27 22.4c.6 3.6-1.6 6.8.2 11" fill="none" {...ink} /></g>
    case 'living': return <g>
      <path d="M7.6 17.6c0-4 2.6-6 6-6h12.8c3.4 0 6 2 6 6v4H7.6z" fill="#d8889a" {...wc} />
      <path d="M4.6 21.4c2.4-.8 4.6.4 4.8 2.6h21.2c.2-2.2 2.4-3.4 4.8-2.6.2 3.4 0 6.6-.6 9.8H5.2c-.6-3.2-.8-6.4-.6-9.8z" fill="#e8adbb" {...wc} />
      <path d="M7.6 21.4v-3.8c0-4 2.6-6 6-6h12.8c3.4 0 6 2 6 6v3.8M4.6 21.4c2.4-.8 4.6.4 4.8 2.6h21.2c.2-2.2 2.4-3.4 4.8-2.6.2 3.4 0 6.6-.6 9.8H5.2c-.6-3.2-.8-6.4-.6-9.8zM8 31.2v3M32 31.2v3" fill="none" {...ink} /></g>
    case 'kitchen': return <g>
      <path d="M7.4 17c8.4-.8 16.8-.8 25.2 0 .4 5.6-.8 10.6-3.6 14.6-5.6.6-12.4.6-18 0-2.8-4-4-9-3.6-14.6z" fill="#c4dcb0" {...wc} />
      <path d="M7.4 17c8.4-.8 16.8-.8 25.2 0 .4 5.6-.8 10.6-3.6 14.6-5.6.6-12.4.6-18 0-2.8-4-4-9-3.6-14.6zM4 18.6l3.6-.4M32.4 18.2l3.6.4M15.4 13.6c-.6-1.8.8-3 .2-4.8M20.4 13.4c-.6-2 .8-3.2.2-5.2M25.2 13.6c-.6-1.8.8-3 .2-4.8" fill="none" {...ink} /></g>
    case 'bath': return <g>
      <path d="M4.6 19.8c10.2-.8 20.6-.8 30.8 0 .2 5.6-3 10-8.2 11.2-4.8.6-9.6.6-14.4 0-5.2-1.2-8.4-5.6-8.2-11.2z" fill="#cfe3ee" {...wc} />
      <path d="M4.6 19.8c10.2-.8 20.6-.8 30.8 0 .2 5.6-3 10-8.2 11.2-4.8.6-9.6.6-14.4 0-5.2-1.2-8.4-5.6-8.2-11.2zM10 31l-1.2 3.4M30 31l1.2 3.4M8.6 19.6V9.8c0-2.6 3.6-3.2 4.6-.8" fill="none" {...ink} />
      <circle cx="16" cy="15.6" r="3" fill="#fff" stroke="#567f97" strokeWidth="1.4" /><circle cx="22.4" cy="13.4" r="2.2" fill="#fff" stroke="#567f97" strokeWidth="1.4" /><circle cx="27" cy="16.4" r="2.6" fill="#fff" stroke="#567f97" strokeWidth="1.4" /></g>
    case 'garden': return <g>
      <path d="M20 22c.4 4.4-.4 8.6-.2 12.6" fill="none" stroke="#58814b" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M19.8 30c-3.6-3.4-8-3.6-10-1.6 2.6 2.4 6.4 2.8 10 1.6z" fill="#9cc187" {...wc} />
      {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="20" cy="9.4" rx="4.6" ry="6.4" fill="#ec8fae" transform={`rotate(${a} 20 15.6)`} {...wc} />)}
      <circle cx="20" cy="15.6" r="3.8" fill="#e8b64a" stroke="#b8872a" strokeWidth="1.4" /></g>
    case 'decor': return <g>
      <path d="M12.6 33.6c-.6-3.6-.4-7.2.4-10.6h14c.8 3.4 1 7 .4 10.6z" fill="#d98660" {...wc} />
      <path d="M12.6 33.6c-.6-3.6-.4-7.2.4-10.6h14c.8 3.4 1 7 .4 10.6zM20 23c-.4-4.4.4-8.6 2.4-12.6" fill="none" {...ink} />
      <path d="M20.4 17c-4.4-2-7.6-6-7.2-10.2 4.4 1.2 7 5 7.2 10.2zM21.6 13.6c2-4 5.6-6 9.4-5.4-1.2 4-4.8 6-9.4 5.4z" fill="#9cc187" {...wc} /></g>
    case 'sponge': return <g>
      <path d="M7 14.6c8.8-1.4 17.6-1.6 26.4-.2 1 4 1 8.2-.2 12.2-8.8 1.4-17.4 1.4-26 0-1.2-4-1.2-8 -.2-12z" fill="#f1c24a" {...wc} />
      <path d="M7 14.6c8.8-1.4 17.6-1.6 26.4-.2 1 4 1 8.2-.2 12.2-8.8 1.4-17.4 1.4-26 0-1.2-4-1.2-8-.2-12z" fill="none" {...ink} />
      {[[12, 19], [18, 22], [24, 18.6], [29, 22.4], [15, 24.4]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.3" fill="#b8872a" opacity=".7" />)}
      <circle cx="30" cy="10" r="3.4" fill="#fff" stroke="#567f97" strokeWidth="1.3" /><circle cx="35" cy="13" r="2" fill="#fff" stroke="#567f97" strokeWidth="1.2" /></g>
    case 'light': return <g>
      <path d="M20 5.4c5.6 0 9.4 4 9.2 9-.2 3.4-2.6 5.6-3.8 8.4-.4 1.2-.6 2.4-.6 3.8h-9.6c0-1.4-.2-2.6-.6-3.8-1.2-2.8-3.6-5-3.8-8.4-.2-5 3.6-9 9.2-9z" fill="#f7cf9a" {...wc} />
      <path d="M20 5.4c5.6 0 9.4 4 9.2 9-.2 3.4-2.6 5.6-3.8 8.4-.4 1.2-.6 2.4-.6 3.8h-9.6c0-1.4-.2-2.6-.6-3.8-1.2-2.8-3.6-5-3.8-8.4-.2-5 3.6-9 9.2-9zM15.6 30.2h8.8M16.8 33.8h6.4" fill="none" {...ink} />
      <ellipse cx="16.6" cy="11.4" rx="2.2" ry="3.2" fill="#fff" opacity=".7" /></g>
  }
}

/** A garden flower (colour = paint), drawn bigger for tapping. */
export function Flower({ color, size = 64 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size * 1.3} viewBox="0 0 40 52" aria-hidden>
      <path d="M20 22c.6 9-.6 18 .2 28" fill="none" stroke="#58814b" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M20.2 38c-4-4.6-9.4-5.2-12-2.6 3 3.2 7.8 3.8 12 2.6zM20.4 33c3.6-4 8.6-4.6 11-2.2-2.8 2.8-7.2 3.4-11 2.2z" fill="#9cc187" {...wc} />
      {[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx="20" cy="8.6" rx="5.4" ry="7.4" fill={color} opacity=".92" transform={`rotate(${a} 20 16)`} {...wc} />)}
      {[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx="20" cy="8.6" rx="5.4" ry="7.4" fill="none" stroke={INK} strokeOpacity=".45" strokeWidth="1.1" transform={`rotate(${a} 20 16)`} />)}
      <circle cx="20" cy="16" r="4.2" fill="#e8b64a" stroke="#b8872a" strokeWidth="1.4" />
    </svg>
  )
}
/** A carrot growing in the soil: leaves above ground, orange top peeking out. */
export function GardenCarrot({ size = 60 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.3} viewBox="0 0 40 52" aria-hidden>
      <path d="M18.6 28c-1.6-6-1-12.8 1.4-18.6M21 28c2-5.4 5.6-9.6 10.4-12M19.8 28c0-6.4 1.6-12 4.6-16.6M19.4 28c-2.6-4.6-6.4-7.8-11-9.2" fill="none" stroke="#58814b" strokeWidth="3" strokeLinecap="round" />
      <path d="M13 30c4.4-2 9.6-2 14 0-.4 6-3.2 11.4-7 15.8-3.8-4.4-6.6-9.8-7-15.8z" fill="#ec9443" {...wc} />
      <path d="M13 30c4.4-2 9.6-2 14 0-.4 6-3.2 11.4-7 15.8-3.8-4.4-6.6-9.8-7-15.8zM16 35l3 .6M17.6 40l2.2.4" fill="none" {...ink} />
      <path d="M5 34.6c9.6-2.4 20.4-2.4 30 0" fill="none" stroke="#94643d" strokeWidth="3.6" strokeLinecap="round" opacity=".55" />
    </svg>
  )
}
/** A soap bubble (bath + balloons fizz). */
export function Bubble({ size = 22 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden><circle cx="10" cy="10" r="8.4" fill="#eaf3f8" fillOpacity=".75" stroke="#78a9c4" strokeWidth="1.2" /><ellipse cx="7" cy="6.6" rx="2.4" ry="1.5" fill="#fff" /></svg>
}
/** A balloon in any colour, optional digit/label printed on it. */
export function Balloon({ color, label, size = 74 }: { color: string; label?: string; size?: number }) {
  return (
    <svg width={size} height={size * 1.5} viewBox="0 0 40 60" aria-hidden>
      <path d="M20 42c-1.4 5 1.6 8-.4 16" fill="none" stroke={INK} strokeWidth="1.2" strokeOpacity=".7" />
      <path d="M20 3c9 0 15 7 14.6 15.6C34.2 28.4 27 37.6 20 40.4 13 37.6 5.8 28.4 5.4 18.6 5 10 11 3 20 3z" fill={color} {...wc} />
      <path d="M20 3c9 0 15 7 14.6 15.6C34.2 28.4 27 37.6 20 40.4 13 37.6 5.8 28.4 5.4 18.6 5 10 11 3 20 3z" fill="none" stroke={INK} strokeOpacity=".6" strokeWidth="1.4" />
      <path d="M17.6 40.2l2.4 2.4 2.4-2.4z" fill={color} stroke={INK} strokeOpacity=".6" strokeWidth="1" />
      <ellipse cx="13.6" cy="11.6" rx="3" ry="4.6" fill="#fff" opacity=".55" transform="rotate(20 13.6 11.6)" />
      {label && <text x="20" y="27" textAnchor="middle" fontSize="17" fontWeight="700" fontFamily="Andika, sans-serif" fill="#fffaf0" stroke={INK} strokeOpacity=".35" strokeWidth=".6">{label}</text>}
    </svg>
  )
}
