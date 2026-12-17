// Word pictures, ids starting a..l. See Pic.tsx and docs/OVERHAUL.md (art rules).
// Storybook watercolour: every main shape is a wash (base + shade + light, #wc) with a sepia ink line (#ink).
import type { ReactNode } from 'react'
import type { PicFn } from './Pic'

type Pt = [number, number]
type C3 = readonly [string, string, string] // base, shade, light
type Mood = 'smile' | 'big' | 'o' | 'angry' | 'sad'
type HS = 'short' | 'long' | 'pony' | 'pig' | 'curly' | 'bun' | 'bald' | 'baby' | 'flow'

const INK = '#6e5640', DK = '#4a3626', PAPER = '#fbf4e3'
const red: C3 = ['#d95f48', '#a63e2c', '#f5a58e']
const orange: C3 = ['#e98f3e', '#b9662a', '#f8c68c']
const yellow: C3 = ['#f0c64f', '#c4992c', '#fbe49c']
const gold: C3 = ['#e6b444', '#b5852a', '#f7da8c']
const green: C3 = ['#88b26b', '#5c874a', '#c6dfab']
const leaf: C3 = ['#6c9c55', '#4a773b', '#b2d197']
const sky: C3 = ['#7aabc6', '#4f7f9b', '#c6deeb']
const navy: C3 = ['#51709b', '#364f70', '#94adc9']
const purple: C3 = ['#8f6ea6', '#674c7e', '#c8b1d8']
const pink: C3 = ['#e693a2', '#b9667b', '#f7cbd3']
const brown: C3 = ['#a8774f', '#7a5337', '#d6ad86']
const dbrown: C3 = ['#77523a', '#523725', '#a68064']
const tan: C3 = ['#dcb68b', '#a9855d', '#f1d8b6']
const grey: C3 = ['#a49d95', '#78716b', '#d5d0ca']
const white: C3 = ['#f9f2e3', '#d8cbb0', '#ffffff']
const cream: C3 = ['#f2e1b9', '#cbb386', '#fff6e0']
const dark: C3 = ['#4d4039', '#30261f', '#7f7066']
const teal: C3 = ['#62a79b', '#417f74', '#a9d5cb']
const straw: C3 = ['#e9c46e', '#b9943e', '#f7e2a8']
const glass: C3 = ['#e3eef0', '#b4cbd2', '#ffffff']
const skin: C3[] = [['#f3cba8', '#d6a07b', '#fce4cf'], ['#dba577', '#b27c52', '#f0c9a5'], ['#ab734c', '#7f5236', '#cf9874'], ['#7d5137', '#593826', '#a8795d']]
const hBlk: C3 = ['#45362e', '#2c221c', '#7a685c']
const hBrn: C3 = ['#7d5033', '#573621', '#ab7f5e']
const hBlond: C3 = ['#dcae55', '#b08636', '#f2d695']
const hRed: C3 = ['#b9582f', '#8a3d1e', '#e08f68']
const hGrey: C3 = ['#d4cec6', '#a39c92', '#f4f1ec']

