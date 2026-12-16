// "Do like me": the pet gives an English instruction ("Touch your nose!", "Jump!"), the girl taps the matching
// picture (and is invited to do it too), then the pet performs it and says the key word.
import { useMemo, useState } from 'react'
import { COMMANDS, VOCAB } from '../data'
import { PetSVG, type Mood } from '../PetSVG'
import { sayEn, sfx, waitMs } from '../audio'
import { choiceCount, pickWeighted, shuffle } from '../engine'
import { useGame } from '../store'
import { Shell, Summary, type Result } from '../Games'
import { DemoHand, Speaker } from '../ui'
import { useRounds, type Round } from './common'

const emojiOf = (cat: string, en: string) => VOCAB.find((v) => v.cat === cat && v.en === en)?.emoji ?? ''
interface Cmd extends Round { cmd: (typeof COMMANDS)[number] }

export function BunnySays({ onDone, onExit }: { onDone: (r: Result) => void; onExit: () => void }) {
  const { p: prof } = useGame()
  const rounds = useMemo<Cmd[]>(() => pickWeighted(COMMANDS, (c) => `vocab:${c.cat}:${c.word}`, prof!, 6).map((c) => {
    const key = `vocab:${c.cat}:${c.word}`, k = choiceCount(prof!, key)
    const others = shuffle(COMMANDS.filter((x) => x.cat === c.cat && x.word !== c.word)).slice(0, k - 1).map((x) => x.word)
    return { cmd: c, skill: key, answer: c.word, choices: shuffle([c.word, ...others]), say: () => sayEn(c.en), slow: () => sayEn(c.en, true) }
  }), []) // eslint-disable-line
  const [anim, setAnim] = useState('idle')
  const [mood, setMood] = useState<Mood>('happy')
  const g = useRounds(rounds, {
    act: 'simon', intro: 'אני אגיד באנגלית מה לעשות. תקשיבי, ותלחצי על התמונה הנכונה. אפשר גם לעשות את זה יחד איתי!',
    onCorrect: async (r) => {
      sfx('sparkle'); setAnim(r.cmd.anim); setMood(r.cmd.anim === 'sleep' ? 'sleep' : r.cmd.anim === 'eat' ? 'eat' : 'laugh')
      await waitMs(500); await sayEn(r.cmd.word); await waitMs(1100)
      setAnim('idle'); setMood('happy')
    },
  })
  if (g.done) return <Shell onExit={onExit}><Summary res={{ ok: g.ok, total: g.total }} onNext={() => onDone({ ok: g.ok, total: g.total })} /></Shell>
  const r = g.r
  if (!r) return null
  return (
    <Shell onExit={onExit} pips={g.total} cur={g.i} cls="pg-simon">
      <div className="pg-stage">
        <div className="pg-think">
          <Speaker big onPlay={() => r.say()} slow={() => r.slow!()} />
          {g.solved ? <b className="pg-word en" dir="ltr">{r.cmd.en}</b> : <span className="pg-q">?</span>}
        </div>
        <div className="pg-pet-hit"><PetSVG kind={g.p.pet.kind} color={g.p.pet.color} worn={g.p.worn} mood={mood} anim={anim} className="pg-pet" /></div>
      </div>
      <div className="pg-cards">
        {r.choices.map((id) => (
          <button key={g.i + id} data-cid={id} aria-label="picture" onClick={() => { sfx('tap'); g.pick(id) }}
            className={`pg-card ${g.hidden.includes(id) ? 'gone' : ''} ${g.solved === id ? 'popped' : ''} ${g.glow(id) ? 'pg-glow' : ''}`}>
            <span className="emoji">{emojiOf(r.cmd.cat, id)}</span>
          </button>
        ))}
      </div>
      <DemoHand target={r.answer} show={g.demo} />
    </Shell>
  )
}
