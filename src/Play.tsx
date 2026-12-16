import { useEffect, useRef, useState } from 'react'
import { PetSVG } from './PetSVG'
import { confetti, sayHe, sfx, stopSpeaking } from './audio'
import { canIntroduce, introduce, nextLetter, today } from './engine'
import { useGame } from './store'
import { ChoiceGame, GAME_META, Memory, Repeat, Sentences, Teach, Trace, WordBuilder, available, Shell, type Result } from './Games'
import type { GameId } from './questions'
import { Icon } from './ui'
import { AlphabetHop, Balloons, BunnySays, FeedGame } from './games/index'

const ROTATION = ['kitchen', 'feed', 'bubble', 'abc', 'memory', 'build', 'balloons', 'market', 'trace', 'simon', 'treasure', 'phrases', 'doctor', 'designer', 'boutique', 'sentences', 'repeat']

type Step = { t: 'teach'; l: string } | { t: 'game'; g: string }

export function GameRunner({ game, onDone, onExit }: { game: string; onDone: (r: Result) => void; onExit: () => void }) {
  const common = { onDone, onExit }
  switch (game) {
    case 'build': return <WordBuilder {...common} />
    case 'memory': return <Memory {...common} />
    case 'trace': return <Trace {...common} />
    case 'repeat': return <Repeat {...common} />
    case 'sentences': return <Sentences {...common} />
    case 'feed': return <FeedGame {...common} />
    case 'abc': return <AlphabetHop {...common} />
    case 'simon': return <BunnySays {...common} />
    case 'balloons': return <Balloons {...common} />
    default: return <ChoiceGame game={game as GameId} {...common} />
  }
}

/** Free-play of a single game from the adventure room. */
export function SoloGame({ game, onExit }: { game: string; onExit: () => void }) {
  const [n, setN] = useState(0)
  return <GameRunner key={n} game={game} onExit={onExit} onDone={() => setN(n + 1)} />
}

/** Daily session: greet → (teach new letters) → review → rotating mini-games → chest reward. */
export function Session({ onExit }: { onExit: () => void }) {
  const { p, mut, earn } = useGame()
  const plan = useRef<Step[] | null>(null)
  if (!plan.current && p) {
    const steps: Step[] = []
    const sim = { ...p, introduced: [...p.introduced], introDays: { ...p.introDays } }
    let n = 0
    if (sim.introduced.length < 2) { while (sim.introduced.length < 2) { const l = nextLetter(sim)!; steps.push({ t: 'teach', l }); introduce(sim, l); n++ } }
    else if (canIntroduce(sim) && nextLetter(sim)) { const l = nextLetter(sim)!; steps.push({ t: 'teach', l }); introduce(sim, l); n++ }
    const count = p.cfg.sessionMin === 5 ? 2 : p.cfg.sessionMin === 10 ? 4 : 5
    const done = (g: string) => p.sessionsDone['g:' + g] || 0
    const pool = ROTATION.filter((g) => available(g, sim as typeof p)).sort((a, b) => done(a) - done(b) || ROTATION.indexOf(a) - ROTATION.indexOf(b))
    const picks = ['kitchen', ...pool.filter((g) => g !== 'kitchen')].filter((g) => available(g, sim as typeof p)).slice(0, count)
    picks.forEach((g) => steps.push({ t: 'game', g }))
    void n
    plan.current = steps
  }
  const steps = plan.current || []
  const [i, setI] = useState(0)
  const [chest, setChest] = useState(false)
  useEffect(() => () => stopSpeaking(), [])
  const next = () => { if (i + 1 >= steps.length) setChest(true); else setI(i + 1) }
  const s = steps[i]
  useEffect(() => {
    if (!chest) return
    earn(10, 10, 1); confetti(); sfx('cheer'); mut((pr) => { pr.sessionsDone['day:' + today()] = (pr.sessionsDone['day:' + today()] || 0) + 1 })
    setTimeout(() => sayHe('קיבלת פרס מיוחד! עכשיו אפשר ללכת לחנות או לשחק עם החיה שלך.'), 600)
  }, [chest]) // eslint-disable-line
  if (chest) return <Shell onExit={onExit}><div className="summary"><div className="chest">🎁</div><div className="reward"><Icon n="coin" size={44} /> <b>+10</b></div><div className="stars"><span className="on">⭐</span></div>{p && <PetSVG kind={p.pet.kind} color={p.pet.color} worn={p.worn} anim="dance" mood="laugh" className="pet-med" />}<button className="btn go" onClick={onExit} aria-label="home"><Icon n="home" size={44} /></button></div></Shell>
  if (!s) return null
  if (s.t === 'teach') return <Teach key={'t' + s.l} letter={s.l} onExit={onExit} onDone={() => { mut((pr) => introduce(pr, s.l)); next() }} />
  return <GameRunner key={i + s.g} game={s.g} onExit={onExit} onDone={() => { mut((pr) => { pr.sessionsDone['g:' + s.g] = (pr.sessionsDone['g:' + s.g] || 0) + 1 }); next() }} />
}

export function AdventureMenu({ onPlay, onSession }: { onPlay: (g: string) => void; onSession: () => void }) {
  const { p } = useGame()
  return (
    <div className="adventure">
      <button className="btn go daily" onClick={() => { sfx('good'); onSession() }} aria-label="daily adventure"><span>⭐</span><b>▶</b></button>
      <div className="game-grid">
        {Object.entries(GAME_META).map(([g, m]) => { const ok = p && available(g, p); return (
          <button key={g} className={`game-card ${ok ? '' : 'locked'}`} style={{ background: m.color }} onClick={() => { if (!ok) { sfx('tap'); sayHe('קודם נלמד עוד אותיות. לחצי על הכוכב הגדול.'); return } sfx('tap'); onPlay(g) }} aria-label={m.he}>
            <span className="gc-ic">{m.icon}</span><span className="gc-name">{m.he}</span>{!ok && <span className="gc-lock"><Icon n="lock" size={26} /></span>}
          </button>) })}
      </div>
    </div>
  )
}
