// Caring for the bunny, in English: one activity per room. She asks in English, the girl answers by tapping/rubbing.
import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { useGame } from '../state'
import { Bunny, type Anim, type Mood } from '../art/Bunny'
import { Pic } from '../art/Pic'
import { He } from '../kit'
import { sayEn, sayHe, sfx, stopSpeaking } from '../audio'
import { ITEMS, VOCAB, itemById } from '../content'
import type { NeedKey } from './common'
import { SayBubble, moodOf, pickOne, praise, shuffle, wait } from './common'
import { Bubble, Flower, GardenCarrot, PIcon } from './icons'
import { ItemArt } from './world'
import { listenKey, wordFirst } from './vocab'
import {
  CLEAN, COUNT_EN, DIRTY, FOOD_ASK, FULL, FUN, GARDEN, GOOD_MORNING, GOOD_NIGHT, HAPPY, LETS_PLAY, NOT_THERE, NO_THANKS, ROOM_EN, SLEEPY,
  THANK_YOU, TICKLE, TOY_ASK, WASH, YUM, type BodyPart, type Line, type Room,
} from './lines'

const ROOM_INTRO: Record<Room, string> = {
  kitchen: 'בַּמִּטְבָּח מַאֲכִילִים אֶת הָאַרְנָבוֹנֶת. הַקְשִׁיבִי מָה הִיא רוֹצָה!',
  bath: 'בָּאַמְבַּטְיָה רוֹחֲצִים. שַׁפְשְׁפִי עִם הַסְּפוֹג אֵיפֹה שֶׁהִיא אוֹמֶרֶת!',
  living: 'בַּסָּלוֹן מְשַׂחֲקִים. הַקְשִׁיבִי לָאַרְנָבוֹנֶת וּבַחֲרִי צַעֲצוּעַ!',
  garden: 'בַּגִּנָּה קוֹטְפִים. הַקְשִׁיבִי כַּמָּה וּבְאֵיזֶה צֶבַע!',
}
const introHeard = new Set<Room>()

/** Things every room shares: the bunny's line, her animation, a "still mounted" guard for async speech. */
function useRoom() {
  const g = useGame()
  const [line, setLine] = useState<Line | null>(null)
  const [anim, setAnim] = useState<Anim>('idle')
  const [mood, setMood] = useState<Mood | null>(null)
  const alive = useRef(true)
  const seq = useRef(0) // bumped by every answer: a follow-up line after an await only plays if nothing happened since
  const latest = useRef(g.p!); latest.current = g.p! // fresh profile for code that runs after an await
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  const timer = useRef<number | undefined>(undefined)
  const flash = (a: Anim, ms = 1200, m: Mood | null = null) => { setAnim(a); setMood(m); clearTimeout(timer.current); timer.current = window.setTimeout(() => { setAnim('idle'); setMood(null) }, ms) }
  const say = async (l: Line) => { setLine(l); await l.play() }
  const bumpNeed = (k: NeedKey, by: number) => g.mut((p) => { p.needs[k] = Math.min(100, p.needs[k] + by) })
  return { ...g, line, setLine, anim, setAnim, mood, flash, say, alive, latest, seq, bumpNeed }
}
/** Say the room's English name, then (once per launch) the short Hebrew instructions. */
async function enterRoom(room: Room, alive: { current: boolean }) {
  await wait(250); if (!alive.current) return false
  await ROOM_EN[room].play(); if (!alive.current) return false
  if (!introHeard.has(room)) { introHeard.add(room); await sayHe(ROOM_INTRO[room]) }
  return alive.current
}

function Stage({ anim, mood, onTap, size = 168, children }: { anim: Anim; mood: Mood | null; onTap?: () => void; size?: number; children?: React.ReactNode }) {
  const { p } = useGame()
  return (
    <div className="fp-bunny" style={{ width: size }}>
      <Bunny color={p!.bunny.color} worn={p!.bunny.worn} mood={mood ?? moodOf(p!.needs)} anim={anim} size={size} onTap={onTap} />
      {children}
    </div>
  )
}

