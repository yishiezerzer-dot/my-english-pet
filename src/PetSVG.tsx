import { useId, type CSSProperties, type PointerEventHandler } from 'react'
import { itemById, type PetKind } from './data'

export function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16)
  const c = (v: number) => Math.max(0, Math.min(255, v + amt))
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => c(v).toString(16).padStart(2, '0')).join('')
}
export type Mood = 'happy' | 'eat' | 'sleep' | 'laugh' | 'wow'
interface Props {
  kind: PetKind; color: string; mood?: Mood; anim?: string; worn?: string[]
  className?: string; style?: CSSProperties; onPointerDown?: PointerEventHandler; onPointerMove?: PointerEventHandler; onClick?: () => void
}

export function PetSVG({ kind, color, mood = 'happy', anim = '', worn = [], className = '', style, ...ev }: Props) {
  const d = shade(color, -28), dd = shade(color, -55), l = shade(color, 28)
  const gid = 'pg' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const sleep = mood === 'sleep'
  const behind = (() => {
    switch (kind) {
      case 'kitten': return <path d="M150 150 C190 140 192 100 172 92" stroke={color} strokeWidth="14" fill="none" strokeLinecap="round" />
      case 'fox': return <g><path d="M150 150 C196 150 198 96 176 84 C170 110 160 120 146 124 Z" fill={color} /><path d="M176 84 C190 100 192 124 182 136 C176 120 176 104 176 84Z" fill="#fff" /></g>
      case 'dragon': return <g><path d="M60 100 C20 70 14 120 40 126 C30 110 44 104 60 112Z" fill={d} /><path d="M140 100 C180 70 186 120 160 126 C170 110 156 104 140 112Z" fill={d} /><path d="M148 156 C190 160 196 120 180 112 C182 134 168 146 148 146Z" fill={color} /><path d="M180 112 l10 -8 l-2 14z" fill={dd} /></g>
      case 'unicorn': return <path d="M148 150 C190 150 194 100 172 92 C172 120 160 128 146 130Z" fill="#ffb3e6" />
      case 'bunny': return <circle cx="156" cy="162" r="12" fill="#fff" />
      case 'puppy': return <path d="M150 154 C180 150 190 126 178 112" stroke={d} strokeWidth="12" fill="none" strokeLinecap="round" />
      default: return null
    }
  })()
  const cape = worn.map(itemById).find((i) => i?.kind === 'cape')
  const ears = (() => {
    switch (kind) {
      case 'kitten': return <g><polygon points="46,86 56,28 96,64" fill={color} /><polygon points="154,86 144,28 104,64" fill={color} /><polygon points="56,70 60,42 80,62" fill="#ffb3c7" /><polygon points="144,70 140,42 120,62" fill="#ffb3c7" /></g>
      case 'puppy': return <g><ellipse cx="46" cy="96" rx="17" ry="32" fill={d} transform="rotate(14 46 96)" /><ellipse cx="154" cy="96" rx="17" ry="32" fill={d} transform="rotate(-14 154 96)" /></g>
      case 'bunny': return <g><ellipse cx="72" cy="38" rx="15" ry="42" fill={color} /><ellipse cx="128" cy="38" rx="15" ry="42" fill={color} /><ellipse cx="72" cy="42" rx="8" ry="30" fill="#ffc2d9" /><ellipse cx="128" cy="42" rx="8" ry="30" fill="#ffc2d9" /></g>
      case 'fox': return <g><polygon points="44,88 54,26 98,64" fill={color} /><polygon points="156,88 146,26 102,64" fill={color} /><polygon points="52,50 54,26 70,40" fill={dd} /><polygon points="148,50 146,26 130,40" fill={dd} /></g>
      case 'panda': return <g><circle cx="52" cy="72" r="20" fill="#2b2b36" /><circle cx="148" cy="72" r="20" fill="#2b2b36" /></g>
      case 'hamster': return <g><circle cx="56" cy="72" r="16" fill={color} /><circle cx="144" cy="72" r="16" fill={color} /><circle cx="56" cy="72" r="9" fill="#ffc2d9" /><circle cx="144" cy="72" r="9" fill="#ffc2d9" /></g>
      case 'unicorn': return <g><polygon points="62,70 62,36 88,60" fill={color} /><polygon points="138,70 138,36 112,60" fill={color} /><polygon points="92,66 100,6 108,66" fill="#ffd23f" stroke="#f0a500" strokeWidth="2" /><path d="M94 46 l12 -6 M95 30 l10 -5" stroke="#f0a500" strokeWidth="2" /></g>
      case 'dragon': return <g><polygon points="70,68 62,30 90,60" fill="#fff3d6" /><polygon points="130,68 138,30 110,60" fill="#fff3d6" /><polygon points="92,62 100,40 108,62" fill={dd} /></g>
    }
  })()
  const patch = kind === 'panda' ? <g fill="#2b2b36"><ellipse cx="78" cy="108" rx="15" ry="19" transform="rotate(25 78 108)" /><ellipse cx="122" cy="108" rx="15" ry="19" transform="rotate(-25 122 108)" /></g> : null
  const eyeFill = kind === 'panda' ? '#fff' : '#2b2b36'
  const eye = (cx: number) => sleep
    ? <path d={`M${cx - 9} 110 Q${cx} 118 ${cx + 9} 110`} stroke="#2b2b36" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    : <g className="eye" style={{ transformOrigin: `${cx}px 108px` }}><ellipse cx={cx} cy="108" rx="9" ry={mood === 'wow' ? 12 : 10.5} fill={kind === 'panda' ? '#2b2b36' : '#2b2b36'} /><circle cx={cx + 3} cy="104" r="3.4" fill="#fff" /><circle cx={cx - 3} cy="112" r="1.6" fill="#fff" /></g>
  void eyeFill
  const mouth = (() => {
    if (mood === 'eat') return <ellipse className="chew" cx="100" cy="134" rx="9" ry="7" fill="#c23b5a" />
    if (mood === 'laugh') return <g><path d="M84 126 Q100 156 116 126 Z" fill="#c23b5a" /><path d="M92 140 Q100 134 108 140 Q100 148 92 140Z" fill="#ff8aa5" /></g>
    if (sleep) return <path d="M94 132 Q100 136 106 132" stroke="#2b2b36" strokeWidth="3" fill="none" strokeLinecap="round" />
    if (mood === 'wow') return <ellipse cx="100" cy="134" rx="6" ry="8" fill="#c23b5a" />
    return <path d="M88 128 Q94 138 100 130 Q106 138 112 128" stroke="#2b2b36" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  })()
  const nose = kind === 'kitten' || kind === 'bunny' || kind === 'hamster' || kind === 'unicorn'
    ? <path d="M95 121 h10 l-5 6z" fill="#ff8aa5" />
    : kind === 'dragon' ? <g><circle cx="94" cy="122" r="2.2" fill={dd} /><circle cx="106" cy="122" r="2.2" fill={dd} /></g>
      : <ellipse cx="100" cy="121" rx="7" ry="5" fill="#2b2b36" />
  const extra = (() => {
    switch (kind) {
      case 'kitten': return <g stroke="#2b2b36" strokeWidth="1.8" opacity=".5" strokeLinecap="round"><path d="M60 124 l-22 -4 M60 130 l-22 4 M140 124 l22 -4 M140 130 l22 4" /></g>
      case 'puppy': return <ellipse cx="100" cy="130" rx="24" ry="16" fill={l} opacity=".7" style={{ mixBlendMode: 'normal' }} />
      case 'hamster': return <g><ellipse cx="62" cy="130" rx="14" ry="12" fill={l} opacity=".8" /><ellipse cx="138" cy="130" rx="14" ry="12" fill={l} opacity=".8" /><ellipse cx="100" cy="150" rx="30" ry="18" fill="#fff" opacity=".6" /></g>
      case 'fox': return <path d="M60 134 Q80 120 100 138 Q120 120 140 134 Q130 156 100 158 Q70 156 60 134Z" fill="#fff" />
      case 'dragon': return <g><ellipse cx="100" cy="152" rx="30" ry="22" fill="#fff3d6" /><g fill={dd}><polygon points="84,62 92,50 98,62" /><polygon points="102,60 108,48 116,60" /></g></g>
      case 'unicorn': return <g><circle cx="58" cy="82" r="11" fill="#ff9ecb" /><circle cx="50" cy="100" r="11" fill="#b69cff" /><circle cx="52" cy="120" r="10" fill="#8fd3ff" /></g>
      default: return null
    }
  })()
  const feet = <g fill={kind === 'panda' ? '#2b2b36' : d}><ellipse cx="70" cy="172" rx="20" ry="11" /><ellipse cx="130" cy="172" rx="20" ry="11" /></g>
  const arms = <g fill={kind === 'panda' ? '#2b2b36' : d}><ellipse cx="42" cy="142" rx="12" ry="16" transform="rotate(20 42 142)" /><ellipse cx="158" cy="142" rx="12" ry="16" transform="rotate(-20 158 142)" /></g>
  const acc = worn.map((id) => {
    const it = itemById(id); if (!it) return null; const c = it.color || '#f55'
    switch (it.kind) {
      case 'bow': return <g key={id}><polygon points="130,62 154,48 154,76" fill={c} /><polygon points="130,62 106,48 106,76" fill={c} /><circle cx="130" cy="62" r="7" fill={shade(c, -30)} /></g>
      case 'partyhat': return <g key={id}><polygon points="76,70 100,6 124,70" fill={c} /><circle cx="100" cy="8" r="8" fill="#fff" /><path d="M82 56 h36 M88 40 h24" stroke="#fff" strokeWidth="4" opacity=".7" /></g>
      case 'crown': return <g key={id}><polygon points="72,70 74,34 88,54 100,26 112,54 126,34 128,70" fill={c} stroke="#e0a800" strokeWidth="3" strokeLinejoin="round" /><circle cx="100" cy="34" r="4" fill="#ef476f" /></g>
      case 'glasses': return <g key={id} fill="rgba(255,255,255,.25)" stroke={c} strokeWidth="4.5"><circle cx="78" cy="108" r="15" /><circle cx="122" cy="108" r="15" /><path d="M93 108 h14" /></g>
      case 'scarf': return <g key={id}><rect x="54" y="152" width="92" height="17" rx="8" fill={c} /><rect x="116" y="160" width="16" height="30" rx="7" fill={shade(c, -20)} /></g>
      case 'bowtie': return <g key={id}><polygon points="100,164 76,152 76,176" fill={c} /><polygon points="100,164 124,152 124,176" fill={c} /><circle cx="100" cy="164" r="6" fill={shade(c, -30)} /></g>
      case 'flowers': return <g key={id}>{[70, 90, 110, 130].map((x, i) => <g key={x}><circle cx={x} cy={64 - (i % 2) * 5} r="9" fill={c} /><circle cx={x} cy={64 - (i % 2) * 5} r="3.6" fill="#ffe066" /></g>)}</g>
      default: return null
    }
  })
  return (
    <svg viewBox="0 0 200 200" className={`pet ${anim} ${className}`} style={style} {...ev} role="img" aria-label={kind}>
      <defs>
        <radialGradient id={gid} cx=".36" cy=".28" r=".85"><stop offset="0" stopColor={shade(color, 22)} /><stop offset=".55" stopColor={color} /><stop offset="1" stopColor={shade(color, -18)} /></radialGradient>
      </defs>
      <ellipse className="pet-shadow" cx="100" cy="186" rx="62" ry="8" fill="rgba(60,30,100,.16)" />
      <g className="pet-body">
        {cape && <path d="M60 140 C40 190 160 190 140 140Z" fill={cape.color} />}
        <g className={kind === 'dragon' ? undefined : 'pet-tail'}>{behind}</g><g className="pet-ears">{ears}</g>
        <ellipse cx="100" cy="118" rx="64" ry="58" fill={`url(#${gid})`} stroke={dd} strokeOpacity=".22" strokeWidth="2.5" />
        {(kind === 'kitten' || kind === 'bunny' || kind === 'unicorn') && <ellipse cx="100" cy="152" rx="30" ry="18" fill="#fff" opacity=".45" />}
        <ellipse cx="72" cy="82" rx="17" ry="9" transform="rotate(-28 72 82)" fill="#fff" opacity=".38" />
        {arms}{feet}{extra}{patch}
        <ellipse className="cheek" cx="62" cy="128" rx="11" ry="7" fill="#ff8aa5" opacity=".45" /><ellipse className="cheek" cx="138" cy="128" rx="11" ry="7" fill="#ff8aa5" opacity=".45" />
        {eye(78)}{eye(122)}{nose}{mouth}
        {acc}
        {sleep && <g className="zzz" fill="#6b7cff" fontWeight="800" fontFamily="Fredoka, sans-serif"><text x="150" y="60" fontSize="22">z</text><text x="165" y="42" fontSize="16">z</text></g>}
      </g>
    </svg>
  )
}
