import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ITEMS, LETTERS, SENTENCES } from './data'
import { PetSVG } from './PetSVG'
import { blendWord, confetti, recordAndPlayback, sayEn, sayHe, sayLetterName, sayLetterSound, sfx, stopSpeaking, waitMs, emit, firstIntro } from './audio'
import { buildableWords, pickWeighted, shuffle, type Profile } from './engine'
import { useGame } from './store'
import { makeQuestions, type GameId, type Q } from './questions'
import { DemoHand, Icon, Speaker } from './ui'
import { RoomBG } from './Rooms'
import { PET_GAME_META } from './games/meta'

export interface Result { ok: number; total: number }
const GENTLE = ['כמעט! בואי ננסה שוב.', 'כל הכבוד על הניסיון!', 'בואי נקשיב עוד פעם.', 'את מתקדמת ממש יפה!']
const PRAISE = ['כל הכבוד!', 'יפה מאוד!', 'מצוין!', 'וואו, נכון!']
const rnd = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]

export const GAME_META: Record<string, { he: string; icon: string; color: string; hint: string }> = {
  ...PET_GAME_META,
  kitchen: { he: 'מטבח אותיות', icon: '🍪', color: '#ffd9a8', hint: 'שמות וצלילים של אותיות' },
  bubble: { he: 'פיצוץ בועות', icon: '🫧', color: '#c7ecff', hint: 'צלילים' },
  build: { he: 'בונים מילים', icon: '🧱', color: '#d8f5c9', hint: 'מילים' },
  memory: { he: 'זיכרון', icon: '🃏', color: '#e6dbff', hint: 'אות גדולה וקטנה' },
  trace: { he: 'מציירים אותיות', icon: '✍️', color: '#ffd1ec', hint: 'כתיבה' },
  market: { he: 'סופרמרקט', icon: '🛒', color: '#ffe9a8', hint: 'מילים' },
  treasure: { he: 'חיפוש אוצר', icon: '🔍', color: '#cdeedd', hint: 'צליל ראשון' },
  boutique: { he: 'בוטיק אופנה', icon: '👗', color: '#ffd1e0', hint: 'בגדים וצבעים' },
  phrases: { he: 'מדברים אנגלית', icon: '💬', color: '#d6e4ff', hint: 'ביטויים' },
  repeat: { he: 'שמעי וחזרי', icon: '🎤', color: '#f9d9ff', hint: 'לא חובה' },
  doctor: { he: 'רופאת החיות', icon: '🩺', color: '#ffd6d6', hint: 'חלקי גוף' },
  designer: { he: 'מעצבים חדר', icon: '🛋️', color: '#e8d9c8', hint: 'רהיטים' },
  sentences: { he: 'קוראים משפטים', icon: '📖', color: '#d9f0ff', hint: 'משפטים' },
}
export function available(game: string, p: Profile): boolean {
  switch (game) {
    case 'kitchen': case 'bubble': case 'memory': case 'trace': case 'repeat': return p.introduced.length >= (game === 'memory' ? 2 : 1)
    case 'build': return buildableWords(p).length >= 1
    default: return true
  }
}

function useIdle(active: boolean, key: unknown, onRepeat: () => void, onDemo: () => void) {
  const r = useRef({ onRepeat, onDemo }); r.current = { onRepeat, onDemo }
  useEffect(() => {
    if (!active) return
    const a = setTimeout(() => r.current.onRepeat(), 9000), b = setTimeout(() => r.current.onDemo(), 17000)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [active, key])
}
/** Mounted-flag that survives React StrictMode's mount/unmount/mount cycle. */
function useAlive() {
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false; stopSpeaking() } }, [])
  return alive
}

export function Shell({ children, onExit, pips, cur, cls = '' }: { children: ReactNode; onExit: () => void; pips?: number; cur?: number; cls?: string }) {
  const { p } = useGame()
  return (
    <div className={`play ${cls}`}>
      <div className="play-top">
        <button className="btn round" onClick={() => { stopSpeaking(); sfx('tap'); onExit() }} aria-label="home"><Icon n="home" /></button>
        {pips ? <div className="pips">{Array.from({ length: pips }).map((_, i) => <i key={i} className={i < (cur ?? 0) ? 'on' : i === cur ? 'now' : ''} />)}</div> : <span />}
        <div className="chip"><Icon n="coin" size={22} /> <b>{p?.coins}</b></div>
      </div>
      {children}
    </div>
  )
}

