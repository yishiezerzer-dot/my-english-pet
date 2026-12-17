// Word pictures, ids starting m..z. See Pic.tsx and docs/OVERHAUL.md (art rules).
// Storybook watercolour: wobbly washes (#wc), sepia ink lines (#ink), paper highlights, soft ground shadows.
import type { ReactElement } from 'react'
import type { PicFn } from './Pic'

type Pt = [number, number]
type El = ReactElement

/* palette: theme tokens + soft naturals */
const INK = '#6e5640', DK = '#4a3626', PAPER = '#fffaf0'
const SKIN = '#f2c6a0', CHEEK = '#e48a86'
const TERRA = '#c2623a', HONEY = '#e39a4f', SAGE = '#79a46a', SAGE_D = '#58814b', SKY = '#78a9c4', SKY_D = '#567f97'
const ROSE = '#d8889a', ROSE_D = '#b26579', PLUM = '#8a6aa0', GOLD = '#e8b64a', GOLD_D = '#b8872a', CREAM = '#f6ead2'
const BROWN = '#a3714a', BROWN_D = '#7a5236', RED = '#d0503d', ORANGE = '#e8873a', GREY = '#b4b0aa', GREY_D = '#7d7870'
const PINK = '#eba3ad', FUR = '#fbf3e4', TAN = '#e2b88c', MUD = '#8d6446'

/* ---------- path helpers ---------- */
const n1 = (v: number) => Math.round(v * 10) / 10
const fp = (p: Pt) => `${n1(p[0])} ${n1(p[1])}`

/** smooth closed (or open) curve through points (Catmull-Rom) */
function curve(pts: Pt[], closed = true): string {
  const n = pts.length
  const at = (i: number) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))]
  let d = `M${fp(pts[0])}`
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2)
    d += `C${fp([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${fp([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${fp(c)}`
  }
  return closed ? d + 'Z' : d
}
function rng(seed: number) {
  let s = Math.abs(Math.round(seed * 7919)) % 233280 || 7
  return () => (s = (s * 9301 + 49297) % 233280) / 233280
}
/** hand-cut ellipse */
function blob(cx: number, cy: number, rx: number, ry = rx, j = 0.05, n = 10): string {
  const r = rng(cx * 3 + cy * 7 + rx)
  return curve(Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, k = 1 + (r() - 0.5) * 2 * j
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k] as Pt
  }))
}
/** polygon with soft corners and slightly wavy edges */
function poly(pts: Pt[], rad = 2.5, j = 0.6): string {
  const r = rng(pts[0][0] + pts[0][1] * 3 + pts.length)
  const out: Pt[] = []
  const n = pts.length
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + n - 1) % n], s = pts[(i + 1) % n]
    const toward = (t: Pt): Pt => {
      const dx = t[0] - p[0], dy = t[1] - p[1], len = Math.hypot(dx, dy) || 1, k = Math.min(rad, len / 3) / len
      return [p[0] + dx * k, p[1] + dy * k]
    }
    out.push(toward(q), toward(s), [(p[0] + s[0]) / 2 + (r() - 0.5) * 2 * j, (p[1] + s[1]) / 2 + (r() - 0.5) * 2 * j])
  }
  return curve(out)
}
const box = (x: number, y: number, w: number, h: number, rad = 3, j = 0.6) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], rad, j)
/** alternating radii around a centre: flowers, splashes, sun rays */
function burst(cx: number, cy: number, r1: number, r2: number, n: number, rot = -90): Pt[] {
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = ((rot + (i * 180) / n) * Math.PI) / 180, r = i % 2 ? r2 : r1
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as Pt
  })
}
/** scalloped outline (curly hair, clouds): arcs bulging outward between points on an ellipse */
function curlD(cx: number, cy: number, rx: number, ry: number, n: number, from = 0, to = 360): string {
  const pts = Array.from({ length: n + 1 }, (_, i) => { const a = ((from + ((to - from) * i) / n) * Math.PI) / 180; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as Pt })
  return `M${fp(pts[0])}` + pts.slice(1).map((p, i) => { const q = pts[i], r = n1(Math.hypot(p[0] - q[0], p[1] - q[1]) * 0.56); return `A${r} ${r} 0 0 1 ${fp(p)}` }).join('') + 'Z'
}
const sc = (x: number, y: number, s: number, pts: Pt[]) => pts.map(([a, b]) => [x + a * s, y + b * s] as Pt)

/* ---------- paint helpers ---------- */
/** invisible full-frame box: keeps a filter region non-empty for perfectly straight lines (zero-width bbox) */
const FRAME = <rect x={-20} y={-20} width={140} height={140} fill="none" />
const INKL = { fill: 'none', stroke: INK, strokeLinecap: 'round', strokeLinejoin: 'round', filter: 'url(#ink)' } as const

/** watercolour wash + sepia rim shade + ink outline.
 *  flags: s = soft filter (small parts), f = no rim shade, o = no outline, t = thin outline */
function W(d: string, fill: string, fl = '', inner?: El): El {
  const f = fl.includes('s') ? 'url(#wc-soft)' : 'url(#wc)'
  return (
    <g>
      <path d={d} fill={fill} filter={f} />
      {!fl.includes('f') && <path d={d} fill={INK} opacity={0.12} transform="translate(1.2 1.4)" filter={f} />}
      {inner}
      {!fl.includes('o') && (/[st]/.test(fl)
        ? <g filter="url(#ink)">{FRAME}<path d={d} {...INKL} filter={undefined} strokeWidth={fl.includes('t') ? 1.4 : 2.1} /></g>
        : <path d={d} {...INKL} strokeWidth={2.1} />)}
    </g>
  )
}
/** wobbly ellipse wash with inner shade and a paper highlight. extra flag: n = no highlight */
function E(cx: number, cy: number, rx: number, ry: number, fill: string, fl = ''): El {
  const small = Math.max(rx, ry) < 7
  const inner = (
    <>
      {!small && <path d={blob(cx + rx * 0.22, cy + ry * 0.26, rx * 0.7, ry * 0.66)} fill={INK} opacity={0.09} filter="url(#wc-soft)" />}
      {!fl.includes('n') && hl(cx - rx * 0.36, cy - ry * 0.42, Math.max(0.8, rx * 0.26), Math.max(0.5, ry * 0.15))}
    </>
  )
  return W(blob(cx, cy, rx, ry), fill, fl + 'f' + (small ? 's' : '') + (Math.max(rx, ry) < 4 ? 't' : ''), inner)
}
const hl = (cx: number, cy: number, rx: number, ry: number, rot = -30) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={PAPER} opacity={0.6} filter="url(#wc-soft)" transform={`rotate(${rot} ${cx} ${cy})`} />
)
const straight = (d: string) => !/[QqCcTtSsAa]/.test(d)
const L = (d: string, w = 2, c = INK) =>
  straight(d) || w > 2.4 ? <g filter="url(#ink)">{FRAME}<path d={d} {...INKL} filter={undefined} stroke={c} strokeWidth={w} /></g> : <path d={d} {...INKL} stroke={c} strokeWidth={w} />
const sh = (cx = 50, cy = 88, rx = 28, ry = 4) => (
  <g fill={INK}>
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} opacity={0.09} />
    <ellipse cx={cx} cy={cy} rx={rx * 0.72} ry={ry * 0.62} opacity={0.1} />
  </g>
)
const limb = (d: string, c: string, w = 4.4) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round" filter="url(#ink)">
    {FRAME}
    <path d={d} stroke={INK} strokeWidth={w + 2.3} />
    <path d={d} stroke={c} strokeWidth={w} />
  </g>
)
const eye = (x: number, y: number, r = 1.7) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={DK} />
    <circle cx={x + r * 0.35} cy={y - r * 0.38} r={r * 0.38} fill={PAPER} />
  </g>
)
const cheek = (x: number, y: number, r = 2.4) => <ellipse cx={x} cy={y} rx={r} ry={r * 0.65} fill={CHEEK} opacity={0.42} filter="url(#wc-soft)" />
const dot = (x: number, y: number, r = 1.2, c = DK) => <circle cx={x} cy={y} r={r} fill={c} />
const star = (x: number, y: number, r: number, c = GOLD) =>
  W(`M${x} ${y - r}Q${x + r * 0.22} ${y - r * 0.22} ${x + r} ${y}Q${x + r * 0.22} ${y + r * 0.22} ${x} ${y + r}Q${x - r * 0.22} ${y + r * 0.22} ${x - r} ${y}Q${x - r * 0.22} ${y - r * 0.22} ${x} ${y - r}Z`, c, 'sft')
const heart = (x: number, y: number, s: number, c = ROSE) =>
  W(`M${x} ${y + 4 * s}C${x - 7 * s} ${y - s} ${x - 4 * s} ${y - 7 * s} ${x} ${y - 3 * s}C${x + 4 * s} ${y - 7 * s} ${x + 7 * s} ${y - s} ${x} ${y + 4 * s}Z`, c, 'st')
const drop = (x: number, y: number, s = 1, c = SKY, rot = 0) => (
  <g transform={`rotate(${rot} ${x} ${y})`}>
    {W(`M${x} ${y - 5 * s}Q${x + 3.8 * s} ${y} ${x + 3.6 * s} ${y + 1.6 * s}A${3.6 * s} ${3.6 * s} 0 0 1 ${x - 3.6 * s} ${y + 1.6 * s}Q${x - 3.8 * s} ${y} ${x} ${y - 5 * s}Z`, c, 'st')}
  </g>
)
const leaf = (x: number, y: number, len: number, ang: number, c = SAGE) => (
  <g transform={`translate(${x} ${y}) rotate(${ang})`}>
    {W(`M0 0Q${len * 0.45} ${-len * 0.34} ${len} 0Q${len * 0.45} ${len * 0.34} 0 0Z`, c, 'st')}
    {L(`M1 0Q${len * 0.5} ${-len * 0.04} ${len * 0.85} 0`, 0.9, SAGE_D)}
  </g>
)
const cloud = (x: number, y: number, s = 1, c = PAPER) =>
  W(curve(sc(x, y, s, [[-14, 5], [-15, -1], [-9, -6], [-3, -5], [2, -10], [10, -7], [12, -1], [16, 3], [10, 7], [-6, 8]])), c, s < 0.8 ? 'st' : '')
const bub = (x: number, y: number, r: number) => (
  <g>
    <path d={blob(x, y, r, r, 0.02)} fill={SKY} opacity={0.16} />
    {L(blob(x, y, r, r, 0.02), 1.2, SKY_D)}
    {L(`M${x - r * 0.55} ${y - r * 0.1}Q${x - r * 0.5} ${y - r * 0.55} ${x - r * 0.05} ${y - r * 0.6}`, 1, PAPER)}
  </g>
)
const Z = (x: number, y: number, s = 1) => L(`M${x} ${y}h${3 * s}l${-3 * s} ${3.4 * s}h${3 * s}`, 1.6)
const zz = (x: number, y: number) => <g>{Z(x, y, 0.8)}{Z(x + 5, y - 6, 1)}{Z(x + 11, y - 13, 1.25)}</g>
const note = (x: number, y: number, c: string) => <g>{L(`M${x + 2.8} ${y - 0.5}V${y - 12}q4 2 5 6`, 1.8)}{E(x, y, 3.3, 2.5, c, 'n')}</g>
const flower = (x: number, y: number, c: string) => <g>{W(curve(burst(x, y, 7, 3.4, 5)), c, 's')}{E(x, y, 2.4, 2.4, GOLD, 'n')}</g>
const tuft = (x: number, y: number) => L(`M${x} ${y}l1.5 -5 l1 5 l1.8 -6 l1 6 l1.6 -4 l.8 4`, 1.3, SAGE_D)
/** place a figure drawn in the standard frame (feet at y 88) at x with scale s */
const at = (x: number, s: number, el: El, y = 88) => <g transform={`translate(${x} ${y}) scale(${s}) translate(-50 -88)`}>{el}</g>

/* ---------- people ---------- */
type Mood = 'happy' | 'sad' | 'sleep' | 'o' | 'yawn' | 'calm' | 'shh'
type Hair = 'girl' | 'bob' | 'bun' | 'short'