// ======================= kitchen: feed her the food she asks for =======================
const FOODS = ITEMS.filter((i) => i.cat === 'food')
export function Kitchen() {
  const r = useRoom()
  const p = r.p!
  const tray = FOODS.filter((f) => f.free || (p.inv[f.id] ?? 0) > 0)
  const [want, setWant] = useState<string | null>(null)
  const [bad, setBad] = useState<string | null>(null)
  const last = useRef('')
  const ask = async () => {
    if (r.latest.current.needs.hunger >= 96) { setWant(null); r.flash('nod', 1400, 'happy'); return r.say(FULL) }
    const avail = FOODS.filter((f) => f.free || (r.latest.current.inv[f.id] ?? 0) > 0).map((f) => f.id)
    const options = avail.filter((id) => id !== last.current)
    const id = pickOne(options.length ? options : avail); last.current = id
    setWant(id); r.flash('talk', 1800); await r.say(askFor(id))
  }
  // a food she has picked right fewer than two times is asked by its word alone ("carrot"), then by the full request
  const askFor = (id: string): Line => { const it = itemById(id)!; return wordFirst(r.latest.current, id) ? { t: it.en, he: it.he, play: () => sayEn(it.en) } : FOOD_ASK[id] }
  const missed = useRef(false)
  useEffect(() => { enterRoom('kitchen', r.alive).then((ok) => { if (ok) ask() }) }, []) // eslint-disable-line
  const give = async (id: string) => {
    if (!want) return ask()
    if (id !== want) {
      setBad(id); setTimeout(() => setBad(null), 500); sfx('oops'); r.flash('shake', 1200, 'thinking')
      missed.current = true
      const my = ++r.seq.current; await r.say(NO_THANKS); if (r.alive.current && r.seq.current === my) await r.say(askFor(want))
      return
    }
    const it = itemById(id)!
    r.answer(listenKey(id), missed.current ? 'helped' : 'guided'); missed.current = false
    r.seq.current++; setWant(null); sfx('munch'); r.flash('eat', 1600)
    r.mut((pr) => { pr.needs.hunger = Math.min(100, pr.needs.hunger + (it.boost ?? 15)); if (!it.free) pr.inv[id] = Math.max(0, (pr.inv[id] ?? 0) - 1) })
    r.earn(1, 1)
    await r.say(YUM)
    await wait(700); if (r.alive.current) ask()
  }
  return <>
    {r.line && <SayBubble line={r.line} />}
    <Stage anim={r.anim} mood={r.mood} onTap={() => (want ? askFor(want).play() : ask())} />
    <div className="fp-tray" dir="ltr">
      {tray.map((f) => (
        <button key={f.id} className={`fp-tray-item ${bad === f.id ? 'wrong' : ''}`} onClick={() => { sfx('tap'); give(f.id) }}>
          <Pic id={f.id} size={50} />
          <span className="en">{f.en}</span>
          {!f.free && <b className="fp-count">{p.inv[f.id]}</b>}
        </button>
      ))}
    </div>
  </>
}