export function Summary({ res, onNext, nextIcon = 'next' }: { res: Result; onNext: () => void; nextIcon?: 'next' | 'home' }) {
  const { p, earn } = useGame()
  const given = useRef(false)
  const ratio = res.total ? res.ok / res.total : 1
  const stars = 1 + (ratio >= 0.55 ? 1 : 0) + (ratio >= 0.85 ? 1 : 0)
  const bonus = 3 + stars * 2
  useEffect(() => {
    if (given.current) return; given.current = true
    earn(bonus, 6 + res.ok * 2, stars === 3 ? 1 : 0); confetti(); sfx('cheer')
    setTimeout(() => sayHe(`כל הכבוד! קיבלת ${bonus} מטבעות!`), 500)
  }, []) // eslint-disable-line
  return (
    <div className="summary">
      {p && <PetSVG kind={p.pet.kind} color={p.pet.color} worn={p.worn} anim="dance" mood="laugh" className="pet-med" />}
      <div className="stars">{[1, 2, 3].map((i) => <span key={i} className={i <= stars ? 'on' : ''} style={{ animationDelay: `${i * 0.25}s` }}>⭐</span>)}</div>
      <div className="reward"><Icon n="coin" size={44} /> <b>+{bonus}</b></div>
      <button className="btn go" onClick={() => { sfx('tap'); onNext() }} aria-label="next"><Icon n={nextIcon} size={44} /></button>
    </div>
  )
}

