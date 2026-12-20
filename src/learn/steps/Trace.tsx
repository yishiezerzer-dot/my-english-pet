// Trace a letter with a finger, stroke by stroke: start dot, arrows, numbered strokes, a demo, tolerant checking.
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { sayLetterName } from '../../audio'
import { Icon } from '../../kit'
import { strokesFor } from '../strokes'
import { useIntro, type StepProps } from '../shared'

const W = 100, H = 112, TOL = 10.5, NEED = 0.8
type Pt = { x: number; y: number }
type Arrow = Pt & { a: number }

export function Trace({ step, api }: StepProps<{ t: 'trace'; l: string; upper: boolean }>) {
  const { l, upper } = step
  const strokes = strokesFor(l, upper)
  const [at, setAt] = useState(0)                  // current stroke
  const [ink, setInk] = useState<Pt[][]>([])       // the child's lines
  const [cov, setCov] = useState(0)                // coverage of the current stroke 0..1
  const [demo, setDemo] = useState(0)              // bump to replay the demo animation
  const [arrows, setArrows] = useState<Arrow[]>([])
  const [start, setStart] = useState<Pt | null>(null)
  const svg = useRef<SVGSVGElement>(null)
  const cur = useRef<SVGPathElement>(null)
  const samples = useRef<{ p: Pt; hit: boolean }[]>([])
  const drawing = useRef(false)
  const gesture = useRef({ moves: 0, hits: 0 })
  const strays = useRef(0)
  const finished = useRef(false)

  // sample the current stroke and place its arrows
  useLayoutEffect(() => {
    const el = cur.current
    if (!el) return
    const len = el.getTotalLength()
    const n = Math.max(2, Math.ceil(len / 3))
    samples.current = Array.from({ length: n + 1 }, (_, i) => { const q = el.getPointAtLength((len * i) / n); return { p: { x: q.x, y: q.y }, hit: false } })
    const s = el.getPointAtLength(0); setStart({ x: s.x, y: s.y })
    const arr: Arrow[] = []
    if (len > 12) for (const f of len > 70 ? [0.33, 0.72] : [0.55]) {
      const a = el.getPointAtLength(len * f), b = el.getPointAtLength(Math.min(len, len * f + 2))
      arr.push({ x: a.x, y: a.y, a: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI })
    }
    setArrows(arr); setCov(0)
  }, [at, l, upper])

  useIntro(async () => {
    await api.say(upper ? 'עַכְשָׁו הָאוֹת הַגְּדוֹלָה! הַתְחִילִי בַּנְּקֻדָּה הַיְּרֻקָּה וּלְכִי לְפִי הַחִצִּים.' : 'בּוֹאִי נְצַיֵּר אֶת הָאוֹת! הַתְחִילִי בַּנְּקֻדָּה הַיְּרֻקָּה וּלְכִי לְפִי הַחִצִּים.')
  })
  useEffect(() => { const t = setTimeout(() => setDemo(1), 700); return () => clearTimeout(t) }, [])

  const toPt = (e: PointerEvent): Pt => {
    const r = svg.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }
  }
  const touch = (pt: Pt) => {
    let hits = 0
    for (const s of samples.current) if (!s.hit && Math.hypot(s.p.x - pt.x, s.p.y - pt.y) < TOL) { s.hit = true; hits++ }
    if (!hits) return
    gesture.current.hits += hits
    const all = samples.current, c = all.filter((s) => s.hit).length / all.length
    const short = all.length <= 3 // the dot on i / j: one touch is enough
    setCov(c)
    if (c >= NEED || (short && c > 0)) completeStroke()
  }
  const completeStroke = () => {
    samples.current = []
    if (at + 1 < strokes.length) { api.pop(); setAt(at + 1); setDemo((d) => d + 1); return }
    if (finished.current) return
    finished.current = true; setAt(strokes.length)
    api.right([`trace:${upper ? l.toUpperCase() : l}`], { say: () => sayLetterName(l) }) // trace:s and trace:S: two motor skills
  }
  const down = (e: PointerEvent) => {
    if (finished.current) return
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
    drawing.current = true; gesture.current = { moves: 0, hits: 0 }
    const pt = toPt(e); setInk((k) => [...k, [pt]]); touch(pt)
  }
  const move = (e: PointerEvent) => {
    if (!drawing.current || finished.current) return
    const pt = toPt(e); gesture.current.moves++
    setInk((k) => { const c = [...k]; c[c.length - 1] = [...c[c.length - 1], pt]; return c })
    touch(pt)
  }
  const up = () => {
    if (!drawing.current) return
    drawing.current = false
    const g = gesture.current
    if (g.moves > 10 && g.hits === 0 && !finished.current) {
      strays.current++
      if (strays.current >= 2) { strays.current = 0; void api.miss('נַסִּי לָלֶכֶת עַל הַקַּו הַמְּנֻקָּד, מֵהַנְּקֻדָּה הַיְּרֻקָּה.').then(() => setDemo((d) => d + 1)) }
    }
  }
  const clear = () => { setInk([]); setAt(0); setCov(0); finished.current = false; setDemo((d) => d + 1) }
  const line = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
  const done = at >= strokes.length

  return (
    <div className="ln-step ln-trace enter">
      <div className={`ln-trace-pad sheet ${done ? 'done' : ''}`}>
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="ln-trace-svg" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} role="img" aria-label={upper ? l.toUpperCase() : l}>
          {/* writing lines */}
          <g stroke="#d9c49b" strokeWidth=".6" strokeLinecap="round">
            <line x1="4" x2="96" y1="14" y2="14" opacity=".55" /><line x1="4" x2="96" y1="44" y2="44" strokeDasharray="2 2.5" />
            <line x1="4" x2="96" y1="82" y2="82" strokeWidth="1" /><line x1="4" x2="96" y1="106" y2="106" opacity=".45" />
          </g>
          {/* the letter body */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {strokes.map((d, i) => <path key={'b' + i} d={d} stroke="#eadcbc" strokeWidth="15" />)}
            {strokes.map((d, i) => <path key={'e' + i} d={d} stroke="#fbf4e3" strokeWidth="11" />)}
            {strokes.map((d, i) => i < at && <path key={'d' + i} d={d} stroke="#e39a4f" strokeWidth="11" opacity=".85" />)}
            {!done && <path ref={cur} d={strokes[at]} stroke="#b9743a" strokeWidth="1.6" strokeDasharray="0.1 4" />}
            {!done && demo > 0 && <path key={`demo-${demo}-${at}`} d={strokes[at]} className="ln-trace-demo" pathLength={100} stroke="#e8adbb" strokeWidth="6" opacity=".75" />}
          </g>
          {/* the child's ink */}
          <g fill="none" stroke="#c2623a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity=".82">
            {ink.map((pts, i) => <path key={i} d={pts.length > 1 ? line(pts) : `M${pts[0].x} ${pts[0].y} l.1 0`} />)}
          </g>
          {!done && arrows.map((a, i) => <g key={i} transform={`translate(${a.x} ${a.y}) rotate(${a.a})`}><path d="M-3 -3.2 L1.6 0 L-3 3.2" fill="none" stroke="#9b4626" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></g>)}
          {!done && start && <g className="ln-trace-start"><circle cx={start.x} cy={start.y} r="5.2" fill="#79a46a" stroke="#58814b" strokeWidth="1.2" /><text x={start.x} y={start.y + 2.2} textAnchor="middle" fontSize="6.2" fill="#fff" fontFamily="Andika" fontWeight="700">{at + 1}</text></g>}
        </svg>
        {!done && strokes.length > 1 && <div className="ln-trace-count he-text">{`${at + 1} / ${strokes.length}`}</div>}
      </div>
      <div className="row ln-trace-tools">
        <button className="icon-btn" aria-label="הַדְגָּמָה" onClick={() => setDemo((d) => d + 1)}><Icon n="hand" /></button>
        <div className="grow"><div className="bar"><i style={{ width: `${done ? 100 : Math.round(((at + Math.min(1, cov / NEED)) / strokes.length) * 100)}%` }} /></div></div>
        <button className="icon-btn" aria-label="מְחִיקָה" onClick={clear}><Icon n="replay" /></button>
      </div>
    </div>
  )
}
