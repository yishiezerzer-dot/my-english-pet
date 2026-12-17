// The bunny: the girls' companion and guide. Storybook watercolour style, animated, dressable.
// Drawn in a 200x230 box. Right-side parts (ear, arm, foot) are drawn once and mirrored for the left,
// so CSS rotations in bunny.css mirror automatically. Layers (back to front):
// cape > tail > torso (body, belly, dress/shirt, scarf, feet) > head (ears + bow, head, face, glasses, hat/crown) > arms.
import { useId, type CSSProperties, type ReactNode } from 'react'
import { itemById, type Item, type Slot } from '../content'
import './bunny.css'

export type Mood = 'happy' | 'excited' | 'thinking' | 'sleepy' | 'sad' | 'hungry' | 'proud'
export type Anim = 'idle' | 'hop' | 'wave' | 'dance' | 'eat' | 'sleep' | 'cheer' | 'talk' | 'nod' | 'shake'
export interface BunnyProps {
  color: string                 // fur colour (BUNNY_COLORS)
  worn?: string[]               // item ids from ITEMS with a slot (clothes)
  mood?: Mood
  anim?: Anim                   // loops while set; 'talk' moves the mouth while narration plays
  size?: number                 // width in px (height = size * 1.15)
  onTap?: () => void
  className?: string
  style?: CSSProperties
}

export const INK = '#6e5640'
const INK_D = '#4a3626'
const EYE = '#33241a'

/** Lighten (amt > 0) or darken (amt < 0) a #rrggbb colour. */
export function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16)
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt)))
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => c(v).toString(16).padStart(2, '0')).join('')
}
/** Mix two #rrggbb colours, t = 0..1 towards b. */
export function mix(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16)
  const ch = (s: number) => Math.round((((pa >> s) & 255) * (1 - t)) + (((pb >> s) & 255) * t))
  return '#' + [16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')
}

/** A watercolour shape: pigment bleed at the edge, wobbly wash fill, paper grain, and a sketchy sepia ink line. */
export function Wash({ d, fill, ink = INK, w = 2.4, soft, o, edge, grain }: { d: string; fill: string; ink?: string | null; w?: number; soft?: boolean; o?: number; edge?: string; grain?: boolean }) {
  return <>
    {edge && <path d={d} fill="none" stroke={edge} strokeWidth={w * 2.6} opacity=".2" filter="url(#wc)" />}
    <path d={d} fill={fill} opacity={o} filter={soft ? 'url(#wc-soft)' : 'url(#wc)'} />
    {grain && <path d={d} fill={edge || '#8a6a48'} opacity=".16" filter="url(#grain)" />}
    {ink && <>
      <path d={d} fill="none" stroke={ink} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity=".92" filter="url(#ink)" />
      {!soft && <path d={d} fill="none" stroke={ink} strokeWidth={w * .4} strokeLinecap="round" opacity=".4" transform="translate(.9 .6)" />}
    </>}
  </>
}
const Line = ({ d, w = 2.2, c = INK, o }: { d: string; w?: number; c?: string; o?: number }) =>
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
const Mirror = ({ children }: { children: ReactNode }) => <g transform="translate(200 0) scale(-1 1)">{children}</g>

// ---------- shapes (right side; left side mirrored) ----------
const HEAD = 'M100 55 C126 54 150 68 154 94 C157 110 152 122 146 128 C150 131 146 137 140 137 C134 144 120 147 100 147 C80 147 66 144 60 137 C54 137 50 131 54 128 C48 122 43 110 46 94 C50 68 74 54 100 55 Z'
const BODY = 'M68 140 C52 152 45 178 51 200 C56 214 76 220 100 220 C124 220 144 214 149 200 C155 178 148 152 132 140 Z'
const BELLY = 'M82 158 C72 172 73 196 84 208 C94 215 107 215 117 208 C128 196 128 172 118 158 C110 152 90 152 82 158 Z'
const EAR = 'M111 74 C108 54 111 30 121 15 C127 6 138 7 140 17 C142 33 135 56 129 76 Z'
const EAR_IN = 'M117 68 C116 51 119 33 125 22 C129 15 134 17 134 25 C134 39 130 54 125 68 Z'
const ARM = 'M129 150 C141 151 146 166 139 180 C135 188 123 190 118 185 C113 179 119 171 123 163 C125 157 125 152 129 150 Z'
const ARM_INK = 'M140 156 C145 165 144 173 139 180 C135 188 123 190 118 185 C113 179 119 171 123 163'
const FOOT = 'M107 207 C111 200 136 199 145 206 C151 212 147 220 135 221 C121 223 106 220 106 213 Z'
const TAIL = 'M142 186 C145 177 158 178 160 187 C167 188 168 200 160 203 C159 211 146 211 144 205 C135 205 135 190 142 186 Z'