// ---------- Choice game (kitchen / bubble / market / treasure / boutique / phrases) ----------
const INTRO: Record<GameId, string> = {
  kitchen: 'החיה שלך רעבה! תקשיבי, ותבחרי את העוגייה הנכונה.',
  bubble: 'תקשיבי לצליל, ותפוצצי את הבועה הנכונה.',
  market: 'תקשיבי למילה, ותבחרי את התמונה.',
  treasure: 'תקשיבי, ותמצאי את התמונה הנכונה.',
  boutique: 'תקשיבי, ותבחרי את הבגד.',
  phrases: 'תקשיבי למשפט, ותבחרי את התמונה.',
  doctor: 'החיה צריכה עזרה. תקשיבי ותבחרי את חלק הגוף.',
  designer: 'בואי נעצב את החדר. תקשיבי ותבחרי את הרהיט.',
}
export function ChoiceGame({ game, onDone, onExit }: { game: GameId; onDone: (r: Result) => void; onExit: () => void }) {
  const { p, answer, earn, mut } = useGame()
  const qs = useMemo(() => makeQuestions(p!, game, p!.cfg.rounds), []) // eslint-disable-line
  const [i, setI] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [hidden, setHidden] = useState<string[]>([])
  const [popped, setPopped] = useState<string | null>(null)
  const [demo, setDemo] = useState(false)
  const [locked, setLocked] = useState(false)
  const [mood, setMood] = useState<'happy' | 'eat' | 'wow'>('happy')
  const [okCount, setOk] = useState(0)
  const [done, setDone] = useState(false)
  const [reveal, setReveal] = useState(false)
  const alive = useAlive()
  const q: Q | undefined = qs[i]
  const layout = useMemo(() => qs.map((qq) => { const spots = shuffle([{ x: 8, y: 12 }, { x: 62, y: 18 }, { x: 34, y: 52 }, { x: 70, y: 58 }]); return qq.choices.map((_, k) => ({ x: spots[k % 4].x, y: spots[k % 4].y + Math.random() * 8, d: Math.random() * 2 })) }), [qs])

  useEffect(() => {
    if (!q) return
    setAttempt(0); setHidden([]); setPopped(null); setDemo(false); setLocked(false); setMood('happy'); setReveal(false)
    const t = setTimeout(async () => { if (i === 0 && firstIntro(game)) await sayHe(INTRO[game]); if (alive.current) await q.say() }, 450)
    return () => clearTimeout(t)
  }, [i]) // eslint-disable-line
  const streak = q ? p!.skills[q.skill]?.streak ?? 0 : 0
  useIdle(!!q && !locked, i + ':' + attempt, () => q?.say(), () => { setDemo(true); q?.say() })

  if (done) return <Shell onExit={onExit}><Summary res={{ ok: okCount, total: qs.length }} onNext={() => onDone({ ok: okCount, total: qs.length })} /></Shell>
  if (!q) return null

  const pick = async (id: string) => {
    if (locked || hidden.includes(id)) return
    if (id === q.answer) {
      setLocked(true); sfx(game === 'bubble' ? 'pop' : 'good'); setPopped(id); setMood(game === 'kitchen' ? 'eat' : 'wow'); setReveal(true); setDemo(false)
      if (game === 'kitchen') sfx('munch')
      const first = attempt === 0
      if (first) { answer(q.skill, true, q.act); setOk((n) => n + 1) }
      earn(first ? 2 : 1, first ? 3 : 1)
      if (Math.random() < 0.5) sayHe(rnd(PRAISE)); else if (first) sfx('sparkle')
      await waitMs(1700)
      if (!alive.current) return
      if (i + 1 >= qs.length) {
        if (game === 'designer') mut((pr) => { const free = ITEMS.filter((x) => x.cat === 'decor' && !x.free && !(pr.inv[x.id] > 0)); if (free.length) { const g = free[Math.floor(Math.random() * free.length)]; pr.inv[g.id] = 1; emit('caption', 'פרס חדש לחדר! ' + g.he) } })
        setDone(true)
      } else setI(i + 1)
    } else {
      sfx('oops'); const n = attempt + 1; setAttempt(n)
      if (attempt === 0) answer(q.skill, false, q.act, q.confuse(id))
      setHidden((h) => [...h, id])
      if (n >= 2 || q.choices.length - hidden.length <= 2) setDemo(true)
      // don't freeze the screen while she listens: the wrong choice is already hidden, so a quick next tap is fine
      sayHe(rnd(GENTLE.slice(0, 3))).then(() => { if (alive.current && !locked) (q.wrongSay ?? q.say)() })
    }
  }
  const glow = (id: string) => id === q.answer && p!.cfg.hints && (attempt >= 1 || (streak < 2 && demo))
  return (
    <Shell onExit={onExit} pips={qs.length} cur={i} cls={`skin-${game}`}>
      <div className="prompt">
        <PetSVG kind={p!.pet.kind} color={p!.pet.color} worn={p!.worn} mood={mood} anim={mood === 'happy' ? 'idle' : 'jump'} className="pet-small" />
        <div className="bubble-say">
          <Speaker big onPlay={() => q.say()} slow={q.slow ? () => q.slow!() : undefined} />
          {q.cue === 'ear' && <span className="ear">👂</span>}
          {reveal && q.reveal}
        </div>
      </div>
      <div className={`choices n${q.choices.length}`}>
        {q.choices.map((c, k) => {
          const L = layout[i]?.[k]
          const style = game === 'bubble' ? { left: `${6 + k * (82 / q.choices.length)}%`, top: `${L.y}%`, animationDelay: `${L.d}s` } : game === 'treasure' ? { left: `${L.x}%`, top: `${L.y}%` } : undefined
          return (
            <button key={c.id} data-cid={c.id} style={style} aria-label="choice"
              className={`choice ${hidden.includes(c.id) ? 'gone' : ''} ${popped === c.id ? 'popped' : ''} ${glow(c.id) ? 'glow' : ''}`}
              onClick={() => pick(c.id)}>{c.node}</button>
          )
        })}
      </div>
      {game === 'treasure' && <div className="scene"><RoomBG room="garden" /></div>}
      <DemoHand target={q.answer} show={demo} />
    </Shell>
  )
}