// ---------- geometry ----------
const n1 = (v: number) => Math.round(v * 10) / 10
const pt = (p: Pt) => `${n1(p[0])} ${n1(p[1])}`
/** smooth curve through points (Catmull-Rom) */
function sm(p: Pt[], closed = true): string {
  const n = p.length
  const g = (i: number) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))])
  let d = `M${pt(p[0])}`
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2)
    d += `C${pt([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${pt([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${pt(c)}`
  }
  return closed ? d + 'Z' : d
}
/** slightly wobbly ellipse points */
function ovp(cx: number, cy: number, rx: number, ry: number, j = 0.035, n = 10): Pt[] {
  const o: Pt[] = []
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, w = 1 + j * Math.sin(i * 2.7 + cx * 0.31 + cy * 0.17)
    o.push([cx + Math.cos(t) * rx * w, cy + Math.sin(t) * ry * w])
  }
  return o
}
const ov = (cx: number, cy: number, rx: number, ry: number, j?: number) => sm(ovp(cx, cy, rx, ry, j))
/** polygon with rounded corners */
function pg(p: Pt[], r = 3): string {
  const n = p.length
  let d = ''
  for (let i = 0; i < n; i++) {
    const v = p[i], a = p[(i - 1 + n) % n], b = p[(i + 1) % n]
    const ka = Math.min(r / Math.hypot(a[0] - v[0], a[1] - v[1]), 0.5), kb = Math.min(r / Math.hypot(b[0] - v[0], b[1] - v[1]), 0.5)
    d += `${i ? 'L' : 'M'}${pt([v[0] + (a[0] - v[0]) * ka, v[1] + (a[1] - v[1]) * ka])}Q${pt(v)} ${pt([v[0] + (b[0] - v[0]) * kb, v[1] + (b[1] - v[1]) * kb])}`
  }
  return d + 'Z'
}
const rr = (x: number, y: number, w: number, h: number, r = 4) => pg([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r)
const mx = (p: Pt[]): Pt[] => p.map(([x, y]) => [100 - x, y])
/** wavy ring (clouds, manes, lettuce, bubbles) */
function sc(cx: number, cy: number, r: number, n: number, a: number, k = 1): Pt[] {
  const o: Pt[] = []
  for (let i = 0; i < 2 * n; i++) {
    const t = (i / (2 * n)) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? r : r + a
    o.push([cx + Math.cos(t) * q, cy + Math.sin(t) * q * k])
  }
  return o
}
/** pointed leaf / lens from (x1,y1) to (x2,y2) */
function lf(x1: number, y1: number, x2: number, y2: number, w = 0.35): string {
  const mxp = (x1 + x2) / 2, myp = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1
  return `M${pt([x1, y1])}Q${pt([mxp - dy * w, myp + dx * w])} ${pt([x2, y2])}Q${pt([mxp + dy * w, myp - dx * w])} ${pt([x1, y1])}Z`
}
function petal(cx: number, cy: number, r: number, a: number, w = 0.42): Pt[] {
  const dx = Math.cos(a), dy = Math.sin(a)
  const P = (t: number, s: number): Pt => [cx + dx * r * t - dy * r * s, cy + dy * r * t + dx * r * s]
  return [P(0.12, -0.12), P(0.55, -w), P(1, 0), P(0.55, w), P(0.12, 0.12)]
}
/** capsule (finger) from (x1,y1) to (x2,y2), width w */
function cap(x1: number, y1: number, x2: number, y2: number, w: number): string {
  const l = Math.hypot(x2 - x1, y2 - y1), px = (-(y2 - y1) / l) * w / 2, py = ((x2 - x1) / l) * w / 2
  return pg([[x1 + px, y1 + py], [x2 + px, y2 + py], [x2 - px, y2 - py], [x1 - px, y1 - py]], w / 2)
}
const egg = (cx: number, cy: number, w: number, h: number) =>
  sm([[cx, cy - h], [cx + w * 0.72, cy - h * 0.62], [cx + w, cy + h * 0.12], [cx + w * 0.7, cy + h * 0.78], [cx, cy + h], [cx - w * 0.7, cy + h * 0.78], [cx - w, cy + h * 0.12], [cx - w * 0.72, cy - h * 0.62]])
function heart(cx: number, cy: number, s: number): string {
  const q = [50, 32, 44, 18, 18, 18, 16, 40, 15, 58, 36, 70, 50, 84, 64, 70, 85, 58, 84, 40, 82, 18, 56, 18, 50, 32].map((v, i) => n1(i % 2 ? cy + ((v - 52) * s) / 35 : cx + ((v - 50) * s) / 35))
  return `M${q[0]} ${q[1]}C${q.slice(2, 8).join(' ')}C${q.slice(8, 14).join(' ')}C${q.slice(14, 20).join(' ')}C${q.slice(20, 26).join(' ')}Z`
}

// ---------- paint ----------
/** a watercolour wash: base, darker shade (lower right), light (upper left), ink outline */
function S({ d, c, lw = 1.8, k = INK, o, flat }: { d: string; c: C3; lw?: number; k?: string; o?: number; flat?: boolean }) {
  const v = d.match(/-?\d*\.?\d+/g)!.map(Number)
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9
  for (let i = 0; i + 1 < v.length; i += 2) {
    x0 = Math.min(x0, v[i]); x1 = Math.max(x1, v[i]); y0 = Math.min(y0, v[i + 1]); y1 = Math.max(y1, v[i + 1])
  }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = x1 - x0, h = y1 - y0
  const m = (s: number, dx: number, dy: number) => `matrix(${s} 0 0 ${s} ${n1(cx * (1 - s) + dx)} ${n1(cy * (1 - s) + dy)})`
  return (
    <g opacity={o}>
      <path d={d} fill={c[0]} filter="url(#wc)" />
      {!flat && <path d={d} fill={c[1]} opacity=".3" filter="url(#wc)" transform={m(0.82, w * 0.06, h * 0.09)} />}
      {!flat && <path d={d} fill={c[2]} opacity=".55" filter="url(#wc-soft)" transform={m(0.48, -w * 0.12, -h * 0.15)} />}
      {lw > 0 && <path d={d} fill="none" stroke={k} strokeWidth={lw} strokeLinejoin="round" strokeLinecap="round" filter="url(#ink)" />}
    </g>
  )
}
/** invisible box around a stroked path: filter regions follow the geometry bbox, which ignores stroke width */
function pad(d: string, p: number) {
  const v = d.match(/-?\d*\.?\d+/g)!.map(Number)
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9
  for (let i = 0; i + 1 < v.length; i += 2) {
    x0 = Math.min(x0, v[i]); x1 = Math.max(x1, v[i]); y0 = Math.min(y0, v[i + 1]); y1 = Math.max(y1, v[i + 1])
  }
  return <rect x={x0 - p} y={y0 - p} width={x1 - x0 + 2 * p} height={y1 - y0 + 2 * p} fill="none" stroke="none" />
}
/** flat soft fill (small parts) */
const F = ({ d, c, o }: { d: string; c: string; o?: number }) => <path d={d} fill={c} opacity={o} filter="url(#wc-soft)" />
/** ink line */
const L = ({ d, w = 1.8, c = INK, o, dash }: { d: string; w?: number; c?: string; o?: number; dash?: string }) => (
  <g filter="url(#ink)" opacity={o}>
    {pad(d, w + 2)}
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />
  </g>
)
/** painted tube with ink edges (limbs, handles, stems) */
const T = ({ d, c, w = 5, k = INK }: { d: string; c: string; w?: number; k?: string }) => (
  <g filter="url(#wc-soft)" fill="none" strokeLinecap="round" strokeLinejoin="round">
    {pad(d, w + 3)}
    <path d={d} stroke={k} strokeWidth={w + 2.6} />
    <path d={d} stroke={c} strokeWidth={w} />
  </g>
)
const Sh = ({ x = 50, y = 88, rx = 30, ry = 4.2 }: { x?: number; y?: number; rx?: number; ry?: number }) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#7a5c3e" opacity=".2" filter="url(#bloom)" />
)
const Hi = ({ x, y, rx = 4, ry = 2.4, r = -30, o = 0.75 }: { x: number; y: number; rx?: number; ry?: number; r?: number; o?: number }) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry} transform={`rotate(${r} ${x} ${y})`} fill="#fffaf0" opacity={o} filter="url(#wc-soft)" />
)
const Ey = ({ x, y, r = 1.8 }: { x: number; y: number; r?: number }) => (
  <g>
    <ellipse cx={x} cy={y} rx={r} ry={r * 1.15} fill={DK} />
    <circle cx={x - r * 0.35} cy={y - r * 0.45} r={r * 0.4} fill="#fff" />
  </g>
)
const EyW = ({ x, y, r = 1.8 }: { x: number; y: number; r?: number }) => (
  <g>
    <ellipse cx={x} cy={y} rx={r * 1.7} ry={r * 1.8} fill="#fff" stroke={INK} strokeWidth=".9" />
    <Ey x={x + r * 0.2} y={y + r * 0.2} r={r} />
  </g>
)
const Ck = ({ x, y, r = 2.6 }: { x: number; y: number; r?: number }) => (
  <ellipse cx={x} cy={y} rx={r} ry={r * 0.65} fill="#e8897f" opacity=".5" filter="url(#wc-soft)" />
)
const St = ({ x, y, r = 4, c = gold[0] }: { x: number; y: number; r?: number; c?: string }) => (
  <path d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`} fill={c} stroke={gold[1]} strokeWidth=".8" strokeLinejoin="round" />
)
const Nt = ({ x, y, c = purple[0] }: { x: number; y: number; c?: string }) => (
  <g>
    <ellipse cx={x} cy={y} rx="3.2" ry="2.4" transform={`rotate(-20 ${x} ${y})`} fill={c} stroke={INK} strokeWidth=".9" />
    <L d={`M${x + 2.8} ${y - 0.8}L${x + 2.8} ${y - 12}Q${x + 7} ${y - 10} ${x + 7} ${y - 6}`} w={1.6} />
  </g>
)
const Fl = ({ x, y, r, c, cc = yellow, lw = 1.3, n = 5, a0 = -1.57 }: { x: number; y: number; r: number; c: C3; cc?: C3; lw?: number; n?: number; a0?: number }) => (
  <g>
    {Array.from({ length: n }, (_, i) => <S key={i} d={sm(petal(x, y, r, a0 + (i * Math.PI * 2) / n))} c={c} lw={lw} />)}
    <S d={ov(x, y, r * 0.3, r * 0.3)} c={cc} lw={lw * 0.8} />
  </g>
)

function Face({ x, y, s = 1, m = 'smile' }: { x: number; y: number; s?: number; m?: Mood }) {
  const e = 4.3 * s, lw = Math.max(1.1, 1.05 * s)
  const mouth =
    m === 'big' ? <path d={`M${x - 3.6 * s} ${y + 3.6 * s}Q${x} ${y + 4.6 * s} ${x + 3.6 * s} ${y + 3.6 * s}Q${x + 0.4 * s} ${y + 10 * s} ${x - 3.6 * s} ${y + 3.6 * s}Z`} fill="#c4574f" stroke={INK} strokeWidth={lw * 0.9} strokeLinejoin="round" />
    : m === 'o' ? <ellipse cx={x} cy={y + 5.4 * s} rx={1.9 * s} ry={2.3 * s} fill="#b04d47" stroke={INK} strokeWidth={lw * 0.8} />
    : m === 'smile' ? <L d={`M${x - 2.8 * s} ${y + 3.8 * s}Q${x} ${y + 6.6 * s} ${x + 2.8 * s} ${y + 3.8 * s}`} w={lw} />
    : <L d={`M${x - 2.8 * s} ${y + 6.2 * s}Q${x} ${y + 3.6 * s} ${x + 2.8 * s} ${y + 6.2 * s}`} w={lw} />
  const brow = (sg: number) =>
    m === 'angry' ? <L d={`M${x + sg * (e + 2.8 * s)} ${y - 4.4 * s}L${x + sg * (e - 2.2 * s)} ${y - 2.4 * s}`} w={lw * 1.4} c={DK} />
    : m === 'sad' ? <L d={`M${x + sg * (e + 2.6 * s)} ${y - 2.6 * s}L${x + sg * (e - 2 * s)} ${y - 4.2 * s}`} w={lw * 1.2} c={DK} />
    : null
  return (
    <g>
      <Ck x={x - e - 1.4 * s} y={y + 3 * s} r={2.3 * s} />
      <Ck x={x + e + 1.4 * s} y={y + 3 * s} r={2.3 * s} />
      <Ey x={x - e} y={y} r={1.55 * s} />
      <Ey x={x + e} y={y} r={1.55 * s} />
      {brow(-1)}{brow(1)}
      {mouth}
    </g>
  )
}

// ---------- hair (unit shapes, head radius 1) ----------
const U = (x: number, y: number, r: number, p: Pt[]): Pt[] => p.map(([a, b]) => [x + a * r, y + b * r])
const FRINGE: Pt[] = [[-1.06, 0.05], [-1.0, -0.55], [-0.58, -1.0], [0.1, -1.12], [0.78, -0.86], [1.06, -0.2], [1.06, 0.1], [0.84, -0.3], [0.5, -0.5], [0.05, -0.55], [-0.45, -0.4], [-0.82, -0.12]]
const LONG: Pt[] = [[-1.06, -0.15], [-0.95, -0.85], [0, -1.16], [0.95, -0.85], [1.06, -0.15], [1.16, 0.9], [1.0, 1.45], [0.45, 1.35], [-0.45, 1.35], [-1.0, 1.45], [-1.16, 0.9]]
const PIG: Pt[] = [[-0.92, -0.35], [-1.5, -0.3], [-1.72, 0.3], [-1.45, 0.85], [-1.0, 0.35]]
const PONY: Pt[] = [[0.7, -0.8], [1.3, -0.95], [1.7, -0.3], [1.6, 0.6], [1.3, 1.15], [1.2, 0.3], [0.95, -0.2]]
const BALD: Pt[] = [[-1.06, 0.2], [-1.06, -0.35], [-0.86, -0.62], [-0.7, -0.3], [-0.8, 0.25]]
const FLOW: Pt[] = [[-1.1, -0.2], [-0.95, -0.9], [0, -1.2], [0.95, -0.9], [1.1, -0.2], [1.4, 0.5], [1.55, 1.2], [1.3, 1.6], [-1.3, 1.6], [-1.55, 1.2], [-1.4, 0.5]]
const mxu = (p: Pt[]): Pt[] => p.map(([a, b]) => [-a, b])

function HairB({ s, x, y, r, c }: { s: HS; x: number; y: number; r: number; c: C3 }) {
  if (s === 'long') return <S d={sm(U(x, y, r, LONG))} c={c} />
  if (s === 'flow') return <S d={sm(U(x, y, r, FLOW))} c={c} />
  if (s === 'pig') return <g><S d={sm(U(x, y, r, PIG))} c={c} /><S d={sm(U(x, y, r, mxu(PIG)))} c={c} /></g>
  if (s === 'pony') return <S d={sm(U(x, y, r, PONY))} c={c} />
  if (s === 'curly') return <S d={sm(sc(x, y - 0.12 * r, r * 1.06, 9, r * 0.24))} c={c} />
  if (s === 'bun') return <S d={ov(x, y - 1.08 * r, 0.5 * r, 0.42 * r)} c={c} />
  return null
}
function HairF({ s, x, y, r, c }: { s: HS; x: number; y: number; r: number; c: C3 }) {
  if (s === 'bald') return <g><S d={sm(U(x, y, r, BALD))} c={c} lw={1.3} /><S d={sm(U(x, y, r, mxu(BALD)))} c={c} lw={1.3} /></g>
  if (s === 'baby') return <L d={`M${x - 0.1 * r} ${y - 0.98 * r}Q${x - 0.05 * r} ${y - 1.3 * r} ${x + 0.22 * r} ${y - 1.22 * r}Q${x + 0.3 * r} ${y - 1.05 * r} ${x + 0.08 * r} ${y - 1.08 * r}`} w={1.6} c={c[1]} />
  if (s === 'curly') return <S d={sm(sc(x, y - 0.72 * r, r * 0.62, 5, r * 0.14, 0.55))} c={c} lw={1.3} />
  return <S d={sm(U(x, y, r, FRINGE))} c={c} lw={1.5} />
}

/** head-and-shoulders portrait */
function Bust({ sk, hc, hs, top, m = 'smile', bg, beard, must, glasses, collar, children }: {
  sk: C3; hc: C3; hs: HS; top: C3; m?: Mood; bg?: C3; beard?: boolean; must?: boolean; glasses?: boolean; collar?: boolean; children?: ReactNode
}) {
  const x = 50, y = 42, r = 18
  return (
    <g>
      {bg && <F d={ov(50, 52, 42, 40)} c={bg[2]} o={0.5} />}
      <HairB s={hs} x={x} y={y} r={r} c={hc} />
      <S d={sm([[14, 106], [16, 84], [28, 72], [42, 67], [58, 67], [72, 72], [84, 84], [86, 106]])} c={top} />
      {collar && <g><S d={pg([[40, 66], [50, 74], [44, 80]], 1.5)} c={white} lw={1.4} /><S d={pg([[60, 66], [50, 74], [56, 80]], 1.5)} c={white} lw={1.4} /></g>}
      <S d={rr(44, 54, 12, 15, 4)} c={sk} lw={1.4} />
      <S d={ov(x - r * 1.02, y + 3, 3.6, 5)} c={sk} lw={1.4} />
      <S d={ov(x + r * 1.02, y + 3, 3.6, 5)} c={sk} lw={1.4} />
      <S d={ov(x, y, r, r * 1.05)} c={sk} />
      {beard && <S d={sm([[33, 44], [35, 56], [43, 62.5], [50, 64], [57, 62.5], [65, 56], [67, 44], [60, 52], [50, 54.5], [40, 52]])} c={hc} lw={1.4} />}
      <HairF s={hs} x={x} y={y} r={r} c={hc} />
      <Face x={x} y={y + 3} s={1.7} m={m} />
      {must && <S d={sm([[50, 50.5], [56, 48.5], [62, 51.5], [56, 53], [50, 52.5], [44, 53], [38, 51.5], [44, 48.5]])} c={hc} lw={1.2} />}
      {glasses && (
        <g>
          <T d={ov(42.7, 45, 5.6, 5)} c={dbrown[0]} w={1.4} />
          <T d={ov(57.3, 45, 5.6, 5)} c={dbrown[0]} w={1.4} />
          <L d="M48.3 44.4 Q50 43.2 51.7 44.4" w={1.6} />
        </g>
      )}
      {children}
    </g>
  )
}

/** standing child; arms/legs are point lists from shoulder/hip */
function Kid({ sk, hc, hs, top, bot, aL = [[41, 45], [36, 54], [34, 62]], aR = [[59, 45], [64, 54], [66, 62]], lL = [[46, 61], [45, 73], [44, 85]], lR = [[54, 61], [55, 73], [56, 85]], m = 'smile', skirt, y = 0, children }: {
  sk: C3; hc: C3; hs: HS; top: C3; bot: C3; aL?: Pt[]; aR?: Pt[]; lL?: Pt[]; lR?: Pt[]; m?: Mood; skirt?: boolean; y?: number; children?: ReactNode
}) {
  const hx = 50, hy = 27, r = 11
  const fL = lL[lL.length - 1], fR = lR[lR.length - 1], hL = aL[aL.length - 1], hR = aR[aR.length - 1]
  return (
    <g transform={y ? `translate(0 ${y})` : undefined}>
      <T d={sm(lL, false)} c={skirt ? sk[0] : bot[0]} w={skirt ? 4.6 : 6} />
      <T d={sm(lR, false)} c={skirt ? sk[0] : bot[0]} w={skirt ? 4.6 : 6} />
      <S d={ov(fL[0] - 1.5, fL[1] + 1.4, 4.2, 2.5)} c={dark} lw={1.3} />
      <S d={ov(fR[0] + 1.5, fR[1] + 1.4, 4.2, 2.5)} c={dark} lw={1.3} />
      <HairB s={hs} x={hx} y={hy} r={r} c={hc} />
      <S d={rr(46.5, 34, 7, 8, 2)} c={sk} lw={1.3} />
      <S d={pg([[40, 40], [60, 40], [63, 63], [37, 63]], 5)} c={top} />
      {skirt ? <S d={pg([[38, 56], [62, 56], [69, 71], [31, 71]], 4)} c={bot} /> : <S d={pg([[37, 58], [63, 58], [63.5, 66], [36.5, 66]], 3)} c={bot} />}
      <T d={sm(aL, false)} c={top[0]} w={5} />
      <T d={sm(aR, false)} c={top[0]} w={5} />
      <S d={ov(hL[0], hL[1], 2.9, 2.9)} c={sk} lw={1.3} />
      <S d={ov(hR[0], hR[1], 2.9, 2.9)} c={sk} lw={1.3} />
      <S d={ov(hx - r * 1.02, hy + 1.5, 2.3, 3)} c={sk} lw={1.2} />
      <S d={ov(hx + r * 1.02, hy + 1.5, 2.3, 3)} c={sk} lw={1.2} />
      <S d={ov(hx, hy, r, r * 1.04)} c={sk} />
      <HairF s={hs} x={hx} y={hy} r={r} c={hc} />
      <Face x={hx} y={hy + 1.5} s={0.95} m={m} />
      {children}
    </g>
  )
}

// ---------- animals reused in scenes ----------
function Cat({ c = orange }: { c?: C3 }) {
  return (
    <g>
      <T d="M62 80C78 83 85 70 78 60" c={c[0]} w={5} />
      <S d={sm([[50, 47], [61, 52], [67, 66], [66, 80], [58, 86], [42, 86], [34, 80], [33, 66], [39, 52]])} c={c} />
      <S d={sm([[50, 60], [56, 68], [55, 81], [45, 81], [44, 68]])} c={cream} lw={0} />
      <S d={sm([[35, 37], [33, 20], [47, 29]])} c={c} />
      <S d={sm(mx([[35, 37], [33, 20], [47, 29]]))} c={c} />
      <F d={sm([[37, 32], [36, 24], [43, 29]])} c={pink[0]} />
      <F d={sm(mx([[37, 32], [36, 24], [43, 29]]))} c={pink[0]} />
      <S d={ov(50, 40, 17, 14)} c={c} />
      <L d="M46 27.5L47 31.5M50 27L50 31.5M54 27.5L53 31.5" w={1.6} c={c[1]} />
      <Ck x={39} y={44} /><Ck x={61} y={44} />
      <Ey x={43.5} y={39} r={2} /><Ey x={56.5} y={39} r={2} />
      <F d={sm([[48, 43.5], [52, 43.5], [50, 46]])} c={pink[1]} />
      <L d="M46.5 47.5Q48.5 49.5 50 47M50 47Q51.5 49.5 53.5 47.5" w={1.3} />
      <L d="M39 45L30 43.5M39 47.5L30 49M61 45L70 43.5M61 47.5L70 49" w={1} o={0.7} />
      <S d={ov(44, 85, 5, 3.2)} c={c} lw={1.4} />
      <S d={ov(56, 85, 5, 3.2)} c={c} lw={1.4} />
    </g>
  )
}
function Dog() {
  const ear: Pt[] = [[38, 29], [30, 32], [26, 47], [30, 56], [36, 50], [39, 38]]
  return (
    <g>
      <T d="M63 74C73 70 78 60 75 50" c={tan[0]} w={5} />
      <S d={sm([[50, 48], [62, 54], [67, 68], [65, 82], [56, 86], [44, 86], [35, 82], [33, 68], [38, 54]])} c={tan} />
      <S d={sm([[50, 54], [57, 62], [55, 76], [45, 76], [43, 62]])} c={cream} lw={0} />
      <T d="M38 52Q50 59 62 52" c={red[0]} w={2.6} />
      <S d={ov(50, 57.5, 2.4, 2.4)} c={gold} lw={1} />
      <S d={ov(50, 39, 16, 14)} c={tan} />
      <F d={ov(56.5, 36.5, 5.5, 5)} c={brown[0]} o={0.8} />
      <S d={sm(ear)} c={dbrown} />
      <S d={sm(mx(ear))} c={dbrown} />
      <S d={ov(50, 46.5, 8, 6)} c={cream} lw={1.3} />
      <F d={ov(50, 43.8, 3.3, 2.4)} c={DK} />
      <Ey x={43.5} y={37.5} r={2} /><Ey x={56.5} y={37.5} r={2} />
      <F d={sm([[48.5, 49.5], [51.5, 49.5], [51.2, 53.5], [48.8, 53.5]])} c={pink[0]} />
      <L d="M50 46.2L50 48.6M46.5 48.4Q48.5 50.6 50 48.6Q51.5 50.6 53.5 48.4" w={1.3} />
      <S d={ov(43.5, 85, 5.5, 3.4)} c={tan} lw={1.4} />
      <S d={ov(56.5, 85, 5.5, 3.4)} c={tan} lw={1.4} />
    </g>
  )
}
function Crown({ sparkle }: { sparkle?: boolean }) {
  return (
    <g>
      <Sh y={82} rx={32} />
      <S d={pg([[18, 40], [33, 56], [50, 30], [67, 56], [82, 40], [78, 78], [22, 78]], 3)} c={gold} />
      <S d={rr(21, 64, 58, 13, 3)} c={gold} />
      <S d={ov(18, 38, 3.8, 3.8)} c={gold} lw={1.3} />
      <S d={ov(50, 27, 4.4, 4.4)} c={gold} lw={1.3} />
      <S d={ov(82, 38, 3.8, 3.8)} c={gold} lw={1.3} />
      <S d={ov(34, 70.5, 3.8, 3.4)} c={red} lw={1.2} />
      <S d={ov(50, 70.5, 4.6, 3.8)} c={sky} lw={1.2} />
      <S d={ov(66, 70.5, 3.8, 3.4)} c={red} lw={1.2} />
      <S d={egg(50, 50, 3.5, 5)} c={purple} lw={1.2} />
      <Hi x={30} y={60} rx={2} ry={7} r={10} />
      {sparkle && <g><St x={12} y={22} r={5} /><St x={88} y={20} r={4} /><St x={86} y={60} r={3.5} /><St x={22} y={86} r={3} /></g>}
    </g>
  )
}

export const PICS_A: Record<string, PicFn> = {
  alligator: () => (
    <g>
      <Sh y={75} rx={42} />
      <T d="M40 63L36 73" c={green[0]} w={5} /><T d="M48 64L50 73" c={green[0]} w={5} />
      <T d="M68 61L66 71" c={green[0]} w={5} /><T d="M75 60L78 69" c={green[0]} w={5} />
      <S d={sm([[8, 57], [11, 51], [22, 49], [29, 42], [37, 43], [45, 46], [60, 45], [74, 48], [86, 53], [96, 61], [84, 60.5], [70, 62], [54, 66], [38, 66], [24, 64], [11, 62]])} c={green} />
      <F d={ov(49, 46, 3, 1.8)} c={green[1]} /><F d={ov(57, 45.6, 3, 1.8)} c={green[1]} />
      <F d={ov(65, 46.4, 3, 1.8)} c={green[1]} /><F d={ov(73, 48.6, 2.6, 1.6)} c={green[1]} />
      <path d="M13 58L15 61L17 58.3L19 61.2L21 58.5L23 61.2L25 58.3" fill="#fff" stroke={INK} strokeWidth=".8" strokeLinejoin="round" />
      <L d="M10 57.5Q20 59 28 56.5" w={1.6} />
      <S d={ov(31, 44, 4.4, 4.4)} c={white} lw={1.4} />
      <Ey x={32} y={44.6} r={1.8} />
      <circle cx="11.5" cy="53" r=".9" fill={DK} />
      <Ck x={36} y={53} />
      <L d="M30 63Q52 67.5 78 60" c={green[1]} o={0.5} />
    </g>
  ),
  angry: () => (
    <g>
      <Bust sk={skin[1]} hc={hBrn} hs="short" top={red} m="angry" bg={red}>
        <F d={ov(50, 47, 14, 9)} c="#e05a4a" o={0.2} />
        <S d={sm(sc(16, 22, 5.5, 4, 2.2))} c={white} lw={1.2} />
        <S d={sm(sc(84, 22, 5.5, 4, 2.2))} c={white} lw={1.2} />
        <L d="M24 30L28 27M76 30L72 27" w={1.6} />
      </Bust>
    </g>
  ),
  ant: () => (
    <g>
      <Sh y={80} rx={34} />
      <L d="M42 55Q34 60 30 68M46 58Q44 66 40 76M50 57Q56 64 58 74" w={2} c={DK} o={0.55} />
      <L d="M44 58Q36 64 33 78M47 60Q48 68 47 79M50 58Q58 66 63 78" w={2.4} c={DK} />
      <L d="M25 43Q20 32 12 30M29 42Q29 30 23 23" w={1.8} c={DK} />
      <S d={ov(12, 30, 2.2, 2.2)} c={dark} lw={1} /><S d={ov(23, 23, 2.2, 2.2)} c={dark} lw={1} />
      <S d={ov(68, 54, 16, 12)} c={['#8c4a34', '#5e2f20', '#c07a5c']} />
      <S d={ov(47, 55, 8, 6.5)} c={['#8c4a34', '#5e2f20', '#c07a5c']} />
      <S d={ov(29, 50, 11, 10)} c={['#8c4a34', '#5e2f20', '#c07a5c']} />
      <EyW x={25} y={48} r={1.6} /><EyW x={32.5} y={48} r={1.6} />
      <L d="M25.5 55Q29 57.5 32.5 55" w={1.3} />
      <Hi x={63} y={48} rx={5} ry={2.4} />
    </g>
  ),
  apple: () => (
    <g>
      <Sh y={86} rx={28} />
      <S d={sm([[50, 33], [60, 27], [72, 32], [78, 48], [74, 67], [62, 81], [50, 79], [38, 81], [26, 67], [22, 48], [28, 32], [40, 27]])} c={red} />
      <T d="M50 33Q50 24 53 18" c={dbrown[0]} w={2.6} />
      <S d={lf(54, 25, 74, 18, 0.3)} c={leaf} lw={1.4} />
      <L d="M56 24Q64 21 72 18.6" w={1} c={leaf[1]} />
      <Hi x={34} y={44} rx={6} ry={3.4} r={-55} />
    </g>
  ),
  arm: () => (
    <g>
      <Sh y={86} rx={32} />
      <S d={ov(44, 58, 13, 9)} c={skin[1]} />
      <T d="M18 68C34 70 50 71 60 67" c={skin[1][0]} w={15} />
      <T d="M60 67C65 54 65 42 63 32" c={skin[1][0]} w={13} />
      <F d={ov(44, 59, 11, 6)} c={skin[1][0]} />
      <S d={pg([[6, 54], [26, 55], [27, 82], [6, 83]], 6)} c={sky} />
      <S d={ov(63, 26, 10, 9)} c={skin[1]} />
      <L d="M55 23Q59 21 64 23M55 27Q59 25 64 27M55 31Q59 29 63 31" w={1.2} />
      <Hi x={42} y={54} rx={4} ry={1.8} r={-10} />
      <St x={36} y={42} r={4} /><St x={50} y={38} r={3} />
    </g>
  ),
  astronaut: () => (
    <g>
      <St x={14} y={18} r={3.5} /><St x={86} y={26} r={3} /><St x={84} y={78} r={2.6} />
      <Sh y={91} rx={24} />
      <S d={rr(32, 42, 36, 30, 6)} c={grey} />
      <T d="M44 72L42 85" c={white[0]} w={9} /><T d="M56 72L58 85" c={white[0]} w={9} />
      <S d={ov(41, 87, 6, 3.5)} c={grey} lw={1.4} /><S d={ov(59, 87, 6, 3.5)} c={grey} lw={1.4} />
      <S d={pg([[36, 44], [64, 44], [66, 75], [34, 75]], 7)} c={white} />
      <T d="M37 49Q28 56 26 66" c={white[0]} w={8} />
      <T d="M63 49Q72 54 75 45" c={white[0]} w={8} />
      <S d={ov(26, 68, 4.4, 4.4)} c={grey} lw={1.3} /><S d={ov(76, 42, 4.4, 4.4)} c={grey} lw={1.3} />
      <S d={rr(43, 52, 14, 10, 2)} c={sky} lw={1.2} />
      <circle cx="46.5" cy="57" r="1.6" fill={red[0]} /><circle cx="53.5" cy="57" r="1.6" fill={gold[0]} />
      <S d={ov(50, 30, 16.5, 15.5)} c={white} />
      <S d={ov(50, 31, 11.5, 10)} c={skin[1]} lw={1.4} />
      <Face x={50} y={30} s={0.75} m="big" />
      <F d={ov(50, 31, 11.5, 10)} c={sky[0]} o={0.15} />
      <Hi x={44} y={25} rx={3.5} ry={1.8} />
    </g>
  ),
  at: () => (
    <g>
      <Sh y={88} rx={42} />
      <F d={rr(6, 84, 88, 5, 2.5)} c={tan[0]} o={0.6} />
      <S d={pg([[52, 86], [52, 22], [58, 13], [82, 13], [88, 22], [88, 86]], 4)} c={dbrown} />
      <S d={pg([[56, 86], [56, 24], [61, 18], [79, 18], [84, 24], [84, 86]], 3)} c={brown} />
      <L d="M61 28L79 28L79 48L61 48ZM61 56L79 56L79 78L61 78Z" w={1.3} c={brown[1]} />
      <S d={ov(61.5, 63, 2.4, 2.4)} c={gold} lw={1.1} />
      <g transform="translate(-4 27) scale(.68)"><Cat /></g>
    </g>
  ),
  baby: () => (
    <Bust sk={skin[0]} hc={hBlond} hs="baby" top={yellow} m="o" bg={yellow}>
      <S d={sm([[38, 68], [50, 72], [62, 68], [60, 84], [50, 88], [40, 84]])} c={white} lw={1.4} />
      <S d={heart(50, 79, 4.5)} c={pink} lw={1} />
      <S d={ov(50, 52.5, 5, 3.2)} c={sky} lw={1.2} />
      <S d={ov(50, 52.5, 1.8, 1.8)} c={pink} lw={0.9} />
    </Bust>
  ),
  bag: () => (
    <g>
      <Sh y={88} rx={30} />
      <T d="M40 30Q40 16 50 16Q60 16 60 30" c={red[1]} w={3.5} />
      <S d={pg([[24, 30], [76, 30], [80, 84], [20, 84]], 10)} c={red} />
      <S d={pg([[33, 58], [67, 58], [68, 80], [32, 80]], 6)} c={red} />
      <L d="M36 65L64 65" w={1.4} dash="2 2" />
      <S d={pg([[26, 30], [74, 30], [74, 48], [50, 54], [26, 48]], 8)} c={['#c24f3a', '#8f3424', '#e88d76']} />
      <S d={rr(45.5, 48, 9, 8, 1.6)} c={gold} lw={1.3} />
      <Hi x={30} y={38} rx={5} ry={2.2} r={-20} />
    </g>
  ),
  ball: () => (
    <g>
      <Sh y={87} rx={26} />
      <S d={ov(50, 52, 30, 30)} c={red} />
      <S d={sm([[34, 26], [44, 40], [45, 62], [34, 78], [24, 66], [21, 52], [24, 38]])} c={yellow} lw={0} />
      <S d={sm(mx([[34, 26], [44, 40], [45, 62], [34, 78], [24, 66], [21, 52], [24, 38]]))} c={sky} lw={0} />
      <F d={sm([[50, 23], [55, 38], [56, 52], [55, 66], [50, 81], [45, 66], [44, 52], [45, 38]])} c={white[0]} />
      <L d={ov(50, 52, 30, 30)} w={1.9} />
      <L d="M34 26Q46 52 34 78M66 26Q54 52 66 78" w={1.3} />
      <S d={ov(50, 23.5, 4, 2.4)} c={white} lw={1.1} />
      <Hi x={36} y={36} rx={6} ry={3.4} r={-45} />
    </g>
  ),
  banana: () => (
    <g>
      <Sh y={86} rx={32} />
      <S d={sm([[23, 25], [29, 23], [31, 32], [35, 49], [46, 62], [63, 68], [81, 63], [89, 65], [82, 75], [62, 81], [41, 77], [27, 64], [20, 46], [21, 31]])} c={yellow} />
      <F d={ov(26, 23.5, 3, 2.2)} c={dbrown[0]} />
      <F d={ov(87, 66.5, 2.6, 2)} c={dbrown[0]} />
      <L d="M26 33Q28 56 46 69Q62 76 82 70" w={1.3} c={yellow[1]} />
      <Hi x={30} y={44} rx={6} ry={2} r={70} />
    </g>
  ),
  bat: () => {
    const wing: Pt[] = [[44, 48], [34, 37], [21, 33], [9, 40], [8, 53], [14, 50], [20, 57], [26, 52], [32, 61], [38, 55], [45, 60]]
    return (
      <g>
        <F d={ov(70, 28, 18, 18)} c={cream[0]} o={0.8} />
        <Sh y={88} rx={20} />
        <S d={sm(wing)} c={purple} />
        <S d={sm(mx(wing))} c={purple} />
        <L d="M41 46L22 36M38 48L14 48M40 50L28 56M59 46L78 36M62 48L86 48M60 50L72 56" w={1} c={purple[1]} />
        <S d={ov(50, 57, 9, 11)} c={purple} />
        <S d={sm([[41.5, 35], [38, 21], [47.5, 31]])} c={purple} />
        <S d={sm(mx([[41.5, 35], [38, 21], [47.5, 31]]))} c={purple} />
        <F d={sm([[42, 31], [40, 25], [45, 30]])} c={pink[0]} />
        <F d={sm(mx([[42, 31], [40, 25], [45, 30]]))} c={pink[0]} />
        <S d={ov(50, 40, 11, 9.5)} c={purple} />
        <EyW x={45.5} y={39} r={1.6} /><EyW x={54.5} y={39} r={1.6} />
        <path d="M47.5 44.6L48.6 47.4L49.4 44.8M50.6 44.8L51.4 47.4L52.5 44.6" fill="#fff" stroke={INK} strokeWidth=".7" />
        <L d="M46.5 44.4Q50 46 53.5 44.4" w={1.2} />
        <Ck x={42} y={43.5} r={2} /><Ck x={58} y={43.5} r={2} />
        <L d="M47 67L46 71M53 67L54 71" w={1.6} />
      </g>
    )
  },
  bath: () => (
    <g>
      <Sh y={89} rx={38} />
      <S d={ov(26, 84, 4, 3)} c={gold} lw={1.3} /><S d={ov(74, 84, 4, 3)} c={gold} lw={1.3} />
      <T d="M86 48L86 36Q86 31 80 31L77 33" c={grey[0]} w={3.5} />
      <S d={ov(22, 45, 7, 6.5)} c={white} lw={1.2} /><S d={ov(33, 39, 8, 7.5)} c={white} lw={1.2} />
      <S d={ov(46, 41, 9, 8)} c={white} lw={1.2} /><S d={ov(60, 39, 8, 7.5)} c={white} lw={1.2} />
      <S d={ov(73, 43, 7.5, 7)} c={white} lw={1.2} />
      <S d={ov(62, 33, 5.5, 4)} c={yellow} lw={1.2} /><S d={ov(57.5, 28.5, 3.6, 3.6)} c={yellow} lw={1.2} />
      <F d={sm([[54.5, 28.5], [51, 29.5], [54.5, 30.5]])} c={orange[0]} />
      <circle cx="57" cy="27.8" r=".8" fill={DK} />
      <S d={pg([[12, 48], [88, 48], [84, 72], [72, 82], [28, 82], [16, 72]], 6)} c={sky} />
      <S d={rr(9, 45, 82, 7, 3.5)} c={white} />
      <L d={ov(22, 22, 3, 3)} w={1.1} c={sky[1]} /><L d={ov(30, 14, 2.2, 2.2)} w={1.1} c={sky[1]} /><L d={ov(78, 18, 2.6, 2.6)} w={1.1} c={sky[1]} />
      <Hi x={26} y={62} rx={2} ry={8} r={10} />
    </g>
  ),
  bear: () => (
    <g>
      <Sh />
      <S d={ov(34.5, 25, 7, 7)} c={brown} /><S d={ov(65.5, 25, 7, 7)} c={brown} />
      <F d={ov(34.5, 25.5, 3.6, 3.6)} c={tan[0]} /><F d={ov(65.5, 25.5, 3.6, 3.6)} c={tan[0]} />
      <S d={sm([[50, 48], [64, 54], [70, 70], [66, 84], [50, 88], [34, 84], [30, 70], [36, 54]])} c={brown} />
      <S d={ov(50, 70, 10, 12)} c={tan} lw={0} />
      <T d="M37 58Q30 66 37 73" c={brown[0]} w={7} /><T d="M63 58Q70 66 63 73" c={brown[0]} w={7} />
      <S d={ov(50, 38, 17, 15)} c={brown} />
      <S d={ov(50, 44, 7.5, 6)} c={tan} lw={1.4} />
      <F d={ov(50, 41.5, 3.2, 2.3)} c={DK} />
      <L d="M50 43.5L50 46M46.5 46Q50 49 53.5 46" w={1.3} />
      <Ey x={43} y={36} r={2} /><Ey x={57} y={36} r={2} />
      <Ck x={39} y={42} /><Ck x={61} y={42} />
      <S d={ov(39, 86, 7, 4.5)} c={brown} lw={1.4} /><S d={ov(61, 86, 7, 4.5)} c={brown} lw={1.4} />
      <F d={ov(39, 86, 3.5, 2.4)} c={tan[0]} /><F d={ov(61, 86, 3.5, 2.4)} c={tan[0]} />
    </g>
  ),
  bed: () => (
    <g>
      <Sh y={88} rx={42} />
      <S d={rr(15, 74, 5, 13, 1.5)} c={dbrown} lw={1.3} /><S d={rr(81, 74, 5, 13, 1.5)} c={dbrown} lw={1.3} />
      <S d={pg([[9, 86], [9, 34], [16, 28], [23, 34], [23, 86]], 5)} c={brown} />
      <S d={pg([[79, 82], [79, 54], [84, 50], [89, 54], [89, 82]], 4)} c={brown} />
      <S d={rr(20, 60, 62, 16, 4)} c={white} />
      <S d={ov(33, 55, 11, 6)} c={white} />
      <S d={pg([[40, 53], [80, 53], [83, 77], [37, 77]], 5)} c={sky} />
      <L d="M40 62L82 62" w={1.2} c={sky[1]} />
      <F d={ov(52, 69, 2, 2)} c={white[0]} /><F d={ov(62, 70, 2, 2)} c={white[0]} /><F d={ov(72, 69, 2, 2)} c={white[0]} />
    </g>
  ),
  bird: () => (
    <g>
      <T d="M8 72Q40 67 92 73" c={dbrown[0]} w={4} />
      <S d={lf(20, 70, 12, 60, 0.35)} c={leaf} lw={1.2} />
      <S d={lf(80, 72, 90, 62, 0.35)} c={leaf} lw={1.2} />
      <S d={sm([[32, 56], [12, 47], [15, 57], [30, 63]])} c={navy} />
      <L d="M46 68L44 72.5M53 68L53 72.5" w={1.6} />
      <S d={ov(46, 56, 18, 13)} c={sky} />
      <S d={ov(51, 61, 9, 5.5)} c={cream} lw={0} />
      <S d={ov(63, 40, 10.5, 10)} c={sky} />
      <S d={sm([[32, 52], [48, 47], [57, 54], [44, 61]])} c={navy} />
      <S d={sm([[72, 37.5], [82, 41], [72, 44.5]])} c={orange} lw={1.2} />
      <Ey x={66} y={38.5} r={1.9} />
      <Ck x={67} y={44.5} />
    </g>
  ),
  'blue-scarf': () => (
    <g>
      <Sh y={86} rx={26} />
      <S d={pg([[40, 46], [52, 46], [50, 80], [37, 78]], 3)} c={sky} />
      <S d={pg([[54, 44], [66, 44], [71, 78], [58, 80]], 3)} c={sky} />
      <L d="M38.5 66L50.5 67M38 71.5L50.2 72.5M57 66L69.5 65M57.5 71.5L70 70.5" w={2.6} c={navy[0]} />
      <L d="M39 79L38 84M43 79.5L42.5 84.5M47 79.8L47 85M60 80L60.5 85M64 79.6L65 84.5M68 79L69.5 83.5" w={1.3} />
      <S d={sm([[22, 34], [36, 27], [64, 27], [78, 34], [77, 46], [62, 42], [38, 42], [23, 46]])} c={sky} />
      <L d="M25 37Q50 30 75 37M24 42Q50 35 76 42" w={2.2} c={navy[0]} o={0.8} />
      <S d={ov(52, 45, 7, 5.5)} c={sky} />
    </g>
  ),
  books: () => (
    <g>
      <Sh y={86} rx={38} />
      <S d={rr(19, 65, 64, 14, 3)} c={cream} lw={1.3} />
      <S d={rr(16, 68, 64, 14, 3)} c={red} />
      <L d="M24 68L24 82M72 68L72 82" w={1.4} c={gold[0]} />
      <S d={rr(25, 51, 58, 14, 3)} c={cream} lw={1.3} />
      <S d={rr(22, 54, 58, 14, 3)} c={sky} />
      <L d="M30 54L30 68M72 54L72 68" w={1.4} c={gold[0]} />
      <S d={rr(21, 37, 60, 14, 3)} c={cream} lw={1.3} />
      <S d={rr(18, 40, 60, 14, 3)} c={green} />
      <L d="M26 40L26 54M70 40L70 54" w={1.4} c={gold[0]} />
      <L d="M40 47L56 47M38 61L58 61M36 75L56 75" w={1.6} c={PAPER} o={0.8} />
      <T d="M60 40L60 30L62.5 33L65 30L65 40" c={purple[0]} w={1} />
    </g>
  ),
  bow: () => {
    const loop: Pt[] = [[50, 50], [36, 33], [20, 32], [15, 46], [22, 62], [36, 60]]
    return (
      <g>
        <Sh y={86} rx={28} />
        <S d={sm([[46, 54], [36, 82], [42, 80], [46, 85], [52, 56]])} c={pink} />
        <S d={sm(mx([[46, 54], [36, 82], [42, 80], [46, 85], [52, 56]]))} c={pink} />
        <S d={sm(loop)} c={pink} />
        <S d={sm(mx(loop))} c={pink} />
        <L d="M44 48Q32 40 22 42M56 48Q68 40 78 42" w={1.2} c={pink[1]} />
        <S d={ov(50, 51, 7, 8)} c={pink} />
        <Hi x={26} y={40} rx={4} ry={2} />
      </g>
    )
  },
  box: () => (
    <g>
      <Sh y={88} rx={36} />
      <S d={pg([[24, 44], [46, 36], [80, 42], [60, 50]], 2)} c={dbrown} lw={1.4} />
      <S d={pg([[24, 44], [60, 50], [60, 86], [24, 80]], 3)} c={tan} />
      <S d={pg([[60, 50], [80, 42], [80, 76], [60, 86]], 3)} c={brown} />
      <S d={pg([[24, 44], [12, 34], [46, 30], [46, 36]], 2)} c={tan} lw={1.5} />
      <S d={pg([[60, 50], [72, 62], [90, 52], [80, 42]], 2)} c={brown} lw={1.5} />
      <S d={pg([[46, 36], [54, 24], [86, 30], [80, 42]], 2)} c={tan} lw={1.5} />
      <L d="M38 66L48 67.6" w={1.3} o={0.7} />
      <Hi x={36} y={58} rx={6} ry={2} r={8} o={0.5} />
    </g>
  ),
  bread: () => {
    const bread: C3 = ['#d9995a', '#a96d38', '#f2c58f']
    return (
      <g>
        <Sh y={84} rx={38} />
        <S d={sm([[16, 66], [14, 52], [20, 40], [34, 32], [50, 30], [66, 32], [80, 40], [86, 52], [84, 66], [80, 78], [20, 78]])} c={bread} />
        <L d="M30 40Q36 48 33 57M47 35Q53 45 50 55M64 37Q70 46 67 55" w={2.2} c={bread[1]} />
        <L d="M31 41Q36 47 34 53M48 36Q52 44 50.6 51M65 38Q69 45 67.6 51" w={1} c={bread[2]} />
        <Hi x={30} y={36} rx={6} ry={2} r={-25} />
      </g>
    )
  },
  brother: () => (
    <Bust sk={skin[0]} hc={hBrn} hs="short" top={green} m="big" bg={green}>
      <L d="M20 84Q50 80 80 84M17 94Q50 90 83 94" w={2.6} c={PAPER} o={0.8} />
    </Bust>
  ),
  bug: () => (
    <g>
      <Sh y={88} rx={28} />
      <L d="M31 54L20 49M29 64L17 65M32 75L22 82M69 54L80 49M71 64L83 65M68 75L78 82" w={2.2} c={DK} />
      <L d="M44 28Q40 18 33 16M56 28Q60 18 67 16" w={1.6} c={DK} />
      <S d={ov(33, 16, 2.6, 2.6)} c={purple} lw={1} /><S d={ov(67, 16, 2.6, 2.6)} c={purple} lw={1} />
      <S d={ov(50, 63, 22, 22)} c={teal} />
      <L d="M50 44L50 84" w={1.6} />
      <F d={ov(41, 58, 4, 4)} c={teal[1]} /><F d={ov(60, 66, 4, 4)} c={teal[1]} />
      <F d={ov(42, 74, 3, 3)} c={teal[1]} /><F d={ov(59, 54, 3, 3)} c={teal[1]} />
      <S d={ov(50, 36, 13, 11)} c={navy} />
      <EyW x={45} y={35} r={1.8} /><EyW x={55} y={35} r={1.8} />
      <L d="M46 41Q50 44 54 41" w={1.3} c={PAPER} />
      <Hi x={40} y={52} rx={4.5} ry={2.2} />
    </g>
  ),
  bus: () => (
    <g>
      <Sh y={86} rx={44} />
      <S d={pg([[7, 34], [82, 33], [92, 46], [93, 74], [7, 74]], 7)} c={yellow} />
      <S d={rr(12, 39, 11, 13, 2)} c={sky} lw={1.4} /><S d={rr(26, 39, 11, 13, 2)} c={sky} lw={1.4} />
      <S d={rr(40, 39, 11, 13, 2)} c={sky} lw={1.4} />
      <S d={rr(55, 39, 11, 33, 2)} c={sky} lw={1.4} />
      <L d="M60.5 39L60.5 72" w={1.2} />
      <S d={pg([[71, 38], [82, 38], [89, 52], [71, 52]], 2)} c={sky} lw={1.4} />
      <F d={rr(7, 58, 48, 3.2, 1)} c={DK} o={0.55} /><F d={rr(66, 58, 27, 3.2, 1)} c={DK} o={0.55} />
      <S d={ov(90.5, 64, 2.2, 2.8)} c={cream} lw={1} />
      <S d={ov(24, 76, 8.5, 8.5)} c={dark} /><S d={ov(24, 76, 3.2, 3.2)} c={grey} lw={0} />
      <S d={ov(76, 76, 8.5, 8.5)} c={dark} /><S d={ov(76, 76, 3.2, 3.2)} c={grey} lw={0} />
      <Hi x={30} y={36} rx={10} ry={1.2} r={0} o={0.6} />
    </g>
  ),
  cake: () => (
    <g>
      <S d={ov(50, 82, 38, 6)} c={white} />
      <S d={pg([[20, 48], [80, 48], [80, 79], [20, 79]], 4)} c={pink} />
      <L d="M20 64Q50 67 80 64" w={3} c={cream[0]} />
      <S d={sm([[18, 48], [24, 41], [50, 39], [76, 41], [82, 48], [80, 56], [74, 53], [70, 60], [64, 53], [56, 58], [48, 53], [40, 60], [34, 53], [26, 58], [20, 54]])} c={cream} />
      <S d={rr(34, 24, 4, 16, 1)} c={sky} lw={1.2} /><S d={rr(48, 22, 4, 18, 1)} c={yellow} lw={1.2} /><S d={rr(62, 24, 4, 16, 1)} c={green} lw={1.2} />
      <F d={ov(36, 18, 6, 6)} c={gold[2]} o={0.6} /><F d={ov(50, 16, 6, 6)} c={gold[2]} o={0.6} /><F d={ov(64, 18, 6, 6)} c={gold[2]} o={0.6} />
      <S d={sm([[36, 13], [38.6, 19], [36, 22], [33.4, 19]])} c={orange} lw={1} />
      <S d={sm([[50, 11], [52.6, 17], [50, 20], [47.4, 17]])} c={orange} lw={1} />
      <S d={sm([[64, 13], [66.6, 19], [64, 22], [61.4, 19]])} c={orange} lw={1} />
      <L d="M28 72L31 70M42 73L45 71.5M58 72L61 73.5M70 71L73 72" w={1.8} c={red[0]} />
      <Hi x={30} y={44} rx={6} ry={1.6} r={-5} />
    </g>
  ),
  can: () => (
    <g>
      <Sh y={87} rx={24} />
      <S d={rr(30, 28, 40, 56, 4)} c={grey} />
      <L d="M30 34Q50 38 70 34M30 79Q50 83 70 79" w={1.3} c={grey[1]} />
      <S d={rr(29, 40, 42, 33, 2)} c={red} />
      <S d={ov(50, 56.5, 12, 10)} c={cream} lw={1.2} />
      <S d={ov(50, 57.5, 6.5, 5.5)} c={red} lw={1.2} />
      <F d={sm([[47, 52.5], [50, 50.5], [53, 52.5], [50, 53.6]])} c={leaf[0]} />
      <S d={ov(50, 28.5, 20, 5)} c={grey} lw={1.6} />
      <L d={ov(50, 28.5, 16, 3.4)} w={1} c={grey[1]} />
      <Hi x={36} y={50} rx={1.6} ry={8} r={0} o={0.6} />
    </g>
  ),
  cap: () => (
    <g>
      <Sh y={80} rx={36} />
      <S d={sm([[52, 62], [76, 57], [93, 61], [91, 68], [70, 71], [52, 68]])} c={navy} />
      <S d={sm([[18, 64], [19, 46], [31, 32], [50, 27], [66, 33], [75, 48], [75, 64], [46, 68]])} c={red} />
      <L d="M48 28.5Q45 48 43 66M33 32Q29 48 29 64" w={1.2} c={red[1]} />
      <F d={ov(49.5, 27.5, 3.5, 2)} c={red[1]} />
      <L d="M19 61Q46 67 75 62" w={1.4} />
      <St x={60} y={48} r={5} c={PAPER} />
      <Hi x={30} y={42} rx={5} ry={2.4} r={-50} />
    </g>
  ),
  car: () => (
    <g>
      <Sh y={85} rx={42} />
      <S d={pg([[7, 57], [13, 48], [30, 46], [38, 31], [66, 31], [77, 46], [90, 50], [93, 67], [7, 68]], 6)} c={red} />
      <S d={pg([[40.5, 35], [52, 35], [52, 46], [34, 46]], 3)} c={sky} lw={1.4} />
      <S d={pg([[56, 35], [64, 35], [72, 46], [56, 46]], 3)} c={sky} lw={1.4} />
      <L d="M53.5 48L53.5 66M44 52L48 52M58 52L62 52" w={1.4} />
      <S d={ov(89, 56, 2.6, 2.2)} c={cream} lw={1} /><S d={ov(9.5, 58, 1.8, 2.4)} c={orange} lw={1} />
      <S d={ov(27, 68, 8.5, 8.5)} c={dark} /><S d={ov(27, 68, 3.2, 3.2)} c={grey} lw={0} />
      <S d={ov(72, 68, 8.5, 8.5)} c={dark} /><S d={ov(72, 68, 3.2, 3.2)} c={grey} lw={0} />
      <Hi x={24} y={51} rx={7} ry={1.6} r={-6} />
    </g>
  ),
  carrot: () => (
    <g>
      <Sh y={84} rx={30} />
      <S d={lf(68, 32, 64, 10, 0.25)} c={leaf} lw={1.3} />
      <S d={lf(70, 33, 86, 16, 0.25)} c={leaf} lw={1.3} />
      <S d={lf(67, 34, 52, 16, 0.25)} c={green} lw={1.3} />
      <S d={sm([[58, 31], [68, 29], [77, 37], [75, 46], [52, 66], [24, 85], [20, 83], [39, 58]])} c={orange} />
      <L d="M57 43L63 49M47 54L52 59M37 65L41 69M62 36L67 40" w={1.4} c={orange[1]} />
      <Hi x={52} y={42} rx={8} ry={1.8} r={-50} />
    </g>
  ),
  cat: () => <g><Sh /><Cat /></g>,
  'cat-and-dog': () => (
    <g>
      <Sh rx={42} />
      <g transform="translate(-6 25) scale(.72)"><Cat /></g>
      <g transform="translate(30 18) scale(.8)"><Dog /></g>
    </g>
  ),
  'cat-on-mat': () => (
    <g>
      <Sh y={89} rx={44} />
      <S d={pg([[14, 74], [86, 74], [92, 88], [8, 88]], 3)} c={red} />
      <L d="M13 78L87 78M10.5 84L89.5 84" w={2.2} c={gold[0]} />
      <L d="M8 88L4 92M14 88L11 92.5M20 88L18 93M80 88L82 93M86 88L89 92.5M92 88L96 92" w={1.3} />
      <g transform="translate(11 13) scale(.78)"><Cat /></g>
    </g>
  ),
  chair: () => (
    <g>
      <Sh y={89} rx={32} />
      <T d="M33 66L34 80" c={brown[1]} w={4} /><T d="M67 66L66 80" c={brown[1]} w={4} />
      <T d="M30 60L30 19" c={brown[0]} w={5} /><T d="M70 60L70 19" c={brown[0]} w={5} />
      <T d="M42 24L42 56M50 24L50 56M58 24L58 56" c={brown[0]} w={3.5} />
      <S d={rr(25, 13, 50, 11, 5)} c={brown} />
      <S d={pg([[22, 56], [78, 56], [82, 66], [18, 66]], 4)} c={brown} />
      <S d={sm([[28, 57], [50, 53], [72, 57], [70, 61], [30, 61]])} c={red} lw={1.4} />
      <T d="M23 66L21 88" c={brown[0]} w={5} /><T d="M77 66L79 88" c={brown[0]} w={5} />
      <Hi x={34} y={17} rx={6} ry={1.6} r={0} />
    </g>
  ),
  cheese: () => (
    <g>
      <Sh y={84} rx={38} />
      <S d={pg([[14, 50], [86, 40], [86, 74], [14, 80]], 3)} c={yellow} />
      <S d={pg([[14, 50], [58, 25], [86, 40]], 3)} c={['#f6d77c', '#cfa847', '#fdedbf']} />
      <S d={ov(30, 63, 5, 4)} c={yellow} lw={1.1} /><S d={ov(51, 58, 4, 5)} c={yellow} lw={1.1} />
      <S d={ov(70, 63, 6, 4.5)} c={yellow} lw={1.1} /><S d={ov(43, 72, 3, 2.5)} c={yellow} lw={1.1} />
      <S d={ov(58, 35, 4, 2)} c={yellow} lw={1.1} />
      <Hi x={30} y={46} rx={7} ry={1.6} r={-28} />
    </g>
  ),
  clap: () => (
    <g>
      <Sh y={92} rx={22} />
      <Kid y={5} sk={skin[2]} hc={hBlk} hs="curly" top={orange} bot={navy} m="big" aL={[[41, 45], [33, 32], [47.5, 14]]} aR={[[59, 45], [67, 32], [52.5, 14]]} />
      <L d="M40 14L34 12M41 9L37 4M60 14L66 12M59 9L63 4M50 7L50 2" w={1.6} c={gold[1]} />
    </g>
  ),
  coat: () => {
    const coat: C3 = ['#b9673f', '#8c4528', '#e09a72']
    return (
      <g>
        <Sh y={89} rx={30} />
        <T d="M31 27Q20 48 22 72" c={coat[0]} w={10} /><T d="M69 27Q80 48 78 72" c={coat[0]} w={10} />
        <S d={ov(22, 74, 5.5, 3)} c={coat} lw={1.3} /><S d={ov(78, 74, 5.5, 3)} c={coat} lw={1.3} />
        <S d={pg([[32, 21], [68, 21], [74, 40], [77, 87], [23, 87], [26, 40]], 6)} c={coat} />
        <S d={sm([[36, 19], [50, 30], [64, 19], [63, 31], [50, 42], [37, 31]])} c={coat} lw={1.6} />
        <L d="M50 40L50 87" w={1.6} />
        <S d={ov(55, 48, 2.2, 2.2)} c={dark} lw={0} /><S d={ov(55, 58, 2.2, 2.2)} c={dark} lw={0} />
        <S d={ov(55, 68, 2.2, 2.2)} c={dark} lw={0} /><S d={ov(55, 78, 2.2, 2.2)} c={dark} lw={0} />
        <L d="M30 66L40 66M60 66L70 66" w={1.6} />
        <Hi x={34} y={46} rx={7} ry={2} r={70} o={0.5} />
      </g>
    )
  },
  cookie: () => (
    <g>
      <Sh y={85} rx={32} />
      <S d={sm([[50, 22], [59, 23], [61, 30], [68, 32], [73, 29], [78, 38], [80, 50], [78, 65], [68, 78], [50, 83], [32, 78], [22, 65], [20, 49], [26, 33], [37, 24]])} c={['#d7a263', '#a8743c', '#efca98']} />
      <F d={ov(37, 40, 3.4, 2.8)} c={dbrown[1]} /><F d={ov(54, 45, 3, 3.4)} c={dbrown[1]} />
      <F d={ov(43, 60, 3.6, 3)} c={dbrown[1]} /><F d={ov(64, 62, 3, 3)} c={dbrown[1]} />
      <F d={ov(31, 57, 2.6, 2.4)} c={dbrown[1]} /><F d={ov(53, 71, 3, 2.6)} c={dbrown[1]} />
      <F d={ov(68, 46, 2.4, 2.4)} c={dbrown[1]} />
      <F d={ov(80, 25, 1.8, 1.4)} c="#d7a263" /><F d={ov(85, 31, 1.4, 1.2)} c="#d7a263" />
      <Hi x={34} y={30} rx={5} ry={1.8} r={-35} o={0.55} />
    </g>
  ),
  cow: () => (
    <g>
      <Sh y={91} rx={26} />
      <S d={sm([[35, 25], [27, 13], [39, 20]])} c={cream} lw={1.3} />
      <S d={sm(mx([[35, 25], [27, 13], [39, 20]]))} c={cream} lw={1.3} />
      <S d={sm([[32, 33], [14, 30], [17, 40], [33, 40]])} c={white} />
      <S d={sm(mx([[32, 33], [14, 30], [17, 40], [33, 40]]))} c={white} />
      <F d={ov(21, 35.5, 4, 2)} c={pink[0]} /><F d={ov(79, 35.5, 4, 2)} c={pink[0]} />
      <S d={sm([[50, 19], [64, 23], [68, 40], [64, 62], [50, 66], [36, 62], [32, 40], [36, 23]])} c={white} />
      <F d={sm([[56, 21], [65, 26], [65, 39], [57, 36]])} c={dark[0]} />
      <F d={sm([[34, 44], [41, 48], [36, 56]])} c={dark[0]} />
      <S d={ov(50, 70, 17, 12)} c={pink} />
      <F d={ov(44, 70, 2.4, 3)} c={pink[1]} /><F d={ov(56, 70, 2.4, 3)} c={pink[1]} />
      <L d="M45 77Q50 80 55 77" w={1.3} />
      <Ey x={42} y={45} r={2.2} /><Ey x={58} y={45} r={2.2} />
      <S d={ov(50, 87, 4, 3.8)} c={gold} lw={1.2} />
    </g>
  ),
  crown: () => <Crown />,
  cup: () => (
    <g>
      <Sh y={87} rx={34} />
      <S d={ov(50, 79, 34, 7)} c={white} />
      <T d="M70 50Q84 49 82 60Q80 68 68 66" c={sky[0]} w={4} />
      <S d={sm([[24, 44], [76, 44], [73, 63], [62, 76], [38, 76], [27, 63]])} c={sky} />
      <S d={ov(50, 44, 26, 5.5)} c={white} lw={1.5} />
      <F d={ov(50, 44.6, 22, 3.8)} c="#a8744a" />
      <S d={heart(38, 59, 3.6)} c={white} lw={0.8} /><S d={heart(50, 62, 3.6)} c={white} lw={0.8} /><S d={heart(62, 59, 3.6)} c={white} lw={0.8} />
      <L d="M43 36Q39 30 43 24Q47 18 43 12M57 36Q53 30 57 24Q61 18 57 12" w={2.2} c={grey[0]} o={0.6} />
    </g>
  ),
  dad: () => (
    <Bust sk={skin[2]} hc={hBlk} hs="short" top={navy} beard collar bg={sky} />
  ),
  dance: () => (
    <g>
      <Sh y={90} rx={22} />
      <Kid sk={skin[1]} hc={hBrn} hs="pony" top={purple} bot={pink} skirt m="big"
        aL={[[41, 45], [32, 38], [25, 28]]} aR={[[59, 45], [67, 52], [73, 47]]}
        lL={[[46, 66], [45, 76], [44, 86]]} lR={[[54, 66], [62, 72], [66, 79]]} />
      <Nt x={16} y={58} /><Nt x={82} y={28} c={pink[0]} />
    </g>
  ),
  dirty: () => (
    <g>
      <S d={sm([[18, 86], [30, 81], [52, 82], [76, 80], [84, 87], [64, 92], [32, 92]])} c={dbrown} lw={1.3} />
      <Kid sk={skin[0]} hc={hRed} hs="short" top={sky} bot={tan} m="big" />
      <F d={ov(45, 49, 4, 3)} c={dbrown[0]} o={0.85} /><F d={ov(56, 56, 3, 2.4)} c={dbrown[0]} o={0.85} />
      <F d={ov(42, 64, 3, 2.5)} c={dbrown[0]} o={0.85} /><F d={ov(56, 73, 2.6, 3)} c={dbrown[0]} o={0.85} />
      <F d={ov(45, 24, 2.6, 2)} c={dbrown[0]} o={0.75} /><F d={ov(56, 33, 2.2, 1.6)} c={dbrown[0]} o={0.75} />
      <F d={ov(16, 76, 2.4, 2)} c={dbrown[0]} /><F d={ov(84, 74, 2, 1.8)} c={dbrown[0]} /><F d={ov(22, 68, 1.6, 1.4)} c={dbrown[0]} />
    </g>
  ),
  dog: () => <g><Sh /><Dog /></g>,
  doll: () => (
    <g>
      <Sh y={89} rx={28} />
      <T d="M44 72L38 85" c={pink[0]} w={6} /><T d="M56 72L62 85" c={pink[0]} w={6} />
      <S d={ov(37, 87, 4.5, 2.8)} c={dark} lw={1.2} /><S d={ov(63, 87, 4.5, 2.8)} c={dark} lw={1.2} />
      <T d="M39 54L28 66" c={cream[0]} w={5} /><T d="M61 54L72 66" c={cream[0]} w={5} />
      <S d={pg([[38, 48], [62, 48], [72, 76], [28, 76]], 6)} c={purple} />
      <F d={ov(42, 62, 1.8, 1.8)} c={PAPER} /><F d={ov(56, 66, 1.8, 1.8)} c={PAPER} /><F d={ov(50, 56, 1.8, 1.8)} c={PAPER} /><F d={ov(36, 71, 1.8, 1.8)} c={PAPER} /><F d={ov(63, 72, 1.8, 1.8)} c={PAPER} />
      <L d="M30 73L70 73" w={1} dash="1.6 1.8" c={PAPER} />
      <S d={sm([[34, 26], [25, 30], [22, 42], [28, 48], [33, 38]])} c={hRed} />
      <S d={sm(mx([[34, 26], [25, 30], [22, 42], [28, 48], [33, 38]]))} c={hRed} />
      <S d={ov(50, 33, 14, 13)} c={cream} />
      <S d={sm(U(50, 33, 14, FRINGE))} c={hRed} lw={1.5} />
      <S d={ov(30, 28, 3, 2.4)} c={sky} lw={1} /><S d={ov(70, 28, 3, 2.4)} c={sky} lw={1} />
      <S d={ov(44.5, 34, 2.6, 2.6)} c={dark} lw={0} /><S d={ov(55.5, 34, 2.6, 2.6)} c={dark} lw={0} />
      <L d="M43.5 33L45.5 35M45.5 33L43.5 35M54.5 33L56.5 35M56.5 33L54.5 35" w={0.7} c={PAPER} />
      <L d="M45 39.5Q50 43 55 39.5" w={1.3} dash="1.4 1.3" />
      <Ck x={41} y={38.5} /><Ck x={59} y={38.5} />
    </g>
  ),
  door: () => (
    <g>
      <Sh y={91} rx={30} />
      <S d="M24 87L24 33C24 15 76 15 76 33L76 87Z" c={dbrown} />
      <S d="M30 87L30 35C30 22 70 22 70 35L70 87Z" c={brown} />
      <L d="M40 26L40 87M50 23L50 87M60 26L60 87" w={1.2} c={brown[1]} o={0.7} />
      <S d="M42 44C42 33 58 33 58 44L58 49L42 49Z" c={sky} lw={1.4} />
      <L d="M50 35L50 49M42 43.5L58 43.5" w={1.2} />
      <S d={ov(63, 63, 2.8, 2.8)} c={gold} lw={1.2} />
      <S d={rr(19, 85, 62, 5, 2)} c={grey} lw={1.4} />
    </g>
  ),
  dress: () => (
    <g>
      <Sh y={90} rx={32} />
      <S d={ov(31, 27, 7.5, 6)} c={pink} /><S d={ov(69, 27, 7.5, 6)} c={pink} />
      <S d={sm([[37, 46], [63, 46], [71, 62], [82, 84], [66, 88], [50, 86], [34, 88], [18, 84], [29, 62]])} c={pink} />
      <S d={pg([[36, 22], [44, 20], [50, 27], [56, 20], [64, 22], [64, 47], [36, 47]], 4)} c={pink} />
      <L d="M42 60L35 84M58 60L65 84M50 62L50 85" w={1.2} c={pink[1]} o={0.8} />
      <F d={ov(40, 72, 1.8, 1.8)} c={PAPER} /><F d={ov(60, 70, 1.8, 1.8)} c={PAPER} /><F d={ov(28, 80, 1.8, 1.8)} c={PAPER} /><F d={ov(72, 80, 1.8, 1.8)} c={PAPER} /><F d={ov(50, 76, 1.8, 1.8)} c={PAPER} />
      <S d={rr(34, 44, 32, 6, 3)} c={purple} lw={1.4} />
      <S d={sm([[50, 47], [43, 42], [42, 52]])} c={purple} lw={1.2} /><S d={sm([[50, 47], [57, 42], [58, 52]])} c={purple} lw={1.2} />
      <Hi x={42} y={30} rx={3} ry={5} r={0} o={0.5} />
    </g>
  ),
  drum: () => (
    <g>
      <Sh y={89} rx={32} />
      <S d="M20 40L20 72C20 87 80 87 80 72L80 40Z" c={red} />
      <L d="M22 46L30 76L38 46L46 78L54 46L62 78L70 46L78 75" w={1.6} c={gold[0]} />
      <L d="M20 72C20 87 80 87 80 72" w={3.4} c={gold[1]} />
      <S d={ov(50, 40, 30, 8)} c={white} />
      <L d={ov(50, 40, 30, 8)} w={3} c={gold[1]} />
      <T d="M56 36L82 13" c={tan[0]} w={3} /><S d={ov(83, 12, 3.4, 3.4)} c={tan} lw={1.2} />
      <T d="M44 36L20 12" c={tan[0]} w={3} /><S d={ov(19, 11, 3.4, 3.4)} c={tan} lw={1.2} />
    </g>
  ),
  duck: () => (
    <g>
      <S d={ov(50, 78, 42, 8)} c={sky} lw={1.2} />
      <L d="M18 78Q24 76 30 78M68 80Q74 78 80 80" w={1.2} c={sky[1]} />
      <S d={sm([[24, 62], [33, 52], [50, 52], [66, 50], [80, 42], [82, 54], [73, 68], [52, 75], [32, 72]])} c={yellow} />
      <S d={sm([[46, 58], [62, 54], [71, 58], [61, 67], [48, 64]])} c={gold} lw={1.4} />
      <S d={ov(35, 40, 12, 11.5)} c={yellow} />
      <S d={sm([[24, 38], [12, 42], [24, 47]])} c={orange} lw={1.3} />
      <Ey x={31.5} y={37} r={2} />
      <Ck x={30} y={44} />
      <Hi x={30} y={33} rx={4} ry={1.8} />
    </g>
  ),
  ear: () => (
    <g>
      <Sh y={88} rx={22} x={56} />
      <L d="M30 36Q22 46 30 56M22 30Q10 46 22 62" w={2.2} c={sky[1]} />
      <S d={sm([[44, 16], [62, 14], [74, 26], [74, 44], [66, 58], [60, 72], [50, 82], [40, 80], [38, 70], [46, 60], [42, 46], [38, 30]])} c={skin[1]} />
      <F d={ov(57, 42, 7, 11)} c={skin[1][1]} o={0.4} />
      <L d="M48 25Q66 22 66 40Q66 50 58 56" w={2.2} />
      <L d="M54 34Q60 40 53 46Q48 50 53 58" w={1.8} />
      <Hi x={64} y={22} rx={4} ry={2} r={30} />
    </g>
  ),
  eat: () => {
    const bread: C3 = ['#e8b878', '#b98544', '#f7dcae']
    return (
      <g>
        <Sh y={90} rx={22} />
        <Kid sk={skin[3]} hc={hBlk} hs="pig" top={yellow} bot={sky} m="o" aR={[[59, 45], [66, 42], [56, 36]]} />
        <S d={pg([[51, 33], [64, 30], [66, 37], [53, 40]], 2)} c={bread} lw={1.3} />
        <L d="M52 35.5L65 32.5" w={2} c={leaf[0]} />
        <F d={ov(46, 44, 1, 0.8)} c={bread[0]} /><F d={ov(43, 48, 0.9, 0.8)} c={bread[0]} />
      </g>
    )
  },
  egg: () => (
    <g>
      <Sh y={86} rx={30} />
      <S d={egg(70, 68, 12, 17)} c={tan} />
      <F d={ov(66, 62, 1.2, 1)} c={brown[1]} /><F d={ov(74, 70, 1, 1)} c={brown[1]} /><F d={ov(68, 76, 1.2, 1)} c={brown[1]} />
      <S d={egg(42, 54, 20, 30)} c={cream} />
      <Hi x={34} y={40} rx={6} ry={3} r={-60} />
    </g>
  ),
  elbow: () => (
    <g>
      <Sh y={88} rx={28} />
      <T d="M20 20Q38 50 52 70" c={skin[1][0]} w={13} />
      <T d="M52 70Q66 56 76 34" c={skin[1][0]} w={12} />
      <S d={pg([[6, 16], [24, 6], [34, 26], [16, 38]], 6)} c={orange} />
      <S d={ov(78, 27, 8.5, 9)} c={skin[1]} />
      <L d="M73 22Q77 20 82 22M73 26Q77 24 82 26" w={1.1} />
      <L d={ov(52, 71, 11, 11)} w={2.2} c={red[0]} dash="3 2.4" />
      <L d="M76 88L64 80M64 80L66 86M64 80L70 79.5" w={2} c={red[0]} />
      <Hi x={50} y={64} rx={3} ry={1.4} r={40} />
    </g>
  ),
  elephant: () => (
    <g>
      <Sh y={88} rx={36} />
      <S d={rr(48, 64, 9, 20, 4)} c={grey} lw={1.4} /><S d={rr(72, 62, 9, 20, 4)} c={grey} lw={1.4} />
      <L d="M84 50Q91 56 89 65" w={2} />
      <S d={ov(60, 53, 26, 18)} c={grey} />
      <S d={rr(39, 64, 10, 22, 4)} c={grey} /><S d={rr(63, 64, 10, 22, 4)} c={grey} />
      <T d="M24 50Q16 62 19 74Q22 80 27 75" c={grey[0]} w={7} />
      <S d={ov(33, 43, 15, 14)} c={grey} />
      <S d={sm([[36, 31], [50, 29], [56, 43], [52, 59], [40, 57], [38, 45]])} c={grey} />
      <F d={sm([[41, 35], [49, 34], [52, 44], [49, 54], [43, 52]])} c={pink[0]} o={0.45} />
      <S d={sm([[26, 54], [21, 61], [28, 58]])} c={cream} lw={1} />
      <Ey x={28} y={41} r={2} />
      <Ck x={27} y={48} />
    </g>
  ),
  envelope: () => (
    <g>
      <Sh y={84} rx={38} />
      <S d={rr(14, 30, 72, 48, 4)} c={cream} />
      <L d="M15 76L42 53M85 76L58 53" w={1.4} />
      <S d={pg([[14, 32], [86, 32], [50, 58]], 3)} c={white} />
      <S d={heart(50, 56, 6.5)} c={red} lw={1.3} />
      <S d={rr(70, 36, 10, 12, 1)} c={sky} lw={1.2} />
      <L d={rr(71.6, 37.6, 6.8, 8.8, 0.5)} w={0.7} dash="1 1" c={PAPER} />
    </g>
  ),
  eye: () => (
    <g>
      <T d="M22 28Q50 15 78 28" c={hBrn[0]} w={4} />
      <S d={sm([[14, 54], [33, 39], [50, 35], [67, 39], [86, 54], [67, 66], [50, 70], [33, 66]])} c={white} />
      <S d={ov(50, 53, 14, 14)} c={sky} />
      <F d={ov(50, 53, 6.5, 6.5)} c={DK} />
      <circle cx="45.5" cy="48.5" r="2.8" fill="#fff" /><circle cx="55" cy="57" r="1.3" fill="#fff" />
      <L d="M14 54Q50 26 86 54" w={2.6} />
      <L d="M22 46L16 40M30 41L26 34M40 37.5L38 30M50 36.5L50 29M60 37.5L62 30M70 41L74 34M78 46L84 40" w={1.8} />
    </g>
  ),
  fan: () => (
    <g>
      <Sh y={89} rx={24} />
      <S d={ov(50, 84, 18, 5)} c={teal} />
      <S d={rr(46, 58, 8, 26, 3)} c={teal} />
      <F d={ov(50, 40, 27, 27)} c={glass[0]} o={0.6} />
      {[0, 1, 2, 3].map(i => <S key={i} d={sm(petal(50, 40, 22, -0.6 + i * 1.571, 0.38))} c={sky} lw={1.3} />)}
      <S d={ov(50, 40, 5, 5)} c={teal} lw={1.3} />
      <L d="M50 13L50 67M23 40L77 40M31 21L69 59M69 21L31 59" w={0.8} c={grey[1]} o={0.6} />
      <T d={ov(50, 40, 27, 27)} c={grey[0]} w={2.2} />
      <L d="M83 28Q88 30 93 27M84 40Q90 42 95 39M83 52Q88 54 93 51" w={1.6} c={sky[1]} />
    </g>
  ),
  fig: () => (
    <g>
      <Sh y={87} rx={36} />
      <T d="M34 21L32 13" c={dbrown[0]} w={2.4} />
      <S d={sm([[34, 20], [41, 26], [50, 42], [54, 60], [47, 78], [32, 82], [18, 74], [14, 56], [21, 38], [28, 27]])} c={purple} />
      <Hi x={25} y={46} rx={6} ry={2.4} r={-65} />
      <S d={sm([[70, 34], [78, 44], [87, 58], [85, 74], [70, 85], [55, 74], [53, 58], [62, 44]])} c={purple} />
      <S d={sm([[70, 41], [76, 50], [81, 60], [79, 72], [70, 78], [61, 72], [59, 60], [64, 50]])} c={['#e37d78', '#b4524f', '#f3b3a9']} lw={0} />
      <F d={ov(70, 64, 5, 8)} c={cream[2]} o={0.8} />
      {[[66, 56], [74, 56], [64, 66], [76, 66], [68, 72], [72, 72], [70, 50]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r=".9" fill={red[1]} />)}
    </g>
  ),
  fish: () => (
    <g>
      <L d={ov(82, 24, 3, 3)} w={1.2} c={sky[1]} /><L d={ov(88, 15, 2.2, 2.2)} w={1.2} c={sky[1]} /><L d={ov(80, 11, 1.6, 1.6)} w={1.2} c={sky[1]} />
      <Sh y={82} rx={32} />
      <S d={sm([[24, 52], [9, 37], [12, 52], [9, 67]])} c={orange} />
      <S d={sm([[40, 37], [52, 26], [64, 38]])} c={orange} />
      <S d={sm([[46, 66], [54, 74], [60, 65]])} c={orange} />
      <S d={sm([[20, 52], [34, 38], [56, 34], [76, 42], [87, 52], [76, 62], [56, 68], [34, 66]])} c={orange} />
      <L d="M42 45Q46 50 42 55M50 43Q54 50 50 57M58 45Q62 50 58 55" w={1.3} c={orange[1]} />
      <L d="M67 42Q63 52 67 62" w={1.5} />
      <Ey x={75} y={48} r={2.3} />
      <L d="M85 55Q83 57 80 56" w={1.3} />
      <Ck x={74} y={55} />
      <Hi x={50} y={39} rx={8} ry={1.8} r={-5} />
    </g>
  ),
  flower: () => (
    <g>
      <Sh y={89} rx={22} />
      <T d="M50 50Q46 70 50 87" c={leaf[0]} w={4} />
      <S d={lf(48, 74, 24, 62, 0.35)} c={leaf} lw={1.4} />
      <S d={lf(50, 68, 76, 56, 0.35)} c={leaf} lw={1.4} />
      <Fl x={50} y={34} r={20} c={pink} lw={1.6} />
      <F d={ov(50, 34, 4, 4)} c={orange[0]} o={0.5} />
    </g>
  ),
  'flower-crown': () => (
    <g>
      <Sh y={82} rx={38} />
      <T d={ov(50, 56, 35, 14)} c={leaf[0]} w={4.5} />
      <S d={lf(26, 46, 16, 42, 0.35)} c={leaf} lw={1} /><S d={lf(74, 46, 84, 42, 0.35)} c={leaf} lw={1} />
      <S d={lf(40, 69, 32, 76, 0.35)} c={leaf} lw={1} /><S d={lf(60, 69, 68, 76, 0.35)} c={leaf} lw={1} />
      <Fl x={35} y={44} r={5} c={sky} lw={1} /><Fl x={50} y={42} r={5} c={yellow} cc={orange} lw={1} /><Fl x={65} y={44} r={5} c={purple} lw={1} />
      <T d="M30 66Q24 78 28 88" c={pink[0]} w={2.4} /><T d="M36 68Q36 80 40 88" c={purple[0]} w={2.4} />
      <Fl x={17} y={56} r={7} c={pink} lw={1.1} /><Fl x={83} y={56} r={7} c={pink} lw={1.1} />
      <Fl x={30} y={66} r={7.5} c={yellow} cc={orange} lw={1.1} /><Fl x={70} y={66} r={7.5} c={sky} lw={1.1} />
      <Fl x={50} y={70} r={8.5} c={red} lw={1.1} />
    </g>
  ),
  foot: () => (
    <g>
      <Sh y={91} rx={22} />
      <S d={sm([[40, 37], [60, 34], [69, 46], [67, 63], [61, 79], [51, 88], [40, 84], [36, 70], [38, 54], [34, 45]])} c={skin[1]} />
      <S d={ov(42, 27, 6.5, 7.5)} c={skin[1]} /><S d={ov(53.5, 25, 4.6, 5.6)} c={skin[1]} />
      <S d={ov(62, 28, 4, 4.8)} c={skin[1]} /><S d={ov(68.5, 33, 3.4, 4)} c={skin[1]} /><S d={ov(72.5, 39.5, 2.8, 3.3)} c={skin[1]} />
      <F d={ov(42, 24.5, 3.2, 3)} c={pink[2]} /><F d={ov(53.5, 23, 2.2, 2.2)} c={pink[2]} /><F d={ov(62, 26.4, 1.8, 1.8)} c={pink[2]} />
      <F d={ov(41, 62, 3.5, 11)} c={skin[1][1]} o={0.35} />
      <Hi x={58} y={44} rx={5} ry={2.4} r={60} o={0.5} />
    </g>
  ),
  fox: () => (
    <g>
      <Sh rx={36} />
      <S d={sm([[56, 82], [71, 78], [85, 66], [91, 48], [87, 33], [81, 44], [77, 58], [65, 70], [54, 76]])} c={orange} />
      <S d={sm([[87, 33], [91, 44], [87, 49], [81, 43]])} c={white} lw={1.3} />
      <S d={sm([[50, 50], [62, 56], [66, 70], [62, 84], [50, 86], [38, 84], [34, 70], [38, 56]])} c={orange} />
      <S d={sm([[50, 54], [57, 62], [54, 76], [50, 80], [46, 76], [43, 62]])} c={white} lw={0} />
      <S d={sm([[34, 32], [31, 13], [45, 25]])} c={orange} /><S d={sm(mx([[34, 32], [31, 13], [45, 25]]))} c={orange} />
      <F d={sm([[35, 27], [34, 18], [41, 25]])} c={dark[0]} /><F d={sm(mx([[35, 27], [34, 18], [41, 25]]))} c={dark[0]} />
      <S d={sm([[31, 28], [50, 23], [69, 28], [66, 39], [56, 48], [50, 52], [44, 48], [34, 39]])} c={orange} />
      <S d={sm([[36, 38], [50, 41], [64, 38], [57, 47], [50, 52], [43, 47]])} c={white} lw={0} />
      <F d={ov(50, 50, 2.8, 2)} c={DK} />
      <Ey x={42.5} y={34.5} r={2} /><Ey x={57.5} y={34.5} r={2} />
      <S d={ov(44, 86, 5, 3)} c={dark} lw={1.2} /><S d={ov(56, 86, 5, 3)} c={dark} lw={1.2} />
    </g>
  ),
  frog: () => (
    <g>
      <S d={sm([[10, 82], [26, 74], [50, 72], [74, 74], [90, 82], [74, 90], [50, 92], [26, 90]])} c={teal} />
      <L d="M50 82L64 73" w={1.4} c={teal[1]} />
      <S d={ov(25, 73, 10, 6)} c={green} /><S d={ov(75, 73, 10, 6)} c={green} />
      <S d={ov(36, 42, 9, 9)} c={green} /><S d={ov(64, 42, 9, 9)} c={green} />
      <S d={sm([[24, 66], [28, 48], [50, 43], [72, 48], [76, 66], [64, 78], [36, 78]])} c={green} />
      <S d={ov(50, 67, 13, 9)} c={['#dbe8b4', '#b3c98a', '#f1f7da']} lw={0} />
      <S d={ov(36, 41, 5.5, 5.5)} c={white} lw={1.1} /><S d={ov(64, 41, 5.5, 5.5)} c={white} lw={1.1} />
      <Ey x={37} y={42} r={2.5} /><Ey x={65} y={42} r={2.5} />
      <L d="M35 56Q50 65 65 56" w={2} />
      <Ck x={30} y={57} /><Ck x={70} y={57} />
      <S d={ov(38, 79, 6, 3)} c={green} lw={1.3} /><S d={ov(62, 79, 6, 3)} c={green} lw={1.3} />
    </g>
  ),
  gift: () => (
    <g>
      <Sh y={89} rx={34} />
      <S d={rr(22, 47, 56, 40, 3)} c={purple} />
      <S d={rr(45, 47, 10, 40, 1)} c={gold} lw={1.3} />
      <S d={rr(18, 37, 64, 12, 3)} c={purple} />
      <S d={rr(45, 37, 10, 12, 1)} c={gold} lw={1.3} />
      <S d={sm([[50, 37], [37, 22], [26, 25], [30, 36]])} c={gold} />
      <S d={sm(mx([[50, 37], [37, 22], [26, 25], [30, 36]]))} c={gold} />
      <S d={ov(50, 36, 4.5, 4)} c={gold} lw={1.3} />
      <F d={ov(32, 62, 1.8, 1.8)} c={PAPER} /><F d={ov(68, 70, 1.8, 1.8)} c={PAPER} /><F d={ov(32, 78, 1.8, 1.8)} c={PAPER} /><F d={ov(66, 56, 1.8, 1.8)} c={PAPER} />
      <Hi x={28} y={42} rx={5} ry={1.4} r={0} />
    </g>
  ),
  glasses: () => (
    <g>
      <Sh y={74} rx={36} />
      <L d="M17 46L9 39M83 46L91 39" w={3} />
      <S d={ov(32, 51, 15, 13)} c={glass} lw={0} />
      <S d={ov(68, 51, 15, 13)} c={glass} lw={0} />
      <T d={ov(32, 51, 15, 13)} c={navy[0]} w={3.2} />
      <T d={ov(68, 51, 15, 13)} c={navy[0]} w={3.2} />
      <T d="M46 48Q50 43 54 48" c={navy[0]} w={3} />
      <L d="M24 46L30 41M60 46L66 41" w={2} c="#fff" />
    </g>
  ),
  goat: () => (
    <g>
      <Sh y={89} rx={36} />
      <T d="M41 62L39 85" c={cream[0]} w={6} /><T d="M48 62L49 85" c={cream[0]} w={6} />
      <T d="M67 62L65 85" c={cream[0]} w={6} /><T d="M74 60L76 85" c={cream[0]} w={6} />
      <F d={ov(39, 86, 2.8, 1.6)} c={DK} /><F d={ov(48, 86, 2.8, 1.6)} c={DK} /><F d={ov(65, 86, 2.8, 1.6)} c={DK} /><F d={ov(75, 86, 2.8, 1.6)} c={DK} />
      <S d={sm([[82, 44], [91, 37], [87, 48]])} c={white} lw={1.3} />
      <S d={ov(59, 52, 25, 14)} c={white} />
      <S d={sm([[34, 40], [46, 32], [52, 46], [44, 58]])} c={white} />
      <T d="M38 25Q42 11 53 15" c={tan[1]} w={3.2} />
      <T d="M34 25Q36 12 45 12" c={tan[1]} w={3} />
      <S d={sm([[34, 23], [42, 27], [43, 39], [37, 47], [27, 48], [20, 43], [23, 32]])} c={white} />
      <S d={sm([[42, 29], [55, 30], [46, 36]])} c={white} lw={1.4} />
      <S d={sm([[25, 47], [31, 47], [28, 60]])} c={grey} lw={1.3} />
      <Ey x={32} y={34} r={1.9} />
      <L d="M22 42Q25 44 28 43" w={1.2} />
      <circle cx="21.5" cy="38.5" r=".8" fill={DK} />
      <Ck x={31} y={40} />
    </g>
  ),
  'gold-crown': () => <Crown sparkle />,
  grandma: () => (
    <Bust sk={skin[0]} hc={hGrey} hs="bun" top={purple} glasses bg={pink}>
      <L d="M33 46L30 45M33 49L30 50M67 46L70 45M67 49L70 50" w={0.9} o={0.6} />
      {[34, 39, 44.5, 50, 55.5, 61, 66].map((x, i) => <circle key={i} cx={x} cy={76 - ((x - 50) ** 2) / 50} r="2" fill="#fff" stroke={INK} strokeWidth=".7" />)}
    </Bust>
  ),
  grandpa: () => (
    <Bust sk={skin[1]} hc={hGrey} hs="bald" top={brown} must collar bg={green}>
      <L d="M38 38.5Q42.5 36 47 38.5M53 38.5Q57.5 36 62 38.5" w={2.4} c={hGrey[1]} />
      <Hi x={44} y={28} rx={4} ry={2} r={-20} />
    </Bust>
  ),
  grapes: () => (
    <g>
      <Sh y={89} rx={22} />
      <T d="M50 24Q51 16 57 11" c={dbrown[0]} w={2.5} />
      <S d={lf(56, 18, 78, 14, 0.4)} c={leaf} lw={1.3} />
      {([[38, 30], [50, 28], [62, 30], [32, 42], [44, 40], [56, 40], [68, 42], [38, 53], [50, 52], [62, 53], [44, 64], [56, 64], [50, 75]] as Pt[]).map(([x, y], i) => (
        <g key={i}><S d={ov(x, y, 7, 7)} c={purple} lw={1.4} /><circle cx={x - 2.4} cy={y - 2.4} r="1.3" fill="#fff" opacity=".7" /></g>
      ))}
    </g>
  ),
  'green-shirt': () => (
    <g>
      <Sh y={89} rx={30} />
      <S d={pg([[36, 20], [44, 21], [50, 27], [56, 21], [64, 20], [86, 34], [78, 49], [70, 43], [70, 85], [30, 85], [30, 43], [22, 49], [14, 34]], 4)} c={green} />
      <L d="M43 21.5Q50 31 57 21.5" w={2.8} c={green[1]} />
      <S d={rr(56, 42, 9, 10, 2)} c={green} lw={1.3} />
      <L d="M31 81L69 81" w={1} dash="1.6 1.6" />
      <L d="M71.5 43L79 37M28.5 43L21 37" w={1} o={0.6} />
      <Hi x={38} y={38} rx={5} ry={2} r={-30} o={0.55} />
    </g>
  ),
  guitar: () => {
    const half: Pt[] = [[50, 44], [58, 42], [64, 48], [62, 56], [69, 64], [71, 76], [64, 87], [50, 91]]
    const body: Pt[] = [...half, ...mx(half.slice(1, -1).reverse())]
    return (
      <g>
        <Sh y={88} rx={30} />
        <g transform="rotate(35 50 50)">
          <S d={rr(46.5, 9, 7, 42, 1.5)} c={dbrown} />
          <S d={rr(44, 1, 12, 12, 3)} c={dbrown} />
          <S d={sm(body)} c={orange} />
          <S d={ov(50, 64, 6, 6)} c={dark} lw={1.3} />
          <S d={rr(42, 77, 16, 4, 1)} c={dbrown} lw={1.2} />
          <L d="M48 4L48 79M50 4L50 79M52 4L52 79" w={0.5} c={cream[2]} />
        </g>
        <Hi x={34} y={64} rx={5} ry={2} r={30} o={0.55} />
      </g>
    )
  },
  gum: () => (
    <Bust sk={skin[2]} hc={hBlk} hs="pig" top={sky} bg={pink}>
      <S d={ov(50, 62, 13, 12)} c={pink} />
      <Hi x={45} y={57} rx={3.4} ry={2} />
    </Bust>
  ),
  hair: () => (
    <g>
      <Bust sk={skin[0]} hc={hRed} hs="flow" top={teal} m="big">
        <S d={sm([[33, 40], [29, 60], [26, 80], [34, 94], [39, 74], [37, 54]])} c={hRed} />
        <S d={sm(mx([[33, 40], [29, 60], [26, 80], [34, 94], [39, 74], [37, 54]]))} c={hRed} />
        <L d="M30 66Q33 74 31 84M70 66Q67 74 69 84" w={1.2} c={hRed[1]} />
        <S d={ov(62, 26, 4.5, 3.4)} c={pink} lw={1.2} />
      </Bust>
      <g transform="rotate(-30 84 26)">
        <S d={rr(74, 20, 20, 6, 2)} c={purple} lw={1.3} />
        <L d="M76 26L76 31M79 26L79 31M82 26L82 31M85 26L85 31M88 26L88 31M91 26L91 31" w={1.1} />
      </g>
    </g>
  ),
  hand: () => (
    <g>
      <Sh y={92} rx={22} />
      <S d={cap(36, 64, 20, 46, 10)} c={skin[1]} />
      <S d={cap(40, 52, 37, 22, 10)} c={skin[1]} /><S d={cap(49, 50, 49, 15, 10.5)} c={skin[1]} />
      <S d={cap(58, 51, 60, 19, 10)} c={skin[1]} /><S d={cap(65, 55, 70, 32, 9)} c={skin[1]} />
      <S d={sm([[33, 46], [50, 43], [67, 47], [71, 62], [64, 80], [42, 82], [32, 68]])} c={skin[1]} />
      <S d={pg([[38, 80], [64, 78], [66, 100], [36, 100]], 4)} c={sky} />
      <F d={ov(37.2, 22.5, 2.6, 2.2)} c={skin[1][2]} /><F d={ov(49, 15.5, 2.6, 2.2)} c={skin[1][2]} /><F d={ov(59.8, 19.5, 2.6, 2.2)} c={skin[1][2]} /><F d={ov(69.6, 32.5, 2.4, 2)} c={skin[1][2]} /><F d={ov(21.5, 46.5, 2.6, 2.2)} c={skin[1][2]} />
      <L d="M40 60Q50 66 62 58M42 70Q50 72 58 68" w={1} o={0.5} />
    </g>
  ),
  happy: () => (
    <Bust sk={skin[1]} hc={hBlk} hs="pig" top={yellow} m="big" bg={yellow}>
      <St x={14} y={24} r={5} /><St x={86} y={20} r={4} /><St x={84} y={56} r={3} />
      <S d={heart(16, 56, 5)} c={pink} lw={1} />
    </Bust>
  ),
  hat: () => (
    <g>
      <Sh y={80} rx={40} />
      <S d={ov(50, 64, 41, 12)} c={straw} />
      <L d="M14 62Q50 70 86 62M20 70Q50 78 80 70" w={0.9} c={straw[1]} o={0.6} />
      <S d={sm([[30, 63], [30, 42], [38, 31], [50, 29], [62, 31], [70, 42], [70, 63], [50, 67]])} c={straw} />
      <S d={pg([[30, 51], [70, 51], [70, 60], [50, 63], [30, 60]], 2)} c={red} />
      <Fl x={64} y={54} r={5.5} c={white} lw={1} />
      <Hi x={40} y={38} rx={5} ry={2} r={-40} />
    </g>
  ),
  heart: () => (
    <g>
      <Sh y={88} rx={26} />
      <S d={heart(50, 52, 34)} c={red} />
      <Hi x={33} y={36} rx={6} ry={3.2} r={-40} />
      <St x={78} y={22} r={4} />
    </g>
  ),
  hen: () => {
    const hen: C3 = ['#c8875a', '#97603a', '#e9b58b']
    return (
      <g>
        <Sh y={88} rx={32} />
        <T d="M46 70L44 84M56 70L58 84" c={orange[0]} w={2.4} />
        <L d="M40 85L44 84L48 85.5M54 85.5L58 84L62 85" w={1.4} c={orange[1]} />
        <S d={sm([[68, 50], [78, 28], [89, 32], [87, 48], [79, 58]])} c={hen} />
        <L d="M80 32Q82 42 78 52M86 36Q86 44 82 52" w={1.2} c={hen[1]} />
        <S d={sm([[28, 46], [42, 40], [62, 44], [78, 52], [74, 68], [58, 76], [40, 74], [29, 62]])} c={hen} />
        <S d={sm([[44, 52], [62, 50], [68, 58], [56, 66], [45, 62]])} c={hen} />
        <S d={ov(32, 36, 10, 10)} c={hen} />
        <S d={sm([[26, 28], [27, 20], [31, 25], [34, 18], [37, 24], [40, 21], [39, 29]])} c={red} lw={1.3} />
        <S d={sm([[23, 35], [14, 38.5], [23, 41]])} c={orange} lw={1.2} />
        <S d={ov(24, 45, 2.5, 4)} c={red} lw={1.1} />
        <Ey x={30} y={34} r={1.9} />
      </g>
    )
  },
  hip: () => (
    <g>
      <Sh y={89} rx={22} />
      <Kid sk={skin[2]} hc={hBrn} hs="long" top={pink} bot={navy} aL={[[41, 45], [31, 52], [39, 60]]} aR={[[59, 45], [69, 52], [61, 60]]} />
      <L d={ov(37, 62, 7, 6)} w={2} c={red[0]} dash="2.6 2" />
      <L d="M18 70L28 65M28 65L22.5 64.6M28 65L25.5 70" w={2} c={red[0]} />
    </g>
  ),
  horse: () => (
    <g>
      <Sh y={88} rx={38} />
      <T d="M27 48Q18 58 20 72" c={dbrown[0]} w={5} />
      <T d="M36 58L33 84M42 60L44 84M58 60L57 84M65 58L68 84" c={brown[0]} w={5.5} />
      <F d={ov(33, 86, 3, 2)} c={DK} /><F d={ov(44, 86, 3, 2)} c={DK} /><F d={ov(57, 86, 3, 2)} c={DK} /><F d={ov(68, 86, 3, 2)} c={DK} />
      <S d={ov(48, 52, 22, 12)} c={brown} />
      <S d={sm([[59, 49], [64, 32], [72, 24], [79, 30], [72, 54]])} c={brown} />
      <S d={sm([[66, 25], [76, 21], [88, 31], [88, 38], [81, 40], [73, 34]])} c={brown} />
      <S d={sm([[69, 22], [71, 14], [75, 21]])} c={brown} lw={1.3} />
      <S d={sm([[64, 24], [72, 22], [66, 32], [62, 44], [58, 48], [60, 36]])} c={dbrown} lw={1.3} />
      <Ey x={77} y={28} r={1.8} />
      <circle cx="86" cy="35" r=".9" fill={DK} />
      <Ck x={80} y={34} />
    </g>
  ),
  hot: () => (
    <g>
      <S d={sm([[34, 89], [29, 81], [35, 73], [40, 80], [44, 70], [50, 79], [56, 70], [60, 80], [65, 73], [71, 81], [66, 89]])} c={orange} />
      <F d={sm([[42, 89], [40, 83], [45, 79], [50, 84], [55, 79], [60, 83], [58, 89]])} c={yellow[0]} />
      <T d="M22 50Q12 51 15 59" c={dark[0]} w={3.5} /><T d="M78 50Q88 51 85 59" c={dark[0]} w={3.5} />
      <S d={pg([[22, 45], [78, 45], [74, 76], [26, 76]], 6)} c={red} />
      <S d={rr(17, 40, 66, 7, 3)} c={['#c24f3a', '#8f3424', '#e88d76']} />
      <L d="M36 34Q32 28 36 22Q40 16 36 10M50 34Q46 27 50 20Q54 13 50 6M64 34Q60 28 64 22Q68 16 64 10" w={2.6} c={grey[0]} o={0.7} />
      <L d="M10 30Q14 34 10 38M90 30Q86 34 90 38" w={1.8} c={red[0]} />
      <Hi x={32} y={56} rx={2} ry={6} r={10} />
    </g>
  ),
  house: () => (
    <g>
      <Sh y={89} rx={42} />
      <S d={rr(63, 20, 9, 18, 2)} c={['#b65a3e', '#86402a', '#de9478']} />
      <L d="M67 16Q63 11 68 7Q72 4 69 0" w={2} c={grey[0]} o={0.6} />
      <S d={pg([[22, 48], [78, 48], [78, 87], [22, 87]], 3)} c={cream} />
      <S d={pg([[13, 52], [50, 19], [87, 52]], 5)} c={red} />
      <L d="M26 44L74 44M36 35L64 35" w={1.2} c={red[1]} o={0.7} />
      <S d="M44 87L44 69C44 61 56 61 56 69L56 87Z" c={brown} lw={1.6} />
      <circle cx="53.4" cy="77" r="1" fill={DK} />
      <S d={rr(28, 58, 11, 11, 2)} c={sky} lw={1.4} /><S d={rr(61, 58, 11, 11, 2)} c={sky} lw={1.4} />
      <L d="M33.5 58L33.5 69M28 63.5L39 63.5M66.5 58L66.5 69M61 63.5L72 63.5" w={1.1} />
      <F d={ov(28, 86, 3.4, 2.4)} c={green[0]} /><F d={ov(72, 86, 3.4, 2.4)} c={green[0]} />
      <F d={ov(27, 84, 1.3, 1.3)} c={pink[0]} /><F d={ov(73, 84, 1.3, 1.3)} c={yellow[0]} />
    </g>
  ),
  hungry: () => (
    <g>
      <Sh x={38} y={90} rx={20} />
      <g transform="translate(-12 3)">
        <Kid sk={skin[1]} hc={hBlond} hs="short" top={red} bot={navy} m="o" aL={[[41, 45], [37, 55], [46, 56]]} aR={[[59, 45], [63, 55], [54, 56]]} />
        <L d="M31 53Q28 55 31 57Q34 59 31 61M69 53Q72 55 69 57Q66 59 69 61" w={1.4} c={orange[1]} />
      </g>
      <S d={sm(sc(75, 22, 14, 7, 2.6, 0.75))} c={white} lw={1.3} />
      <S d={ov(57, 38, 3, 2.4)} c={white} lw={1.1} /><S d={ov(52, 44, 2, 1.6)} c={white} lw={1} />
      <S d={sm([[75, 18], [80, 15.5], [84, 18], [83, 26], [75, 30], [67, 26], [66, 18], [70, 15.5]])} c={red} lw={1.3} />
      <T d="M75 18L76 12" c={dbrown[0]} w={1.4} />
    </g>
  ),
  'ice-cream': () => (
    <g>
      <Sh y={91} rx={16} />
      <S d={pg([[33, 50], [67, 50], [50, 90]], 3)} c={['#dcaa68', '#ab7a3e', '#f1d29f']} />
      <L d="M38 56L58 76M46 54L62 66M54 54L62 58M62 54L42 76M54 54L39 64M46 54L37 58" w={1} c="#ab7a3e" />
      <S d={sm([[31, 51], [30, 41], [38, 32], [50, 30], [62, 32], [70, 41], [69, 51], [63, 55], [58, 51], [54, 58], [48, 52], [42, 57], [38, 52]])} c={pink} />
      <S d={sm([[36, 31], [37, 22], [44, 15], [56, 15], [63, 22], [64, 31], [56, 34], [44, 34]])} c={cream} />
      <T d="M52 12Q53 7 57 5" c={dbrown[0]} w={1.2} />
      <S d={ov(52, 13, 4, 4)} c={red} lw={1.2} />
      <L d="M40 42L43 40M56 38L59 39.5M46 47L48 45M62 45L64 47" w={1.6} c={sky[0]} />
      <Hi x={42} y={21} rx={3} ry={1.6} r={-40} />
    </g>
  ),
  igloo: () => (
    <g>
      <S d={sm([[6, 86], [20, 80], [50, 79], [80, 80], [94, 86], [76, 91], [24, 91]])} c={white} lw={1.3} />
      <S d="M12 83C12 29 88 29 88 83Z" c={glass} />
      <L d="M13 71Q50 66 87 71M19 57Q50 51 81 57M32 44Q50 40 68 44" w={1.2} c={sky[1]} />
      <L d="M26 71L25 83M74 71L75 83M30 57L28 71M50 52L50 66M70 57L72 71M41 42L40 55M60 42L61 55" w={1.1} c={sky[1]} />
      <S d="M37 83L37 67C37 56 63 56 63 67L63 83Z" c={glass} />
      <S d="M43 83L43 71C43 64 57 64 57 71L57 83Z" c={navy} lw={1.4} />
      <Hi x={30} y={45} rx={6} ry={2.4} r={-40} />
    </g>
  ),
  iguana: () => {
    const ig: C3 = ['#93bf6a', '#65913f', '#cfe3a7']
    return (
      <g>
        <S d={ov(54, 80, 32, 9)} c={grey} />
        <T d="M70 66Q88 67 90 55Q90 45 82 47" c={ig[0]} w={5} />
        <L d="M76 66.5L77 64M82 64L84 62M87 58L89.5 57.5" w={1.3} c={ig[1]} />
        <T d="M38 66L33 75M62 66L67 75" c={ig[0]} w={4.5} />
        <path d="M30 43L32 36L35 42L38 37L41 45L45 39L47 47L51 41L53 49L57 44L59 52L63 48L64 55L68 52" fill={ig[1]} stroke={INK} strokeWidth=".9" strokeLinejoin="round" />
        <S d={sm([[24, 54], [34, 51], [52, 55], [70, 59], [75, 67], [52, 70], [34, 68], [26, 62]])} c={ig} />
        <S d={sm([[24, 56], [33, 56], [28, 66]])} c={orange} lw={1.2} />
        <S d={sm([[13, 51], [17, 43], [28, 40], [36, 46], [34, 56], [21, 58]])} c={ig} />
        <L d="M45 60L49 62M55 61L59 63" w={1.1} c={ig[1]} />
        <Ey x={25} y={47} r={1.9} />
        <L d="M15 53Q19 55 23 54" w={1.2} />
        <Ck x={25} y={52} />
      </g>
    )
  },
  ink: () => {
    const ink: C3 = ['#3f5577', '#28384f', '#7f93b3']
    return (
      <g>
        <Sh y={89} rx={28} />
        <F d={ov(80, 87, 7, 2.4)} c={ink[0]} /><F d={ov(89, 84, 1.6, 1.2)} c={ink[0]} />
        <S d="M28 87L28 58C28 49 39 47 41 42L41 35L59 35L59 42C61 47 72 49 72 58L72 87Z" c={ink} />
        <S d={rr(39, 30, 22, 6, 2)} c={dark} lw={1.4} />
        <S d={rr(35, 60, 30, 16, 2)} c={cream} lw={1.3} />
        <L d="M41 68Q45 64 49 68Q53 72 57 68" w={1.4} c={ink[0]} />
        <S d={sm([[52, 32], [58, 20], [70, 10], [88, 4], [82, 16], [70, 26]])} c={white} />
        <L d="M52 38Q66 21 87 5" w={1.4} />
        <L d="M60 26L56 22M66 20L63 15M72 15L70 10M64 25L68 26M70 20L75 20" w={0.8} o={0.7} />
        <Hi x={33} y={62} rx={1.6} ry={7} r={0} o={0.5} />
      </g>
    )
  },
  insect: () => (
    <g>
      <S d={sm([[8, 76], [30, 64], [60, 60], [90, 66], [72, 80], [40, 86]])} c={leaf} />
      <L d="M12 75Q50 70 86 67" w={1.2} c={leaf[1]} />
      <L d="M38 61L33 69M50 63L50 71M62 61L67 68" w={2.2} c={DK} />
      <L d="M20 50Q15 42 10 41M24 48Q23 40 19 35" w={1.5} c={DK} />
      <S d={ov(24, 55, 8.5, 7.5)} c={dark} />
      <S d="M28 63C28 34 74 34 74 63Z" c={red} />
      <L d="M50 41Q47 52 50 63" w={1.3} />
      <F d={ov(38, 51, 4, 3.5)} c={DK} /><F d={ov(60, 49, 4.5, 4)} c={DK} />
      <F d={ov(64, 58, 3.4, 3)} c={DK} /><F d={ov(42, 58, 3, 2.5)} c={DK} />
      <EyW x={21} y={53} r={1.5} />
      <Hi x={42} y={44} rx={5} ry={2} r={-25} />
    </g>
  ),
  jacket: () => (
    <g>
      <Sh y={89} rx={32} />
      <S d={sm([[37, 24], [41, 15], [59, 15], [63, 24], [56, 21], [44, 21]])} c={teal} lw={1.5} />
      <T d="M31 27Q18 44 16 68" c={teal[0]} w={11} /><T d="M69 27Q82 44 84 68" c={teal[0]} w={11} />
      <S d={rr(10, 66, 12, 7, 2)} c={navy} lw={1.3} /><S d={rr(78, 66, 12, 7, 2)} c={navy} lw={1.3} />
      <S d={pg([[31, 21], [69, 21], [73, 38], [73, 74], [27, 74], [27, 38]], 6)} c={teal} />
      <S d={sm([[38, 20], [50, 30], [62, 20], [60, 28], [50, 36], [40, 28]])} c={navy} lw={1.4} />
      <S d={rr(27, 70, 46, 8, 3)} c={navy} />
      <L d="M50 34L50 77" w={2} c={grey[1]} />
      <S d={rr(48.5, 38, 3, 6, 1)} c={grey} lw={0.9} />
      <L d="M33 52L39 63M67 52L61 63" w={1.6} />
      <Hi x={38} y={34} rx={5} ry={2} r={-40} o={0.55} />
    </g>
  ),
  jam: () => {
    const jam: C3 = ['#c43d48', '#8f2732', '#ea8c8f']
    return (
      <g>
        <Sh y={89} rx={28} />
        <S d={pg([[28, 34], [72, 34], [74, 80], [66, 88], [34, 88], [26, 80]], 6)} c={jam} />
        <S d={rr(32, 52, 36, 22, 3)} c={cream} lw={1.3} />
        <S d={sm([[50, 58], [56, 60], [55, 67], [50, 71], [45, 67], [44, 60]])} c={red} lw={1.1} />
        <F d={sm([[46, 58], [50, 55], [54, 58], [50, 60]])} c={leaf[0]} />
        <S d={sm([[21, 34], [30, 24], [50, 20], [70, 24], [79, 34], [70, 38], [64, 34], [57, 40], [50, 35], [43, 40], [36, 34], [30, 38]])} c={white} />
        <L d="M33 26L30 36M42 22L41 38M51 21L51 36M60 22L61 38M69 25L72 36M25 30L76 30" w={1.4} c={red[0]} o={0.6} />
        <T d="M27 35Q50 41 73 35" c={gold[0]} w={1.6} />
        <Hi x={30} y={58} rx={1.6} ry={9} r={0} o={0.6} />
      </g>
    )
  },
  jellyfish: () => (
    <g>
      <L d={ov(82, 24, 2.6, 2.6)} w={1.2} c={sky[1]} /><L d={ov(16, 30, 2, 2)} w={1.2} c={sky[1]} /><L d={ov(86, 60, 1.8, 1.8)} w={1.2} c={sky[1]} />
      <T d="M36 54Q31 64 37 72Q43 80 37 90" c={purple[2]} w={3} />
      <T d="M46 56Q50 66 44 76Q40 84 46 92" c={pink[0]} w={3} />
      <T d="M56 56Q52 66 58 76Q62 84 56 92" c={purple[2]} w={3} />
      <T d="M64 54Q69 64 63 72Q57 80 63 88" c={pink[0]} w={3} />
      <S d="M22 56C20 18 80 18 78 56Q72 52 66 57Q60 52 54 57Q50 53 46 57Q40 52 34 57Q28 52 22 56Z" c={['#c99ad6', '#9468a8', '#ecd3f3']} />
      <Face x={50} y={42} s={1} />
      <Hi x={36} y={32} rx={5} ry={2.4} r={-40} />
    </g>
  ),
  jet: () => (
    <g>
      <S d={sm(sc(24, 74, 13, 6, 3, 0.55))} c={white} lw={1.3} />
      <S d={sm(sc(82, 82, 9, 5, 2.4, 0.55))} c={white} lw={1.2} />
      <L d="M4 74L18 69M2 66L16 62" w={1.4} c={grey[0]} dash="3 2.6" />
      <g transform="rotate(-18 50 50)">
        <S d={pg([[13, 48], [20, 30], [29, 30], [30, 48]], 3)} c={red} />
        <S d={pg([[46, 48], [38, 34], [46, 34], [60, 48]], 2)} c={grey} lw={1.3} />
        <S d={sm([[12, 52], [16, 46], [70, 44], [86, 46], [93, 50], [86, 56], [16, 58]])} c={white} />
        <L d="M18 54.5L88 52.5" w={2.4} c={red[0]} />
        {[40, 47, 54, 61, 68].map(x => <circle key={x} cx={x} cy="48.5" r="1.4" fill={sky[0]} stroke={INK} strokeWidth=".5" />)}
        <F d={sm([[80, 46.5], [86, 47], [89, 50], [82, 50]])} c={sky[0]} />
        <S d={pg([[44, 54], [62, 54], [48, 74], [40, 74]], 2)} c={grey} />
      </g>
    </g>
  ),
  jug: () => (
    <g>
      <Sh y={89} rx={26} />
      <T d="M66 36Q84 38 82 54Q80 66 68 70" c={sky[0]} w={5} />
      <S d={sm([[32, 28], [64, 26], [68, 40], [72, 62], [66, 85], [34, 85], [28, 62], [32, 44]])} c={cream} />
      <S d={sm([[31, 26], [19, 19], [23, 30], [32, 34]])} c={cream} />
      <S d={ov(48, 27, 17, 4)} c={white} lw={1.4} />
      <F d={ov(48, 27.5, 13.5, 2.4)} c={sky[0]} />
      <S d={rr(30, 54, 41, 7, 2)} c={sky} lw={1.3} />
      <F d={ov(40, 70, 1.6, 1.6)} c={sky[0]} /><F d={ov(50, 72, 1.6, 1.6)} c={sky[0]} /><F d={ov(60, 70, 1.6, 1.6)} c={sky[0]} />
      <Hi x={37} y={42} rx={1.8} ry={7} r={0} o={0.6} />
    </g>
  ),
  juice: () => (
    <g>
      <Sh y={89} rx={22} />
      <T d="M57 42L65 12L75 9" c={pink[0]} w={3} />
      <S d={pg([[30, 26], [70, 26], [66, 87], [34, 87]], 4)} c={glass} lw={0} />
      <S d={pg([[31.5, 38], [68.5, 38], [65.6, 85.5], [34.4, 85.5]], 3)} c={orange} lw={0} />
      <F d={ov(50, 38.5, 18.5, 2)} c={yellow[2]} o={0.8} />
      <L d={pg([[30, 26], [70, 26], [66, 87], [34, 87]], 4)} w={1.8} />
      <S d={ov(31, 28, 10, 10)} c={orange} lw={1.3} />
      <F d={ov(31, 28, 7.6, 7.6)} c={yellow[2]} />
      <L d="M31 20.5L31 35.5M23.5 28L38.5 28M25.7 22.7L36.3 33.3M36.3 22.7L25.7 33.3" w={0.8} c={orange[0]} />
      <Hi x={38} y={56} rx={1.6} ry={10} r={0} o={0.7} />
    </g>
  ),
  jump: () => (
    <g>
      <Sh y={91} rx={16} />
      <L d="M36 90L33 94M50 92L50 96M64 90L67 94" w={1.4} o={0.6} />
      <Kid y={-6} sk={skin[0]} hc={hBlond} hs="pony" top={sky} bot={red} m="big"
        aL={[[41, 45], [33, 35], [27, 24]]} aR={[[59, 45], [67, 35], [73, 24]]}
        lL={[[46, 61], [38, 68], [42, 77]]} lR={[[54, 61], [62, 68], [58, 77]]} />
    </g>
  ),
  kangaroo: () => {
    const k: C3 = ['#c98d5a', '#9a6638', '#e8bb8f']
    return (
      <g>
        <Sh y={88} rx={36} />
        <T d="M60 76Q78 81 93 87" c={k[0]} w={6} />
        <S d={sm([[30, 86], [54, 83], [59, 88], [32, 90]])} c={k} lw={1.5} />
        <S d={ov(57, 68, 13, 15)} c={k} />
        <S d={sm([[40, 40], [52, 36], [62, 48], [62, 68], [52, 80], [40, 76], [36, 60]])} c={k} />
        <S d={ov(48, 64, 7.5, 10)} c={k} lw={0} o={0.6} />
        <S d={sm([[46, 58], [44, 54], [47, 57]])} c={k} lw={1} />
        <S d={ov(48, 60, 5, 4.5)} c={k} lw={1.2} />
        <Ey x={46.5} y={59.5} r={1} />
        <L d="M40 64Q48 70 56 64" w={1.6} />
        <T d="M42 50Q36 56 38 61" c={k[0]} w={3.5} />
        <S d={sm([[46, 22], [48, 7], [52, 21]])} c={k} lw={1.4} />
        <S d={sm([[50, 23], [56, 9], [56, 25]])} c={k} lw={1.4} />
        <S d={sm([[38, 22], [48, 20], [53, 28], [48, 36], [36, 38], [26, 36], [24, 32], [32, 28]])} c={k} />
        <Ey x={40} y={27} r={1.9} />
        <F d={ov(25.5, 32.5, 1.8, 1.4)} c={DK} />
        <Ck x={38} y={33} />
      </g>
    )
  },
  key: () => (
    <g>
      <Sh y={78} rx={34} />
      <g transform="rotate(-20 50 50)">
        <S d={rr(38, 46, 46, 8, 3)} c={gold} />
        <S d={pg([[70, 53], [79, 53], [79, 64], [74.5, 64], [74.5, 60], [70, 60]], 1)} c={gold} lw={1.5} />
        <S d={rr(60, 53, 6, 8, 1)} c={gold} lw={1.5} />
        <S d={ov(26, 50, 14, 14)} c={gold} />
        <S d={ov(26, 50, 6, 6)} c={[PAPER, PAPER, PAPER]} lw={1.5} />
      </g>
      <Hi x={20} y={47} rx={3} ry={1.6} r={-40} />
      <St x={84} y={28} r={4.5} />
    </g>
  ),
  king: () => (
    <Bust sk={skin[0]} hc={hBrn} hs="short" top={red} beard bg={gold}>
      <S d={sm([[24, 74], [40, 67], [50, 76], [60, 67], [76, 74], [72, 84], [50, 87], [28, 84]])} c={white} />
      {[[34, 76], [44, 80], [56, 80], [66, 76], [50, 84]].map(([x, y], i) => <path key={i} d={`M${x} ${y - 1.6}L${x + 1} ${y + 1}L${x - 1} ${y + 1}Z`} fill={DK} />)}
      <S d={pg([[33, 30], [33, 12], [41.5, 21], [50, 8], [58.5, 21], [67, 12], [67, 30]], 2)} c={gold} />
      <S d={ov(50, 26, 2.6, 2.4)} c={red} lw={0.9} /><S d={ov(40, 26, 2, 2)} c={sky} lw={0.9} /><S d={ov(60, 26, 2, 2)} c={sky} lw={0.9} />
    </Bust>
  ),
  kit: () => (
    <g>
      <Sh y={89} rx={36} />
      <T d="M40 32L40 24Q40 20 44 20L56 20Q60 20 60 24L60 32" c={dark[0]} w={3.5} />
      <S d={rr(15, 32, 70, 52, 6)} c={red} />
      <L d="M15 44L85 44" w={1.5} />
      <S d={rr(46, 40, 8, 6, 1.5)} c={gold} lw={1.1} />
      <S d={pg([[45, 50], [55, 50], [55, 57], [62, 57], [62, 67], [55, 67], [55, 74], [45, 74], [45, 67], [38, 67], [38, 57], [45, 57]], 1.5)} c={white} />
      <Hi x={24} y={38} rx={5} ry={1.4} r={0} />
    </g>
  ),
  kite: () => (
    <g>
      <L d="M50 64Q36 80 18 93" w={1} o={0.8} />
      <L d="M50 64Q57 70 53 76Q49 82 55 88" w={1.3} />
      <S d={sm([[53, 72], [59, 69], [58, 75]])} c={pink} lw={1} /><S d={sm([[53, 72], [47, 70], [48, 76]])} c={pink} lw={1} />
      <S d={sm([[54, 84], [60, 81], [59, 87]])} c={sky} lw={1} /><S d={sm([[54, 84], [48, 82], [49, 88]])} c={sky} lw={1} />
      <S d={pg([[50, 10], [26, 34], [50, 34]], 1)} c={red} lw={0} />
      <S d={pg([[50, 10], [74, 34], [50, 34]], 1)} c={yellow} lw={0} />
      <S d={pg([[26, 34], [50, 64], [50, 34]], 1)} c={sky} lw={0} />
      <S d={pg([[74, 34], [50, 64], [50, 34]], 1)} c={green} lw={0} />
      <L d={pg([[50, 10], [74, 34], [50, 64], [26, 34]], 2)} w={2.2} />
      <L d="M50 10L50 64M26 34L74 34" w={1.2} />
      <S d={sm(sc(82, 72, 7, 5, 2, 0.6))} c={white} lw={1.1} />
    </g>
  ),
  lamp: () => (
    <g>
      <ellipse cx="50" cy="46" rx="38" ry="30" fill={gold[2]} opacity=".35" filter="url(#bloom)" />
      <Sh y={88} rx={22} />
      <S d={sm([[37, 85], [39, 72], [50, 63], [61, 72], [63, 85]])} c={teal} />
      <T d="M50 66L50 48" c={gold[1]} w={3.4} />
      <F d={ov(50, 51, 10, 3)} c="#fff" o={0.85} />
      <S d={pg([[36, 19], [64, 19], [76, 50], [24, 50]], 5)} c={yellow} />
      <L d="M25 50L75 50" w={2.4} c={orange[0]} />
      <L d="M40 22L33 47M50 21L50 48M60 22L67 47" w={0.9} c={yellow[1]} o={0.6} />
      <Hi x={38} y={30} rx={2} ry={7} r={20} />
    </g>
  ),
  leaf: () => (
    <g>
      <Sh y={87} rx={28} />
      <T d="M30 80L20 90" c={leaf[1]} w={2.6} />
      <S d={sm([[30, 80], [23, 60], [29, 38], [47, 20], [79, 12], [76, 40], [64, 62], [46, 76]])} c={leaf} />
      <L d="M30 80Q50 50 77 14" c={leaf[1]} />
      <L d="M40 64Q34 56 30 50M40 64Q54 63 63 58M50 49Q45 40 42 32M50 49Q62 46 70 40M61 33Q59 26 59 21M61 33Q67 32 73 28" w={1.3} c={leaf[1]} />
      <Hi x={38} y={42} rx={6} ry={2.4} r={-50} o={0.5} />
    </g>
  ),
  leg: () => (
    <g>
      <Sh y={89} rx={26} />
      <T d="M50 30Q56 52 48 74" c={skin[2][0]} w={17} />
      <L d="M50 50Q54 52 56 50" w={1.2} o={0.6} />
      <S d={pg([[37, 6], [63, 6], [65, 36], [36, 36]], 6)} c={sky} />
      <L d="M37 31L64 31" w={1.2} c={sky[1]} />
      <S d={rr(39, 68, 18, 12, 2)} c={white} lw={1.5} />
      <L d="M39.5 71.5L56.5 71.5" w={1.6} c={red[0]} />
      <S d={sm([[37, 78], [58, 77], [73, 81], [76, 88], [37, 89]])} c={red} />
      <L d="M37 86.5L76 86.5" w={1.2} c={PAPER} />
      <L d="M52 79L56 81M56 78.6L60 80.6" w={1.1} c={PAPER} />
      <Hi x={46} y={52} rx={1.8} ry={7} r={-8} o={0.5} />
    </g>
  ),
  lemon: () => (
    <g>
      <Sh y={87} rx={36} />
      <S d={lf(60, 42, 82, 24, 0.33)} c={leaf} lw={1.3} />
      <S d={sm([[10, 52], [18, 42], [34, 36], [50, 38], [62, 45], [69, 52], [62, 60], [46, 66], [30, 66], [18, 61]])} c={yellow} />
      <Hi x={30} y={44} rx={7} ry={2.2} r={-12} />
      <S d={ov(70, 70, 16, 16)} c={yellow} />
      <S d={ov(70, 70, 12.6, 12.6)} c={['#fbefb6', '#e2cc79', '#fffbe6']} lw={0} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map(i => <F key={i} d={sm(petal(70, 70, 11.5, i * 0.785 + 0.39, 0.22))} c={yellow[0]} o={0.75} />)}
    </g>
  ),
  lettuce: () => {
    const lt: C3 = ['#9fc77a', '#6f9a4e', '#d5ebb8']
    return (
      <g>
        <Sh y={89} rx={34} />
        <S d={sm(sc(50, 58, 30, 8, 4.5, 0.85))} c={lt} />
        <S d={sm(sc(50, 60, 21, 7, 3.4, 0.9))} c={lt} />
        <S d={sm(sc(50, 62, 11, 5, 2.4))} c={['#d5e69c', '#a2b866', '#eef6cc']} lw={1.4} />
        <L d="M50 82Q38 66 28 46M50 82Q62 66 72 46M50 82L50 50M50 82Q30 74 20 62M50 82Q70 74 80 62" w={1.2} c={lt[2]} o={0.9} />
      </g>
    )
  },
  lion: () => {
    const mane: C3 = ['#c9763a', '#9a5224', '#e8a66e']
    return (
      <g>
        <Sh y={91} rx={28} />
        <S d={sm(sc(50, 49, 32, 12, 6))} c={mane} />
        <S d={ov(33, 30, 6, 6)} c={gold} /><S d={ov(67, 30, 6, 6)} c={gold} />
        <F d={ov(33, 30.5, 3, 3)} c={pink[0]} /><F d={ov(67, 30.5, 3, 3)} c={pink[0]} />
        <S d={ov(50, 51, 21, 20)} c={gold} />
        <S d={ov(50, 59, 10, 7.5)} c={cream} lw={1.3} />
        <S d={sm([[46, 54], [54, 54], [50, 58]])} c={['#a5604e', '#7a3f32', '#c98a78']} lw={1} />
        <L d="M50 58L50 61M46 62Q50 65 54 62" w={1.3} />
        <Ey x={42} y={47} r={2.3} /><Ey x={58} y={47} r={2.3} />
        <Ck x={37} y={55} /><Ck x={63} y={55} />
        <circle cx="44" cy="60" r=".7" fill={DK} /><circle cx="56" cy="60" r=".7" fill={DK} /><circle cx="45" cy="62.5" r=".7" fill={DK} /><circle cx="55" cy="62.5" r=".7" fill={DK} />
      </g>
    )
  },
  lip: () => {
    const lip: C3 = ['#d9707a', '#a94a56', '#f2aab0']
    return (
      <g>
        <S d="M16 50C26 40 36 34 44 38Q50 41 56 38C64 34 74 40 84 50C70 52 60 50 50 52C40 50 30 52 16 50Z" c={lip} />
        <S d="M16 50C30 52 40 50 50 52C60 50 70 52 84 50C76 66 62 72 50 72C38 72 24 66 16 50Z" c={lip} />
        <L d="M16 50C30 54 40 51 50 53C60 51 70 54 84 50" w={2} />
        <Hi x={50} y={62} rx={7} ry={2.4} r={0} />
        <Hi x={36} y={42} rx={4} ry={1.4} r={-20} o={0.5} />
      </g>
    )
  },
  log: () => (
    <g>
      <Sh y={84} rx={42} />
      <S d={pg([[22, 42], [80, 40], [87, 46], [89, 58], [85, 70], [78, 75], [22, 78]], 5)} c={brown} />
      <L d="M34 48Q54 46 76 48M40 58Q60 56 84 58M32 68Q52 66 74 69" w={1.4} c={dbrown[0]} />
      <S d={ov(22, 60, 12, 18)} c={tan} />
      <L d={ov(22, 60, 8, 12)} w={1.2} c={brown[1]} /><L d={ov(22, 60, 4, 6)} w={1.2} c={brown[1]} />
      <circle cx="22" cy="60" r="1" fill={brown[1]} />
      <T d="M60 41Q60 34 64 30" c={leaf[1]} w={1.6} />
      <S d={lf(64, 30, 74, 24, 0.4)} c={leaf} lw={1.1} />
      <S d={lf(62, 33, 54, 26, 0.4)} c={leaf} lw={1.1} />
    </g>
  ),
}
