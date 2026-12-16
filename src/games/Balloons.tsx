// "Balloons": the pet holds a bunch of balloons; the girl pops the one whose colour / number she hears.
// Numbers 1-5 first, 6-10 once the small numbers have a few correct answers.
import { useMemo, useState } from 'react'
import { VOCAB, type Vocab } from '../data'
import { PetSVG, type Mood } from '../PetSVG'
import { confetti, sayEn, sayHe, sfx, waitMs } from '../audio'
import { choiceCount, pickWeighted, shuffle } from '../engine'
import { useGame } from '../store'
import { Shell, Summary, type Result } from '../Games'
import { DemoHand, Speaker } from '../ui'
import { PRAISE, rnd, useRounds, type Round } from './common'

const PASTEL = ['#ff8fb8', '#ffc94d', '#7fd6a0', '#8fc4ff', '#c3a2ff', '#ffa26b']
interface Bal extends Round { t: Vocab }
const keyOf = (v: Vocab) => `vocab:${v.cat}:${v.en}`

function Balloon({ v, tint }: { v: Vocab; tint: string }) {
  const fill = v.color ?? tint
  return (
    <svg viewBox="0 0 100 150" className="pg-balloon-svg" aria-hidden>
      <path d="M50 108 C 46 120, 56 130, 48 148" stroke="#9a8fb0" strokeWidth="2" fill="none" />
      <ellipse cx="50" cy="56" rx="42" ry="52" fill={fill} stroke={fill === '#ffffff' ? '#d9cdf0' : 'rgba(0,0,0,.08)'} strokeWidth="3" />
      <path d="M44 106 L56 106 L50 114 Z" fill={fill} stroke="rgba(0,0,0,.1)" />
      <ellipse cx="34" cy="34" rx="9" ry="15" fill="#fff" opacity=".45" transform="rotate(-20 34 34)" />
      {v.num !== undefined && <text x="50" y="74" textAnchor="middle" fontSize="54" fontWeight="800" fill="#fff" stroke="#3b2f5c" strokeWidth="2" paintOrder="stroke" fontFamily="'Baloo 2', Arial, sans-serif">{v.num}</text>}
    </svg>
  )
}

export function Balloons({ onDone, onExit }: { onDone: (r: Result) => void; onExit: () => void }) {
  const { p: prof } = useGame()
  const rounds = useMemo<Bal[]>(() => {
    const p = prof!
    const smallKnown = VOCAB.filter((v) => v.cat === 'numbers' && v.num! <= 5).every((v) => (p.skills[keyOf(v)]?.ok ?? 0) >= 2)
    const colors = VOCAB.filter((v) => v.cat === 'colors'), nums = VOCAB.filter((v) => v.cat === 'numbers' && v.num! <= (smallKnown ? 10 : 5))
    return pickWeighted([...colors, ...nums], keyOf, p, 6).map((t) => {
      const same = t.cat === 'colors' ? colors : nums, k = Math.min(4, choiceCount(p, keyOf(t)) + 1)
      const others = shuffle(same.filter((v) => v.en !== t.en)).slice(0, k - 1).map((v) => v.en)
      return { t, skill: keyOf(t), answer: t.en, choices: shuffle([t.en, ...others]), say: () => sayEn(t.en), slow: () => sayEn(t.en, true) }
    })
  }, []) // eslint-disable-line
  const tints = useMemo(() => rounds.map(() => shuffle(PASTEL)), [rounds])
  const [mood, setMood] = useState<Mood>('happy')
  const [anim, setAnim] = useState('idle')
  const g = useRounds(rounds, {
    act: 'balloons', intro: 'תקשיבי למילה באנגלית, ותפוצצי את הבלון הנכון.',
    onCorrect: async (r) => {
      sfx('pop'); setMood('laugh'); setAnim('jump'); await waitMs(350)
      await sayEn(r.t.en); if (Math.random() < 0.4) { confetti(); await sayHe(rnd(PRAISE)) }
      await waitMs(500); setMood('happy'); setAnim('idle')
    },
  })
  if (g.done) return <Shell onExit={onExit}><Summary res={{ ok: g.ok, total: g.total }} onNext={() => onDone({ ok: g.ok, total: g.total })} /></Shell>
  const r = g.r
  if (!r) return null
  const vOf = (en: string) => VOCAB.find((v) => v.cat === r.t.cat && v.en === en)!
  return (
    <Shell onExit={onExit} pips={g.total} cur={g.i} cls="pg-balloons">
      <div className="pg-ask">
        <Speaker big onPlay={() => r.say()} slow={() => r.slow!()} />
        {g.solved && <b className="pg-word en" dir="ltr">{r.t.en}</b>}
      </div>
      <div className="pg-sky" dir="ltr">
        {r.choices.map((id, k) => (
          <button key={g.i + id} data-cid={id} aria-label="balloon" onClick={() => g.pick(id)} style={{ animationDelay: `${k * 0.4}s` }}
            className={`pg-balloon ${g.hidden.includes(id) ? 'gone' : ''} ${g.solved === id ? 'pg-pop' : ''} ${g.glow(id) ? 'pg-glow' : ''}`}>
            <Balloon v={vOf(id)} tint={tints[g.i][k % PASTEL.length]} />
          </button>
        ))}
      </div>
      <div className="pg-ground"><PetSVG kind={g.p.pet.kind} color={g.p.pet.color} worn={g.p.worn} mood={mood} anim={anim} className="pg-pet-sm" /></div>
      <DemoHand target={r.answer} show={g.demo} />
    </Shell>
  )
}