// ---------- Word builder (drag or tap letters; blending animation) ----------
export function WordBuilder({ onDone, onExit }: { onDone: (r: Result) => void; onExit: () => void }) {
  const { p, answer, earn } = useGame()
  const words = useMemo(() => pickWeighted(buildableWords(p!), (w) => `word:${w.w}`, p!, Math.min(p!.cfg.rounds, 4)), []) // eslint-disable-line
  const [i, setI] = useState(0)
  const [slots, setSlots] = useState<(string | null)[]>([])
  const [used, setUsed] = useState<number[]>([])
  const [tiles, setTiles] = useState<string[]>([])
  const [hl, setHl] = useState(-1)
  const [merged, setMerged] = useState(false)
  const [bounce, setBounce] = useState<number | null>(null)
  const [done, setDone] = useState(false)
  const [okCount, setOk] = useState(0)
  const [demo, setDemo] = useState(false)
  const [drag, setDrag] = useState<{ k: number; x: number; y: number } | null>(null)
  const missed = useRef(false); const missedSlots = useRef(new Set<number>()); const busy = useRef(false); const alive = useAlive()
  const w = words[i]

  useEffect(() => {
    if (!w) return
    const letters = w.w.split(''), extra = p!.cfg.difficulty !== 'easy' && ((p!.skills[`word:${w.w}`]?.streak ?? 0) >= 1) ? shuffle(p!.introduced.filter((l) => !letters.includes(l))).slice(0, 1) : []
    setTiles(shuffle([...letters, ...extra])); setSlots(letters.map(() => null)); setUsed([]); setMerged(false); setHl(-1); setDemo(false); missed.current = false; missedSlots.current.clear(); busy.current = false
    const t = setTimeout(async () => { if (i === 0) await sayHe('תקשיבי למילה, ותסדרי את האותיות לפי הצלילים.'); if (alive.current) await sayEn(w.w) }, 450)
    return () => clearTimeout(t)
  }, [i]) // eslint-disable-line
  const nextNeeded = slots.findIndex((s) => s === null)
  const needTileK = nextNeeded < 0 ? -1 : tiles.findIndex((t, k) => t === w?.w[nextNeeded] && !used.includes(k))
  useIdle(!!w && !busy.current, i + ':' + used.length, () => sayEn(w.w), () => setDemo(true))

  if (done) return <Shell onExit={onExit}><Summary res={{ ok: okCount, total: words.length }} onNext={() => onDone({ ok: okCount, total: words.length })} /></Shell>
  if (!w) return null

  const place = async (k: number, slotIdx: number) => {
    if (busy.current || used.includes(k) || slotIdx < 0 || slots[slotIdx] !== null) return
    const letter = tiles[k], want = w.w[slotIdx]
    if (letter !== want) {
      sfx('oops'); setBounce(k); setTimeout(() => setBounce(null), 500)
      missed.current = true
      if (!missedSlots.current.has(slotIdx)) { missedSlots.current.add(slotIdx); answer(`sound:${want}`, false, 'build', letter) } // one miss per slot
      sayHe(rnd(GENTLE.slice(0, 3))); return
    }
    sfx('pop'); answer(`sound:${letter}`, !missedSlots.current.has(slotIdx), 'build')
    const ns = [...slots]; ns[slotIdx] = letter; setSlots(ns); setUsed([...used, k]); setDemo(false)
    if (ns.every(Boolean)) {
      busy.current = true; await waitMs(300)
      await blendWord(w.w, setHl); if (!alive.current) return
      setMerged(true); sfx('cheer'); confetti(); earn(missed.current ? 2 : 4, 4)
      answer(`word:${w.w}`, !missed.current, 'build'); if (!missed.current) setOk((n) => n + 1)
      await waitMs(1600); if (!alive.current) return
      if (i + 1 >= words.length) setDone(true); else setI(i + 1)
    } else sayLetterSound(letter, false)
  }
  const onDown = (k: number) => (e: React.PointerEvent) => {
    if (busy.current || used.includes(k)) return
    const sx = e.clientX, sy = e.clientY; let moved = false
    const mv = (ev: PointerEvent) => { if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) moved = true; if (moved) setDrag({ k, x: ev.clientX, y: ev.clientY }) }
    const up = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); setDrag(null)
      if (ev.type === 'pointercancel') return
      if (!moved) { place(k, nextNeeded); return }
      const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('[data-slot]') as HTMLElement | null
      if (el) place(k, Number(el.dataset.slot))
    }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
  }
  return (
    <Shell onExit={onExit} pips={words.length} cur={i} cls="skin-build">
      <div className="wb-pic"><span className="emoji huge">{w.emoji}</span><Speaker big onPlay={() => sayEn(w.w)} slow={() => sayEn(w.w, true)} /></div>
      <div className={`slots ${merged ? 'merged' : ''}`} dir="ltr">
        {slots.map((s, k) => <div key={k} data-slot={k} className={`slot ${s ? 'filled' : ''} ${hl === k ? 'hl' : ''} ${k === nextNeeded ? 'next' : ''}`}>{s && <b>{s}</b>}</div>)}
      </div>
      {merged && <div className="word-final en" dir="ltr">{w.w}</div>}
      <div className="tiles" dir="ltr">
        {tiles.map((t, k) => <button key={k} data-cid={`t${k}`} className={`tile ${used.includes(k) ? 'used' : ''} ${bounce === k ? 'shake' : ''} ${drag?.k === k ? 'dragging' : ''}`} onPointerDown={onDown(k)} aria-label={t}><b>{t}</b></button>)}
      </div>
      {drag && <div className="ghost tile" style={{ left: drag.x, top: drag.y }}><b>{tiles[drag.k]}</b></div>}
      <DemoHand target={needTileK >= 0 ? `t${needTileK}` : null} show={demo && needTileK >= 0} />
    </Shell>
  )
}