// ears: rotation per mood [left, right] (degrees, positive = tip falls outward)
const EAR_TILT: Record<Mood, [number, number]> = {
  happy: [6, 8], excited: [-3, -2], thinking: [4, 34], sleepy: [42, 48], sad: [70, 66], hungry: [16, 20], proud: [2, 3],
}

function Eye({ cx, cy, dx = 0, dy = 0, big = 1, lash }: { cx: number; cy: number; dx?: number; dy?: number; big?: number; lash: 1 | -1 }) {
  const rx = 8.6 * big, ry = 10 * big
  return (
    <g className="bn-eye">
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={EYE} />
      <ellipse cx={cx + dx} cy={cy + dy + 2.5} rx={rx * .62} ry={ry * .58} fill="#7a5034" opacity=".75" />
      <ellipse cx={cx + dx} cy={cy + dy + 1} rx={rx * .36} ry={ry * .36} fill="#1f150e" />
      <circle cx={cx + dx + 3} cy={cy + dy - 4} r={3.3 * big} fill="#fffdf6" />
      <circle cx={cx + dx - 3.2} cy={cy + dy + 4.4} r={1.4 * big} fill="#fffdf6" opacity=".9" />
      <path d={`M${cx + lash * rx * .82} ${cy - ry * .5} q${lash * 3.5} -2 ${lash * 5} -6.5`} stroke={EYE} strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
  )
}