// ======================= bathroom: scrub where she asks =======================
// Body zones as fractions of the bunny box (x0, y0, x1, y1). Hands has two areas.
const ZONES: Record<BodyPart, [number, number, number, number][]> = {
  ears: [[0.22, 0, 0.78, 0.33]],
  nose: [[0.36, 0.44, 0.64, 0.62]],
  hands: [[0.08, 0.6, 0.36, 0.82], [0.64, 0.6, 0.92, 0.82]],
  tummy: [[0.36, 0.64, 0.64, 0.86]],
  feet: [[0.18, 0.86, 0.82, 1]],
}
const zoneAt = (x: number, y: number): BodyPart | null => {
  for (const k of Object.keys(ZONES) as BodyPart[]) if (ZONES[k].some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d)) return k
  return null
}
export function Bath() {
  const r = useRoom()
  const [parts, setParts] = useState<BodyPart[]>([])
  const [scrub, setScrub] = useState(0)
  const [bubbles, setBubbles] = useState<{ id: number; x: number; y: number }[]>([])
  const [hint, setHint] = useState(false)
  const scrubN = useRef(0), misses = useRef(0), lastMiss = useRef(0), nid = useRef(0), box = useRef<HTMLDivElement>(null)
  const part = parts[0]
  const start = async () => {
    const ps = shuffle(Object.keys(WASH) as BodyPart[]).slice(0, 3)
    setParts(ps); setScrub(0); scrubN.current = 0; setBubbles([]); misses.current = 0; setHint(false)
    r.flash('talk', 1500); await r.say(DIRTY); if (r.alive.current) await r.say(WASH[ps[0]])
  }
  useEffect(() => { enterRoom('bath', r.alive).then((ok) => { if (ok) start() }) }, []) // eslint-disable-line
  const rub = async (e: RPointerEvent, down: boolean) => {
    if (!part || !box.current) { if (down && !part) start(); return }
    if (!down && e.buttons === 0 && e.pointerType === 'mouse') return
    const b = box.current.getBoundingClientRect()
    const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height
    const z = zoneAt(x, y)
    if (z === part) {
      if (Math.random() < (down ? 1 : 0.35)) setBubbles((bs) => [...bs.slice(-40), { id: nid.current++, x: x * 100, y: y * 100 }])
      if (scrubN.current >= 12) return // this part is done; the next one is on its way
      const n = (scrubN.current += down ? 3 : 1)
      setScrub(n)
      if (n >= 12) {
        r.seq.current++; sfx('splash'); misses.current = 0; setHint(false)
        const rest = parts.slice(1); setParts(rest); setScrub(0); scrubN.current = 0
        if (rest.length) { r.flash('nod', 900); await wait(350); if (r.alive.current) await r.say(WASH[rest[0]]) }
        else {
          r.flash('cheer', 2000, 'excited'); r.bumpNeed('clean', 100); r.earn(2, 2)
          await r.say(CLEAN); praise(); setTimeout(() => r.alive.current && setBubbles([]), 1500)
        }
      }
    } else if (down && z && Date.now() - lastMiss.current > 1500) {
      lastMiss.current = Date.now(); misses.current++; if (misses.current >= 2) setHint(true)
      sfx('oops'); r.flash('shake', 1000, 'thinking'); const my = ++r.seq.current; await r.say(NOT_THERE); if (r.alive.current && r.seq.current === my) await r.say(WASH[part])
    }
  }
  return <>
    {r.line && <SayBubble line={r.line} />}
    <div ref={box} className="fp-scrub" onPointerDown={(e) => { (e.target as Element).releasePointerCapture?.(e.pointerId); rub(e, true) }} onPointerMove={(e) => rub(e, false)}>
      <Stage anim={r.anim} mood={r.mood}>
        {bubbles.map((b) => <span key={b.id} className="fp-suds" style={{ left: `${b.x}%`, top: `${b.y}%` }}><Bubble size={18 + (b.id % 3) * 8} /></span>)}
        {hint && part && ZONES[part].map(([a, b, c, d], i) => <span key={i} className="fp-zone-hint" style={{ left: `${a * 100}%`, top: `${b * 100}%`, width: `${(c - a) * 100}%`, height: `${(d - b) * 100}%` }} />)}
      </Stage>
    </div>
    <div className="fp-tray fp-tray-bath">
      <span className="fp-sponge"><PIcon n="sponge" size={52} /></span>
      {part ? <span className="fp-scrub-meter"><i style={{ width: `${(scrub / 12) * 100}%` }} /></span>
        : <He className="fp-tray-he">לַחֲצִי עַל הָאַרְנָבוֹנֶת כְּדֵי לִרְחֹץ אוֹתָהּ</He>}
    </div>
  </>
}