// ---------- Memory ----------
export function Memory({ onDone, onExit }: { onDone: (r: Result) => void; onExit: () => void }) {
  const { p, answer } = useGame()
  const pairs = useMemo(() => {
    const k = Math.min(p!.introduced.length, p!.cfg.difficulty === 'easy' ? 2 : p!.introduced.length >= 4 ? 4 : 3)
    const ls = pickWeighted(p!.introduced, (l) => `case:${l}`, p!, k)
    return shuffle(ls.flatMap((l, n) => [{ id: `${l}U`, l, up: true, n }, { id: `${l}L`, l, up: false, n }]))
  }, []) // eslint-disable-line
  const [open, setOpen] = useState<string[]>([])
  const [matched, setMatched] = useState<string[]>([])
  const [peek, setPeek] = useState(true)
  const [done, setDone] = useState(false)
  const [lock, setLock] = useState(false)
  const misses = useRef<Record<string, boolean>>({})
  useAlive()
  useEffect(() => { sayHe('תסתכלי על האותיות. אחר כך תמצאי זוגות: אות גדולה ואות קטנה.'); const t = setTimeout(() => setPeek(false), 3800); return () => clearTimeout(t) }, [])
  const total = pairs.length / 2, bad = Object.values(misses.current).filter(Boolean).length
  if (done) return <Shell onExit={onExit}><Summary res={{ ok: total - bad, total }} onNext={() => onDone({ ok: total - bad, total })} /></Shell>
  const flip = async (id: string) => {
    if (peek || lock || open.includes(id) || matched.includes(id)) return
    const card = pairs.find((c) => c.id === id)!; sfx('tap'); sayLetterName(card.l)
    const no = [...open, id]; setOpen(no)
    if (no.length === 2) {
      const [a, b] = no.map((x) => pairs.find((c) => c.id === x)!); setLock(true); await waitMs(1100)
      if (a.l === b.l) {
        sfx('good'); setMatched((m) => { const nm = [...m, a.id, b.id]; if (nm.length === pairs.length) { setTimeout(() => setDone(true), 900); confetti() } return nm })
        misses.current[a.l] ??= false; answer(`case:${a.l}`, !misses.current[a.l], 'memory')
      } else {
        sfx('oops'); misses.current[a.l] = true; misses.current[b.l] = true
        answer(`case:${a.l}`, false, 'memory', b.l); answer(`case:${b.l}`, false, 'memory', a.l)
      }
      setOpen([]); setLock(false)
    }
  }
  return (
    <Shell onExit={onExit} cls="skin-memory">
      <div className="mem-grid" style={{ gridTemplateColumns: `repeat(${pairs.length <= 4 ? 2 : 4}, 1fr)` }} dir="ltr">
        {pairs.map((c) => { const face = peek || open.includes(c.id) || matched.includes(c.id); return (
          <button key={c.id} className={`mem-card ${face ? 'face' : ''} ${matched.includes(c.id) ? 'match' : ''}`} onClick={() => flip(c.id)} aria-label="card">
            <span className="back">❓</span><b className="front">{c.up ? c.l.toUpperCase() : c.l}</b>
          </button>) })}
      </div>
    </Shell>
  )
}