function Face({ mood, anim, fur }: { mood: Mood; anim: Anim; fur: string }) {
  const L = 78, R = 122, Y = 106
  const closedHappy = (cx: number) => <Line d={`M${cx - 8} ${Y + 1} Q${cx} ${Y - 9} ${cx + 8} ${Y + 1}`} w={3} c={EYE} />
  const closedSleep = (cx: number, s: 1 | -1) => <g>
    <Line d={`M${cx - 8} ${Y - 1} Q${cx} ${Y + 7} ${cx + 8} ${Y - 1}`} w={3} c={EYE} />
    <Line d={`M${cx + s * 7} ${Y + 1} l${s * 3} 3`} w={1.8} c={EYE} />
  </g>
  const halfLid = (cx: number, lash: 1 | -1) => <g>
    <Eye cx={cx} cy={Y + 1} lash={lash} dy={2} />
    <path d={`M${cx - 10.5} ${Y + 1} Q${cx} ${Y + 4} ${cx + 10.5} ${Y + 1} L${cx + 10.5} ${Y - 12} L${cx - 10.5} ${Y - 12} Z`} fill={fur} />
    <Line d={`M${cx - 9.5} ${Y + 1} Q${cx} ${Y + 4.5} ${cx + 9.5} ${Y + 1}`} w={2.6} c={EYE} />
  </g>

  const sleeping = anim === 'sleep'
  let eyes: ReactNode
  if (sleeping) eyes = <>{closedSleep(L, -1)}{closedSleep(R, 1)}</>
  else if (mood === 'proud') eyes = <>{closedHappy(L)}{closedHappy(R)}</>
  else if (mood === 'sleepy') eyes = <>{halfLid(L, -1)}{halfLid(R, 1)}</>
  else if (mood === 'thinking') eyes = <><Eye cx={L} cy={Y} dx={2.4} dy={-3} lash={-1} /><Eye cx={R} cy={Y} dx={2.4} dy={-3} lash={1} /></>
  else if (mood === 'excited') eyes = <><Eye cx={L} cy={Y} big={1.12} lash={-1} /><Eye cx={R} cy={Y} big={1.12} lash={1} /></>
  else if (mood === 'sad') eyes = <><Eye cx={L} cy={Y + 1} dy={2} lash={-1} /><Eye cx={R} cy={Y + 1} dy={2} lash={1} /></>
  else eyes = <><Eye cx={L} cy={Y} lash={-1} /><Eye cx={R} cy={Y} lash={1} /></>

  const brow = mood === 'sad' ? <><Line d="M68 91 Q75 89 85 85" w={2.2} c={INK} o={.75} /><Line d="M132 91 Q125 89 115 85" w={2.2} c={INK} o={.75} /></>
    : mood === 'thinking' ? <><Line d="M70 90 Q78 88 86 90" w={2.2} c={INK} o={.7} /><Line d="M114 85 Q122 80 131 84" w={2.2} c={INK} o={.7} /></>
      : mood === 'excited' ? <><Line d="M69 89 Q77 83 86 87" w={2} c={INK} o={.55} /><Line d="M114 87 Q123 83 131 89" w={2} c={INK} o={.55} /></>
        : null

  const teeth = <path d="M97 127.5 L97 132 Q98.5 133.4 100 132 Q101.5 133.4 103 132 L103 127.5 Z" fill="#fffdf6" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
  let mouth: ReactNode
  if (anim === 'talk') mouth = <g className="bn-talk"><path d="M93 127 Q100 124 107 127 Q106 136 100 137 Q94 136 93 127 Z" fill="#9c4a4f" stroke={INK_D} strokeWidth="1.6" /><path d="M95.5 133 Q100 130 104.5 133 Q100 137 95.5 133 Z" fill="#e98c94" /></g>
  else if (anim === 'eat') mouth = <g className="bn-munch"><path d="M94 127 Q100 125 106 127 Q105 133 100 133.5 Q95 133 94 127 Z" fill="#9c4a4f" stroke={INK_D} strokeWidth="1.6" /></g>
  else if (sleeping) mouth = <Line d="M96 129 Q100 131.5 104 129" w={2} c={INK_D} />
  else switch (mood) {
    case 'excited': mouth = <g><path d="M89 126 Q100 124 111 126 Q109 141 100 142 Q91 141 89 126 Z" fill="#9c4a4f" stroke={INK_D} strokeWidth="1.8" strokeLinejoin="round" /><path d="M93 136 Q100 131 107 136 Q100 142 93 136 Z" fill="#e98c94" /><path d="M97 126 L97 130 Q100 131.5 103 130 L103 126 Z" fill="#fffdf6" /></g>; break
    case 'thinking': mouth = <Line d="M95 131 Q101 128.5 107 131.5" w={2.2} c={INK_D} />; break
    case 'sleepy': mouth = <ellipse cx="100" cy="131" rx="3" ry="3.6" fill="#9c4a4f" stroke={INK_D} strokeWidth="1.4" />; break
    case 'sad': mouth = <Line d="M92 133 Q100 126.5 108 133" w={2.3} c={INK_D} />; break
    case 'hungry': mouth = <g><path d="M92 127 Q100 125 108 127 Q106 136 100 136.5 Q94 136 92 127 Z" fill="#9c4a4f" stroke={INK_D} strokeWidth="1.7" strokeLinejoin="round" /><path d="M101 131 Q107 130 109 135 Q106 139 102 136 Z" fill="#e98c94" stroke={INK_D} strokeWidth="1.2" />{teeth}</g>; break
    case 'proud': mouth = <g>{teeth}<Line d="M89 126 Q94 131 100 127.5 Q106 131 111 126" w={2.4} c={INK_D} /></g>; break
    default: mouth = <g>{teeth}<Line d="M91 126 Q95.5 131 100 127.5 Q104.5 131 109 126" w={2.4} c={INK_D} /></g>
  }
  const blush = mood === 'proud' || mood === 'excited' ? .7 : mood === 'sad' ? .3 : .5
  return (
    <g className="bn-face">
      <ellipse cx="63" cy="124" rx="11" ry="6.5" fill="#ee8f9c" opacity={blush} filter="url(#wc-soft)" />
      <ellipse cx="137" cy="124" rx="11" ry="6.5" fill="#ee8f9c" opacity={blush} filter="url(#wc-soft)" />
      {mood === 'proud' && <g stroke="#fffdf6" strokeWidth="1.4" strokeLinecap="round" opacity=".9"><path d="M58 122 l3 -2 M64 124 l3 -2" /><path d="M133 122 l3 -2 M139 124 l3 -2" /></g>}
      {eyes}{brow}
      {mood === 'sad' && !sleeping && <path d="M130 114 C128 119 129 122 131 122 C133 122 134 119 130 114 Z" fill="#a9d3e8" stroke="#567f97" strokeWidth="1" />}
      {/* nose + muzzle */}
      <path d="M94.5 118 C94.5 114.5 105.5 114.5 105.5 118 C105.5 121 101.5 123 100 123 C98.5 123 94.5 121 94.5 118 Z" fill="#df8d98" stroke="#a05c63" strokeWidth="1.4" />
      <ellipse cx="98" cy="117" rx="2" ry="1.1" fill="#fff" opacity=".7" />
      <Line d="M100 123 L100 127" w={1.8} c={INK_D} />
      {mouth}
      <g stroke={INK} strokeWidth="1.1" strokeLinecap="round" opacity=".45" fill="none">
        <path d="M84 123 Q72 120 60 121" /><path d="M84 127 Q73 128 62 131" />
        <path d="M116 123 Q128 120 140 121" /><path d="M116 127 Q127 128 138 131" />
      </g>
    </g>
  )
}

