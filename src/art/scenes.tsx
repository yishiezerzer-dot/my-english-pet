// Storybook room backgrounds for free play: painted like a picture-book spread (wall wash, floor, window with sky,
// soft furniture). <Scene> fills its positioned parent (position:absolute; inset:0) and draws the painting with
// preserveAspectRatio "xMidYMax slice", designed for a phone area ~390x500 (100% width x ~60% of the screen).
// Children render on top. The floor line sits at ~62% of the height.
import type { ReactNode } from 'react'
import { Wash, INK, shade } from './Bunny'

export type SceneRoom = 'living' | 'kitchen' | 'bath' | 'garden' | 'party'
const W = 390, H = 500, FLOOR = 310

const L = ({ d, c = INK, w = 2, o }: { d: string; c?: string; w?: number; o?: number }) =>
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
/** deterministic pseudo-random 0..1 */
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }

function Wall({ a, b, motif }: { a: string; b: string; motif?: string }) {
  return <g>
    <rect x="-20" y="-20" width={W + 40} height={FLOOR + 30} fill={a} />
    <ellipse cx="90" cy="60" rx="220" ry="150" fill={b} opacity=".55" filter="url(#sc-blur)" />
    <ellipse cx="330" cy="250" rx="160" ry="110" fill={shade(a, -14)} opacity=".4" filter="url(#sc-blur)" />
    {motif && Array.from({ length: 36 }, (_, i) => {
      const x = (i % 6) * 70 + 20 + (Math.floor(i / 6) % 2) * 35, y = Math.floor(i / 6) * 52 + 18
      return <g key={i} transform={`translate(${x} ${y}) rotate(${rnd(i) * 40 - 20})`} opacity=".32">
        <path d="M0 -6 C3 -2 3 2 0 6 C-3 2 -3 -2 0 -6 Z" fill={motif} /><circle cx="5" cy="5" r="1.6" fill={motif} />
      </g>
    })}
  </g>
}
function WoodFloor({ c = '#d7ab7a' }: { c?: string }) {
  return <g>
    <path d={`M-20 ${FLOOR} L${W + 20} ${FLOOR} L${W + 20} ${H + 20} L-20 ${H + 20} Z`} fill={c} filter="url(#wc)" />
    <ellipse cx="195" cy="420" rx="230" ry="70" fill={shade(c, 18)} opacity=".5" filter="url(#sc-blur)" />
    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <L key={i} d={`M${i * 52 - 12} ${FLOOR} C${i * 64 - 50} 380 ${i * 76 - 90} 440 ${i * 90 - 160} ${H + 10}`} c={shade(c, -40)} w={1.4} o={.45} />)}
    {[350, 400, 460].map((y, i) => <L key={y} d={`M${-10 + i * 40} ${y} L${60 + i * 40} ${y + 2} M${200 - i * 30} ${y + 8} L${270 - i * 30} ${y + 9}`} c={shade(c, -40)} w={1.1} o={.35} />)}
    <path d={`M-20 ${FLOOR - 8} C120 ${FLOOR - 10} 260 ${FLOOR - 6} ${W + 20} ${FLOOR - 9} L${W + 20} ${FLOOR + 4} L-20 ${FLOOR + 4} Z`} fill={shade(c, -30)} filter="url(#wc-soft)" />
    <L d={`M-20 ${FLOOR + 4} C120 ${FLOOR + 2} 260 ${FLOOR + 6} ${W + 20} ${FLOOR + 3}`} c={INK} w={1.8} o={.6} />
  </g>
}
function Sky({ x, y, w, h, night }: { x: number; y: number; w: number; h: number; night?: boolean }) {
  const id = `sky-${x}-${y}`
  return <g>
    <clipPath id={id}><rect x={x} y={y} width={w} height={h} /></clipPath>
    <g clipPath={`url(#${id})`}>
      <rect x={x} y={y} width={w} height={h} fill={night ? '#2f3d6b' : '#b9d6e6'} />
      <ellipse cx={x + w * .3} cy={y + h * .25} rx={w * .7} ry={h * .5} fill={night ? '#46598c' : '#dcebf2'} opacity=".7" filter="url(#wc)" />
      {night ? <g>
        <path d={`M${x + w * .7} ${y + h * .18} c-14 2 -18 22 -4 30 c-14 -2 -22 -14 -14 -26 c4 -4 12 -6 18 -4 Z`} fill="#f6e7b0" filter="url(#wc-soft)" />
        {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={x + w * (.12 + rnd(i + 3) * .5)} cy={y + h * (.15 + rnd(i + 9) * .5)} r={1.2 + rnd(i) * 1.4} fill="#fff6d0" />)}
      </g> : <g>
        <circle cx={x + w * .78} cy={y + h * .22} r={Math.min(w, h) * .11} fill="#f2c24e" filter="url(#wc-soft)" />
        <path d={`M${x + w * .12} ${y + h * .42} c0 -8 12 -10 15 -4 c4 -8 18 -6 17 3 c7 0 8 9 1 10 l-30 0 c-7 0 -8 -7 -3 -9 Z`} fill="#fffdf6" opacity=".95" filter="url(#wc-soft)" />
      </g>}
      <path d={`M${x - 10} ${y + h} C${x + w * .3} ${y + h * .62} ${x + w * .6} ${y + h * .74} ${x + w + 10} ${y + h * .66} L${x + w + 10} ${y + h + 10} Z`} fill={night ? '#3c5546' : '#9cc187'} filter="url(#wc)" />
    </g>
  </g>
}
function Window({ x, y, w, h, night, curtain = '#d8889a' }: { x: number; y: number; w: number; h: number; night?: boolean; curtain?: string }) {
  const fr = '#fbf3e6', ink = '#8a6a48'
  return <g>
    <Wash d={`M${x - 10} ${y - 10} L${x + w + 10} ${y - 11} L${x + w + 11} ${y + h + 10} L${x - 9} ${y + h + 11} Z`} fill={fr} ink={ink} w={2} />
    <Sky x={x} y={y} w={w} h={h} night={night} />
    <L d={`M${x + w / 2} ${y} L${x + w / 2} ${y + h} M${x} ${y + h * .48} L${x + w} ${y + h * .48}`} c={fr} w={6} />
    <L d={`M${x} ${y} L${x + w} ${y} L${x + w} ${y + h} L${x} ${y + h} Z`} c={ink} w={1.6} />
    <Wash d={`M${x - 16} ${y + h + 8} C${x + w * .3} ${y + h + 6} ${x + w * .7} ${y + h + 7} ${x + w + 16} ${y + h + 8} L${x + w + 14} ${y + h + 18} L${x - 14} ${y + h + 18} Z`} fill="#c99a6c" ink={ink} w={1.8} />
    <Wash d={`M${x - 22} ${y - 18} C${x + 10} ${y - 16} ${x + 22} ${y - 14} ${x + 26} ${y - 12} C${x + 8} ${y + h * .4} ${x + 4} ${y + h * .7} ${x + 10} ${y + h + 4} C${x} ${y + h + 8} ${x - 14} ${y + h + 8} ${x - 24} ${y + h + 4} Z`} fill={curtain} ink={shade(curtain, -45)} edge={shade(curtain, -40)} w={1.8} />
    <Wash d={`M${x + w + 22} ${y - 18} C${x + w - 10} ${y - 16} ${x + w - 22} ${y - 14} ${x + w - 26} ${y - 12} C${x + w - 8} ${y + h * .4} ${x + w - 4} ${y + h * .7} ${x + w - 10} ${y + h + 4} C${x + w} ${y + h + 8} ${x + w + 14} ${y + h + 8} ${x + w + 24} ${y + h + 4} Z`} fill={curtain} ink={shade(curtain, -45)} edge={shade(curtain, -40)} w={1.8} />
    <L d={`M${x - 30} ${y - 18} L${x + w + 30} ${y - 18}`} c="#8a5a36" w={4} />
    <L d={`M${x - 8} ${y + 20} C${x - 4} ${y + h * .5} ${x - 6} ${y + h * .7} ${x} ${y + h - 4} M${x + w + 8} ${y + 20} C${x + w + 4} ${y + h * .5} ${x + w + 6} ${y + h * .7} ${x + w} ${y + h - 4}`} c={shade(curtain, -35)} w={1.3} o={.5} />
  </g>
}
function Flower({ x, y, c, r = 7, stem = 0 }: { x: number; y: number; c: string; r?: number; stem?: number }) {
  return <g>
    {stem > 0 && <L d={`M${x} ${y} C${x - 2} ${y + stem * .5} ${x + 2} ${y + stem * .8} ${x} ${y + stem}`} c="#58814b" w={2} />}
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy={-r * .62} rx={r * .5} ry={r * .64} fill={c} stroke={shade(c, -50)} strokeWidth=".9" transform={`rotate(${a})`} />)}
      <circle r={r * .36} fill="#f2c24e" stroke="#b8872a" strokeWidth=".8" />
    </g>
  </g>
}

