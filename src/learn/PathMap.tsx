// The path map: a winding storybook trail with a painted stone per lesson, chapter signposts and the bunny at the next stop.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactElement } from 'react'
import { useGame } from '../state'
import { CHAPTERS, PATH, type Lesson } from '../curriculum'
import { nextLessonIndex, streak } from '../model'
import { emit, sayHe, sfx } from '../audio'
import { CoinChip, He, Icon, Screen, Stars, TopBar } from '../kit'
import { Bunny } from '../art/Bunny'

const STEP = 138, SIGN = 150, TOP = 40
const CHAPTER_NAMES = ['פֶּרֶק רִאשׁוֹן', 'פֶּרֶק שֵׁנִי', 'פֶּרֶק שְׁלִישִׁי', 'פֶּרֶק רְבִיעִי']
type Stop = { i: number; lesson: Lesson; x: number; y: number }
type Sign = { chapter: number; y: number }

function layout() {
  const stops: Stop[] = [], signs: Sign[] = []
  let y = TOP, ch = 0
  PATH.forEach((lesson, i) => {
    if (lesson.chapter !== ch) { ch = lesson.chapter; signs.push({ chapter: ch, y: y + 40 }); y += SIGN }
    stops.push({ i, lesson, x: 50 + 25 * Math.sin(i * 0.92 + 0.6), y: y + STEP / 2 })
    y += STEP
  })
  return { stops, signs, height: y + 90 }
}
/** Smooth trail through the stops (x in %, y in px; the svg stretches x only). */
function trail(stops: Stop[], upto = stops.length) {
  const pts = stops.slice(0, upto)
  if (!pts.length) return ''
  let d = `M${pts[0].x} ${pts[0].y - STEP}`
  let prev = { x: pts[0].x, y: pts[0].y - STEP }
  for (const p of pts) { const my = (prev.y + p.y) / 2; d += ` C${prev.x} ${my} ${p.x} ${my} ${p.x} ${p.y}`; prev = p }
  return d
}
const focus = (l: Lesson): string => {
  if (l.kind === 'letter') { const c = l.id.slice(7); return `${c} ${c.toUpperCase()}` }
  if (l.kind === 'review') return l.titleEn
  if (l.kind === 'alphabet') return 'abc'
  if (l.kind === 'words' || l.kind === 'sight') return l.titleEn.split(' ')[0]
  return ''
}