// ---------- Trace a letter ----------
export function Trace({ onDone, onExit }: { onDone: (r: Result) => void; onExit: () => void }) {
  const { p, answer, earn } = useGame()
  const items = useMemo(() => pickWeighted(p!.introduced, (l) => `vis:${l}`, p!, Math.min(3, Math.max(2, p!.introduced.length)), false).map((l, n) => ({ l, up: n % 2 === 0 })), []) // eslint-disable-line
  const [i, setI] = useState(0); const [done, setDone] = useState(false); const [pct, setPct] = useState(0)
  const cv = useRef<HTMLCanvasElement>(null); const gv = useRef<HTMLCanvasElement>(null)
  const cells = useRef<{ x: number; y: number; hit: boolean }[]>([]); const alive = useAlive()
  const finished = useRef(false); const lastRef = useRef<{ x: number; y: number } | null>(null)
  const it = items[i]; const S = 300
  useEffect(() => {
    if (!it) return; finished.current = false; setPct(0)
    const c = cv.current!, g = c.getContext('2d')!; g.clearRect(0, 0, S, S)
    const ch = it.up ? it.l.toUpperCase() : it.l
    const mask = document.createElement('canvas'); mask.width = mask.height = S; const mg = mask.getContext('2d', { willReadFrequently: true })!
    mg.font = `800 ${it.up ? 250 : 270}px Andika, "Arial Rounded MT Bold", Arial, sans-serif`; mg.textAlign = 'center'; mg.textBaseline = 'alphabetic'; mg.fillText(ch, S / 2, it.up ? 245 : 230)
    const data = mg.getImageData(0, 0, S, S).data, cs: typeof cells.current = []
    for (let y = 8; y < S; y += 14) for (let x = 8; x < S; x += 14) if (data[(y * S + x) * 4 + 3] > 128) cs.push({ x, y, hit: false })
    cells.current = cs
    const gg = gv.current!.getContext('2d')!; gg.clearRect(0, 0, S, S); gg.globalCompositeOperation = 'source-over'; gg.drawImage(mask, 0, 0)
    gg.globalCompositeOperation = 'source-in'; gg.fillStyle = '#e3d8f7'; gg.fillRect(0, 0, S, S); gg.globalCompositeOperation = 'source-over'
    const t = setTimeout(async () => { if (i === 0) await sayHe('תציירי את האות עם האצבע.'); if (alive.current) await sayLetterName(it.l) }, 450)
    return () => clearTimeout(t)
  }, [i]) // eslint-disable-line
  if (done) return <Shell onExit={onExit}><Summary res={{ ok: items.length, total: items.length }} onNext={() => onDone({ ok: items.length, total: items.length })} /></Shell>
  if (!it) return null
  const pos = (e: React.PointerEvent) => { const r = cv.current!.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * S, y: ((e.clientY - r.top) / r.height) * S } }
  const move = (e: React.PointerEvent) => {
    if (!(e.buttons || e.pointerType === 'touch') || finished.current) return
    const g = cv.current!.getContext('2d')!, pt = pos(e)
    const last = lastRef.current ?? pt
    g.strokeStyle = '#ff5fa2'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(last.x, last.y); g.lineTo(pt.x, pt.y); g.stroke(); lastRef.current = pt
    for (const c of cells.current) if (!c.hit && Math.hypot(c.x - pt.x, c.y - pt.y) < 22) c.hit = true
    const cov = cells.current.filter((c) => c.hit).length / Math.max(1, cells.current.length); setPct(cov)
    if (cov >= 0.7) { finished.current = true; sfx('cheer'); confetti(); answer(`vis:${it.l}`, true, 'trace'); earn(3, 4); sayLetterName(it.l); setTimeout(() => { if (!alive.current) return; if (i + 1 >= items.length) setDone(true); else setI(i + 1) }, 1700) }
  }
  return (
    <Shell onExit={onExit} pips={items.length} cur={i} cls="skin-trace">
      <div className="trace-wrap">
        <canvas ref={gv} width={S} height={S} className="trace-cv" style={{ pointerEvents: 'none' }} />
        <canvas ref={cv} width={S} height={S} className="trace-cv" onPointerMove={move} onPointerDown={(e) => { lastRef.current = pos(e); (e.target as HTMLElement).setPointerCapture?.(e.pointerId) }} onPointerUp={() => { lastRef.current = null }} />
      </div>
      <div className="trace-bar"><Speaker big onPlay={() => sayLetterName(it.l)} /><div className="progress"><div style={{ width: `${Math.round(pct * 100 / 0.7)}%` }} /></div>
        <button className="btn round" aria-label="clear" onClick={() => { cv.current!.getContext('2d')!.clearRect(0, 0, S, S); cells.current.forEach((c) => (c.hit = false)); setPct(0) }}><Icon n="repeat" /></button></div>
    </Shell>
  )
}