// ---------- rooms ----------
function Living({ night }: { night?: boolean }) {
  return <g>
    <Wall a="#f2d9b3" b="#f8e7c9" motif="#c2623a" />
    <Window x={44} y={70} w={112} h={130} night={night} />
    {/* little painting */}
    <Wash d="M196 84 L262 82 L264 140 L194 142 Z" fill="#fbf3e6" ink="#8a5a36" w={2} />
    <path d="M202 90 L256 89 L257 134 L201 135 Z" fill="#b9d6e6" filter="url(#wc-soft)" />
    <path d="M201 135 C214 112 226 108 238 120 C244 112 252 112 257 118 L257 134 Z" fill="#79a46a" filter="url(#wc-soft)" />
    <circle cx="244" cy="100" r="5" fill="#f2c24e" />
    <L d="M229 82 L229 70 M222 72 L236 72" c="#8a5a36" w={1.6} />
    {/* wall shelf (books spot) */}
    <Wash d="M276 222 C300 220 330 220 358 222 L358 230 C330 232 300 232 276 230 Z" fill="#a8744a" ink="#6e4a2e" w={1.8} />
    <L d="M290 230 L290 240 M344 230 L344 240" c="#6e4a2e" w={2.4} />
    {/* skirting */}
    <path d={`M-20 ${FLOOR - 22} L${W + 20} ${FLOOR - 22} L${W + 20} ${FLOOR - 6} L-20 ${FLOOR - 6} Z`} fill="#fbf3e6" filter="url(#wc-soft)" />
    <L d={`M-20 ${FLOOR - 22} C120 ${FLOOR - 21} 260 ${FLOOR - 23} ${W + 20} ${FLOOR - 22}`} c="#8a6a48" w={1.4} o={.6} />
    <WoodFloor />
    {/* soft pouf */}
    <Wash d="M300 330 C300 316 372 316 372 330 L370 356 C370 368 302 368 302 356 Z" fill="#79a46a" ink="#4f7242" edge="#58814b" />
    <L d="M336 320 L336 364" c="#58814b" w={1.4} o={.5} />
  </g>
}
function Kitchen({ night }: { night?: boolean }) {
  return <g>
    <Wall a="#e6ecd2" b="#f4f6e6" />
    {/* tiled splashback */}
    {Array.from({ length: 22 }, (_, i) => {
      const cx = (i % 11) * 38 - 4, cy = 196 + Math.floor(i / 11) * 30
      return <path key={i} d={`M${cx + 2} ${cy + rnd(i) * 2} L${cx + 35} ${cy + rnd(i + 1) * 2} L${cx + 36} ${cy + 27} L${cx + 1} ${cy + 28} Z`} fill={i % 3 ? '#fbf3e6' : '#cfe3ee'} stroke="#b7a37f" strokeWidth="1" opacity=".9" />
    })}
    <Window x={140} y={60} w={110} h={100} night={night} curtain="#e39a4f" />
    {/* shelf with jars */}
    <Wash d="M24 132 L118 130 L118 138 L24 140 Z" fill="#a8744a" ink="#6e4a2e" w={1.6} />
    <Wash d="M34 104 C34 100 54 100 54 104 L54 131 L34 132 Z" fill="#f3d1d6" ink={INK} w={1.6} />
    <Wash d="M62 110 C62 106 80 106 80 110 L80 131 L62 131 Z" fill="#f2c24e" ink={INK} w={1.6} />
    <Wash d="M88 98 C88 94 110 94 110 98 L110 130 L88 131 Z" fill="#c4dcb0" ink={INK} w={1.6} />
    <path d="M36 102 L52 102 M64 108 L78 108 M90 96 L108 96" stroke="#c2623a" strokeWidth="4" />
    {/* hanging pans */}
    <L d="M280 70 L370 70" c="#6e4a2e" w={3} />
    <L d="M300 70 L300 84 M346 70 L346 80" c="#6e4a2e" w={1.6} />
    <Wash d="M286 96 C286 84 314 84 314 96 C314 112 286 112 286 96 Z" fill="#c2623a" ink="#7a3a1e" edge="#9b4626" />
    <L d="M300 84 L300 70" c="#7a3a1e" w={3} />
    <Wash d="M336 90 C336 80 356 80 356 90 L354 116 C350 120 342 120 338 116 Z" fill="#78a9c4" ink="#567f97" />
    {/* counter + cupboards */}
    <Wash d={`M-20 252 L${W + 20} 250 L${W + 20} 264 L-20 266 Z`} fill="#c99a6c" ink="#6e4a2e" w={2} />
    <Wash d={`M-20 266 L${W + 20} 264 L${W + 20} ${FLOOR} L-20 ${FLOOR} Z`} fill="#e39a4f" ink="#9b6b1e" edge="#b9743a" />
    {[0, 1, 2, 3, 4].map((i) => <g key={i}>
      <L d={`M${i * 84 + 10} 272 L${i * 84 + 82} 271 L${i * 84 + 82} 304 L${i * 84 + 10} 305 Z`} c="#9b6b1e" w={1.5} o={.7} />
      <circle cx={i * 84 + 46} cy="281" r="3" fill="#fbf3e6" stroke="#9b6b1e" strokeWidth="1.2" />
    </g>)}
    {/* tiled floor */}
    <path d={`M-20 ${FLOOR} L${W + 20} ${FLOOR} L${W + 20} ${H + 20} L-20 ${H + 20} Z`} fill="#f1e1c0" filter="url(#wc)" />
    {Array.from({ length: 40 }, (_, i) => {
      const r = Math.floor(i / 8), c = i % 8, y0 = FLOOR + [0, 30, 68, 116, 176][r], y1 = FLOOR + [30, 68, 116, 176, 250][r]
      const x = (cx: number, y: number) => 195 + (cx * 56 - 224 + 28) * (1 + (y - FLOOR) / 160)
      if ((r + c) % 2) return null
      return <path key={i} d={`M${x(c, y0) - 28 * (1 + (y0 - FLOOR) / 160)} ${y0} L${x(c, y0) + 28 * (1 + (y0 - FLOOR) / 160)} ${y0} L${x(c, y1) + 28 * (1 + (y1 - FLOOR) / 160)} ${y1} L${x(c, y1) - 28 * (1 + (y1 - FLOOR) / 160)} ${y1} Z`} fill="#d98660" opacity=".42" filter="url(#wc-soft)" />
    })}
    <L d={`M-20 ${FLOOR + 1} L${W + 20} ${FLOOR}`} c={INK} w={1.8} o={.6} />
  </g>
}
function Bath({ night }: { night?: boolean }) {
  return <g>
    <Wall a="#d6e8f0" b="#eef6f8" />
    {Array.from({ length: 60 }, (_, i) => {
      const cx = (i % 10) * 42 - 10 + (Math.floor(i / 10) % 2) * 21, cy = Math.floor(i / 10) * 34 + 96
      return <path key={i} d={`M${cx} ${cy + rnd(i) * 2} L${cx + 40} ${cy} L${cx + 40} ${cy + 32} L${cx + 1} ${cy + 33} Z`} fill={rnd(i + 7) > .8 ? '#bcd6e2' : '#e8f2f7'} stroke="#9fbccb" strokeWidth=".9" />
    })}
    <Window x={164} y={40} w={64} h={60} night={night} curtain="#d8d0ea" />
    {/* mirror */}
    <Wash d="M60 120 C60 96 112 96 112 120 L112 176 C112 196 60 196 60 176 Z" fill="#f1c24a" ink="#9b6b1e" w={2} />
    <path d="M68 122 C68 106 104 106 104 122 L104 174 C104 188 68 188 68 174 Z" fill="#e8f2f7" filter="url(#wc-soft)" />
    <L d="M78 124 L94 112 M78 140 L98 124" c="#fff" w={3} o={.8} />
    {/* towel */}
    <L d="M288 130 L332 130" c="#8a6a48" w={3} />
    <Wash d="M292 130 C304 132 318 132 330 130 L332 196 C318 200 304 200 290 196 Z" fill="#f3d1d6" ink="#b26579" edge="#d8889a" />
    <L d="M292 184 C304 187 318 187 331 184" c="#d8889a" w={3} />
    {/* floor */}
    <path d={`M-20 ${FLOOR} L${W + 20} ${FLOOR} L${W + 20} ${H + 20} L-20 ${H + 20} Z`} fill="#c6dbe4" filter="url(#wc)" />
    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <L key={i} d={`M${i * 52 - 12} ${FLOOR} L${i * 90 - 170} ${H + 10}`} c="#9fbccb" w={1.2} o={.7} />)}
    {[340, 380, 440].map((y) => <L key={y} d={`M-20 ${y} L${W + 20} ${y}`} c="#9fbccb" w={1.2} o={.7} />)}
    <L d={`M-20 ${FLOOR + 1} L${W + 20} ${FLOOR}`} c={INK} w={1.8} o={.55} />
    {/* bathtub */}
    <ellipse cx="300" cy="300" rx="26" ry="20" fill="#fffdf6" opacity=".9" filter="url(#wc-soft)" />
    {[[262, 238, 12], [284, 226, 15], [312, 230, 13], [336, 238, 11], [298, 214, 9], [250, 214, 6], [350, 210, 7]].map(([x, y, r], i) =>
      <g key={i}><circle cx={x} cy={y} r={r} fill="#fffdf6" opacity=".85" stroke="#9fbccb" strokeWidth="1" /><circle cx={x - r * .35} cy={y - r * .35} r={r * .22} fill="#fff" /></g>)}
    <Wash d="M226 242 C260 240 350 240 384 242 C386 262 380 290 362 304 C330 314 280 314 248 304 C232 290 224 262 226 242 Z" fill="#fffdf6" ink="#567f97" edge="#78a9c4" />
    <path d="M234 254 C270 252 340 252 378 254" stroke="#a3c7da" strokeWidth="4" fill="none" opacity=".7" />
    <L d="M252 304 L246 322 M356 304 L362 322" c="#b8872a" w={5} />
    <L d="M230 238 C228 226 238 220 246 224" c="#8a6a48" w={3} />
    {/* bath mat */}
    <Wash d="M120 396 C160 390 230 390 270 396 L276 446 C230 452 160 452 114 446 Z" fill="#79a46a" ink="#4f7242" edge="#58814b" />
    <L d="M128 412 C170 408 222 408 266 412 M126 430 C170 426 222 426 268 430" c="#c4dcb0" w={3} o={.8} />
  </g>
}
function Garden({ night }: { night?: boolean }) {
  return <g>
    <rect x="-20" y="-20" width={W + 40} height={H + 40} fill={night ? '#2f3d6b' : '#b9d6e6'} />
    <ellipse cx="120" cy="40" rx="260" ry="150" fill={night ? '#46598c' : '#e3eff4'} opacity=".8" filter="url(#sc-blur)" />
    {night ? <g>
      <path d="M320 50 c-24 4 -30 38 -6 50 c-24 -4 -38 -24 -24 -44 c8 -8 20 -10 30 -6 Z" fill="#f6e7b0" filter="url(#wc-soft)" />
      {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 30) * 180 + 10} r={1 + rnd(i + 5) * 1.8} fill="#fff6d0" />)}
    </g> : <g>
      <circle cx="320" cy="70" r="30" fill="#f2c24e" filter="url(#wc-soft)" />
      <circle cx="320" cy="70" r="44" fill="#f7d98a" opacity=".35" filter="url(#bloom)" />
      {[[70, 70, 1], [200, 120, .8]].map(([x, y, s], i) =>
        <path key={i} d={`M${x} ${y} c0 -14 20 -18 26 -8 c6 -14 32 -10 30 6 c12 0 14 16 2 18 l-54 0 c-12 0 -14 -12 -4 -16 Z`} transform={`scale(${s}) translate(${x * (1 / s - 1)} ${y * (1 / s - 1)})`} fill="#fffdf6" opacity=".95" filter="url(#wc-soft)" />)}
    </g>}
    <path d={`M-20 230 C60 190 140 200 210 222 C270 200 340 188 ${W + 20} 214 L${W + 20} 320 L-20 320 Z`} fill={night ? '#3c5546' : '#b5d0a0'} filter="url(#wc)" />
    <path d={`M-20 262 C80 236 200 250 ${W + 20} 240 L${W + 20} 330 L-20 330 Z`} fill={night ? '#46644f' : '#9cc187'} filter="url(#wc)" />
    {/* tree */}
    <Wash d="M58 290 C62 250 60 220 56 190 L74 190 C70 222 70 252 76 290 Z" fill="#a8744a" ink="#6e4a2e" edge="#8a5a36" />
    <Wash d="M64 92 C96 90 120 112 116 140 C132 150 130 182 108 190 C96 206 64 206 50 196 C22 198 8 176 16 154 C4 136 20 108 42 110 C44 100 52 94 64 92 Z" fill={night ? '#4f7242' : '#79a46a'} ink="#4f7242" edge="#58814b" />
    <ellipse cx="54" cy="130" rx="26" ry="18" fill="#c4dcb0" opacity={night ? .12 : .45} filter="url(#wc)" />
    {[[40, 150], [86, 128], [94, 170], [58, 178]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill="#d9534a" stroke="#8e3a2a" strokeWidth="1" />)}
    {/* fence */}
    <L d={`M-20 262 C100 258 260 262 ${W + 20} 258 M-20 288 C100 284 260 288 ${W + 20} 284`} c="#8a6a48" w={4} />
    <L d={`M-20 262 C100 258 260 262 ${W + 20} 258 M-20 288 C100 284 260 288 ${W + 20} 284`} c="#fbf3e6" w={2.4} />
    {Array.from({ length: 12 }, (_, i) => {
      const x = i * 34 + 120 + rnd(i) * 3
      return x > W + 10 ? null : <Wash key={i} d={`M${x} 306 L${x - 1} 252 L${x + 9} 242 L${x + 19} 251 L${x + 18} 306 Z`} fill="#fbf3e6" ink="#8a6a48" w={1.6} soft />
    })}
    {/* grass */}
    <path d={`M-20 296 C80 290 200 298 ${W + 20} 292 L${W + 20} ${H + 20} L-20 ${H + 20} Z`} fill={night ? '#4f7242' : '#8fba78'} filter="url(#wc)" />
    <ellipse cx="195" cy="420" rx="220" ry="70" fill={night ? '#5d8250' : '#a9cc92'} opacity=".7" filter="url(#sc-blur)" />
    {Array.from({ length: 30 }, (_, i) => {
      const x = rnd(i + 50) * W, y = 310 + rnd(i + 80) * 180
      return <L key={i} d={`M${x - 4} ${y} l2 -7 M${x} ${y} l0 -9 M${x + 4} ${y} l-1 -7`} c="#58814b" w={1.4} o={.7} />
    })}
    {/* bush + flowers */}
    <Wash d="M300 310 C296 290 316 280 330 288 C340 274 366 276 370 292 C386 292 394 308 386 318 Z" fill="#79a46a" ink="#4f7242" edge="#58814b" />
    {[[312, 296, '#d8889a'], [344, 290, '#fbf3e6'], [370, 302, '#d8889a']].map(([x, y, c], i) => <Flower key={i} x={x as number} y={y as number} c={c as string} r={5} />)}
    {[[30, 330, '#d8889a'], [70, 350, '#f2c24e'], [24, 400, '#8a6aa0'], [356, 360, '#fbf3e6'], [330, 420, '#d8889a'], [370, 452, '#f2c24e'], [56, 456, '#fbf3e6']].map(([x, y, c], i) =>
      <Flower key={'f' + i} x={x as number} y={y as number} c={c as string} r={7} stem={16} />)}
  </g>
}
function Party({ night }: { night?: boolean }) {
  const flags = ['#d9534a', '#f2c24e', '#78a9c4', '#79a46a', '#d8889a', '#8a6aa0']
  const swag = (x0: number, x1: number, y: number, sag: number, k: number) => {
    const n = 6
    return <g key={k}>
      <L d={`M${x0} ${y} Q${(x0 + x1) / 2} ${y + sag * 2} ${x1} ${y}`} c="#8a6a48" w={1.6} />
      {Array.from({ length: n }, (_, i) => {
        const t = (i + .5) / n, x = x0 + (x1 - x0) * t, yy = y + sag * 4 * t * (1 - t), c = flags[(i + k) % flags.length]
        return <Wash key={i} d={`M${x - 11} ${yy - 1} L${x + 11} ${yy + 1} L${x + 1} ${yy + 24} Z`} fill={c} ink={shade(c, -50)} w={1.4} soft />
      })}
    </g>
  }
  const balloon = (x: number, y: number, c: string, k: number) => <g key={k}>
    <L d={`M${x} ${y + 30} C${x - 8} ${y + 60} ${x + 8} ${y + 90} ${x - 2} ${y + 130}`} c="#8a6a48" w={1.2} />
    <Wash d={`M${x} ${y - 28} C${x + 22} ${y - 28} ${x + 26} ${y + 4} ${x + 12} ${y + 20} C${x + 6} ${y + 27} ${x - 6} ${y + 27} ${x - 12} ${y + 20} C${x - 26} ${y + 4} ${x - 22} ${y - 28} ${x} ${y - 28} Z`} fill={c} ink={shade(c, -50)} edge={shade(c, -40)} w={1.8} />
    <path d={`M${x - 3} ${y + 26} l3 6 l3 -6 Z`} fill={shade(c, -20)} />
    <ellipse cx={x - 8} cy={y - 12} rx="5" ry="8" transform={`rotate(25 ${x - 8} ${y - 12})`} fill="#fff" opacity=".5" filter="url(#bloom)" />
  </g>
  return <g>
    <Wall a="#ecd3dc" b="#f6e6ea" />
    {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M0 -3 l5 1 l-1 5 l-5 -1 Z`} transform={`translate(${rnd(i) * W} ${rnd(i + 99) * 280}) rotate(${rnd(i + 3) * 90})`} fill={flags[i % 6]} opacity=".5" />)}
    {swag(-10, 200, 26, 22, 0)}{swag(190, 400, 26, 22, 3)}
    {balloon(46, 150, '#d9534a', 1)}{balloon(84, 126, '#78a9c4', 2)}{balloon(62, 100, '#f2c24e', 3)}
    {balloon(330, 140, '#8a6aa0', 4)}{balloon(356, 110, '#79a46a', 5)}
    <WoodFloor c="#d7ab7a" />
    {/* cake table */}
    <Wash d="M110 262 C160 258 230 258 280 262 L284 312 C232 316 160 316 106 312 Z" fill="#fbf3e6" ink="#8a6a48" edge="#d9c49b" />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${108 + i * 19.5} 312 q9.75 12 19.5 0`} fill="#fbf3e6" stroke="#8a6a48" strokeWidth="1.4" />)}
    <L d="M128 324 L126 352 M262 324 L264 352" c="#8a5a36" w={5} />
    <Wash d="M150 222 C170 218 220 218 240 222 L240 258 C220 262 170 262 150 258 Z" fill="#f3d1d6" ink="#b26579" edge="#d8889a" />
    <Wash d="M150 222 C170 218 220 218 240 222 C232 234 226 228 218 236 C210 228 204 236 196 230 C188 236 180 228 172 236 C164 228 158 234 150 222 Z" fill="#fffdf6" ink="#b26579" w={1.4} soft />
    <Wash d="M162 194 C176 191 214 191 228 194 L228 222 C214 225 176 225 162 222 Z" fill="#f2c24e" ink="#9b6b1e" edge="#b8872a" />
    {[180, 195, 210].map((x, i) => <g key={x}>
      <path d={`M${x - 2} 192 L${x + 2} 192 L${x + 2} 176 L${x - 2} 176 Z`} fill={flags[i + 2]} stroke={INK} strokeWidth="1" />
      <path d={`M${x} 174 c-3 -4 0 -9 0 -10 c2 3 4 6 0 10 Z`} fill="#e39a4f" />
      {night && <circle cx={x} cy="168" r="9" fill="#f7d98a" opacity=".5" filter="url(#bloom)" />}
    </g>)}
    {[[230, 248, '#d9534a'], [172, 246, '#78a9c4']].map(([x, y, c], i) => <circle key={i} cx={x as number} cy={y as number} r="3" fill={c as string} />)}
  </g>
}