function face(cx: number, cy: number, s = 1, mood: Mood = 'happy'): El {
  const ex = 3.8 * s, lw = 1.1 + 0.3 * s, my = cy + 4 * s
  const shut = (x: number) => L(`M${x - 2 * s} ${cy}Q${x} ${cy + 1.8 * s} ${x + 2 * s} ${cy}`, lw)
  const eyes = mood === 'sleep' || mood === 'yawn' ? <>{shut(cx - ex)}{shut(cx + ex)}</> : <>{eye(cx - ex, cy, 1.6 * s)}{eye(cx + ex, cy, 1.6 * s)}</>
  let mouth: El
  if (mood === 'sad') mouth = <>{L(`M${cx - 2.6 * s} ${my + 1.6 * s}Q${cx} ${my - 0.6 * s} ${cx + 2.6 * s} ${my + 1.6 * s}`, lw)}{L(`M${cx - ex - 1.8 * s} ${cy - 2.4 * s}L${cx - ex + 1.6 * s} ${cy - 3.6 * s}M${cx + ex + 1.8 * s} ${cy - 2.4 * s}L${cx + ex - 1.6 * s} ${cy - 3.6 * s}`, lw * 0.8)}{drop(cx + ex + 0.8 * s, cy + 3.4 * s, 0.42 * s)}</>
  else if (mood === 'o') mouth = E(cx, my + 0.8 * s, 1.8 * s, 2.3 * s, '#9b3f3a', 'n')
  else if (mood === 'yawn') mouth = E(cx, my + 1.2 * s, 2.3 * s, 3.2 * s, '#9b3f3a', 'n')
  else if (mood === 'shh') mouth = E(cx, my + 0.4 * s, 1.1 * s, 1.1 * s, '#9b3f3a', 'no')
  else if (mood === 'calm') mouth = L(`M${cx - 1.8 * s} ${my}Q${cx} ${my + 1.4 * s} ${cx + 1.8 * s} ${my}`, lw)
  else mouth = L(`M${cx - 2.8 * s} ${my - 0.3 * s}Q${cx} ${my + 2.8 * s} ${cx + 2.8 * s} ${my - 0.3 * s}`, lw)
  return <g>{cheek(cx - 6 * s, cy + 2.8 * s, 2.1 * s)}{cheek(cx + 6 * s, cy + 2.8 * s, 2.1 * s)}{eyes}{mouth}</g>
}
/** hair cap over the top of a head */
function capD(cx: number, cy: number, r: number, short = false) {
  const e = short ? -0.12 : 0.18, f = short ? 0.72 : 0.58
  const P = (a: number, b: number) => `${n1(cx + r * a)} ${n1(cy + r * b)}`
  return `M${P(-1.04, e)}C${P(-1.1, -1.3)} ${P(1.1, -1.3)} ${P(1.04, e)}C${P(0.8, -0.4)} ${P(0.3, -0.48)} ${P(0, -f)}C${P(-0.35, -0.38)} ${P(-0.8, -0.3)} ${P(-1.04, e)}Z`
}
function head(cx: number, cy: number, r: number, hair: string, style: Hair, mood: Mood = 'happy'): El {
  const P = (a: number, b: number): Pt => [cx + r * a, cy + r * b]
  return (
    <g>
      {style === 'girl' && W(curve([P(-1.05, -0.4), P(0, -1.15), P(1.05, -0.4), P(1.25, 0.9), P(1.1, 1.5), P(-1.1, 1.5), P(-1.25, 0.9)]), hair)}
      {style === 'bob' && W(blob(cx, cy + r * 0.15, r * 1.2, r * 1.12), hair)}
      {style === 'bun' && E(cx, cy - r * 1.05, r * 0.45, r * 0.4, hair, 'n')}
      {E(cx, cy, r, r * 1.02, SKIN, 'n')}
      {W(capD(cx, cy, r, style === 'short'), hair)}
      {face(cx, cy + r * 0.22, r / 11, mood)}
    </g>
  )
}
const SHIRT = curve([[40.5, 40], [50, 38.5], [59.5, 40], [61.5, 52], [60.5, 64], [50, 65.5], [39.5, 64], [38.5, 52]])
const DRESS = curve([[41.5, 40], [50, 38.5], [58.5, 40], [60.5, 52], [65, 69], [50, 71.5], [35, 69], [39.5, 52]])
const ARMS = ['M41.5 44 Q37 52 36.5 60.5', 'M58.5 44 Q63 52 63.5 60.5']
const endPt = (d: string): Pt => { const t = d.match(/-?\d*\.?\d+/g) ?? ['0', '0']; return [+t[t.length - 2], +t[t.length - 1]] }
const hand = (d: string) => { const [x, y] = endPt(d); return E(x, y, 2.7, 2.7, SKIN, 'n') }
type FigO = { hair: string; style: Hair; top: string; dress?: boolean; pants?: string; arms?: string[]; legs?: string[]; mood?: Mood; noFeet?: boolean; deco?: El }
/** standard child/adult figure: head centre (50,27), feet at y ~86 */
function fig(o: FigO): El {
  const legs = o.legs ?? (o.dress ? ['M46 69 L45.5 84', 'M54 69 L54.5 84'] : ['M46 62 L45.5 84', 'M54 62 L54.5 84'])
  const arms = o.arms ?? ARMS
  return (
    <g>
      {legs.map((d, i) => { const [x, y] = endPt(d); return <g key={'l' + i}>{limb(d, o.pants ?? SKIN, 5)}{!o.noFeet && E(x + (i ? 1.6 : -1.6), y + 1, 3.6, 2.2, BROWN_D, 'n')}</g> })}
      {W(o.dress ? DRESS : SHIRT, o.top)}
      {o.deco}
      {arms.map((d, i) => <g key={'a' + i}>{limb(d, SKIN, 4.2)}{hand(d)}{E(i ? 58.5 : 41.5, 44.5, 4, 4.4, o.top, 'n')}</g>)}
      {head(50, 27, 11, o.hair, o.style, o.mood)}
    </g>
  )
}
/** friendly dog head */
function dog(cx: number, cy: number, s = 1, closed = false): El {
  const k = (v: number) => v * s
  const e = (x: number) => closed ? L(`M${x - k(2.2)} ${cy - k(1.5)}q${k(2.2)} ${k(2.2)} ${k(4.4)} 0`, 1.5) : eye(x, cy - k(1.5), k(1.9))
  return (
    <g>
      {E(cx, cy, k(15), k(13), '#dcae74')}
      <g transform={`rotate(16 ${cx - k(14)} ${cy})`}>{E(cx - k(14), cy + k(2), k(5), k(10), BROWN)}</g>
      <g transform={`rotate(-16 ${cx + k(14)} ${cy})`}>{E(cx + k(14), cy + k(2), k(5), k(10), BROWN)}</g>
      {E(cx, cy + k(5.5), k(7.5), k(5.5), CREAM, 'n')}
      {E(cx, cy + k(2.8), k(2.8), k(2), DK, 'n')}
      {e(cx - k(5.5))}{e(cx + k(5.5))}
      {E(cx + k(1), cy + k(9.2), k(2), k(2.4), ROSE, 'n')}
      {L(`M${cx - k(3.5)} ${cy + k(6.5)}Q${cx} ${cy + k(9)} ${cx + k(3.5)} ${cy + k(6.5)}`, 1.4)}
      {cheek(cx - k(8.5), cy + k(4))}{cheek(cx + k(8.5), cy + k(4))}
    </g>
  )
}
/** horizontal pencil, tip at (16,50), eraser at x 84 */
const pencil = (tf: string) => (
  <g transform={tf}>
    {W(box(74, 44, 10, 12, 3), ROSE)}
    {W(box(68, 43.5, 7, 13, 1), GREY, 's')}
    {W(box(32, 44, 37, 12, 1.5), GOLD)}
    {L('M34 48 H67 M34 52 H67', 1, GOLD_D)}
    {W(poly([[32, 44], [32, 56], [17, 50]], 1), '#f0d2a8', 's')}
    {W(poly([[22.5, 47.6], [22.5, 52.4], [16.5, 50]], 0.6), DK, 'so')}
  </g>
)
const sockArt = (c: string, c2: string) => (
  <g>
    {W(curve([[38, 16], [62, 16], [62, 56], [76, 64], [82, 74], [74, 86], [52, 84], [40, 74], [38, 58]]), c)}
    {L('M38.6 36 H61.4 M38.6 46 H61.4', 4, PAPER)}
    {W(curve([[38.5, 62], [46, 67], [50, 77], [44, 81], [39, 74]]), c2, 's')}
    {W(curve([[73, 64], [82, 72], [76, 85], [68, 84], [71, 74]]), c2, 's')}
    {W(box(37, 14, 26, 10, 2.5), c2)}
    {L('M42 16 V22 M47 16 V22 M52 16 V22 M57 16 V22', 1, PAPER)}
  </g>
)
const shoe = (x: number, y: number, c: string) => (
  <g transform={`translate(${x} ${y})`}>
    {W(curve([[2, 22], [1, 10], [8, 6], [18, 4], [22, 0], [30, 1], [34, 10], [46, 13], [54, 18], [56, 24]]), c)}
    {W(box(-1, 21, 58, 6, 3), PAPER, 's')}
    {L('M19 6 l6 5 M16 9 l6 5 M23 5 l-5 6 M27 7 l-5 6', 1.3, PAPER)}
    {hl(44, 15, 4, 1.4, 15)}
  </g>
)
const RUG: [number, number, string][] = [[40, 18, TERRA], [33, 14.5, HONEY], [26, 11.5, SAGE], [19, 8.5, ROSE], [12, 5.5, GOLD], [5, 2.5, TERRA]]
const DOTC = [RED, GOLD, SAGE, SKY, PLUM, ORANGE, ROSE, TERRA, SAGE_D, HONEY]
const dotsGrid = (n: number, cols: number, y0: number) =>
  Array.from({ length: n }, (_, i) => {
    const c = i % cols, r = Math.floor(i / cols), x = 50 + (c - (cols - 1) / 2) * 15
    return <g key={i}>{E(x, y0 + r * 14, 5.6, 5.6, DOTC[i % DOTC.length])}</g>
  })