// ---------- Listen & repeat (microphone optional, never graded, never uploaded) ----------
export function Repeat({ onDone, onExit }: { onDone: (r: Result) => void; onExit: () => void }) {
  const { p, earn } = useGame()
  const items = useMemo(() => {
    const ls = shuffle(p!.introduced).slice(0, 2).map((l) => ({ k: 'l' as const, l }))
    const ws = shuffle(buildableWords(p!)).slice(0, 2).map((w) => ({ k: 'w' as const, w }))
    return [...ls, ...ws]
  }, []) // eslint-disable-line
  const [i, setI] = useState(0); const [done, setDone] = useState(false); const [rec, setRec] = useState(false)
  const alive = useAlive()
  const it = items[i]
  const say = () => (it.k === 'l' ? sayLetterSound(it.l, true) : sayEn(it.w.w))
  useEffect(() => { if (!it) return; const t = setTimeout(async () => { if (i === 0) await sayHe('תקשיבי, ותגידי בקול. אם את רוצה, אפשר ללחוץ על המיקרופון.'); if (alive.current) await say() }, 450); return () => clearTimeout(t) }, [i]) // eslint-disable-line
  if (done) return <Shell onExit={onExit}><Summary res={{ ok: items.length, total: items.length }} onNext={() => onDone({ ok: items.length, total: items.length })} /></Shell>
  if (!it) return null
  const next = () => { earn(2, 2); sfx('good'); sayHe(rnd(PRAISE)); setTimeout(() => (i + 1 >= items.length ? setDone(true) : setI(i + 1)), 900) }
  return (
    <Shell onExit={onExit} pips={items.length} cur={i} cls="skin-repeat">
      <div className="rep-card">
        {it.k === 'l' ? <><b className="en big-letter" dir="ltr">{it.l.toUpperCase()} {it.l}</b><span className="emoji huge">{LETTERS[it.l].emoji}</span></> : <><span className="emoji huge">{it.w.emoji}</span><b className="en big-word" dir="ltr">{it.w.w}</b></>}
        <Speaker big onPlay={say} slow={it.k === 'w' ? () => sayEn(it.w.w, true) : undefined} />
      </div>
      <div className="rep-actions">
        <button className={`btn round xl ${rec ? 'rec' : ''}`} aria-label="mic" onClick={async () => { setRec(true); const ok = await recordAndPlayback(); setRec(false); if (!ok) emit('caption', 'המיקרופון לא עובד. זה בסדר, אפשר להמשיך.') }}><Icon n="mic" size={40} /></button>
        <button className="btn go" aria-label="done" onClick={next}><Icon n="check" size={44} /></button>
      </div>
    </Shell>
  )
}

// ---------- Sentence reading: tap words, listen with highlighting, pick the matching picture ----------
export function Sentences({ onDone, onExit }: { onDone: (r: Result) => void; onExit: () => void }) {
  const { p, answer, earn } = useGame()
  const items = useMemo(() => pickWeighted(SENTENCES, (s) => `sent:${s.s}`, p!, 3), []) // eslint-disable-line
  const [i, setI] = useState(0); const [hl, setHl] = useState(-1); const [done, setDone] = useState(false)
  const [hidden, setHidden] = useState<string[]>([]); const [ok, setOk] = useState(0); const [won, setWon] = useState(false); const [miss, setMiss] = useState(false)
  const alive = useAlive()
  const s = items[i]
  const choices = useMemo(() => (s ? shuffle([s, ...shuffle(SENTENCES.filter((x) => x.s !== s.s)).slice(0, 2)]) : []), [i]) // eslint-disable-line
  const words = s ? s.s.split(' ') : []
  const read = async () => {
    const t = sayEn(s.s)
    for (let k = 0; k < words.length; k++) { if (!alive.current) return; setHl(k); await waitMs(520 + words[k].length * 60) }
    setHl(-1); await t
  }
  useEffect(() => {
    if (!s) return; setHidden([]); setWon(false); setMiss(false)
    const t = setTimeout(async () => { if (i === 0) await sayHe('תקשיבי למשפט. אפשר ללחוץ על כל מילה כדי לשמוע אותה. אחר כך תבחרי את התמונה.'); if (alive.current) await read() }, 450)
    return () => clearTimeout(t)
  }, [i]) // eslint-disable-line
  if (done) return <Shell onExit={onExit}><Summary res={{ ok, total: items.length }} onNext={() => onDone({ ok, total: items.length })} /></Shell>
  if (!s) return null
  const pick = async (c: typeof s) => {
    if (won || hidden.includes(c.s)) return
    if (c.s === s.s) {
      setWon(true); sfx('good'); if (!miss) { answer(`sent:${s.s}`, true, 'sentences'); setOk((n) => n + 1) }; earn(miss ? 1 : 3, 3); confetti()
      await waitMs(1800); if (!alive.current) return; if (i + 1 >= items.length) setDone(true); else setI(i + 1)
    } else { sfx('oops'); if (!miss) { setMiss(true); answer(`sent:${s.s}`, false, 'sentences', c.s) } setHidden((h) => [...h, c.s]); sayHe(rnd(GENTLE.slice(0, 3))); read() }
  }
  return (
    <Shell onExit={onExit} pips={items.length} cur={i} cls="skin-sentences">
      <div className="sent-row en" dir="ltr">{words.map((w, k) => <button key={k} className={`sent-word ${hl === k ? 'hl' : ''}`} onClick={() => { sfx('tap'); sayEn(w.replace(/[.!?]/g, '')) }}>{w}</button>)}</div>
      <div className="wb-pic"><Speaker big onPlay={read} slow={() => sayEn(s.s, true)} /></div>
      <div className="choices">{choices.map((c) => <button key={c.s} data-cid={c.s} className={`choice ${hidden.includes(c.s) ? 'gone' : ''} ${won && c.s === s.s ? 'popped' : ''}`} onClick={() => pick(c)} aria-label="choice"><span className="emoji">{c.emoji}</span></button>)}</div>
    </Shell>
  )
}