export function PathMap({ onPlay, onBack }: { onPlay: (lessonId: string) => void; onBack: () => void }) {
  const { p } = useGame()
  const { stops, signs, height } = useMemo(layout, [])
  const scroller = useRef<HTMLDivElement>(null)
  const [toast, setToast] = useState(false)
  const toastT = useRef<number | undefined>(undefined)
  const next = p ? nextLessonIndex(p) : 0
  const nextStop = stops[Math.min(next, stops.length - 1)]

  useLayoutEffect(() => {
    const el = scroller.current
    if (el && nextStop) el.scrollTop = Math.max(0, nextStop.y - el.clientHeight * 0.45)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { emit('caption', ''); return () => clearTimeout(toastT.current) }, [])

  if (!p) return null
  const st = streak(p)
  const tap = (s: Stop) => {
    if (s.i > next) {
      sfx('tap'); setToast(true); clearTimeout(toastT.current)
      emit('caption', '')
      void sayHe('קֹדֶם נְסַיֵּם אֶת הַשִּׁעוּרִים שֶׁלִּפְנֵי זֶה, וְאָז נַגִּיעַ לְכָאן!', { caption: false })
      toastT.current = window.setTimeout(() => setToast(false), 4200)
      return
    }
    sfx('pop'); onPlay(s.lesson.id)
  }

  return (
    <Screen className="ln-map">
      <TopBar title="הַדֶּרֶךְ שֶׁלִּי" onBack={onBack} right={
        <span className="row" style={{ gap: 6 }}>
          <span className="chip ln-streak" title="יָמִים בָּרֶצֶף"><SunIcon /> {st}</span>
          <CoinChip />
        </span>
      } />
      <div className="ln-map-scroll" ref={scroller}>
        <div className="ln-map-world" style={{ height }}>
          <svg className="ln-trail" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" width="100%" height={height} aria-hidden>
            <path d={trail(stops)} className="t-edge" />
            <path d={trail(stops)} className="t-sand" />
            <path d={trail(stops, next + 1)} className="t-walked" />
            <path d={trail(stops)} className="t-pebbles" />
            <path d={trail(stops)} className="t-pebbles2" />
          </svg>
          {stops.map((s) => <Deco key={'d' + s.i} s={s} />)}
          {signs.map((g) => (
            <div key={'c' + g.chapter} className={`ln-sign ${g.chapter % 2 ? 'l' : 'r'}`} style={{ top: g.y }}>
              <div className="ln-sign-board">
                <span className="he-title ln-sign-n">{CHAPTER_NAMES[g.chapter - 1]}</span>
                <He className="ln-sign-name">{CHAPTERS[g.chapter - 1].he}</He>
              </div>
              <span className="ln-sign-post" />
            </div>
          ))}
          {stops.map((s) => {
            const L = p.lessons[s.lesson.id], state = s.i < next ? 'done' : s.i === next ? 'next' : 'locked'
            const f = focus(s.lesson)
            return (
              <button key={s.lesson.id} className={`ln-stop k-${s.lesson.kind} ${state}`} style={{ left: `${s.x}%`, top: s.y }} onClick={() => tap(s)}
                aria-label={`${s.lesson.titleHe} ${s.lesson.titleEn}`}>
                <span className="ln-stone">
                  {f ? <span className={`en ln-stone-txt ${f.length > 4 ? 'long' : ''}`}>{f}</span> : <KindIcon k={s.lesson.kind} />}
                  {state === 'locked' && <span className="ln-lock"><Icon n="lock" size={18} /></span>}
                </span>
                {s.lesson.kind !== 'letter' && <span className="ln-stop-cap he-text">{s.lesson.kind === 'story' ? s.lesson.titleHe : s.lesson.titleHe.split(' ').slice(0, 2).join(' ')}</span>}
                {state === 'done' && <span className="ln-stop-stars"><Stars n={L?.stars ?? 0} size={20} /></span>}
              </button>
            )
          })}
          {nextStop && next < PATH.length && (
            <div className={`ln-map-bunny ${nextStop.x > 50 ? 'left' : 'right'}`} style={{ left: `${nextStop.x}%`, top: nextStop.y }}>
              <Bunny color={p.bunny.color} worn={p.bunny.worn} mood="excited" anim="wave" size={70} onTap={() => onPlay(nextStop.lesson.id)} />
            </div>
          )}
          {next >= PATH.length && <div className="ln-map-end he-title" style={{ top: height - 70 }}>סִיַּמְתְּ אֶת כָּל הַדֶּרֶךְ!</div>}
        </div>
      </div>
      {toast && (
        <div className="ln-toast" onClick={() => setToast(false)}>
          <Bunny color={p.bunny.color} worn={p.bunny.worn} mood="thinking" anim="talk" size={64} />
          <div className="ln-bubble on"><span className="he-text ln-bubble-text">קֹדֶם נְסַיֵּם אֶת הַשִּׁעוּרִים שֶׁלִּפְנֵי זֶה, וְאָז נַגִּיעַ לְכָאן!</span></div>
        </div>
      )}
    </Screen>
  )
}

function SunIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden><g stroke="#b8872a" strokeWidth="1.8" strokeLinecap="round"><path d="M12 2.6v2.6M12 18.8v2.6M2.6 12h2.6M18.8 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" /></g><path d="M12 7.2c2.8-.1 4.9 2 4.8 4.9-.1 2.7-2.2 4.7-4.9 4.6-2.6 0-4.7-2.1-4.6-4.8.1-2.6 2-4.6 4.7-4.7z" fill="#e8b64a" stroke="#b8872a" strokeWidth="1.5" /></svg>
}

/** Little painted icons for stops without an English focus word (sentences, stories). */
function KindIcon({ k }: { k: Lesson['kind'] }) {
  if (k === 'story') return (
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden><g strokeLinejoin="round" strokeLinecap="round">
      <path d="M20 11c-4-3-9-3.5-14-2.6l.4 21c5-.8 9.6-.3 13.6 2.6 4-2.9 8.6-3.4 13.6-2.6l.4-21C29 7.5 24 8 20 11z" fill="#fbf4e3" stroke="#6b4f80" strokeWidth="2" />
      <path d="M20 11.4v20.2" stroke="#6b4f80" strokeWidth="1.8" /><path d="M10 15.5c2.6-.4 5-.2 7 .7M10 20c2.6-.4 5-.2 7 .7M23 16.2c2-.9 4.4-1.1 7-.7M23 20.7c2-.9 4.4-1.1 7-.7" stroke="#b79bc9" strokeWidth="1.6" fill="none" /></g></svg>
  )
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden><g strokeLinecap="round" fill="none">
      <path d="M7 13c8-.6 17-.5 26 .2M7 20c6-.4 12-.4 18 0M7 27c8-.5 15-.4 22 .1" stroke="#fffaf0" strokeWidth="3.2" />
      <circle cx="31.5" cy="27.2" r="1.8" fill="#fffaf0" /></g></svg>
  )
}

