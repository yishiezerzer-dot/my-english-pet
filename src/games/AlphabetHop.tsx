// "Alphabet hop": the pet hops along stepping stones in A-Z order towards a carrot.
// Easy: the pet says the next letter's name. Harder (once that step is solid): the girl recalls what comes next.
import { useMemo, useState } from 'react'
import { ALPHABET, LETTERS } from '../data'
import { PetSVG, type Mood } from '../PetSVG'
import { sayHe, sayLetterName, sfx, waitMs } from '../audio'
import { choiceCount, shuffle, type Profile } from '../engine'
import { useGame } from '../store'
import { Shell, Summary, type Result } from '../Games'
import { DemoHand, Speaker } from '../ui'
import { useRounds, type Round } from './common'

const CHUNKS = ['abcde', 'fghij', 'klmno', 'pqrst', 'uvwxyz'].map((c) => c.split(''))
const streakOf = (p: Profile, l: string) => p.skills[`abc:${l}`]?.streak ?? 0

function pickChunk(p: Profile): string[] {
  const solid = (c: string[]) => c.every((l) => streakOf(p, l) >= 3)
  const learned = CHUNKS.filter(solid)
  const next = CHUNKS.find((c) => !solid(c))
  if (!next) return CHUNKS[Math.floor(Math.random() * CHUNKS.length)]
  // mostly the next chunk to learn, sometimes a quick review of one already learned
  if (learned.length && Math.random() < 0.3) return learned[Math.floor(Math.random() * learned.length)]
  return next
}

interface Step extends Round { l: string; recall: boolean }

export function AlphabetHop({ onDone, onExit }: { onDone: (r: Result) => void; onExit: () => void }) {
  const { p: prof } = useGame()
  const chunk = useMemo(() => pickChunk(prof!), []) // eslint-disable-line
  // stones hide their letters once the whole chunk is fairly solid
  const ghost = useMemo(() => !chunk.every((l) => streakOf(prof!, l) >= 2), []) // eslint-disable-line
  const rounds = useMemo<Step[]>(() => chunk.map((l, n) => {
    const key = `abc:${l}`, k = choiceCount(prof!, key)
    const recall = n > 0 && streakOf(prof!, l) >= 2
    const pool = shuffle(ALPHABET.filter((x) => x !== l && !chunk.slice(0, n).includes(x)))
    const near = pool.filter((x) => chunk.includes(x)), far = pool.filter((x) => !chunk.includes(x))
    const others = [...near, ...far].slice(0, k - 1)
    return {
      l, recall, skill: key, answer: l, choices: shuffle([l, ...others]),
      // recall mode: say the previous letter, the girl finds what comes next; the answer is spoken after a miss
      say: () => sayLetterName(recall ? chunk[n - 1] : l),
      hintSay: () => sayLetterName(l),
      also: !recall && prof!.introduced.includes(l) ? [`name:${l}`] : undefined,
    }
  }), []) // eslint-disable-line
  const [hl, setHl] = useState(-1)
  const [mood, setMood] = useState<Mood>('happy')
  const [hop, setHop] = useState(0)
  const [ate, setAte] = useState(false)
  const sing = async () => { for (let k = 0; k < chunk.length; k++) { setHl(k); await sayLetterName(chunk[k]); await waitMs(150) } setHl(-1) }
  const g = useRounds(rounds, {
    act: 'abc', intro: 'בואי נקפוץ על האבנים לפי הסדר של האותיות. תקשיבי, ותלחצי על האות הבאה.',
    preface: sing,
    onCorrect: async (r) => { sfx('good'); setHop((h) => h + 1); setMood('laugh'); await sayLetterName(r.l); await waitMs(300); setMood('happy') },
    onFinish: async () => {
      setAte(true); setMood('eat'); sfx('munch'); await waitMs(700)
      await sayHe('הגענו לגזר! בואי נגיד את כל האותיות.')
      await sing(); setMood('laugh')
    },
  })
  if (g.done) return <Shell onExit={onExit}><Summary res={{ ok: g.ok, total: g.total }} onNext={() => onDone({ ok: g.ok, total: g.total })} /></Shell>
  const r = g.r
  if (!r) return null
  const at = ate ? chunk.length + 1 : g.i + (g.solved ? 1 : 0) // stone index the pet stands on (0 = start)
  const stones = ['start', ...chunk, 'goal']
  return (
    <Shell onExit={onExit} pips={g.total} cur={g.i} cls="pg-abc">
      <div className="pg-path" dir="ltr">
        {stones.map((s, k) => {
          const hopped = k > 0 && k <= chunk.length && (k - 1 < g.i || (k - 1 === g.i && !!g.solved))
          const isNext = k - 1 === g.i && !g.solved
          return (
            <div key={k} className={`pg-stone ${s === 'start' || s === 'goal' ? 'end' : ''} ${hopped ? 'on' : ''} ${isNext ? 'next' : ''} ${hl === k - 1 ? 'sing' : ''}`}>
              {s === 'start' ? <span className="emoji">🏠</span> : s === 'goal' ? <span className="emoji">{ate ? '✨' : '🥕'}</span>
                : hopped || hl === k - 1 ? <b className="en">{s.toUpperCase()}<small>{s}</small></b>
                  : ghost && !r.recall ? <b className="en pg-faint">{s.toUpperCase()}</b> : <b className="pg-q">?</b>}
              {hopped && <i className="emoji pg-tiny">{LETTERS[s].emoji}</i>}
              {at === k && <div className="pg-hopper" key={hop}><PetSVG kind={g.p.pet.kind} color={g.p.pet.color} worn={g.p.worn} mood={mood} anim={ate ? 'eat' : 'idle'} /></div>}
            </div>
          )
        })}
      </div>
      <div className="pg-ask"><Speaker big onPlay={() => r.say()} slow={() => sing()} /></div>
      <div className="pg-letters" dir="ltr">
        {r.choices.map((id) => (
          <button key={g.i + id} data-cid={id} aria-label="letter" onClick={() => { sfx('tap'); g.pick(id) }}
            className={`pg-letter ${g.hidden.includes(id) ? 'gone' : ''} ${g.solved === id ? 'popped' : ''} ${g.glow(id) ? 'pg-glow' : ''}`}>
            <b className="en">{id.toUpperCase()}</b><small className="en">{id}</small>
          </button>
        ))}
      </div>
      <DemoHand target={r.answer} show={g.demo} />
    </Shell>
  )
}
