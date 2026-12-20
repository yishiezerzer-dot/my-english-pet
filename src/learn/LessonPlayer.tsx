// Plays one lesson: its steps one by one with the bunny as guide, then the reward page.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactElement } from 'react'
import { useGame } from '../state'
import { lessonById, type Step } from '../curriculum'
import { bunnyLevel } from '../model'
import { confetti, emit, sayHe as sayHeRaw, sfx, stopSpeaking, waitMs } from '../audio'
import { Btn, Coin, He, Icon, IconBtn, Modal, Pips, Screen, Star } from '../kit'
import { Bunny, type Anim, type Mood } from '../art/Bunny'
import { PRAISE, type StepApi } from './shared'

const EXIT_Q = 'לָצֵאת מֵהַשִּׁעוּר? הַכּוֹכָבִים שֶׁל הַשִּׁעוּר הַזֶּה לֹא יִשָּׁמְרוּ.'
const quiet = { caption: false } // the bubble already shows the line
/** Speak without the global caption, and clear any caption left over from an earlier screen. */
const sayHe = (t: string, o?: { caption?: boolean }) => { emit('caption', ''); return sayHeRaw(t, o) }
import { MeetLetter } from './steps/MeetLetter'
import { SoundHunt } from './steps/SoundHunt'
import { Trace } from './steps/Trace'
import { FindLetter } from './steps/FindLetter'
import { MatchCase } from './steps/MatchCase'
import { SayIt } from './steps/SayIt'
import { Blend } from './steps/Blend'
import { BuildWord } from './steps/BuildWord'
import { ReadMatch } from './steps/ReadMatch'
import { SightMeet } from './steps/SightMeet'
import { SightFind } from './steps/SightFind'
import { WordPick } from './steps/WordPick'
import { SentenceRead } from './steps/SentenceRead'
import { SentenceBuild } from './steps/SentenceBuild'
import { Story } from './steps/Story'
import { AlphabetSong } from './steps/AlphabetSong'
import { AlphabetOrder } from './steps/AlphabetOrder'

function renderStep(s: Step, api: StepApi): ReactElement {
  switch (s.t) {
    case 'meet-letter': return <MeetLetter step={s} api={api} />
    case 'sound-hunt': return <SoundHunt step={s} api={api} />
    case 'trace': return <Trace step={s} api={api} />
    case 'find-letter': return <FindLetter step={s} api={api} />
    case 'match-case': return <MatchCase step={s} api={api} />
    case 'say-it': return <SayIt step={s} api={api} />
    case 'blend': return <Blend step={s} api={api} />
    case 'build-word': return <BuildWord step={s} api={api} />
    case 'read-match': return <ReadMatch step={s} api={api} />
    case 'sight-meet': return <SightMeet step={s} api={api} />
    case 'sight-find': return <SightFind step={s} api={api} />
    case 'word-pick': return <WordPick step={s} api={api} />
    case 'sentence-read': return <SentenceRead step={s} api={api} />
    case 'sentence-build': return <SentenceBuild step={s} api={api} />
    case 'story': return <Story step={s} api={api} />
    case 'alphabet-song': return <AlphabetSong step={s} api={api} />
    case 'alphabet-order': return <AlphabetOrder step={s} api={api} />
  }
}

type Result = { stars: 1 | 2 | 3; coins: number; xp: number; levelUp: boolean }