// ---------- Teach a new letter: name and sound taught separately ----------
export function Teach({ letter, onDone, onExit }: { letter: string; onDone: () => void; onExit: () => void }) {
  const L = LETTERS[letter]
  const [playing, setPlaying] = useState<'name' | 'sound' | 'word' | ''>('')
  const alive = useRef(true)
  const run = async (what: 'name' | 'sound' | 'word') => { setPlaying(what); if (what === 'name') await sayLetterName(letter); else if (what === 'sound') await sayLetterSound(letter, false); else await sayEn(L.word); if (alive.current) setPlaying('') }
  useEffect(() => {
    alive.current = true
    const t = setTimeout(async () => {
      await sayHe('זאת אות חדשה!'); if (!alive.current) return
      await waitMs(200); await sayHe('זה השם של האות.'); if (!alive.current) return
      await run('name'); await waitMs(500); if (!alive.current) return
      await sayHe('וככה האות נשמעת.'); if (!alive.current) return
      await run('sound'); await waitMs(500); if (!alive.current) return
      await run('word')
    }, 500)
    return () => { alive.current = false; clearTimeout(t); stopSpeaking() }
  }, [letter]) // eslint-disable-line
  return (
    <Shell onExit={onExit} cls="skin-teach">
      <div className="teach-letter en" dir="ltr"><b className={playing === 'name' ? 'pulse' : ''}>{letter.toUpperCase()}</b><b className={playing === 'name' ? 'pulse' : ''}>{letter}</b></div>
      <div className="teach-row">
        <button className={`teach-btn ${playing === 'name' ? 'on' : ''}`} onClick={() => { sfx('tap'); run('name') }} aria-label="name"><span className="tb-ic">🏷️</span><span className="en" dir="ltr">{letter.toUpperCase()}</span><Icon n="speaker" size={36} /></button>
        <button className={`teach-btn ${playing === 'sound' ? 'on' : ''}`} onClick={() => { sfx('tap'); run('sound') }} aria-label="sound"><span className="tb-ic">👂</span><span className="wave">〰️〰️</span><Icon n="speaker" size={36} /></button>
        <button className={`teach-btn ${playing === 'word' ? 'on' : ''}`} onClick={() => { sfx('tap'); run('word') }} aria-label="word"><span className="emoji">{L.emoji}</span><span className="en" dir="ltr">{(() => { const at = Math.max(0, L.word.indexOf(letter)); return <>{L.word.slice(0, at)}<u>{L.word[at]}</u>{L.word.slice(at + 1)}</> })()}</span><Icon n="speaker" size={36} /></button>
      </div>
      <button className="btn go" onClick={() => { sfx('good'); onDone() }} aria-label="next"><Icon n="next" size={44} /></button>
    </Shell>
  )
}