const ROOMS: Record<SceneRoom, (p: { night?: boolean }) => ReactNode> = { living: Living, kitchen: Kitchen, bath: Bath, garden: Garden, party: Party }

export function Scene({ room, night, children }: { room: SceneRoom; night?: boolean; children?: ReactNode }) {
  const Room = ROOMS[room]
  return (
    <div className={`scene scene-${room}`} style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#e7dabd' }}>
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden style={{ position: 'absolute', inset: 0, display: 'block' }}>
        <defs>
          <filter id="sc-blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="22" /></filter>
          <filter id="sc-grain" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="7" />
            <feColorMatrix values="0 0 0 0 .42  0 0 0 0 .32  0 0 0 0 .2  0 0 0 .16 0" />
          </filter>
        </defs>
        <Room night={night} />
        <rect x="-20" y="-20" width={W + 40} height={H + 40} filter="url(#sc-grain)" />
        {night && <rect x="-20" y="-20" width={W + 40} height={H + 40} fill="#25305e" opacity=".32" style={{ mixBlendMode: 'multiply' }} />}
      </svg>
      {children}
    </div>
  )
}

/** Where placed home items can stand, in % of the scene box (x = centre, y = the item's base line), with a suggested
 *  scale (1 = ~80px item). Order matches ['rug', 'lamp', 'plant', 'books', 'sofa', 'window']; the living room has a wall
 *  shelf drawn at the 'books' spot. */
export function placedSpots(room: SceneRoom): { id: string; x: number; y: number; scale?: number }[] {
  if (room === 'garden') return [
    { id: 'rug', x: 50, y: 92, scale: 1.8 }, { id: 'lamp', x: 12, y: 74 }, { id: 'plant', x: 88, y: 78 },
    { id: 'books', x: 26, y: 86, scale: .8 }, { id: 'sofa', x: 74, y: 70, scale: 1.3 }, { id: 'window', x: 50, y: 30 },
  ]
  return [
    { id: 'rug', x: 50, y: 92, scale: 1.8 }, { id: 'lamp', x: 10, y: 70, scale: 1.2 }, { id: 'plant', x: 90, y: 72 },
    { id: 'books', x: 81, y: 45, scale: .7 }, { id: 'sofa', x: 30, y: 70, scale: 1.5 }, { id: 'window', x: 80, y: 24, scale: .9 },
  ]
}