// ======================= living room: play with toys, tickle, and put her to bed =======================
type Ask = { kind: 'toy'; id: string; line: Line } | { kind: 'tickle'; line: Line } | { kind: 'sleep'; line: Line }
export function Living({ night, setNight }: { night: boolean; setNight: (n: boolean) => void }) {
  const r = useRoom()
  const p = r.p!
  const toys = ITEMS.filter((i) => i.cat === 'toys' && (p.inv[i.id] ?? 0) > 0)
  const [ask, setAsk] = useState<Ask | null>(null)
  const [fly, setFly] = useState<string | null>(null)
  const [bad, setBad] = useState<string | null>(null)
  const last = useRef('')
  const next = async (first = false) => {
    if (r.latest.current.needs.energy < 60 && !first) { const a: Ask = { kind: 'sleep', line: SLEEPY }; setAsk(a); r.flash('sleep', 1600, 'sleepy'); return r.say(SLEEPY) }
    const opts: Ask[] = [...toys.map((t) => ({ kind: 'toy' as const, id: t.id, line: TOY_ASK[t.id] })), { kind: 'tickle', line: TICKLE }]
    const pool = opts.filter((o) => o.line.t !== last.current)
    const a = pickOne(pool.length ? pool : opts); last.current = a.line.t
    setAsk(a); r.flash('talk', 1500)
    if (first) { await r.say(LETS_PLAY); if (!r.alive.current) return }
    await r.say(a.line)
  }
  useEffect(() => {
    enterRoom('living', r.alive).then((ok) => {
      if (!ok) return
      if (p.needs.energy < 60) { setAsk({ kind: 'sleep', line: SLEEPY }); r.flash('sleep', 1600, 'sleepy'); r.say(SLEEPY) } else next(true)
    })
  }, []) // eslint-disable-line
  const good = async (a: Anim) => {
    setAsk(null); sfx('good'); r.flash(a, 1800, 'excited'); r.bumpNeed('fun', 15); r.earn(1, 1)
    await r.say(r.latest.current.needs.fun >= 85 ? HAPPY : FUN); await wait(900); if (r.alive.current) next()
  }
  const miss = async () => { sfx('oops'); r.flash('shake', 1000, 'thinking'); if (ask) await ask.line.play() }
  const toy = (id: string) => {
    if (night) return
    if (!ask) return next()
    if (ask.kind === 'toy' && ask.id === id) { setFly(id); setTimeout(() => setFly(null), 1300); return good(id === 'ball' || id === 'kite' ? 'hop' : 'dance') }
    setBad(id); setTimeout(() => setBad(null), 500); miss()
  }
  const tapBunny = () => {
    if (night) return
    if (!ask) return next()
    if (ask.kind === 'tickle') return good('dance')
    ask.line.play()
  }
  const light = async () => {
    if (night) return
    if (ask?.kind !== 'sleep') { sfx('tap'); return ask ? miss() : (setAsk({ kind: 'sleep', line: SLEEPY }), r.say(SLEEPY)) }
    setAsk(null); sfx('whoosh'); setNight(true); r.setAnim('sleep')
    r.mut((pr) => { pr.needs.energy = 100 }); r.earn(1, 1)
    await r.say(GOOD_NIGHT); await wait(3200); if (!r.alive.current) return
    setNight(false); r.flash('wave', 1600, 'happy'); sfx('sparkle'); await r.say(GOOD_MORNING); await wait(800); if (r.alive.current) next()
  }
  useEffect(() => () => { setNight(false); stopSpeaking() }, []) // eslint-disable-line
  return <>
    {r.line && <SayBubble line={r.line} />}
    <button className={`fp-lightswitch ${ask?.kind === 'sleep' ? 'glow' : ''} ${night ? 'off' : ''}`} aria-label="light" onClick={light}><PIcon n="light" size={44} /><span className="en">light</span></button>
    <Stage anim={night ? 'sleep' : r.anim} mood={night ? 'sleepy' : r.mood} onTap={tapBunny}>
      {fly && <span className="fp-fly"><ItemArt id={fly} size={70} /></span>}
    </Stage>
    <div className="fp-tray" dir="ltr">
      {toys.map((t) => (
        <button key={t.id} className={`fp-tray-item ${bad === t.id ? 'wrong' : ''}`} onClick={() => { sfx('tap'); toy(t.id) }}>
          <ItemArt id={t.id} size={50} /><span className="en">{t.en}</span>
        </button>
      ))}
      {toys.length < 3 && <He className="fp-tray-he">יֵשׁ עוֹד צַעֲצוּעִים בַּחֲנוּת</He>}
    </div>
  </>
}