export function LessonPlayer({ lessonId, onExit, onDone }: { lessonId: string; onExit: () => void; onDone: () => void }) {
  const { p, db, answer, finishLesson } = useGame()
  const lesson = lessonById(lessonId)
  // Built once per visit, with her own skills so up to two of her due items come first (a stable plan for the session).
  const [steps, setSteps] = useState<Step[]>(() => (lesson && p ? lesson.build(Math.random, { skills: p.skills, now: Date.now() }).filter((s) => s.t !== 'say-it' || db.settings.mic) : []))
  const stepsRef = useRef(steps)
  const [i, setI] = useState(0)
  const [line, setLine] = useState('')
  const [anim, setAnim] = useState<Anim>('idle')
  const [mood, setMood] = useState<Mood>('happy')
  const [result, setResult] = useState<Result | null>(null)
  const [askExit, setAskExit] = useState(false)
  const score = useRef({ first: 0, total: 0 })
  const missed = useRef(false)
  const stepRef = useRef(0)
  const animT = useRef<number | undefined>(undefined)
  // Session guards: delayed callbacks (praise -> next step) must not act after the child left the lesson,
  // switched profile or already finished, and the reward goes to the girl who played it.
  const alive = useRef(true)
  const finished = useRef(false)
  const pid = useRef(p?.id)
  useEffect(() => { alive.current = true; return () => { alive.current = false; clearTimeout(animT.current); stopSpeaking() } }, [])

  const react = (a: Anim, m: Mood, ms = 1400) => {
    setAnim(a); setMood(m); clearTimeout(animT.current)
    animT.current = window.setTimeout(() => { setAnim('idle'); setMood('happy') }, ms)
  }
  const next = useCallback(() => {
    if (!alive.current || finished.current || !pid.current) return
    const at = stepRef.current
    missed.current = false
    const n = stepsRef.current.length
    if (at + 1 < n) { stepRef.current = at + 1; setI(at + 1); setAnim('idle'); setMood('happy'); return }
    stepRef.current = n
    finished.current = true
    const r = finishLesson({ lessonId, profileId: pid.current, firstTry: score.current.first, total: score.current.total })
    setResult(r)
  }, [finishLesson, lessonId])

  const api: StepApi = useMemo(() => ({
    say: (he) => { setLine(he); return sayHe(he, quiet) },
    right: (skills, o = {}) => {
      if (!alive.current || finished.current) return
      const at = stepRef.current, step = stepsRef.current[at]
      // o.helped: the step names the skills that needed help itself (match-case: only the pairs she mixed up)
      const ok = o.helped ? o.helped.length === 0 : !missed.current
      if (!o.free) {
        score.current.total++; if (ok) score.current.first++
        const base = step?.check ? 'alone' : 'guided'
        skills.forEach((k) => answer(k, (o.helped ? o.helped.includes(k) : !ok) ? 'helped' : base))
        // needed help on a check: show the same question again after two other steps (once, as practice)
        if (!ok && step?.check && !step.again) {
          const list = [...stepsRef.current], again: Step = { ...step, check: false, again: true }
          list.splice(Math.min(at + 3, list.length), 0, again)
          stepsRef.current = list; setSteps(list)
        }
      }
      missed.current = false
      sfx('good')
      const praise = PRAISE[Math.floor(Math.random() * PRAISE.length)]
      setLine(praise); react('cheer', 'excited')
      const talk = o.say ? o.say() : sayHe(praise, quiet)
      if (!o.stay) void Promise.all([talk, waitMs(1300)]).then(() => waitMs(350)).then(() => { if (alive.current && stepRef.current === at) next() })
    },
    miss: (hint) => {
      if (!alive.current || finished.current) return Promise.resolve()
      missed.current = true
      sfx('oops'); setLine(hint); react('nod', 'thinking', 1800)
      return sayHe(hint, quiet)
    },
    helped: () => { missed.current = true },
    pop: () => { sfx('pop'); react('nod', 'happy', 700) },
    next,
  }), [answer, next]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!lesson || !p) return <Screen><div className="center grow"><Btn onClick={onExit}>חֲזָרָה לַמַּפָּה</Btn></div></Screen>
  if (result) return <Reward r={result} onDone={onDone} />

  const leave = () => { if (score.current.total === 0 && i === 0 && !missed.current) { stopSpeaking(); onExit() } else { setAskExit(true); void sayHe(EXIT_Q, quiet) } }
  return (
    <Screen className="ln-lesson">
      <header className="ln-lesson-top">
        <IconBtn n="close" label="יְצִיאָה" onClick={leave} />
        <div className="grow"><Pips n={steps.length} at={i} /></div>
        <span className="ln-lesson-tag en">{lesson.kind === 'letter' ? lesson.titleEn : ''}</span>
      </header>
      <div className="ln-guide">
        <Bunny color={p.bunny.color} worn={p.bunny.worn} mood={mood} anim={anim} size={78} onTap={() => line && sayHe(line, quiet)} />
        <button className={`ln-bubble ${line ? 'on' : ''}`} onClick={() => line && sayHe(line, quiet)} aria-label="לִשְׁמֹעַ שׁוּב">
          <span key={line} className="he-text ln-bubble-text">{line}</span>
          <span className="ln-bubble-ear"><Icon n="speaker" size={18} /></span>
        </button>
      </div>
      <div className="ln-stage" key={i}>{steps[i] && renderStep(steps[i], api)}</div>
      {askExit && (
        <Modal onClose={() => setAskExit(false)}>
          <div className="col center">
            <Bunny color={p.bunny.color} worn={p.bunny.worn} mood="sad" size={96} />
            <He className="he-title ln-modal-title">{EXIT_Q}</He>
            <Btn tone="sage" wide onClick={() => setAskExit(false)}>לְהַמְשִׁיךְ לִלְמֹד</Btn>
            <Btn tone="paper" wide onClick={() => { stopSpeaking(); onExit() }}>לָצֵאת</Btn>
          </div>
        </Modal>
      )}
    </Screen>
  )
}