// ---------- worn clothes ----------
function shadeOf(c: string) { return shade(c, -40) }

function Cape({ c }: { c: string }) {
  return <g>
    <Wash d="M66 140 C44 158 28 188 22 216 C42 224 64 218 82 224 C95 219 105 219 118 224 C136 218 158 224 178 216 C172 188 156 158 134 140 Z" fill={c} ink={shadeOf(c)} />
    <path d="M36 204 C46 178 56 160 68 150 M164 204 C154 178 144 160 132 150" stroke={shade(c, -25)} strokeWidth="3" fill="none" opacity=".5" />
  </g>
}
function CapeTie({ c }: { c: string }) {
  return <g>
    <Wash d="M100 150 C92 142 84 144 86 151 C88 157 95 155 100 152 C105 155 112 157 114 151 C116 144 108 142 100 150 Z" fill={c} ink={shadeOf(c)} w={1.8} soft />
    <path d="M98 152 C96 160 94 164 92 168 M102 152 C104 160 106 164 108 168" stroke={shadeOf(c)} strokeWidth="2.6" fill="none" strokeLinecap="round" />
  </g>
}
function Dress({ c }: { c: string }) {
  const d = shadeOf(c)
  return <g>
    <Wash d="M71 144 C84 139 116 139 129 144 C135 160 140 180 151 203 C147 209 142 212 137 211 C132 215 126 215 121 213 C114 217 107 217 100 214 C93 217 86 217 79 213 C74 215 68 215 63 211 C58 212 53 209 49 203 C60 180 65 160 71 144 Z" fill={c} ink={d} />
    <path d="M62 196 C80 202 120 202 138 196" stroke={shade(c, 40)} strokeWidth="4" fill="none" opacity=".7" />
    <path d="M78 156 C80 178 76 196 70 206 M122 156 C120 178 124 196 130 206" stroke={shade(c, -22)} strokeWidth="2.5" fill="none" opacity=".45" />
    <Wash d="M100 147 C94 145 84 144 82 149 C82 155 92 158 100 152 C108 158 118 155 118 149 C116 144 106 145 100 147 Z" fill="#fffaf0" ink={d} w={1.6} soft />
    <circle cx="100" cy="166" r="2.3" fill="#fffaf0" stroke={d} strokeWidth="1.2" /><circle cx="100" cy="177" r="2.3" fill="#fffaf0" stroke={d} strokeWidth="1.2" />
  </g>
}
function Shirt({ c }: { c: string }) {
  const d = shadeOf(c)
  return <g>
    <Wash d="M68 144 C82 139 118 139 132 144 C140 148 146 155 149 163 C146 169 141 171 136 170 C137 179 138 187 136 194 C120 199 80 199 64 194 C62 187 63 179 64 170 C59 171 54 169 51 163 C54 155 60 148 68 144 Z" fill={c} ink={d} />
    <path d="M88 144 Q100 154 112 144" stroke={d} strokeWidth="2" fill="none" />
    <Wash d="M108 166 C113 165 120 165 122 166 L121 176 C117 178 112 178 109 176 Z" fill={shade(c, -14)} ink={d} w={1.4} soft />
    <path d="M64 188 C80 192 120 192 136 188" stroke={shade(c, 30)} strokeWidth="3" fill="none" opacity=".6" />
  </g>
}
function Scarf({ c }: { c: string }) {
  const d = shadeOf(c), l = shade(c, 45)
  return <g>
    <Wash d="M72 153 C69 166 67 180 69 193 L84 191 C82 179 84 166 87 156 Z" fill={shade(c, -10)} ink={d} w={2} />
    <path d="M70 193 l1 6 M74 192 l1 6 M78 192 l1 6 M82 191 l1 6" stroke={d} strokeWidth="2" strokeLinecap="round" />
    <path d="M71 172 L85 170 M70 182 L84 180" stroke={l} strokeWidth="2.6" opacity=".8" />
    <Wash d="M60 139 C80 150 120 150 140 139 C144 146 143 154 138 159 C120 165 80 165 62 159 C57 154 56 146 60 139 Z" fill={c} ink={d} />
    <path d="M66 148 C84 156 116 156 134 148" stroke={l} strokeWidth="2.6" fill="none" opacity=".75" />
  </g>
}
function Glasses({ c }: { c: string }) {
  const d = shade(c, -30)
  const ring = (cx: number) => `M${cx - 14} 106 C${cx - 14} 97 ${cx - 7} 92 ${cx} 92 C${cx + 8} 92 ${cx + 14} 98 ${cx + 14} 106 C${cx + 14} 114 ${cx + 8} 120 ${cx} 120 C${cx - 8} 120 ${cx - 14} 114 ${cx - 14} 106 Z`
  return <g>
    <path d={ring(78)} fill="#e8f2f7" opacity=".22" /><path d={ring(122)} fill="#e8f2f7" opacity=".22" />
    <path d={ring(78)} fill="none" stroke={c} strokeWidth="4.2" filter="url(#ink)" />
    <path d={ring(122)} fill="none" stroke={c} strokeWidth="4.2" filter="url(#ink)" />
    <path d="M92 104 Q100 99 108 104" stroke={c} strokeWidth="3.4" fill="none" strokeLinecap="round" />
    <path d="M64 103 L50 99 M136 103 L150 99" stroke={c} strokeWidth="3.2" strokeLinecap="round" />
    <path d={ring(78)} fill="none" stroke={d} strokeWidth="1" opacity=".6" /><path d={ring(122)} fill="none" stroke={d} strokeWidth="1" opacity=".6" />
    <path d="M70 98 q4 -3 8 -2 M114 98 q4 -3 8 -2" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" opacity=".85" />
  </g>
}
function Hat({ c }: { c: string }) {
  const d = shadeOf(c)
  return <g>
    <Wash d="M66 78 C62 52 80 37 100 37 C121 37 139 52 134 78 Z" fill={c} ink={d} />
    <path d="M84 44 C80 56 80 68 82 76 M100 39 C99 52 99 66 100 76 M116 44 C120 56 120 68 118 76" stroke={shade(c, -22)} strokeWidth="2" fill="none" opacity=".5" />
    <path d="M76 52 C80 46 86 43 90 42" stroke={shade(c, 50)} strokeWidth="3" fill="none" strokeLinecap="round" opacity=".7" />
    <Wash d="M60 73 C80 67 120 67 140 73 C143 79 142 85 139 88 C120 82 80 82 61 88 C58 85 57 79 60 73 Z" fill={shade(c, 14)} ink={d} />
    <path d="M70 76 l0 7 M80 74 l0 7 M90 73 l0 7 M100 73 l0 7 M110 73 l0 7 M120 74 l0 7 M130 76 l0 7" stroke={d} strokeWidth="1.3" opacity=".45" />
    <Wash d="M100 23 C107 22 112 28 110 33 C113 38 107 43 101 41 C95 44 88 39 90 34 C87 28 94 22 100 23 Z" fill="#fbf3e6" ink={d} w={2} soft />
  </g>
}
function Flower({ x, y, c, r = 6 }: { x: number; y: number; c: string; r?: number }) {
  return <g transform={`translate(${x} ${y})`}>
    {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy={-r * .62} rx={r * .48} ry={r * .62} fill={c} stroke={shade(c, -45)} strokeWidth=".9" transform={`rotate(${a})`} />)}
    <circle r={r * .36} fill="#f2c24e" stroke="#b8872a" strokeWidth=".8" />
  </g>
}
function FlowerCrown({ c }: { c: string }) {
  return <g>
    <Line d="M56 86 C68 70 132 70 144 86" w={3} c="#5f8a4e" />
    {[[60, 80, -40], [72, 72, -20], [92, 66, 10], [110, 66, -10], [128, 72, 20], [141, 80, 40]].map(([x, y, a], i) =>
      <ellipse key={i} cx={x} cy={y - 2} rx="5.5" ry="2.6" fill="#79a46a" stroke="#58814b" strokeWidth=".9" transform={`rotate(${a} ${x} ${y})`} />)}
    <Flower x={62} y={79} c="#fbf3e6" r={5.5} /><Flower x={80} y={70} c={c} r={7} /><Flower x={100} y={66} c="#f2c24e" r={6} />
    <Flower x={120} y={70} c={c} r={7} /><Flower x={138} y={79} c="#d8d0ea" r={5.5} />
  </g>
}
function GoldCrown({ c }: { c: string }) {
  const d = shade(c, -60)
  return <g transform="rotate(-7 100 64)">
    <Wash d="M75 74 C74 63 73 52 72 42 C78 47 84 53 88 58 C92 50 96 42 100 33 C104 42 108 50 112 58 C116 53 122 47 128 42 C127 52 126 63 125 74 C108 78 92 78 75 74 Z" fill={c} ink={d} />
    <path d="M77 66 C92 69 108 69 123 66" stroke={shade(c, -30)} strokeWidth="2" fill="none" />
    <path d="M80 50 L82 64 M96 48 L97 60" stroke="#fff6d8" strokeWidth="2" strokeLinecap="round" opacity=".8" />
    <ellipse cx="100" cy="66" rx="4" ry="3.4" fill="#d8889a" stroke={d} strokeWidth="1.1" />
    <ellipse cx="86" cy="67" rx="2.6" ry="2.3" fill="#78a9c4" stroke={d} strokeWidth="1" /><ellipse cx="114" cy="67" rx="2.6" ry="2.3" fill="#79a46a" stroke={d} strokeWidth="1" />
    <circle cx="72" cy="41" r="2.6" fill={c} stroke={d} strokeWidth="1" /><circle cx="100" cy="32" r="3" fill={c} stroke={d} strokeWidth="1" /><circle cx="128" cy="41" r="2.6" fill={c} stroke={d} strokeWidth="1" />
  </g>
}
/** Bow tied on the right ear (drawn inside the mirrored left-ear group, so it sits on her left ear). */
function EarBow({ c }: { c: string }) {
  const d = shadeOf(c)
  return <g transform="rotate(-14 127 46)">
    <Wash d="M127 46 C121 37 110 37 111 45 C112 53 121 52 127 46 Z" fill={c} ink={d} w={1.8} soft />
    <Wash d="M127 46 C133 37 144 37 143 45 C142 53 133 52 127 46 Z" fill={c} ink={d} w={1.8} soft />
    <path d="M126 48 L121 60 M128 48 L134 59" stroke={d} strokeWidth="3" strokeLinecap="round" />
    <path d="M126 48 L121 60 M128 48 L134 59" stroke={c} strokeWidth="1.6" strokeLinecap="round" />
    <ellipse cx="127" cy="46" rx="3.4" ry="3.8" fill={shade(c, -15)} stroke={d} strokeWidth="1.4" />
    <path d="M116 42 q3 -2 6 0" stroke="#fff" strokeWidth="1.4" fill="none" opacity=".7" />
  </g>
}