/** A small painted decoration beside each stop: grass, flowers, a bush, a mushroom or a little tree. */
function Deco({ s }: { s: Stop }) {
  const kinds: (() => ReactElement)[] = [Grass, Flowers, Bush, Mushroom, Tree, Flowers, Grass, Bush]
  const D = kinds[(s.i * 5 + 3) % kinds.length]
  const side = s.x > 50 ? s.x - 34 : s.x + 34
  return <div className="ln-deco" style={{ left: `${Math.max(9, Math.min(91, side))}%`, top: s.y + ((s.i % 3) - 1) * 18 }}><D /></div>
}
const Grass = () => <svg width="46" height="30" viewBox="0 0 46 30"><path d="M6 28c1-8 0-13-3-18 5 3 7 9 7 18M16 28c0-10 2-16 6-22-1 7-1 14 0 22M26 28c1-7 4-12 9-15-3 4-4 9-4 15M36 28c0-5 2-9 6-11" fill="none" stroke="#79a46a" strokeWidth="2.6" strokeLinecap="round" opacity=".8" /></svg>
const Flowers = () => (
  <svg width="48" height="40" viewBox="0 0 48 40"><g strokeLinecap="round">
    <path d="M12 38c0-8 1-14 0-20M32 38c1-7 0-12 2-17" stroke="#79a46a" strokeWidth="2.2" fill="none" />
    <path d="M12 32c-4-1-6-3-7-6 3 0 6 2 7 6zM33 30c4-2 6-4 6-7-3 0-6 3-6 7z" fill="#9cc187" />
    <g fill="#e8adbb" opacity=".9"><circle cx="12" cy="12" r="4.2" /><circle cx="17" cy="16" r="4.2" /><circle cx="7" cy="16" r="4.2" /><circle cx="12" cy="20" r="4" /></g><circle cx="12" cy="16" r="2.6" fill="#e8b64a" />
    <g fill="#b79bc9" opacity=".9"><circle cx="34" cy="14" r="3.6" /><circle cx="38" cy="18" r="3.6" /><circle cx="30" cy="18" r="3.6" /><circle cx="34" cy="21" r="3.4" /></g><circle cx="34" cy="18" r="2.2" fill="#f7cf9a" />
  </g></svg>
)
const Bush = () => <svg width="54" height="36" viewBox="0 0 54 36"><path d="M5 33c-3-8 3-14 10-12 0-8 10-12 16-6 5-6 15-3 15 5 6 0 9 7 4 13z" fill="#9cc187" opacity=".85" /><path d="M10 31c4-1 8 0 11-2M30 28c4 1 8 0 12-3" stroke="#58814b" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".6" /><circle cx="20" cy="18" r="2" fill="#d8889a" /><circle cx="36" cy="16" r="2" fill="#d8889a" /></svg>
const Mushroom = () => <svg width="36" height="36" viewBox="0 0 36 36"><path d="M14 34c0-5 0-9 1-12h7c1 3 1 7 1 12z" fill="#fbf4e3" stroke="#9a8266" strokeWidth="1.5" /><path d="M4 22c1-10 8-16 15-16s13 6 14 16c-9 1-20 1-29 0z" fill="#d98660" stroke="#9b4626" strokeWidth="1.6" strokeLinejoin="round" /><circle cx="13" cy="14" r="2.2" fill="#fbf4e3" /><circle cx="22" cy="11" r="2" fill="#fbf4e3" /><circle cx="26" cy="17" r="1.8" fill="#fbf4e3" /></svg>
const Tree = () => <svg width="52" height="62" viewBox="0 0 52 62"><path d="M24 60c1-9 1-17 0-25h5c-1 8-1 16 1 25z" fill="#94643d" /><path d="M8 34c-6-6-2-16 6-16 1-9 12-14 19-7 8-2 14 6 11 13 6 4 3 14-5 14-5 5-14 5-18 0-6 2-12 0-13-4z" fill="#79a46a" opacity=".85" /><path d="M14 26c4-3 9-3 12 0M28 20c3-2 7-1 9 2" stroke="#c4dcb0" strokeWidth="2.2" fill="none" strokeLinecap="round" /></svg>