function Reward({ r, onDone }: { r: Result; onDone: () => void }) {
  const { p } = useGame()
  const [shown, setShown] = useState(0)
  useEffect(() => {
    let on = true
    confetti(); sfx('cheer')
    void (async () => {
      await waitMs(500)
      for (let k = 1; k <= 3 && on; k++) { setShown(k); if (k <= r.stars) sfx('sparkle'); await waitMs(520) }
      if (!on) return
      sfx('coin')
      await sayHe(r.stars === 3 ? 'וַאוּ! שְׁלוֹשָׁה כּוֹכָבִים! סִיַּמְתְּ אֶת הַשִּׁעוּר!' : 'כָּל הַכָּבוֹד! סִיַּמְתְּ אֶת הַשִּׁעוּר!', quiet)
      if (on && r.levelUp) { confetti(); await sayHe('הָאַרְנָבוֹנֶת שֶׁלָּךְ עָלְתָה שָׁלָב!', quiet) }
    })()
    return () => { on = false }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  if (!p) return null
  const lv = bunnyLevel(p.xp).level
  return (
    <Screen className="ln-reward">
      <div className="ln-reward-glow" aria-hidden />
      <div className="col center grow">
        <h1 className="he-title ln-reward-title">{r.stars === 3 ? 'מֻשְׁלָם!' : 'כָּל הַכָּבוֹד!'}</h1>
        <div className="ln-reward-stars" dir="ltr">
          {[1, 2, 3].map((k) => <span key={k} className={`ln-rstar ${shown >= k ? 'in' : ''} s${k}`}><Star on={k <= r.stars} size={k === 2 ? 92 : 74} /></span>)}
        </div>
        <Bunny color={p.bunny.color} worn={p.bunny.worn} mood={r.levelUp ? 'excited' : 'proud'} anim={r.levelUp ? 'dance' : 'cheer'} size={150} />
        {r.levelUp && (
          <div className="sheet ln-levelup">
            <span className="he-title">שָׁלָב חָדָשׁ!</span>
            <span className="ln-level-badge he-title">{lv}</span>
            <span className="he-title ln-level-name">{p.bunny.name}</span>
            <He className="muted">יֵשׁ דְּבָרִים חֲדָשִׁים בַּחֲנוּת!</He>
          </div>
        )}
        <div className="row ln-reward-chips">
          <span className="chip ln-gain"><Coin /> +{r.coins}</span>
          <span className="chip ln-gain"><span className="ln-xp">XP</span> +{r.xp}</span>
        </div>
      </div>
      <Btn size="big" wide tone="sage" onClick={onDone}><Icon n="map" size={28} /> חֲזָרָה לַמַּפָּה</Btn>
    </Screen>
  )
}