// ======================= garden: pick N flowers of a colour (or N carrots) =======================
const PAINT: Record<string, string> = Object.fromEntries(VOCAB.filter((v) => v.color).map((v) => [v.en, v.color!]))
interface Plant { id: number; kind: string; x: number; y: number; gone: boolean }
function makeField(task: { n: number; kind: string }): Plant[] {
  const kinds = ['red', 'yellow', 'blue', 'pink', 'purple', 'carrot'].filter((k) => k !== task.kind)
  const others = shuffle(kinds).slice(0, 3)
  const list = [...Array(task.n + 1 + Math.floor(Math.random() * 2)).fill(task.kind)]
  while (list.length < 12) list.push(others[list.length % others.length])
  const cells = shuffle(Array.from({ length: 12 }, (_, i) => i))
  return shuffle(list).map((kind, i) => {
    const c = cells[i], col = c % 4, row = Math.floor(c / 4)
    return { id: i, kind, x: 12 + col * 25 + (Math.random() * 8 - 4), y: 50 + row * 15 + (Math.random() * 4 - 2), gone: false }
  })
}
export function Garden() {
  const r = useRoom()
  const [task, setTask] = useState(() => pickOne(GARDEN))
  const [field, setField] = useState(() => makeField(task))
  const [got, setGot] = useState(0)
  const [bad, setBad] = useState<number | null>(null)
  const busy = useRef(false)
  const newTask = async () => {
    const t = pickOne(GARDEN.filter((g) => g !== task)); setTask(t); setField(makeField(t)); setGot(0); busy.current = false
    await r.say(t.line)
  }
  useEffect(() => { enterRoom('garden', r.alive).then((ok) => { if (ok) r.say(task.line) }) }, []) // eslint-disable-line
  const tap = async (pl: Plant) => {
    if (busy.current || pl.gone) return
    if (pl.kind !== task.kind) {
      setBad(pl.id); setTimeout(() => setBad(null), 500); sfx('oops'); r.flash('shake', 900, 'thinking')
      return task.line.play()
    }
    const n = got + 1
    setGot(n); setField((f) => f.map((x) => (x.id === pl.id ? { ...x, gone: true } : x))); sfx('pop')
    COUNT_EN[n]?.()
    if (n >= task.n) {
      busy.current = true; await wait(700); if (!r.alive.current) return
      r.flash('cheer', 1600, 'excited'); r.bumpNeed('fun', 10); r.earn(1, 1)
      await r.say(THANK_YOU); praise(); await wait(1600); if (r.alive.current) newTask()
    }
  }
  const counted = useMemo(() => Array.from({ length: task.n }, (_, i) => i < got), [task, got])
  return <>
    {r.line && <SayBubble line={r.line} />}
    <div className="fp-field">
      {field.map((pl) => (
        <button key={pl.id} className={`fp-plant ${pl.gone ? 'gone' : ''} ${bad === pl.id ? 'wrong' : ''}`} style={{ left: `${pl.x}%`, top: `${pl.y}%` }}
          aria-label={pl.kind} onClick={() => tap(pl)}>
          {pl.kind === 'carrot' ? <GardenCarrot size={48} /> : <Flower color={PAINT[pl.kind]} size={46} />}
        </button>
      ))}
    </div>
    <div className="fp-garden-bunny"><Stage anim={r.anim} mood={r.mood} size={110} onTap={() => task.line.play()} /></div>
    <div className="fp-tray fp-basket" dir="ltr">
      {counted.map((on, i) => <span key={i} className={`fp-slot ${on ? 'on' : ''}`}>{on && (task.kind === 'carrot' ? <GardenCarrot size={30} /> : <Flower color={PAINT[task.kind]} size={28} />)}</span>)}
    </div>
  </>
}