export const PICS_B: Record<string, PicFn> = {
  /* ---------------- M ---------------- */
  man: () => (
    <g>
      {sh(50, 88, 20)}
      {at(50, 1.05, <g>{fig({ hair: BROWN_D, style: 'short', top: SKY, pants: '#5d6f8a' })}{L('M45.6 32.3 Q48 30.6 50 32 Q52 30.6 54.4 32.3', 2.2, BROWN_D)}</g>)}
    </g>
  ),
  map: () => (
    <g>
      {sh(50, 86, 40, 4)}
      {W(poly([[12, 28], [38, 22], [38, 76], [12, 82]]), CREAM)}
      {W(poly([[38, 22], [62, 28], [62, 82], [38, 76]]), '#e6d5b2')}
      {W(poly([[62, 28], [88, 22], [88, 76], [62, 82]]), CREAM)}
      {E(24, 44, 8, 9, SAGE, 'nt')}{E(51, 62, 7, 6, SKY, 'nt')}{E(76, 38, 7, 8, SAGE, 'nt')}
      <path d="M18 70 Q30 58 42 62 T62 50 T78 56" fill="none" stroke={TERRA} strokeWidth="2" strokeDasharray="3 3" strokeLinecap="round" filter="url(#ink)" />
      {L('M76 53 l6 6 M82 53 l-6 6', 2.6, RED)}
    </g>
  ),
  mat: () => (
    <g>
      {sh(50, 82, 42, 4)}
      {W(poly([[20, 48], [80, 48], [90, 78], [10, 78]], 3), HONEY)}
      {W(poly([[27, 54], [73, 54], [79, 72], [21, 72]], 2), BROWN, 't')}
      {L('M34 58 L31.5 68 M42 58 L40.5 68 M50 58 V68 M58 58 L59.5 68 M66 58 L68.5 68', 1.2, BROWN_D)}
      {L('M20 48 l-4 -2 M18 54 l-4 -1 M16 60 l-4 0 M14 66 l-4 1 M12 72 l-4 2 M80 48 l4 -2 M82 54 l4 -1 M84 60 l4 0 M86 66 l4 1 M88 72 l4 2', 1.4)}
    </g>
  ),
  milk: () => (
    <g>
      {sh(52, 86, 24, 4)}
      {W(poly([[58, 40], [70, 33], [70, 78], [58, 85]], 1.5), '#dfe6e8')}
      {W(poly([[46, 24], [57, 18], [70, 33], [58, 40]], 1.5), '#c9d6dc')}
      {W(poly([[34, 40], [58, 40], [58, 85], [34, 85]], 2), PAPER)}
      {W(poly([[34, 40], [46, 24], [58, 40]], 1.5), '#f1f2ee')}
      {W(poly([[44, 25.5], [55, 18.5], [57, 20], [46, 27]], 0.8), '#e6ecee', 'st')}
      {W(poly([[34, 54], [58, 54], [58, 71], [34, 71]], 1), SKY, 't')}
      {W(poly([[58, 54], [70, 47], [70, 64], [58, 71]], 1), SKY_D, 't')}
      {drop(46, 63, 1, PAPER)}
      {hl(39, 76, 1.6, 5, 0)}
    </g>
  ),
  mom: () => (
    <g>
      {sh(40, 88, 16)}{sh(72, 88, 10)}
      {at(40, 1.02, fig({ hair: BROWN_D, style: 'bun', top: ROSE, dress: true, arms: [ARMS[0], 'M58.5 44 Q65 52 68 61'] }))}
      {at(72, 0.62, fig({ hair: HONEY, style: 'girl', top: SAGE, dress: true, arms: ['M41.5 44 Q34 46 28 47', ARMS[1]] }))}
      {heart(62, 30, 1)}
    </g>
  ),
  monkey: () => (
    <g>
      {sh(50, 88, 26)}
      {limb('M62 78 Q84 80 82 62 Q80 52 72 56', '#8a5a3a', 3.6)}
      {E(50, 68, 16, 16, '#8a5a3a')}
      {E(50, 71, 9, 10, TAN, 'n')}
      {limb('M38 62 Q30 72 38 80', '#8a5a3a', 5)}{limb('M62 62 Q70 72 62 80', '#8a5a3a', 5)}
      {E(42, 85, 5, 3, '#8a5a3a', 'n')}{E(58, 85, 5, 3, '#8a5a3a', 'n')}
      {E(31, 40, 7, 7, '#8a5a3a', 'n')}{E(69, 40, 7, 7, '#8a5a3a', 'n')}
      {E(31, 40, 4, 4, TAN, 'no')}{E(69, 40, 4, 4, TAN, 'no')}
      {E(50, 39, 17, 15, '#8a5a3a', 'n')}
      {W(curve([[50, 33], [58, 29], [64, 35], [62, 46], [56, 53], [44, 53], [38, 46], [36, 35], [42, 29]]), TAN, 's')}
      {eye(44.5, 38.5, 1.9)}{eye(55.5, 38.5, 1.9)}
      {dot(48.5, 44, 0.8)}{dot(51.5, 44, 0.8)}
      {L('M44 47.5 Q50 52 56 47.5', 1.4)}
      {cheek(41, 45)}{cheek(59, 45)}
      {hl(42, 30, 4, 2)}
    </g>
  ),
  moon: () => (
    <g>
      <path d={blob(50, 50, 40, 40)} fill={SKY_D} opacity={0.32} filter="url(#wc)" />
      {W(curve([[62, 16], [42, 18], [26, 32], [21, 52], [29, 71], [47, 82], [68, 79], [79, 70], [61, 70], [47, 60], [42, 44], [48, 28]]), GOLD)}
      {hl(34, 32, 5, 2.4)}
      {L('M28.5 47 Q32 49.5 35.5 47', 1.6)}
      {L('M31 58 Q35.5 61.5 40 58', 1.6)}
      {cheek(37, 53)}
      {star(76, 24, 5, CREAM)}{star(84, 44, 3.5, CREAM)}{star(66, 52, 2.6, CREAM)}
    </g>
  ),
  mop: () => (
    <g>
      {E(46, 87, 28, 4.5, SKY, 'nt')}
      {limb('M76 10 L48 62', BROWN, 4)}
      {Array.from({ length: 7 }, (_, i) => { const x0 = 40 + i * 2.2, x1 = 28 + i * 6; return <g key={i}>{limb(`M${x0} 64 Q${(x0 + x1) / 2 - 2} 76 ${x1} 85`, CREAM, 2.8)}</g> })}
      {W(box(37, 58, 18, 8, 2.5), SKY_D, 's')}
      {hl(32, 86, 5, 1, 0)}
    </g>
  ),
  mouse: () => (
    <g>
      {sh(52, 84, 30, 3.5)}
      {limb('M74 72 Q90 76 88 63 Q86 54 92 50', '#d9a3a0', 1.6)}
      {W(curve([[21, 67], [30, 56], [44, 50], [62, 52], [76, 62], [74, 78], [56, 82], [34, 80], [26, 75]]), '#b4b0ab')}
      {hl(52, 57, 8, 2.4, -10)}
      {E(44, 46, 9, 9.5, '#b4b0ab', 'n')}{E(44.5, 47, 5.5, 6, PINK, 'n')}
      {eye(32, 62, 1.9)}
      {E(21, 67.5, 2.3, 2, ROSE, 'n')}
      {L('M24 68 L12 64 M24 70 L12 71.5 M25 71.5 L15 77', 0.9)}
      {E(38, 82, 4, 2, PINK, 'n')}{E(60, 82.5, 4, 2, PINK, 'n')}
      {cheek(36, 68)}
    </g>
  ),
  mouth: () => (
    <g>
      {W(curve([[14, 50], [26, 40], [40, 40], [50, 43], [60, 40], [74, 40], [86, 50], [74, 66], [50, 74], [26, 66]]), '#d4604f')}
      {W(curve([[22, 51], [50, 53], [78, 51], [68, 61], [50, 65.5], [32, 61]]), '#7a2f2b', 't')}
      {E(50, 61.5, 10, 3.4, '#e88b8a', 'no')}
      {W(poly([[27, 51], [73, 51], [70.5, 56.5], [29.5, 56.5]], 1.5, 0.2), PAPER, 't')}
      {L('M38 51.6 V56.2 M46 51.9 V56.5 M54 51.9 V56.5 M62 51.6 V56.2', 1)}
      {hl(40, 68, 8, 2.2, -5)}{hl(32, 44, 5, 1.6, -18)}
    </g>
  ),
  mud: () => (
    <g>
      {W(curve([[10, 72], [20, 62], [38, 64], [52, 58], [70, 62], [88, 66], [90, 78], [72, 86], [44, 88], [20, 84]]), MUD)}
      {E(48, 75, 22, 6.5, '#6f4b33', 'no')}
      {hl(28, 67, 8, 2, -8)}
      {drop(22, 50, 0.8, MUD, 200)}{drop(34, 40, 1, MUD, 190)}{drop(52, 34, 1.1, MUD, 180)}{drop(68, 40, 1, MUD, 165)}{drop(81, 50, 0.8, MUD, 155)}
      {dot(28, 30, 1.6, MUD)}{dot(74, 28, 1.4, MUD)}{dot(44, 24, 1.2, MUD)}
      {L(blob(60, 74, 2.2, 1.6), 1, CREAM)}{L(blob(66, 78, 1.4, 1.1), 1, CREAM)}
    </g>
  ),
  /* ---------------- N ---------------- */
  nap: () => (
    <g>
      {W(curve([[12, 78], [20, 70], [50, 68], [80, 70], [88, 78], [78, 86], [50, 88], [22, 86]]), ROSE)}
      {limb('M72 72 Q86 70 82 80 Q72 84 54 82', ORANGE, 5)}
      {E(57, 66, 24, 12, ORANGE)}
      {L('M52 56 q3 4 0 8 M60 55 q3 4 0 8 M68 57 q3 4 0 7', 1.8, '#b9612a')}
      {W(poly([[22, 55], [25, 44], [32, 52]], 1.5), ORANGE, 's')}{W(poly([[34, 51], [40, 43], [43, 53]], 1.5), ORANGE, 's')}
      {E(32, 61, 12.5, 10.5, ORANGE, 'n')}
      {L('M25 60 q2.5 2 5 0 M34 60 q2.5 2 5 0', 1.5)}
      {E(32, 64, 1.4, 1, ROSE, 'no')}
      {L('M30 66.5 q2 1.5 4 0', 1.2)}
      {L('M22 64 l-6 -1 M22 66 l-6 1.5 M42 64 l6 -1 M42 66 l6 1.5', 0.8)}
      {cheek(25, 65)}{cheek(39, 65)}
      {E(36, 75, 5, 3, ORANGE, 'n')}
      {zz(58, 44)}
    </g>
  ),
  nest: () => (
    <g>
      {sh(50, 86, 36)}
      {W(blob(50, 62, 36, 13), BROWN_D)}
      {E(37, 53, 7, 9, '#a8cfd6')}{E(50, 49, 7.5, 9.5, '#bfdde0')}{E(63, 53, 7, 9, '#a8cfd6')}
      {dot(35, 50, 0.7, SKY_D)}{dot(52, 46, 0.7, SKY_D)}{dot(64, 51, 0.7, SKY_D)}{dot(48, 53, 0.6, SKY_D)}
      {W(curve([[12, 58], [30, 63], [50, 65], [70, 63], [88, 58], [84, 72], [66, 84], [34, 84], [16, 72]]), BROWN)}
      {L('M16 64 Q40 76 84 64 M20 70 Q50 82 80 70 M28 78 Q50 84 72 78', 1.3, BROWN_D)}
      {L('M12 59 l-5 -4 M88 59 l6 -3 M22 76 l-6 3 M80 74 l6 2', 1.6, BROWN_D)}
    </g>
  ),
  net: () => (
    <g>
      {sh(56, 88, 24, 3)}
      {limb('M84 86 L52 48', BROWN, 4)}
      <path d={curve([[26, 40], [34, 30], [50, 30], [56, 42], [48, 62], [38, 78], [32, 72], [28, 56]])} fill={PAPER} opacity={0.7} filter="url(#wc)" />
      {L('M30 48 L50 58 M28 58 L46 68 M36 33 L44 74 M45 31 L36 76 M27 40 L54 44', 0.9, GREY_D)}
      {L(curve([[26, 40], [34, 30], [50, 30], [56, 42], [48, 62], [38, 78], [32, 72], [28, 56]]), 1.4)}
      <g transform="rotate(-30 41 36)">{limb(blob(41, 36, 15, 7, 0.02), GREY_D, 2.4)}</g>
      {E(71, 21, 6, 5, ROSE, 'n')}{E(81, 21, 6, 5, ROSE, 'n')}{E(72, 29, 4.5, 4, PLUM, 'n')}{E(80, 29, 4.5, 4, PLUM, 'n')}
      {L('M76 18 V32', 2.2, DK)}
      {L('M76 18 q-2 -4 -4 -5 M76 18 q2 -4 4 -5', 1)}
    </g>
  ),
  no: () => (
    <g>
      {sh(50, 88, 18)}
      {fig({ hair: HONEY, style: 'girl', top: TERRA, dress: true, mood: 'calm', arms: [ARMS[0], 'M58.5 44 Q66 42 68 35'] })}
      {W(curve([[63.5, 35], [63.5, 26], [65.6, 21.5], [67.4, 25], [68.6, 19.8], [70.6, 24.6], [72.6, 21.4], [74, 26.5], [75.6, 25], [74.6, 33], [70, 37.5]]), SKIN, 's')}
      {L('M34 20 q-3 5 0 10 M30 17 q-5 8 0 16', 1.5)}
      {L('M12 12 l10 10 M22 12 l-10 10', 3.4, RED)}
    </g>
  ),
  nose: () => (
    <g>
      {E(19, 56, 4.5, 7, SKIN, 'n')}{E(81, 56, 4.5, 7, SKIN, 'n')}
      {E(50, 55, 31, 33, SKIN, 'n')}
      {W(capD(50, 54, 31, true), BROWN_D)}
      {eye(37, 50, 2.6)}{eye(63, 50, 2.6)}
      {W(curve([[50, 46], [55, 58], [61, 64], [56, 70], [50, 68.5], [44, 70], [39, 64], [45, 58]]), '#eca586')}
      {E(46, 66, 1.8, 1.2, '#8a4a3a', 'no')}{E(54, 66, 1.8, 1.2, '#8a4a3a', 'no')}
      {hl(52.5, 57, 1.6, 4.5, -10)}
      {L('M40 77 Q50 83 60 77', 2)}
      {cheek(32, 64, 4)}{cheek(68, 64, 4)}
    </g>
  ),
  nut: () => (
    <g>
      {sh(50, 88, 20, 3.5)}
      {W(curve([[34, 48], [66, 48], [68, 62], [60, 78], [50, 87], [40, 78], [32, 62]]), '#c98a4b')}
      {hl(41, 60, 2.6, 7, 10)}
      {W(curve([[28, 50], [30, 38], [40, 31], [60, 31], [70, 38], [72, 50], [50, 54]]), BROWN_D)}
      {L('M33 41 l7 8 M41 35 l9 12 M52 33 l9 13 M62 36 l7 9 M34 49 l10 -13 M45 51 l12 -17 M57 51 l10 -14', 1, '#5a3c26')}
      {limb('M50 32 Q51 24 56 21', BROWN_D, 2.6)}
      {leaf(57, 22, 18, -18)}
    </g>
  ),
  /* ---------------- O ---------------- */
  octopus: () => (
    <g>
      {sh(50, 88, 34)}
      {['M34 56 Q20 64 24 76 Q27 86 17 84', 'M40 60 Q32 74 38 82 Q42 88 34 88', 'M47 62 Q45 76 50 86', 'M54 62 Q58 76 55 86', 'M60 60 Q68 74 62 82 Q58 88 66 88', 'M66 56 Q80 64 76 76 Q73 86 83 84'].map((d, i) => <g key={i}>{limb(d, '#c98aa8', 6)}</g>)}
      {W(curve([[26, 52], [28, 30], [42, 17], [58, 17], [72, 30], [74, 52], [62, 62], [38, 62]]), '#c98aa8')}
      {hl(38, 26, 5, 3)}
      {eye(42, 42, 2.4)}{eye(58, 42, 2.4)}
      {L('M44 50 Q50 55 56 50', 1.6)}
      {cheek(36, 48, 3)}{cheek(64, 48, 3)}
      {dot(24, 72, 1, CREAM)}{dot(36, 76, 1, CREAM)}{dot(64, 76, 1, CREAM)}{dot(77, 72, 1, CREAM)}
    </g>
  ),
  orange: () => (
    <g>
      {sh(50, 88, 30)}
      {E(46, 58, 26, 25, ORANGE)}
      {dot(36, 66, 0.7, '#c86a26')}{dot(56, 70, 0.7, '#c86a26')}{dot(60, 52, 0.7, '#c86a26')}{dot(40, 48, 0.7, '#c86a26')}{dot(48, 76, 0.7, '#c86a26')}
      {limb('M46 34 Q47 30 46 27', BROWN_D, 2.4)}
      {leaf(47, 30, 18, -28)}
      {W(blob(77, 77, 12, 12), '#f6c37a')}
      {E(77, 77, 9, 9, '#f2a54e', 'no')}
      {L('M77 77 V68.5 M77 77 L85 73 M77 77 L84 82 M77 77 V85.5 M77 77 L70 82 M77 77 L69 73', 1, '#f8dba8')}
    </g>
  ),
  'orange-cape': () => (
    <g>
      {sh(50, 88, 32)}
      {W(curve([[40, 22], [60, 22], [74, 60], [80, 84], [20, 84], [26, 60]]), '#b8612a')}
      {W(curve([[38, 22], [50, 27], [62, 22], [68, 48], [76, 80], [66, 76], [58, 82], [50, 77], [42, 82], [34, 76], [24, 80], [32, 48]]), ORANGE)}
      {L('M44 34 Q40 56 36 75 M56 34 Q60 56 64 75 M50 31 V73', 1.3, '#b8612a')}
      {hl(40, 44, 2, 9, 12)}
      {W(curve([[35, 19], [50, 25], [65, 19], [63, 26], [50, 31], [37, 26]]), '#cf6f2c', 's')}
      {L('M49 29 L46 39 M51 29 L54 39', 2, GOLD)}
      {E(50, 28, 3, 2.6, GOLD, 'n')}
    </g>
  ),
  otter: () => (
    <g>
      {limb('M60 74 Q74 74 80 66', '#7d553a', 5)}
      {W(curve([[36, 82], [34, 62], [38, 46], [50, 40], [62, 46], [66, 62], [64, 82]]), '#8a5f40')}
      {E(50, 63, 9, 14, '#d8b68e', 'n')}
      {E(39.5, 23.5, 3.2, 3.2, '#8a5f40', 'n')}{E(60.5, 23.5, 3.2, 3.2, '#8a5f40', 'n')}
      {E(50, 32, 13, 11.5, '#8a5f40', 'n')}
      {E(50, 37, 6.5, 4.5, '#e0c49e', 'n')}
      {E(50, 34.6, 2.2, 1.6, DK, 'n')}
      {eye(44, 30, 1.8)}{eye(56, 30, 1.8)}
      {L('M47.5 39 q2.5 2 5 0', 1.1)}
      {L('M44 37 l-8 -1 M44 39 l-8 2 M56 37 l8 -1 M56 39 l8 2', 0.8)}
      {cheek(41, 36)}{cheek(59, 36)}
      {W(curve([[45, 55], [50, 49], [55, 55], [52, 58], [48, 58]]), PINK, 's')}
      {E(44, 56, 3, 2.4, '#7d553a', 'n')}{E(56, 56, 3, 2.4, '#7d553a', 'n')}
      {W(curve([[8, 80], [20, 76], [36, 80], [50, 76], [64, 80], [80, 76], [92, 80], [92, 90], [8, 90]]), SKY)}
      {L('M24 84 q6 -2 12 0 M58 86 q6 -2 12 0', 1.2, PAPER)}
    </g>
  ),
  ox: () => (
    <g>
      {sh(50, 88, 32)}
      {limb('M33 76 V86', DK, 6)}{limb('M44 78 V87', DK, 6)}{limb('M56 78 V87', DK, 6)}{limb('M67 76 V86', DK, 6)}
      {E(50, 68, 30, 15, '#9a6a44')}
      {limb('M39 36 Q26 36 21 22', CREAM, 5)}{limb('M61 36 Q74 36 79 22', CREAM, 5)}
      {E(31, 45, 7, 4, '#9a6a44', 'n')}{E(69, 45, 7, 4, '#9a6a44', 'n')}
      {W(curve([[38, 36], [50, 32], [62, 36], [64, 52], [60, 66], [50, 70], [40, 66], [36, 52]]), '#b07a4e')}
      {W(curve([[42, 36], [50, 30], [58, 36], [50, 40]]), BROWN_D, 's')}
      {E(50, 61, 11, 7, '#e6b9a0', 'n')}
      {E(45.5, 61, 1.5, 2, DK, 'no')}{E(54.5, 61, 1.5, 2, DK, 'no')}
      {eye(43.5, 47, 1.9)}{eye(56.5, 47, 1.9)}
    </g>
  ),
  /* ---------------- P ---------------- */
  pan: () => (
    <g>
      {sh(46, 84, 34)}
      {limb('M70 62 L92 50', '#6d4a32', 7)}
      {E(42, 64, 30, 16, '#5e6770', 'n')}
      {E(42, 62, 24, 11.5, '#7c8790', 'no')}
      {W(curve([[29, 60], [34, 54], [44, 54], [52, 56], [56, 62], [50, 68], [37, 68]]), PAPER, 's')}
      {E(43, 60, 6, 5, GOLD)}
    </g>
  ),
  pat: () => (
    <g>
      {sh(50, 90, 26)}
      {dog(50, 66, 1.15, true)}
      {limb('M94 34 Q82 36 66 43', SKY, 8)}
      {['M52 41 L42 39', 'M51 44 L40.5 44.5', 'M52 47 L42 49.5', 'M54 49.5 L47 54'].map((d, i) => <g key={i}>{limb(d, SKIN, 3.6)}</g>)}
      {E(58, 44.5, 8.5, 6.5, SKIN, 'n')}
      {L('M34 36 q4 -4 8 -2 M54 30 q4 -3 8 1', 1.4)}
      {heart(24, 40, 1)}{heart(80, 62, 0.8)}
    </g>
  ),
  pen: () => (
    <g>
      {L('M26 73 q5 9 12 4 t14 2 t14 -5', 2.2, PLUM)}
      <g transform="rotate(-40 50 50)">
        {W(box(30, 44, 46, 12, 4), PLUM)}
        {W(box(62, 43, 18, 14, 4), '#6b4f80')}
        {W(box(64, 40, 14, 3.4, 1.4), GOLD, 'st')}
        {W(box(28, 44.5, 4, 11, 1), GREY, 'st')}
        {W(poly([[29, 45.5], [29, 54.5], [16, 50]], 1.2), GOLD, 's')}
        {L('M18 50 L26 50', 1)}
        {hl(48, 47, 12, 1.2, 0)}
      </g>
    </g>
  ),
  penguin: () => (
    <g>
      {sh(50, 89, 22)}
      {E(42, 86, 6, 2.6, ORANGE, 'n')}{E(58, 86, 6, 2.6, ORANGE, 'n')}
      <g transform="rotate(22 31 52)">{E(31, 58, 5, 14, '#3d4856', 'n')}</g>
      <g transform="rotate(-22 69 52)">{E(69, 58, 5, 14, '#3d4856', 'n')}</g>
      {W(curve([[50, 14], [64, 22], [70, 44], [70, 68], [62, 84], [50, 87], [38, 84], [30, 68], [30, 44], [36, 22]]), '#3d4856')}
      {W(curve([[50, 36], [60, 43], [63, 62], [58, 80], [50, 83], [42, 80], [37, 62], [40, 43]]), CREAM, 't')}
      {E(44, 30, 5.5, 5.5, CREAM, 'no')}{E(56, 30, 5.5, 5.5, CREAM, 'no')}
      {eye(44.5, 30, 1.9)}{eye(55.5, 30, 1.9)}
      {W(poly([[45, 35], [55, 35], [50, 41]], 1.2), ORANGE, 's')}
      {cheek(40, 37)}{cheek(60, 37)}
      {hl(42, 21, 4, 1.6)}
    </g>
  ),
  pig: () => (
    <g>
      {sh(52, 87, 30)}
      {['M38 72 V84', 'M46 74 V85', 'M62 74 V85', 'M70 72 V84'].map((d, i) => <g key={i}>{limb(d, '#e295a0', 5.5)}</g>)}
      {L('M80 58 q7 -2 5 -7 q-3 -3 -5 1 q-1 3 3 3', 1.8, '#c9707e')}
      {E(55, 62, 27, 18, PINK)}
      {W(poly([[24, 44], [27, 32], [37, 40]], 2), '#e295a0', 's')}{W(poly([[37, 39], [44, 29], [48, 40]], 2), '#e295a0', 's')}
      {E(32, 54, 16, 15, PINK, 'n')}
      {E(19, 58, 6, 5, '#e295a0', 'n')}
      {E(17.5, 58, 1, 1.5, DK, 'no')}{E(20.5, 58, 1, 1.5, DK, 'no')}
      {eye(30, 49, 1.9)}
      {L('M25 64 q4 3 8 0', 1.4)}
      {cheek(37, 58, 3)}
      {hl(26, 43, 4, 1.6)}
    </g>
  ),
  pin: () => (
    <g>
      {sh(48, 89, 30, 3)}
      {W(poly([[16, 50], [72, 44], [78, 84], [22, 88]], 2), '#f7e7a3')}
      {L('M27 64 L64 60 M28 72 L58 69 M29 80 L52 78', 1.2, '#b9a675')}
      {E(44, 63, 2.4, 1.2, INK, 'no')}
      <g transform="rotate(25 50 50)">
        {L('M50 46 V64', 2, GREY_D)}
        {E(50, 45, 11, 4, RED, 'n')}
        {W(poly([[45, 26], [55, 26], [54, 44], [46, 44]], 1.5), RED)}
        {E(50, 25, 13, 5.5, RED, 'n')}
        {hl(45, 23.5, 4, 1.2, 0)}{hl(48, 34, 1, 5, 0)}
      </g>
    </g>
  ),
  'pink-bow': () => (
    <g>
      {sh(50, 86, 26, 3)}
      {W(curve([[46, 54], [38, 72], [34, 83], [42, 78], [47, 83], [53, 56]]), '#d97a96')}
      {W(curve([[54, 54], [62, 72], [66, 83], [58, 78], [53, 83], [47, 56]]), '#d97a96')}
      {W(curve([[50, 50], [36, 34], [20, 32], [14, 46], [20, 62], [36, 64]]), '#ec9db4')}
      {W(curve([[50, 50], [64, 34], [80, 32], [86, 46], [80, 62], [64, 64]]), '#ec9db4')}
      {L('M44 48 Q32 44 24 40 M44 54 Q32 56 22 54 M56 48 Q68 44 76 40 M56 54 Q68 56 78 54', 1.2, '#c76a86')}
      {hl(24, 40, 4, 1.8)}{hl(72, 38, 4, 1.8)}
      {E(50, 50, 7, 8, '#d97a96')}
    </g>
  ),
  pit: () => (
    <g>
      {E(50, 70, 44, 18, '#b48a5c', 'n')}
      {limb('M80 50 L86 16', BROWN, 3.4)}
      {L('M81 16 h10', 3, BROWN_D)}
      {W(curve([[62, 64], [70, 54], [82, 50], [92, 58], [90, 68], [72, 70]]), '#9a6e46')}
      {W(poly([[75, 46], [85, 43], [86, 53], [80, 56], [76, 52]], 2), GREY)}
      {E(40, 70, 23, 8.5, '#3e2c1e', 'no')}
      {W('M17 70 Q40 58 63 70 Q40 64 17 70Z', '#6b4a30', 'so')}
      {L(blob(40, 70, 23, 8.5), 2.1)}
      {tuft(10, 64)}{tuft(22, 84)}{tuft(70, 84)}
      {dot(66, 78, 1.4, '#7a5a3c')}{dot(30, 82, 1.1, '#7a5a3c')}
    </g>
  ),
  pizza: () => (
    <g>
      {sh(50, 89, 18, 3)}
      {W(curve([[40, 60], [44.5, 60], [45, 72], [42.5, 75], [40, 72]]), '#f2c95a', 's')}
      {W(curve([[18, 28], [50, 24], [82, 28], [66, 56], [52, 84], [48, 84], [34, 56]]), '#f2c95a')}
      {W(curve([[14, 28], [30, 20], [50, 18], [70, 20], [86, 28], [82, 34], [50, 30], [18, 34]]), '#d08a45')}
      {hl(32, 23, 6, 1.4, -8)}
      {E(39, 40, 6, 5.5, RED)}{E(61, 40, 6, 5.5, RED)}{E(50, 57, 5.5, 5, RED)}{E(51, 74, 3, 3, RED)}
      {leaf(48, 46, 8, 20)}
    </g>
  ),
  plant: () => (
    <g>
      {sh(50, 89, 22)}
      {leaf(50, 58, 26, -122)}{leaf(50, 58, 28, -58, SAGE_D)}{leaf(50, 57, 32, -92)}{leaf(50, 60, 22, -152, SAGE_D)}{leaf(50, 60, 22, -28)}
      {W(poly([[33, 62], [67, 62], [63, 87], [37, 87]], 3), TERRA)}
      {W(box(29, 56, 42, 9, 3), '#d07a50')}
      {hl(37, 70, 1.6, 7, 8)}
    </g>
  ),
  play: () => (
    <g>
      {sh(38, 88, 16)}{sh(74, 88, 8, 2)}
      {at(38, 0.9, fig({ hair: BROWN_D, style: 'bob', top: SAGE, pants: SKY_D, arms: ['M41.5 44 Q34 36 32 28', 'M58.5 44 Q66 36 68 28'], legs: ['M46 62 L45 84', 'M54 62 Q62 70 68 68'] }))}
      {E(74, 32, 12, 12, GOLD, 'n')}
      <path d="M74 20 Q64 32 74 44" fill="none" stroke={RED} strokeWidth="5" filter="url(#wc-soft)" />
      <path d="M74 20 Q84 32 74 44" fill="none" stroke={SKY} strokeWidth="5" filter="url(#wc-soft)" />
      {L(blob(74, 32, 12, 12), 2.1)}
      {hl(69, 26, 3, 1.6)}
      {L('M60 18 q4 -6 10 -8 M88 42 q4 4 2 10', 1.4)}
    </g>
  ),
  pot: () => (
    <g>
      {sh(50, 89, 32)}
      {W(box(11, 50, 11, 7, 3), '#4f7088', 's')}{W(box(78, 50, 11, 7, 3), '#4f7088', 's')}
      {W(curve([[20, 44], [50, 46], [80, 44], [78, 72], [68, 85], [50, 87], [32, 85], [22, 72]]), '#5f86a0')}
      {dot(30, 60, 0.9, PAPER)}{dot(42, 72, 0.9, PAPER)}{dot(60, 64, 0.9, PAPER)}{dot(70, 75, 0.9, PAPER)}{dot(36, 79, 0.9, PAPER)}
      {hl(29, 58, 2.4, 8, 5)}
      {E(50, 44, 31, 7, '#7aa0b8', 'n')}
      {E(50, 44, 26, 4.6, '#d58a4a', 'no')}
      {E(41, 43.5, 2.4, 1.4, ORANGE, 'n')}{E(56, 45, 2.2, 1.3, SAGE, 'n')}{E(48, 46, 1.8, 1.2, ORANGE, 'n')}
      {limb('M58 44 L76 13', BROWN, 3.4)}
      {L('M36 34 q-4 -6 0 -12 q4 -6 0 -12 M50 32 q-4 -6 0 -12 q4 -6 0 -10', 1.6, GREY)}
    </g>
  ),
  'purple-glasses': () => (
    <g>
      {sh(50, 76, 32, 3)}
      {L('M15 48 Q8 46 6 55 M85 48 Q92 46 94 55', 3, '#6b4f80')}
      <path d={blob(31, 52, 15, 12)} fill={SKY} opacity={0.28} filter="url(#wc-soft)" />
      <path d={blob(69, 52, 15, 12)} fill={SKY} opacity={0.28} filter="url(#wc-soft)" />
      {limb(blob(31, 52, 15, 12, 0.03), PLUM, 4.5)}{limb(blob(69, 52, 15, 12, 0.03), PLUM, 4.5)}
      {limb('M45 49 Q50 44.5 55 49', PLUM, 3.5)}
      {L('M22 47 l5 -3 M60 47 l5 -3', 1.8, PAPER)}
    </g>
  ),
  /* ---------------- Q ---------------- */
  queen: () => (
    <g>
      {sh(50, 88, 22)}
      {W(curve([[40, 40], [60, 40], [72, 86], [28, 86]]), '#b0475a')}
      {fig({ hair: HONEY, style: 'girl', top: PLUM, dress: true })}
      {W(poly([[39.5, 19], [39.5, 9], [45, 14.5], [50, 6], [55, 14.5], [60.5, 9], [60.5, 19]], 1.2), GOLD, 's')}
      {E(50, 15, 1.7, 1.7, RED, 'n')}{E(44.2, 16.4, 1.2, 1.2, SKY, 'n')}{E(55.8, 16.4, 1.2, 1.2, SKY, 'n')}
    </g>
  ),
  question: () => (
    <g>
      {sh(50, 90, 14, 2.5)}
      {limb('M33 34 Q33 15 51 15 Q69 15 69 31 Q69 42 57 48 Q50 52 50 62', PLUM, 11)}
      {L('M37.5 30 Q38 20 48 19.5', 2.2, PAPER)}
      {E(50, 78, 7, 7, PLUM)}
      {star(80, 22, 4.5)}{star(21, 56, 3.2)}{star(78, 66, 2.6)}
    </g>
  ),
  quiet: () => (
    <g>
      {W(curve([[18, 94], [24, 79], [38, 73], [62, 73], [76, 79], [82, 94]]), SAGE)}
      {head(50, 46, 22, BROWN_D, 'girl', 'shh')}
      {W(box(47.4, 50, 5.2, 24, 2.6), SKIN, 's')}
      {E(50, 76, 7.5, 6, SKIN, 'n')}
      {L('M70 52 q4 3 0 7 M75 48 q7 6 0 14', 1.5)}
    </g>
  ),
  quilt: () => (
    <g>
      {sh(50, 88, 38)}
      <g transform="rotate(-5 50 52)">
        {Array.from({ length: 9 }, (_, i) => {
          const c = i % 3, r = Math.floor(i / 3), x = 16 + c * 22.7, y = 20 + r * 21.3
          return (
            <g key={i}>
              {W(box(x, y, 22.7, 21.3, 2, 1), [ROSE, GOLD, SKY, SAGE, TERRA, PLUM][(i * 2 + r) % 6], 'o')}
              {i % 2 === 1 && <>{dot(x + 7, y + 7, 1.2, PAPER)}{dot(x + 15, y + 11, 1.2, PAPER)}{dot(x + 8, y + 15, 1.2, PAPER)}</>}
            </g>
          )
        })}
        <path d="M17 41.3 H83 M17 62.6 H83 M38.7 21 V83 M61.3 21 V83" fill="none" stroke={PAPER} strokeWidth="1.3" strokeDasharray="2.5 2" />
        {L(box(16, 20, 68, 64, 4), 2.4)}
      </g>
    </g>
  ),
  quiz: () => (
    <g>
      {sh(48, 89, 32)}
      {W(poly([[18, 14], [70, 12], [74, 86], [20, 88]], 2.5), PAPER)}
      {L('M36 23 q0 -5 5 -5 q5 0 5 5 q0 4 -5 6 v2.5', 2.6, TERRA)}
      {dot(41, 35, 1.5, TERRA)}
      {[46, 60, 74].map((y, i) => (
        <g key={i}>
          {W(box(26, y - 4, 8, 8, 1.5), PAPER, 'st')}
          {L(`M39 ${y - 1.5} H63 M39 ${y + 2.5} H55`, 1.4, GREY)}
        </g>
      ))}
      {L('M27 46 l3 3 l6 -8 M27 60 l3 3 l6 -8', 2.4, SAGE_D)}
      {pencil('translate(74 62) rotate(-62) scale(.55) translate(-50 -50)')}
    </g>
  ),
  /* ---------------- R ---------------- */
  rabbit: () => (
    <g>
      {sh(50, 88, 24)}
      <g transform="rotate(-10 42 32)">{E(42, 18, 5.5, 15, FUR, 'n')}{E(42, 19, 2.8, 10, PINK, 'no')}</g>
      <g transform="rotate(10 58 32)">{E(58, 18, 5.5, 15, FUR, 'n')}{E(58, 19, 2.8, 10, PINK, 'no')}</g>
      {E(70, 77, 5, 5, PAPER, 'n')}
      {E(50, 68, 20, 17, FUR)}
      {E(50, 41, 15, 13, FUR, 'n')}
      {eye(44.5, 39, 2)}{eye(55.5, 39, 2)}
      {W(poly([[48, 44.5], [52, 44.5], [50, 47]], 0.6), PINK, 's')}
      {L('M50 47 q-2 2.5 -4 1.5 M50 47 q2 2.5 4 1.5', 1.1)}
      {L('M42 46 l-9 -1 M42 48 l-8 2 M58 46 l9 -1 M58 48 l8 2', 0.8)}
      {cheek(42, 45)}{cheek(58, 45)}
      {E(43, 83, 5, 3, FUR, 'n')}{E(57, 83, 5, 3, FUR, 'n')}
    </g>
  ),
  rainbow: () => (
    <g>
      {[RED, ORANGE, GOLD, SAGE, SKY, PLUM].map((c, i) => <path key={i} d={`M${14 + i * 5} 70 A${36 - i * 5} ${36 - i * 5} 0 0 1 ${86 - i * 5} 70`} fill="none" stroke={c} strokeWidth="5.6" filter="url(#wc)" />)}
      {L('M11.3 70 A38.7 38.7 0 0 1 88.7 70', 1.6)}
      {L('M41.8 70 A8.2 8.2 0 0 1 58.2 70', 1.6)}
      {cloud(18, 72, 1)}{cloud(82, 72, 1)}
    </g>
  ),
  rat: () => (
    <g>
      {sh(50, 85, 34, 3.5)}
      {limb('M76 72 Q93 78 87 86 Q79 92 62 89', '#d9a3a0', 2.2)}
      {W(curve([[15, 68], [26, 58], [40, 54], [60, 52], [76, 58], [82, 70], [72, 80], [44, 82], [28, 78]]), '#8f8076')}
      {hl(52, 57, 9, 2.4, -8)}
      {E(41, 51, 5, 5.5, '#8f8076', 'n')}{E(41, 51.5, 3, 3.5, PINK, 'no')}
      {eye(30, 61, 1.7)}
      {E(15, 68.5, 1.9, 1.7, ROSE, 'n')}
      {L('M18 69 L7 65 M18 71 L7 72 M19 72 L10 77', 0.8)}
      {E(36, 82, 3.6, 1.8, PINK, 'n')}{E(66, 81, 3.6, 1.8, PINK, 'n')}
    </g>
  ),
  read: () => (
    <g>
      {W(curve([[20, 66], [28, 54], [50, 49], [72, 54], [80, 66]]), SKY)}
      {head(50, 32, 13, BROWN_D, 'girl', 'calm')}
      {W(curve([[14, 56], [50, 62], [86, 56], [86, 84], [50, 90], [14, 84]]), TERRA)}
      {W(curve([[50, 60], [36, 53], [19, 55], [18, 80], [34, 79], [50, 85]]), PAPER)}
      {W(curve([[50, 60], [64, 53], [81, 55], [82, 80], [66, 79], [50, 85]]), PAPER)}
      {L('M24 61 q10 -2 21 2 M24 67 q10 -2 21 2 M24 73 q10 -2 19 2 M55 63 q11 -4 21 -2 M55 69 q11 -4 21 -2 M55 75 q9 -3 17 -2', 1.1, GREY)}
      {E(16, 69, 4, 4.6, SKIN, 'n')}{E(84, 69, 4, 4.6, SKIN, 'n')}
    </g>
  ),
  red: () => (
    <g>
      {W(curve(burst(44, 52, 27, 16, 8).map(([x, y], i) => [x + ((i * 37) % 5) - 2, y + ((i * 23) % 5) - 2] as Pt)), RED)}
      {hl(34, 42, 7, 3)}
      {E(80, 26, 3.6, 3.6, RED, 'n')}{E(85, 40, 2.2, 2.2, RED, 'n')}{E(16, 22, 2.6, 2.6, RED, 'n')}{E(24, 85, 2.2, 2.2, RED, 'n')}
      {limb('M92 88 L72 68', BROWN, 4)}
      {W(poly([[68, 61], [75, 66], [72, 70], [66, 66]], 1), GREY, 's')}
      {W(curve([[67, 63], [60, 58], [56, 52], [62, 54], [69, 60]]), RED, 's')}
    </g>
  ),
  'red-hat': () => (
    <g>
      {sh(50, 82, 38, 3.5)}
      {E(50, 66, 38, 11, '#c9473a', 'n')}
      {W(curve([[26, 64], [27, 46], [36, 32], [50, 29], [64, 32], [73, 46], [74, 64], [50, 68]]), RED)}
      {W(curve([[26, 57], [50, 61], [74, 57], [74, 64.5], [50, 68.5], [26, 64.5]]), '#7a2f2b', 's')}
      {flower(66, 60, GOLD)}
      {hl(38, 41, 3.5, 8, 22)}
    </g>
  ),
  ring: () => (
    <g>
      {sh(50, 86, 24, 3)}
      {limb(blob(50, 64, 23, 16, 0.02), GOLD, 7)}
      {L('M34 58 Q40 51 50 50', 1.8, PAPER)}
      {W(poly([[42, 44], [58, 44], [54, 50.5], [46, 50.5]], 1), GOLD, 's')}
      {W(poly([[39, 36], [45.5, 27], [54.5, 27], [61, 36], [50, 47]], 1), '#e58ca4')}
      {L('M40 36 H60 M46 27.5 L50 36 L54 27.5 M50 36 V46', 1)}
      {star(72, 24, 4.5, CREAM)}{star(27, 30, 3.2, CREAM)}
    </g>
  ),
  robot: () => (
    <g>
      {sh(50, 89, 24)}
      {W(box(37, 74, 9, 13, 2), GREY_D, 's')}{W(box(54, 74, 9, 13, 2), GREY_D, 's')}
      {limb('M30 54 Q21 60 22 70', GREY, 4.5)}{limb('M70 54 Q79 48 80 40', GREY, 4.5)}
      {E(22, 72, 3.2, 3.2, GREY_D, 'n')}{E(80, 38, 3.2, 3.2, GREY_D, 'n')}
      {W(box(28, 48, 44, 29, 6), '#9fb8c4')}
      {W(box(38, 55, 24, 14, 3), PAPER, 't')}
      {E(44, 62, 2.4, 2.4, RED, 'n')}{E(50, 62, 2.4, 2.4, GOLD, 'n')}{E(56, 62, 2.4, 2.4, SAGE, 'n')}
      {L('M50 21 V12', 2)}{E(50, 10.5, 3.2, 3.2, RED)}
      {E(31, 33, 2.4, 4, GREY_D, 'n')}{E(69, 33, 2.4, 4, GREY_D, 'n')}
      {W(box(32, 20, 36, 27, 7), '#b6cbd4')}
      {E(42, 31, 5, 5, PAPER, 'n')}{E(58, 31, 5, 5, PAPER, 'n')}
      {eye(42.5, 31.5, 2)}{eye(58.5, 31.5, 2)}
      {L('M43 40 H57 M46.5 38.6 v2.8 M50 38.6 v2.8 M53.5 38.6 v2.8', 1.4)}
      {cheek(36, 38)}{cheek(64, 38)}
      {hl(37, 25, 3, 1.4, -10)}
    </g>
  ),
  rug: () => (
    <g>
      {sh(50, 82, 44, 3)}
      {RUG.map(([rx, ry, c], i) => (
        <g key={i}>
          {W(blob(50, 64, rx, ry, 0.02), c, i ? 'ft' : 'f')}
          {rx > 6 && <path d={blob(50, 64, rx - 3.6, ry - 1.6, 0.02)} fill="none" stroke={PAPER} strokeOpacity={0.55} strokeWidth={1.2} strokeDasharray="2 2.5" />}
        </g>
      ))}
      {hl(28, 56, 6, 1.6, -6)}
    </g>
  ),
  run: () => (
    <g>
      {sh(54, 88, 18)}
      {L('M12 40 H24 M8 50 H22 M14 60 H24', 1.8)}
      <g transform="rotate(10 50 70)">
        {fig({ hair: HONEY, style: 'girl', top: ROSE, pants: SKY_D, arms: ['M41.5 44 Q36 50 30 45', 'M58.5 44 Q66 50 72 46'], legs: ['M47 62 Q42 72 33 74', 'M53 62 Q58 74 60 84'] })}
      </g>
    </g>
  ),
  /* ---------------- S ---------------- */
  sad: () => (
    <g>
      {sh(50, 88, 18)}
      {fig({ hair: BROWN_D, style: 'bob', top: SKY, pants: '#5d6f8a', mood: 'sad', arms: ['M41.5 44 Q39 54 40.5 62', 'M58.5 44 Q61 54 59.5 62'] })}
      {cloud(78, 14, 0.7, '#c9c6c0')}
      {drop(73, 26, 0.6)}{drop(80, 29, 0.6)}{drop(86, 25, 0.6)}
    </g>
  ),
  sat: () => (
    <g>
      {sh(50, 88, 28)}
      {W(box(60, 28, 8, 42, 3), BROWN)}
      {limb('M36 68 V87', BROWN_D, 3)}{limb('M66 68 V87', BROWN_D, 3)}
      {W(box(32, 61, 40, 7, 2.5), BROWN)}
      {fig({ hair: BROWN_D, style: 'girl', top: GOLD, pants: TERRA, legs: ['M48 62 L36 64 L36 84', 'M53 62 L41 66 L41 84'], arms: ['M41.5 44 Q37 54 41 60', 'M58.5 44 Q62 54 57 60'] })}
    </g>
  ),
  scarf: () => (
    <g>
      {sh(50, 88, 26, 3)}
      {limb(blob(50, 24, 17, 8, 0.03), TERRA, 8)}
      {W(poly([[38, 30], [50, 32], [46, 78], [33, 76]], 3), TERRA)}
      {W(poly([[52, 32], [62, 28], [72, 72], [60, 76]], 3), TERRA)}
      {L('M37.4 44 L48.6 46 M36.4 56 L47.6 58 M35.4 67 L46.6 69 M54.4 42 L64 40 M57.4 54 L67 52 M60 65 L69.6 63', 3, CREAM)}
      {L('M35 78 l-1 6 M39 78.5 l0 6 M43 79 l1 6 M61 77 l0 6 M65 76 l1 6 M69 74 l2 6', 1.6, TERRA)}
      {E(51, 32, 8, 6, '#a8532f')}
    </g>
  ),
  shirt: () => (
    <g>
      {sh(50, 88, 28)}
      {W(poly([[38, 18], [45, 16], [50, 22], [55, 16], [62, 18], [86, 30], [78, 46], [68, 41], [68, 84], [32, 84], [32, 41], [22, 46], [14, 30]], 3), SKY)}
      {L('M45 16.5 Q50 26 55 16.5', 2)}
      {L('M24 43 L30 32 M76 43 L70 32', 1.2, SKY_D)}
      {W(box(54, 48, 9, 9, 1.5), '#6a9ab5', 'st')}
      {hl(40, 30, 3, 9, 10)}
    </g>
  ),
  shoes: () => (
    <g>
      {sh(48, 85, 40, 3.5)}
      {shoe(28, 46, RED)}
      {shoe(12, 56, SKY)}
    </g>
  ),
  sing: () => (
    <g>
      {sh(44, 88, 18)}
      {at(44, 1, fig({ hair: '#3d2a1e', style: 'girl', top: GOLD, dress: true, mood: 'o', arms: ['M41.5 44 Q34 44 30 37', 'M58.5 44 Q66 44 70 37'] }))}
      {note(76, 26, PLUM)}{note(86, 44, TERRA)}{note(16, 22, SAGE)}
    </g>
  ),
  sister: () => (
    <g>
      {sh(34, 88, 14)}{sh(68, 88, 12)}
      {at(34, 0.9, fig({ hair: BROWN, style: 'girl', top: ROSE, dress: true, arms: [ARMS[0], 'M58.5 44 Q66 54 69 63.5'] }))}
      {at(68, 0.78, fig({ hair: BROWN, style: 'girl', top: GOLD, dress: true, arms: ['M41.5 44 Q32 52 28 60', ARMS[1]] }))}
      {heart(51, 30, 1.1)}
    </g>
  ),
  sit: () => (
    <g>
      {E(50, 85, 32, 6, ROSE, 'n')}
      <g transform="translate(0 12)">
        {fig({ hair: HONEY, style: 'bob', top: SAGE, pants: PLUM, noFeet: true, legs: ['M46 62 Q28 64 30 70 Q36 75 54 73', 'M54 62 Q72 64 70 70 Q64 75 46 73'], arms: ['M41.5 44 Q36 54 37 62', 'M58.5 44 Q64 54 63 62'] })}
      </g>
    </g>
  ),
  six: () => (
    <g>
      {limb('M58 14 Q42 14 39 32 Q37 48 49 48 Q59 48 59 39 Q59 30 49 30 Q42 30 39 36', TERRA, 7.5)}
      {dotsGrid(6, 3, 66)}
    </g>
  ),
  sleep: () => (
    <g>
      {sh(50, 88, 42, 3)}
      {W(box(9, 34, 12, 52, 4), BROWN)}
      {limb('M84 76 V86', BROWN_D, 4)}
      {W(box(14, 62, 76, 16, 3), BROWN)}
      {E(32, 56, 13, 6.5, PAPER, 'n')}
      {head(32, 48, 9, HONEY, 'bob', 'sleep')}
      {W(curve([[39, 54], [62, 50], [87, 54], [89, 68], [62, 72], [38, 70]]), SKY)}
      {dot(52, 60, 1, PAPER)}{dot(64, 58, 1, PAPER)}{dot(76, 61, 1, PAPER)}{dot(58, 66, 1, PAPER)}{dot(72, 67, 1, PAPER)}
      {zz(52, 38)}
      {star(80, 20, 4)}
    </g>
  ),
  sleepy: () => (
    <g>
      {W(curve([[20, 94], [26, 81], [40, 75], [60, 75], [74, 81], [80, 94]]), SKY)}
      {head(50, 54, 22, BROWN_D, 'bob', 'yawn')}
      {W(curve([[28, 41], [36, 24], [56, 16], [78, 18], [88, 29], [77, 27], [64, 29], [71, 40], [50, 36]]), PLUM)}
      {W(curve([[26, 40], [50, 34], [74, 40], [73, 46], [50, 41], [27, 46]]), CREAM, 's')}
      {E(87, 31, 5, 5, PAPER)}
      {Z(80, 52, 0.9)}{Z(86, 44, 1.1)}
    </g>
  ),
  snake: () => (
    <g>
      {sh(50, 87, 34)}
      {limb('M22 80 Q12 70 24 64 Q40 58 60 66 Q78 72 80 62 Q82 50 66 48 Q52 46 50 36 Q48 26 58 22', SAGE, 10)}
      <path d="M22 80 Q12 70 24 64 Q40 58 60 66 Q78 72 80 62 Q82 50 66 48 Q52 46 50 36 Q48 26 58 22" fill="none" stroke={GOLD} strokeWidth="3.4" strokeDasharray="2 6" strokeLinecap="round" filter="url(#wc-soft)" />
      {E(62, 21, 9.5, 7.5, SAGE, 'n')}
      {eye(59.5, 18.5, 1.7)}{eye(66, 18.5, 1.7)}
      {L('M71 24 l6 1 l2 -2 M77 25 l2 2', 1.3, RED)}
      {L('M58 24 q4 2.5 8 0', 1.2)}
      {cheek(56, 22, 1.8)}
    </g>
  ),
  soap: () => (
    <g>
      {sh(48, 86, 32, 3)}
      {W(curve([[18, 64], [22, 52], [44, 46], [72, 50], [78, 62], [74, 74], [50, 80], [24, 76]]), '#f2b3c4')}
      {W(curve([[25, 56], [44, 50.5], [70, 54], [66, 61.5], [46, 65], [28, 63]]), '#f8cdd8', 't')}
      {hl(36, 55, 5, 1.4, -10)}
      {bub(70, 30, 8)}{bub(52, 27, 5)}{bub(84, 46, 4.5)}{bub(36, 36, 4)}{bub(62, 14, 3.4)}
    </g>
  ),
  sock: () => (
    <g>
      {sh(58, 89, 26, 3)}
      {sockArt(ROSE, ROSE_D)}
    </g>
  ),
  socks: () => (
    <g>
      {sh(52, 89, 38, 3)}
      <g transform="translate(-14 8) scale(.84)">{sockArt(SKY, SKY_D)}</g>
      <g transform="translate(22 12) scale(.84)">{sockArt(SKY, SKY_D)}</g>
    </g>
  ),
  sofa: () => (
    <g>
      {sh(50, 86, 42, 3)}
      {limb('M20 78 V85', BROWN_D, 3.5)}{limb('M80 78 V85', BROWN_D, 3.5)}
      {W(box(18, 30, 64, 28, 6), SAGE)}
      {W(box(13, 56, 74, 22, 5), SAGE_D)}
      {W(box(21, 49, 29, 12, 4), '#8fb57f')}{W(box(50, 49, 29, 12, 4), '#8fb57f')}
      {W(box(7, 44, 15, 34, 6), SAGE)}{W(box(78, 44, 15, 34, 6), SAGE)}
      {E(32, 41, 8, 7, GOLD)}
      {dot(50, 40, 0.9, SAGE_D)}{dot(64, 40, 0.9, SAGE_D)}
      {hl(26, 35, 5, 1.4, -5)}
    </g>
  ),
  strawberry: () => (
    <g>
      {sh(50, 89, 20, 3)}
      {W(curve([[50, 86], [34, 72], [24, 52], [30, 37], [50, 33], [70, 37], [76, 52], [66, 72]]), RED)}
      {([[40, 47], [50, 45], [60, 47], [35, 58], [45, 57], [55, 57], [65, 58], [41, 68], [51, 68], [60, 67], [48, 78]] as Pt[]).map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={0.9} ry={1.5} fill="#f6dc8a" />)}
      {hl(36, 48, 2.6, 7, 22)}
      {W(curve(burst(50, 34, 13, 4, 5)), SAGE, 's')}
      {limb('M50 31 Q51 24 54 20', SAGE_D, 2.4)}
    </g>
  ),
  sun: () => (
    <g>
      {W(curve(burst(50, 50, 40, 27, 12)), '#f2a84a', 'f')}
      {E(50, 50, 22, 22, GOLD)}
      {face(50, 50, 1.5, 'happy')}
    </g>
  ),
  swim: () => (
    <g>
      {W(curve([[6, 64], [20, 58], [36, 64], [50, 58], [64, 64], [80, 58], [94, 64], [94, 90], [6, 90]]), '#a6c9da', 'f')}
      {limb('M54 62 Q63 46 68 34', SKIN, 4.4)}
      {E(68, 32, 3, 3, SKIN, 'n')}
      {head(40, 52, 10.5, RED, 'short')}
      {W(curve([[6, 68], [18, 63], [30, 68], [44, 63], [58, 68], [72, 63], [86, 68], [94, 66], [94, 92], [6, 92]]), SKY)}
      {L('M14 76 q6 -2 12 0 M50 80 q6 -2 12 0 M72 74 q5 -2 10 0', 1.2, PAPER)}
      {drop(76, 30, 0.5)}{drop(62, 26, 0.5)}{drop(74, 42, 0.45)}
    </g>
  ),
  /* ---------------- T ---------------- */
  tap: () => (
    <g>
      {W(box(8, 29, 10, 22, 3), GREY_D)}
      {limb('M16 40 H44 Q58 40 58 52', '#b9c3c8', 9)}
      {W(box(52.5, 50, 11, 6, 2), GREY, 's')}
      {L('M34 35 V28', 3, GREY_D)}
      {E(34, 25, 9, 3.6, RED, 'n')}
      {L('M22 37.4 H42', 1.4, PAPER)}
      {drop(58, 68, 1.3)}
      {E(58, 85, 15, 3, SKY, 'n')}
      {drop(48, 80, 0.45, SKY, -40)}{drop(68, 80, 0.45, SKY, 40)}
    </g>
  ),
  teddy: () => (
    <g>
      {sh(50, 89, 24)}
      {E(35, 25, 7, 7, BROWN, 'n')}{E(65, 25, 7, 7, BROWN, 'n')}
      {E(35, 25, 3.5, 3.5, TAN, 'no')}{E(65, 25, 3.5, 3.5, TAN, 'no')}
      {E(50, 64, 18, 17, BROWN)}
      {E(50, 66, 10, 10, TAN, 'n')}
      {E(29, 60, 6, 10, BROWN, 'n')}{E(71, 60, 6, 10, BROWN, 'n')}
      {E(38, 80, 9, 7, BROWN, 'n')}{E(62, 80, 9, 7, BROWN, 'n')}
      {E(38, 81, 4.5, 3.5, TAN, 'no')}{E(62, 81, 4.5, 3.5, TAN, 'no')}
      {E(50, 38, 17, 15, BROWN, 'n')}
      {E(50, 44, 7, 5.5, TAN, 'n')}
      {E(50, 41.5, 2.6, 1.8, DK, 'n')}
      {L('M47 46.5 q3 2.5 6 0', 1.2)}
      {eye(43, 35, 1.9)}{eye(57, 35, 1.9)}
      {W(curve([[42, 52], [50, 55], [58, 52], [58, 58.5], [50, 55.6], [42, 58.5]]), ROSE, 's')}
      {E(50, 55.2, 2.2, 2, ROSE_D, 'n')}
      {hl(42, 29, 4, 1.8)}
    </g>
  ),
  ten: () => (
    <g>
      {limb('M30 22 L38 15 V48', TERRA, 7.5)}
      {limb(blob(60, 31.5, 10, 16.5, 0.02), TERRA, 7.5)}
      {dotsGrid(10, 5, 64)}
    </g>
  ),
  tent: () => (
    <g>
      {sh(50, 86, 42, 3)}
      {W(poly([[50, 18], [88, 82], [12, 82]], 3), TERRA)}
      <path d={poly([[50, 18], [88, 82], [62, 82]], 2)} fill="#9b4626" opacity={0.45} filter="url(#wc)" />
      {W(poly([[50, 40], [62, 82], [38, 82]], 2), DK)}
      {W(poly([[50, 40], [38, 82], [29, 82]], 1.5), HONEY, 's')}
      {L('M50 18 V8', 2)}
      {W(poly([[50, 8], [61, 11], [50, 14.5]], 1), GOLD, 's')}
      {L('M12 82 L5 87 M88 82 L95 87', 1.4)}
      {tuft(22, 86)}{tuft(70, 86)}
    </g>
  ),
  tiger: () => (
    <g>
      {sh(50, 88, 26)}
      {E(27, 30, 8, 8, ORANGE, 'n')}{E(73, 30, 8, 8, ORANGE, 'n')}
      {E(27, 30, 4, 4, CREAM, 'no')}{E(73, 30, 4, 4, CREAM, 'no')}
      {W(curve([[50, 26], [70, 30], [80, 46], [78, 64], [64, 78], [50, 82], [36, 78], [22, 64], [20, 46], [30, 30]]), ORANGE)}
      {E(40, 64, 11, 8, PAPER, 'n')}{E(60, 64, 11, 8, PAPER, 'n')}{E(50, 72, 7, 5, PAPER, 'n')}
      {L('M50 28 V36 M43 29 L45.5 35 M57 29 L54.5 35 M22 50 L30 52 M21 58 L29 58 M78 50 L70 52 M79 58 L71 58', 2.6, DK)}
      {eye(40, 48, 2.3)}{eye(60, 48, 2.3)}
      {W(poly([[45, 58], [55, 58], [50, 63]], 1.5), ROSE, 's')}
      {L('M50 63 V66 M50 66 q-3 3 -6 1 M50 66 q3 3 6 1', 1.3)}
      {L('M36 66 L24 64 M36 69 L25 71 M64 66 L76 64 M64 69 L75 71', 0.9)}
      {hl(34, 38, 4, 2)}
    </g>
  ),
  tin: () => (
    <g>
      {sh(50, 89, 30)}
      {W(curve([[22, 48], [78, 48], [78, 78], [66, 84], [50, 86], [34, 84], [22, 78]]), '#6f98b3')}
      {L('M23 64 Q50 72 77 64', 3, GOLD)}
      {star(35, 74, 2.6)}{star(50, 77, 2.6)}{star(65, 74, 2.6)}
      {L('M28 53 V74', 2, PAPER)}
      {E(50, 48, 28, 7, '#3d4856', 'n')}
      {E(42, 47, 6, 2.6, '#c98a4b', 'n')}{E(56, 48, 6, 2.4, '#d9a05e', 'n')}
      {L(blob(50, 48, 28, 7, 0.01), 2.2, '#4f7088')}
      <g transform="rotate(-16 54 28)">{E(54, 28, 28, 6.5, '#8ab0c8')}{W(box(26, 28, 56, 5, 2), '#6f98b3', 's')}</g>
    </g>
  ),
  tip: () => (
    <g>
      <circle cx={23} cy={69} r={11} fill={GOLD} opacity={0.35} filter="url(#wc)" />
      <path d={blob(23, 69, 13, 13, 0.02)} fill="none" stroke={GOLD_D} strokeWidth="1.6" strokeDasharray="3 3" strokeLinecap="round" />
      {pencil('rotate(-35 50 50)')}
      {star(10, 56, 3.6)}{star(36, 86, 3)}{star(10, 82, 2.4)}
    </g>
  ),
  tooth: () => (
    <g>
      {sh(50, 89, 18)}
      {W(curve([[30, 30], [40, 23], [50, 27], [60, 23], [70, 30], [72, 46], [66, 60], [64, 80], [57, 85], [53, 70], [47, 70], [43, 85], [36, 80], [34, 60], [28, 46]]), '#fdfaf3')}
      {face(50, 44, 1.1)}
      {hl(38, 33, 3.5, 6, 20)}
      {star(80, 22, 4.5)}{star(20, 30, 3)}
    </g>
  ),
  turtle: () => (
    <g>
      {sh(50, 87, 38)}
      {E(28, 77, 6, 5, '#a9c47a', 'n')}{E(68, 78, 6, 5, '#a9c47a', 'n')}
      {W(poly([[16, 68], [22, 66], [21, 72]], 1.2), '#a9c47a', 's')}
      {limb('M72 68 Q78 64 80 62', '#a9c47a', 7)}
      {E(83, 60, 10, 8.5, '#a9c47a', 'n')}
      {eye(85, 57.5, 1.8)}
      {L('M83 64.5 q3 2 6 -1', 1.2)}
      {cheek(80, 63)}
      {W(curve([[18, 70], [24, 50], [38, 38], [56, 36], [72, 46], [78, 70]]), SAGE_D)}
      {E(48, 52, 8, 6, SAGE, 'n')}{E(33, 58, 6, 5, SAGE, 'n')}{E(63, 58, 6, 5, SAGE, 'n')}{E(41, 65, 5, 3, SAGE, 'n')}{E(56, 65, 5, 3, SAGE, 'n')}
      {W(curve([[15, 70], [48, 73], [81, 70], [79, 76], [48, 79], [17, 76]]), '#c9b46a', 's')}
      {hl(36, 44, 5, 1.8)}
    </g>
  ),
  /* ---------------- U ---------------- */
  umbrella: () => (
    <g>
      {limb('M50 52 V80 Q50 88 42 86', BROWN_D, 3)}
      {W('M12 54 Q14 20 50 17 Q86 20 88 54 Q78.5 47 69 54 Q59.5 47 50 54 Q40.5 47 31 54 Q21.5 47 12 54Z', RED)}
      <path d="M50 17 Q38 26 31 54 Q40.5 47 50 54Z" fill={GOLD} opacity={0.9} filter="url(#wc)" />
      <path d="M50 17 Q76 22 88 54 Q78.5 47 69 54 Q62 30 50 17Z" fill={GOLD} opacity={0.9} filter="url(#wc)" />
      {L('M50 17 Q38 26 31 54 M50 17 V54 M50 17 Q62 30 69 54', 1.4)}
      {L('M50 17 V11', 2.4)}
      {hl(30, 32, 5, 2, -40)}
      {drop(16, 16, 0.8)}{drop(84, 12, 0.8)}{drop(14, 72, 0.8)}{drop(86, 70, 0.8)}{drop(70, 82, 0.7)}
    </g>
  ),
  umpire: () => (
    <g>
      {sh(50, 88, 18)}
      {fig({ hair: DK, style: 'short', top: PAPER, pants: '#3d3a38', mood: 'calm', arms: [ARMS[0], 'M58.5 44 Q66 38 69 28'], deco: L('M46.5 41 V64 M50 39.5 V65 M53.5 41 V64', 2, DK) })}
      {W(box(66, 13, 8, 11, 1.2), GOLD, 's')}
      {E(54.5, 34.5, 3.4, 2.2, GREY, 'n')}
      {L('M52 36 Q49 40 47 41', 1, RED)}
      {L('M76 30 q4 -2 6 2 M78 22 q5 -1 6 3', 1.3)}
    </g>
  ),
  under: () => (
    <g>
      {sh(50, 88, 40, 3)}
      {W(box(20, 44, 7, 42, 2), BROWN_D)}{W(box(73, 44, 7, 42, 2), BROWN_D)}
      {W(box(12, 36, 76, 10, 3), BROWN)}
      {hl(28, 39, 8, 1.2, 0)}
      {E(50, 75, 11.5, 11.5, RED)}
      {L('M38.8 74 Q50 80 61.2 74', 3, GOLD)}
      {L('M50 51 V61 M46 57 L50 61.5 L54 57', 2.4, SAGE_D)}
    </g>
  ),
  up: () => (
    <g>
      {L('M52 56 Q46 66 54 75 Q60 83 52 91', 1.3)}
      {W(curve([[52, 12], [66, 18], [70, 32], [62, 48], [52, 53], [42, 48], [34, 32], [38, 18]]), RED)}
      {W(poly([[49.5, 52.5], [54.5, 52.5], [52, 57]], 0.8), RED, 's')}
      {hl(43, 25, 3.5, 7, 20)}
      {limb('M20 80 V30', SAGE, 5)}
      {W(poly([[11, 34], [20, 18], [29, 34]], 2), SAGE)}
      {L('M44 62 v6 M60 62 v6', 1.2)}
    </g>
  ),
  /* ---------------- V ---------------- */
  van: () => (
    <g>
      {sh(50, 84, 42, 3)}
      {W(poly([[10, 72], [10, 38], [16, 32], [62, 32], [72, 34], [86, 50], [90, 56], [90, 72]], 4), SKY)}
      {L('M11 60 H89', 3, GOLD)}
      {W(poly([[65, 37], [71, 37], [82, 52], [65, 52]], 2), '#dceaf0', 't')}
      {W(box(17, 38, 19, 13, 2), '#dceaf0', 't')}{W(box(40, 38, 19, 13, 2), '#dceaf0', 't')}
      {L('M62 37 V70 M58 63 h3', 1.2)}
      {hl(22, 41, 3, 1.2, -30)}
      {E(88, 63, 2.4, 2, GOLD, 'n')}
      {E(28, 73, 8, 8, '#3d3a38', 'n')}{E(72, 73, 8, 8, '#3d3a38', 'n')}
      {E(28, 73, 3.2, 3.2, GREY, 'n')}{E(72, 73, 3.2, 3.2, GREY, 'n')}
    </g>
  ),
  vase: () => (
    <g>
      {sh(50, 89, 22)}
      {L('M48 48 Q40 36 33 27 M50 48 V20 M52 48 Q60 36 67 29', 1.8, SAGE_D)}
      {leaf(46, 40, 11, -150)}{leaf(54, 37, 11, -30)}
      {flower(32, 25, ROSE)}{flower(50, 17, GOLD)}{flower(68, 27, PLUM)}
      {W(curve([[42, 46], [58, 46], [57, 52], [68, 64], [66, 80], [58, 87], [42, 87], [34, 80], [32, 64], [43, 52]]), SKY)}
      {L('M34 66 Q50 72 66 66', 2.4, PAPER)}
      {dot(42, 76, 1.1, PAPER)}{dot(50, 78, 1.1, PAPER)}{dot(58, 76, 1.1, PAPER)}
      {hl(39, 62, 1.8, 6, 18)}
    </g>
  ),
  vet: () => (
    <g>
      {sh(36, 88, 16)}{sh(72, 88, 13)}
      {at(36, 0.95, fig({
        hair: BROWN_D, style: 'bun', top: '#f7f4ee', pants: SKY_D, arms: [ARMS[0], 'M58.5 44 Q66 52 74 54'],
        deco: <g>{L('M44.5 40 Q43 52 50 55 Q57 52 55.5 40', 1.6, GREY_D)}{E(50, 56.5, 2.4, 2.4, GREY)}{L('M53.5 60 h5 M56 57.5 v5', 1.8, '#c75050')}</g>,
      }))}
      {limb('M68 78 V86', '#dcae74', 4)}{limb('M76 78 V86', '#dcae74', 4)}
      {E(72, 75, 11, 10, '#dcae74')}
      {dog(72, 58, 0.72)}
    </g>
  ),
  violin: () => (
    <g>
      {sh(50, 90, 22, 3)}
      <g transform="rotate(-25 50 50)">
        {W(box(46.5, 8, 7, 40, 2), DK)}
        {E(50, 8, 4, 4, BROWN_D, 'n')}
        {W(curve([[50, 30], [60, 31.5], [63, 42], [58, 50], [66, 58], [66, 74], [50, 84], [34, 74], [34, 58], [42, 50], [37, 42], [40, 31.5]]), '#b8693a')}
        {W(box(47.5, 30, 5, 28, 1.5), DK, 's')}
        {L('M41 56 q-2 4 0 8 M59 56 q2 4 0 8', 1.4, DK)}
        {W(box(44.5, 64, 11, 3, 1), '#e8c48a', 's')}
        {W(poly([[46, 69], [54, 69], [52, 80], [48, 80]], 1.5), DK, 's')}
        {L('M49 10 V69 M51 10 V69', 0.6, CREAM)}
        {hl(40, 64, 2, 7, 0)}
      </g>
      {limb('M14 74 L86 30', BROWN, 2)}
      {L('M16 77 L86 34', 1, CREAM)}
    </g>
  ),
  volcano: () => (
    <g>
      {sh(50, 88, 44, 3)}
      {E(46, 17, 10, 8, GREY)}{E(59, 13, 8, 7, GREY)}{E(36, 22, 6, 5, '#c8c3bc')}
      {W(poly([[8, 86], [36, 36], [64, 36], [92, 86]], 6), '#9a6e4f')}
      {W(curve([[36, 36], [44, 32], [56, 32], [64, 36], [62, 47], [58, 42], [55, 53], [51, 44], [46, 51], [44, 42], [39, 47]]), ORANGE)}
      {E(50, 35, 13, 3.4, RED, 'n')}
      {eye(42, 63, 2.1)}{eye(58, 63, 2.1)}
      {L('M44 71 Q50 76 56 71', 1.6)}
      {cheek(37, 69, 3)}{cheek(63, 69, 3)}
      {tuft(14, 86)}{tuft(80, 86)}
    </g>
  ),
  /* ---------------- W ---------------- */
  wash: () => (
    <g>
      {fig({ hair: HONEY, style: 'girl', top: ROSE, arms: ['M41.5 44 Q38 56 45 64', 'M58.5 44 Q62 56 55 64'] })}
      {W(curve([[15, 62], [85, 62], [80, 76], [66, 86], [34, 86], [20, 76]]), PAPER)}
      {E(50, 63, 34, 5, SKY, 'no')}
      {E(45, 62, 3, 2.6, SKIN, 'n')}{E(55, 62, 3, 2.6, SKIN, 'n')}
      {bub(38, 56, 3.6)}{bub(60, 54, 4.2)}{bub(48, 50, 2.6)}{bub(68, 60, 2.6)}{bub(30, 60, 2.2)}
      {L('M24 72 Q50 78 76 72', 1.2, SKY)}
    </g>
  ),
  watch: () => (
    <g>
      {sh(50, 91, 16, 2.5)}
      {W(box(40, 8, 20, 84, 5), BROWN)}
      {dot(50, 76, 1.3)}{dot(50, 82, 1.3)}
      {E(70, 50, 2.4, 3, GOLD, 'n')}
      {E(50, 50, 19, 19, GOLD)}
      {E(50, 50, 14.5, 14.5, PAPER, 'n')}
      {L('M50 37.5 v3 M50 59.5 v3 M37.5 50 h3 M59.5 50 h3', 1.6)}
      {L('M50 50 V41 M50 50 L57 54', 2, DK)}
      {dot(50, 50, 1.3)}
    </g>
  ),
  water: () => (
    <g>
      {sh(50, 89, 20, 3)}
      <path d={poly([[30, 20], [70, 20], [65, 86], [35, 86]], 3)} fill={SKY} opacity={0.14} filter="url(#wc)" />
      {W(curve([[31.6, 40], [40, 38], [50, 41], [60, 38], [68.4, 40], [65, 84], [35, 84]]), '#a9cbdc', 'o')}
      {E(50, 40, 18.4, 3.2, '#cfe3ec', 'no')}
      {L(poly([[30, 20], [70, 20], [65, 86], [35, 86]], 3), 2.2)}
      {L(blob(50, 20, 20, 3.6, 0.01), 1.6)}
      {L('M36 26 L39 80', 2.6, PAPER)}
      {bub(56, 62, 1.6)}{bub(48, 72, 1.2)}{bub(60, 50, 1)}
    </g>
  ),
  wave: () => (
    <g>
      {sh(50, 88, 18)}
      {fig({ hair: BROWN_D, style: 'girl', top: SAGE, dress: true, arms: [ARMS[0], 'M58.5 44 Q66 38 68 27'] })}
      {W(curve([[63.6, 27], [63, 19], [65, 14.5], [67, 18.5], [68, 13], [70, 18], [72, 15], [73, 20], [75.4, 18.5], [75.4, 26], [70, 29.6]]), SKIN, 's')}
      {L('M79 14 q4 6 2 12 M83 10 q6 8 2 18 M60 12 q-4 4 -4 10', 1.5)}
    </g>
  ),
  web: () => {
    const cx = 48, cy = 44, n = 8
    const pt = (i: number, r: number): Pt => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] }
    const spokes = Array.from({ length: n }, (_, i) => `M${cx} ${cy}L${fp(pt(i, 37))}`).join('')
    const rings = [9, 17, 25, 33].map((r) => Array.from({ length: n + 1 }, (_, i) => (i ? `Q${fp(pt(i - 0.5, r * 0.84))} ${fp(pt(i % n, r))}` : `M${fp(pt(0, r))}`)).join('')).join('')
    return (
      <g>
        {L(spokes, 1.1)}
        {L(rings, 1.1)}
        {L('M74 50 V66', 1)}
        {L('M70 68 q-5 -3 -7 2 M70 71 q-5 0 -6 5 M78 68 q5 -3 7 2 M78 71 q5 0 6 5 M71 66 q-4 -4 -7 -2 M77 66 q4 -4 7 -2', 1.2, DK)}
        {E(74, 70, 5, 5, '#3d3a38', 'n')}
        {eye(72.3, 69.4, 1.2)}{eye(75.7, 69.4, 1.2)}
        {dot(18, 30, 0.8, SKY)}{dot(80, 22, 0.8, SKY)}
      </g>
    )
  },
  whale: () => (
    <g>
      {L('M40 31 Q38 21 30 15 M40 31 Q42 21 50 15 M40 31 V14', 2.2, SKY)}
      {drop(28, 13, 0.5)}{drop(52, 13, 0.5)}{drop(40, 10, 0.5)}
      {W(curve([[78, 56], [86, 44], [94, 37], [92, 48], [96, 54], [86, 57]]), SKY_D)}
      {W(curve([[12, 60], [20, 42], [42, 34], [64, 38], [80, 50], [84, 60], [72, 70], [44, 74], [20, 70]]), SKY_D)}
      {W(curve([[16, 64], [40, 70], [70, 68], [64, 74], [40, 76], [22, 72]]), '#cfe3ec', 't')}
      {L('M30 70 v4 M40 71.5 v4 M50 71.5 v4 M60 70.5 v4', 1, SKY_D)}
      {hl(36, 41, 8, 2.4, -10)}
      {eye(26, 54, 2)}
      {L('M17 62 Q24 66 32 63', 1.4)}
      {cheek(31, 59, 3)}
      {W(curve([[46, 62], [56, 66], [50, 72]]), '#476a80', 's')}
      {W(curve([[6, 76], [22, 72], [38, 78], [54, 72], [70, 78], [86, 72], [94, 76], [94, 92], [6, 92]]), SKY)}
      {L('M18 84 q6 -2 12 0 M60 86 q6 -2 12 0', 1.2, PAPER)}
    </g>
  ),
  wig: () => (
    <g>
      {sh(50, 89, 18)}
      {limb('M50 66 V84', BROWN, 4)}
      {E(50, 86, 12, 3, BROWN_D, 'n')}
      {W(box(45, 60, 10, 9, 2), '#e8d6bd', 's')}
      {W(curlD(50, 46, 23, 25, 14), '#e3a24a')}
      {E(50, 50, 12, 15, '#e8d6bd', 'n')}
      {W(curlD(50, 38, 13, 5, 6, 180, 360), '#e3a24a', 's')}
      {L('M31 50 q3 -3 5 0 q1 3 -2 3 M64 47 q3 -3 5 0 q1 3 -2 3 M31 62 q3 -3 5 0 q1 3 -2 3 M65 60 q3 -3 5 0 q1 3 -2 3 M40 27 q3 -3 5 0 q1 3 -2 3 M55 26 q3 -3 5 0 q1 3 -2 3', 1.2, '#b8742c')}
      {hl(40, 26, 5, 2)}
    </g>
  ),
  window: () => (
    <g>
      {W(box(18, 14, 64, 66, 3), CREAM)}
      {W(box(24, 20, 52, 54, 2), '#bcd8e6', 't')}
      {E(36, 32, 6, 6, GOLD, 'n')}
      {cloud(62, 38, 0.55)}
      {limb('M50 20 V74', CREAM, 3.5)}{limb('M24 47 H76', CREAM, 3.5)}
      {W(box(12, 78, 76, 7, 2.5), BROWN)}
      {W(curve([[14, 10], [30, 10], [28, 30], [22, 50], [26, 64], [14, 66]]), ROSE)}
      {W(curve([[86, 10], [70, 10], [72, 30], [78, 50], [74, 64], [86, 66]]), ROSE)}
      {L('M9 10 H91', 3, BROWN_D)}
    </g>
  ),
  worm: () => (
    <g>
      {limb('M24 84 Q22 64 38 60 Q56 56 56 42 Q56 31 64 28', '#e8999f', 10)}
      {L('M19.5 72 h8 M31 61 l2.4 7 M45 57 l1 -7 M51 50 h8 M53 41 h8', 1.2, '#c07077')}
      {E(68, 27, 7.5, 6.5, '#e8999f', 'n')}
      {eye(65.5, 25, 1.6)}{eye(71.5, 25, 1.6)}
      {L('M65 29.5 q3 2.4 6 0', 1.1)}
      {cheek(63, 29, 1.8)}{cheek(74, 29, 1.8)}
      {W(curve([[8, 80], [24, 73], [44, 77], [66, 71], [92, 79], [90, 91], [10, 91]]), MUD)}
      {dot(36, 84, 1.2, '#6f4b33')}{dot(62, 82, 1.2, '#6f4b33')}{dot(78, 86, 1, '#6f4b33')}
      {tuft(84, 76)}
    </g>
  ),
  /* ---------------- Y ---------------- */
  yak: () => (
    <g>
      {sh(52, 88, 36)}
      {limb('M36 74 V86', DK, 5)}{limb('M44 76 V87', DK, 5)}{limb('M64 76 V87', DK, 5)}{limb('M72 74 V86', DK, 5)}
      {L('M84 52 q6 4 4 14', 2.6, '#4a3326')}
      {W(curve([[26, 48], [44, 34], [66, 36], [82, 46], [84, 62], [80, 78], [74, 72], [68, 80], [60, 73], [52, 80], [44, 73], [36, 80], [30, 72], [24, 78], [22, 62]]), '#6d4c3a')}
      {L('M40 50 q2 8 -1 16 M52 46 q2 10 -1 20 M64 46 q2 10 0 20 M76 52 q2 8 0 14', 1.2, '#4a3326')}
      {limb('M18 42 Q8 38 10 28', CREAM, 3.5)}{limb('M30 42 Q38 37 36 27', CREAM, 3.5)}
      {W(curve([[14, 48], [20, 40], [30, 40], [34, 52], [30, 64], [22, 67], [14, 60]]), '#5a3d2e')}
      {E(22, 60, 6, 4.5, '#8a6a56', 'n')}
      {dot(20, 60, 0.8)}{dot(24, 60, 0.8)}
      {eye(19, 51, 1.6)}{eye(28, 51, 1.6)}
      {W(curve([[14, 46], [24, 41], [34, 46], [28, 49], [22, 46.5], [17, 49]]), '#4a3326', 's')}
    </g>
  ),
  yarn: () => (
    <g>
      {sh(50, 88, 30)}
      {limb('M64 76 Q80 86 90 76', ROSE, 2)}
      {E(46, 56, 26, 26, ROSE)}
      {L('M23 48 Q46 40 70 54 M21 58 Q44 48 71 64 M28 72 Q48 62 66 74 M34 34 Q30 56 40 78 M48 30 Q40 56 52 82', 1.3, ROSE_D)}
      {limb('M26 18 L66 66', GREY, 2.6)}{E(25, 17, 3, 3, GOLD, 'n')}
      {limb('M74 16 L40 70', GREY, 2.6)}{E(75, 15, 3, 3, GOLD, 'n')}
    </g>
  ),
  'yellow-dress': () => (
    <g>
      {sh(50, 89, 30)}
      {W(poly([[40, 14], [44, 14], [46, 22], [54, 22], [56, 14], [60, 14], [63, 34], [58, 44], [78, 84], [22, 84], [42, 44], [37, 34]], 2.5), '#efc54f')}
      {W(curve([[40.5, 42], [50, 45], [59.5, 42], [59, 48], [50, 51], [41, 48]]), '#d9a23a', 's')}
      {E(50, 47, 3, 2.6, ROSE, 'n')}
      {L('M25 79 Q30 75.5 36 79 Q42 75.5 50 79 Q58 75.5 64 79 Q70 75.5 75 79', 1.3, GOLD_D)}
      {dot(40, 60, 1.2, PAPER)}{dot(56, 58, 1.2, PAPER)}{dot(48, 68, 1.2, PAPER)}{dot(34, 72, 1.2, PAPER)}{dot(64, 70, 1.2, PAPER)}
      {hl(44, 28, 1.6, 6, 0)}
    </g>
  ),
  yes: () => (
    <g>
      {sh(50, 88, 18)}
      {fig({ hair: BROWN_D, style: 'bob', top: GOLD, pants: SKY_D, arms: [ARMS[0], 'M58.5 44 Q66 46 68 38'] })}
      {W(box(66.3, 26, 4.4, 11, 2.2), SKIN, 's')}
      {E(68.5, 37, 4.2, 4.4, SKIN, 'n')}
      {L('M40 9 q10 -4 20 0', 1.4)}
      {L('M12 22 l6 7 l12 -14', 4, SAGE_D)}
    </g>
  ),
  'yo-yo': () => (
    <g>
      {sh(50, 88, 16, 2.5)}
      {L(blob(50, 10, 3, 3), 1.4)}
      {L('M50 13 V50', 1.4)}
      {E(50, 62, 20, 20, RED)}
      {E(50, 62, 12, 12, '#e6735f', 'n')}
      {E(50, 62, 3, 3, GOLD, 'n')}
      {L('M24 54 q-4 8 0 16 M76 54 q4 8 0 16', 1.4)}
    </g>
  ),
  yogurt: () => (
    <g>
      {sh(50, 89, 22)}
      {W(poly([[28, 40], [72, 40], [65, 86], [35, 86]], 3), PAPER)}
      {W(poly([[29.8, 52], [70.2, 52], [68.2, 67], [31.8, 67]], 1), ROSE, 't')}
      {heart(50, 59, 0.8, PAPER)}
      {E(50, 40, 22, 5, '#f1e6d4', 'n')}
      {L('M38 40 q6 -3 12 0 q4 2 8 -1', 1.2, '#d9c9b0')}
      {E(41, 37.5, 3.2, 3, RED, 'n')}{E(50, 36, 3, 3, '#5b5a8c', 'n')}{E(46, 41, 2.6, 2.6, '#5b5a8c', 'n')}
      {limb('M60 39 L78 12', GREY, 3)}
      {hl(34, 74, 1.4, 6, 4)}
    </g>
  ),
  /* ---------------- Z ---------------- */
  zebra: () => (
    <g>
      {sh(56, 89, 30)}
      {['M44 62 L42 86', 'M50 64 L50 86', 'M66 62 L66 86', 'M72 62 L74 86'].map((d, i) => <g key={i}>{limb(d, PAPER, 4.4)}</g>)}
      {L('M41 72 h4 M41 79 h4 M48 72 h4 M48 79 h4 M64 72 h4 M64 79 h4 M71 72 h4 M72 79 h4', 1.8, DK)}
      {E(42, 87, 2.6, 1.6, DK, 'n')}{E(50, 87, 2.6, 1.6, DK, 'n')}{E(66, 87, 2.6, 1.6, DK, 'n')}{E(74, 87, 2.6, 1.6, DK, 'n')}
      {L('M80 52 Q86 58 84 68', 1.6)}{E(84, 69, 2, 3, DK, 'n')}
      {E(60, 55, 22, 12, PAPER, 'n')}
      {L('M50 44 q-2 10 1 22 M57 43 q-2 10 1 23 M64 43 q-2 10 1 23 M71 45 q-2 10 1 19 M77 48 q-2 8 0 14', 2.4, DK)}
      {W(curve([[40, 52], [33, 36], [24, 25], [15, 29], [13, 37], [22, 42], [30, 52], [38, 60]]), PAPER)}
      {L('M29 40 l8 -4 M32 47 l8 -4 M23 33 l6 -4', 2.2, DK)}
      {E(16, 36, 5, 4.5, DK, 'n')}
      {W(poly([[28, 24], [30, 15], [34, 25]], 1), PAPER, 's')}
      {L('M27 24 L40 47', 3.4, DK)}
      {L('M28 25 l3 -3 M31 30 l3 -3 M34 35 l3 -3 M37 40 l3 -3', 1.6, DK)}
      {eye(24, 30, 1.6)}
    </g>
  ),
  zero: () => (
    <g>
      {limb(blob(50, 36, 15, 22, 0.02), TERRA, 8)}
      {E(50, 74, 30, 5, '#5d84a0', 'n')}
      {W(curve([[20, 74], [80, 74], [74, 85], [50, 89], [26, 85]]), SKY)}
      {E(50, 74, 26, 3.4, '#e6eef2', 'no')}
    </g>
  ),
  zip: () => (
    <g>
      {sh(50, 84, 40, 3)}
      {W(curve([[12, 50], [20, 38], [80, 38], [88, 50], [86, 70], [50, 76], [14, 70]]), PLUM)}
      {W(curve([[16, 45], [36, 40.5], [56, 43], [36, 48]]), '#3d2f45', 's')}
      <path d="M56 44 Q70 43 84 46" fill="none" stroke={GOLD} strokeWidth="3.6" strokeDasharray="1.4 1.6" />
      {L('M56 44 Q70 43 84 46', 0.8)}
      {W(box(53, 39.5, 8, 8, 2), GREY, 's')}
      {W(poly([[55, 46.5], [59, 46.5], [60.5, 58], [53.5, 58]], 1.5), GREY, 's')}
      {E(57, 54.5, 1.2, 1.6, '#3d4856', 'no')}
      {hl(26, 60, 8, 2, -5)}
      {L('M64 30 H82 M78 26 L82 30 L78 34', 2)}
    </g>
  ),
  zipper: () => (
    <g>
      {W(poly([[18, 10], [34, 10], [48, 46], [50, 90], [34, 90], [34, 52]], 2), SKY_D)}
      {W(poly([[82, 10], [66, 10], [52, 46], [50, 90], [66, 90], [66, 52]], 2), SKY_D)}
      {Array.from({ length: 9 }, (_, i) => <g key={i}>{W(box(i % 2 ? 46.6 : 50, 55 + i * 3.8, 3.6, 3, 0.8, 0.2), GREY, 'sft')}</g>)}
      {Array.from({ length: 4 }, (_, i) => <g key={'o' + i}>{W(box(31 + i * 3.6, 14 + i * 8, 3.4, 3, 0.8, 0.2), GREY, 'sft')}{W(box(65.6 - i * 3.6, 14 + i * 8, 3.4, 3, 0.8, 0.2), GREY, 'sft')}</g>)}
      {W(poly([[42.5, 40], [57.5, 40], [55, 56], [45, 56]], 2.5), GREY)}
      {W(poly([[46, 53], [54, 53], [56.5, 75], [43.5, 75]], 3), '#c3ccd0')}
      {E(50, 69, 2.4, 3, '#3d4856', 'no')}
      {hl(47, 45, 1.2, 4, 0)}
    </g>
  ),
  zoo: () => (
    <g>
      {sh(50, 89, 42, 3)}
      {limb('M58 88 L57 52', '#e7b45a', 9)}
      {E(57, 42, 9, 7, '#e7b45a', 'n')}
      {L('M53 35 V30 M61 35 V30', 1.6)}{dot(53, 29.5, 1.4, BROWN_D)}{dot(61, 29.5, 1.4, BROWN_D)}
      {E(49, 38, 3, 1.8, '#e7b45a', 'n')}{E(65, 38, 3, 1.8, '#e7b45a', 'n')}
      {E(57, 46, 5, 3.4, '#d9a050', 'n')}
      {eye(53.5, 41, 1.5)}{eye(60.5, 41, 1.5)}
      {dot(56, 60, 1.6, BROWN)}{dot(59, 70, 1.6, BROWN)}{dot(56, 79, 1.6, BROWN)}
      {L('M32 36 V88 M42 31 V88 M52 29 V88 M62 31 V88 M72 36 V88', 2.6, DK)}
      {W(box(12, 30, 12, 58, 3), BROWN)}{W(box(76, 30, 12, 58, 3), BROWN)}
      {W(curve([[9, 30], [30, 15], [50, 11], [70, 15], [91, 30], [90, 38], [70, 25], [50, 21], [30, 25], [10, 38]]), SAGE)}
      {dot(30, 22, 1.4, PAPER)}{dot(50, 16, 1.4, PAPER)}{dot(70, 22, 1.4, PAPER)}
    </g>
  ),
}