function slotItems(worn: string[], slot: Slot) {
  return worn.map(itemById).filter((i): i is Item => !!i && i.slot === slot)
}

export function Bunny({ color, worn = [], mood = 'happy', anim = 'idle', size = 160, onTap, className = '', style }: BunnyProps) {
  const uid = 'bn' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const light = mix(color, '#fffdf7', .55)
  const dark = mix(color, '#7a5a40', .28)
  const deep = mix(color, '#6e5640', .42)
  const sleeping = anim === 'sleep'
  const m: Mood = sleeping ? 'sleepy' : mood
  const [tl, tr] = sleeping ? [56, 60] : EAR_TILT[m]
  const fur = `url(#${uid}f)`

  const back = slotItems(worn, 'back'), body = slotItems(worn, 'body'), neck = slotItems(worn, 'neck')
  const face = slotItems(worn, 'face'), head = slotItems(worn, 'head'), ears = slotItems(worn, 'ears')
  const hasHat = head.some((i) => i.id === 'red-hat')

  const ear = (tilt: number, side: 'l' | 'r', bow?: Item) => (
    <g transform={`rotate(${tilt} 120 74)`}>
      <g className={`bn-ear bn-ear-${side}`}>
        <Wash d={EAR} fill={fur} edge={dark} />
        <path d={EAR_IN} fill={`url(#${uid}e)`} filter="url(#wc-soft)" />
        <path d="M120 64 C119 50 121 37 126 28" stroke="#c97884" strokeWidth="1.3" fill="none" opacity=".5" />
        <path d="M137 24 C138 38 134 54 130 68" stroke={dark} strokeWidth="3" fill="none" opacity=".45" strokeLinecap="round" />
        {bow && <EarBow c={bow.color || '#ec8fae'} />}
      </g>
    </g>
  )
  const arm = (side: 'l' | 'r') => (
    <g className={`bn-arm bn-arm-${side}`}>
      <Wash d={ARM} fill={fur} ink={null} />
      <path d="M137 168 C136 176 132 182 126 185" stroke={dark} strokeWidth="3" fill="none" opacity=".5" strokeLinecap="round" />
      <path d={ARM_INK} fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity=".92" filter="url(#ink)" />
      <Line d="M123.5 186.5 l1.2 -3.2 M128.5 188 l1 -3" w={1.3} o={.8} />
    </g>
  )
  const foot = <g>
    <Wash d={FOOT} fill={fur} edge={dark} />
    <path d="M110 216 C120 220 134 220 144 214" stroke={dark} strokeWidth="3" fill="none" opacity=".45" />
    <Line d="M128 210 q1 4 0 8 M136 209 q1.5 4 .5 8" w={1.5} />
  </g>

  return (
    <svg className={`bunny bn-a-${anim} bn-m-${m} ${className}`} width={size} height={size * 1.15} viewBox="0 0 200 230"
      onClick={onTap} style={{ overflow: 'visible', ...style }} role="img" aria-label="bunny">
      <defs>
        <radialGradient id={`${uid}f`} cx=".36" cy=".28" r=".85">
          <stop offset="0" stopColor={light} /><stop offset=".5" stopColor={color} /><stop offset="1" stopColor={dark} />
        </radialGradient>
        <linearGradient id={`${uid}e`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6c9cf" /><stop offset="1" stopColor="#e59aa6" />
        </linearGradient>
      </defs>
      <ellipse className="bn-shadow" cx="100" cy="222" rx="60" ry="7" fill="#8a6a48" opacity=".22" filter="url(#wc-soft)" />
      <g className="bn-all">
        {back.map((i) => <Cape key={i.id} c={i.color || '#ec9443'} />)}
        <g className="bn-tail">
          <Wash d={TAIL} fill={light} ink={deep} w={2.2} />
          <path d="M146 192 c3 -2 6 -2 8 0 M148 200 c3 -1 5 -1 7 1" stroke={deep} strokeWidth="1.2" fill="none" opacity=".5" />
        </g>

        <g className="bn-torso">
          <Wash d={BODY} fill={fur} edge={dark} grain />
          <path d={BELLY} fill={light} opacity=".85" filter="url(#wc)" />
          <path d="M60 196 C70 212 90 216 100 216 C112 216 132 212 141 196" stroke={dark} strokeWidth="4" fill="none" opacity=".35" filter="url(#wc-soft)" />
          <Line d="M88 157 q3 5 6 1 q3 5 6 0 q3 5 6 0 q3 5 6 -1" w={1.3} c={deep} o={.5} />
          {body.map((i) => i.id === 'green-shirt' ? <Shirt key={i.id} c={i.color || '#6aa85a'} /> : <Dress key={i.id} c={i.color || '#f1c24a'} />)}
          {back.map((i) => <CapeTie key={i.id} c={i.color || '#ec9443'} />)}
          {neck.map((i) => <Scarf key={i.id} c={i.color || '#4a7fc4'} />)}
          {foot}<Mirror>{foot}</Mirror>
        </g>

        <g className="bn-head">
          <Mirror>{ear(tl, 'l', ears[0])}</Mirror>
          {ear(tr, 'r')}
          <Wash d={HEAD} fill={fur} edge={dark} grain />
          <g stroke={deep} strokeWidth="1.2" strokeLinecap="round" fill="none" opacity=".55">
            <path d="M50 104 q3 2 6 1 M49 112 q3 1 6 0 M150 104 q-3 2 -6 1 M151 112 q-3 1 -6 0 M84 62 q3 -1 5 1 M112 61 q3 -1 5 1" />
          </g>
          <path d="M60 128 C72 142 90 146 100 146 C112 146 130 142 141 128" stroke={dark} strokeWidth="4" fill="none" opacity=".3" filter="url(#wc-soft)" />
          <ellipse cx="78" cy="78" rx="16" ry="9" transform="rotate(-28 78 78)" fill="#fffdf7" opacity=".5" filter="url(#bloom)" />
          {!hasHat && <g><path d="M95 57 C94 50 99 45 104 47 C101 48 99 51 100 56 Z" fill={color} /><Line d="M95 57 C94 50 99 45 104 47 M100 56 C100 52 102 49 105 49" w={1.8} /></g>}
          <Face mood={m} anim={anim} fur={color} />
          {face.map((i) => <Glasses key={i.id} c={i.color || '#9a72c2'} />)}
          {head.map((i) => i.id === 'red-hat' ? <Hat key={i.id} c={i.color || '#d9534a'} />
            : i.id === 'flower-crown' ? <FlowerCrown key={i.id} c={i.color || '#ec8fae'} /> : <GoldCrown key={i.id} c={i.color || '#f1c24a'} />)}
        </g>

        <g className="bn-arms">
          <Mirror>{arm('l')}</Mirror>
          {arm('r')}
        </g>
        {sleeping && <g className="bn-zz" fill={INK} fontFamily="Andika, sans-serif" fontWeight="700">
          <text x="150" y="58" fontSize="20">z</text><text x="166" y="38" fontSize="15">z</text><text x="178" y="22" fontSize="11">z</text>
        </g>}
      </g>
    </svg>
  )
}
