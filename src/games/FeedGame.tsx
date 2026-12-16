// "Feed the pet": the pet asks for a food in English; the girl drags (or taps) it to the pet's mouth.
import { useMemo, useRef, useState } from 'react'
import { VOCAB } from '../data'
import { PetSVG, type Mood } from '../PetSVG'
import { sayEn, sayHe, sfx, waitMs } from '../audio'
import { choiceCount, pickWeighted, shuffle } from '../engine'
import { useGame } from '../store'
import { Shell, Summary, type Result } from '../Games'
import { DemoHand, Speaker } from '../ui'
import { PRAISE, rnd, useRounds, type Round } from './common'

const FOODS = VOCAB.filter((v) => v.cat === 'food')
const emojiOf = (en: string) => FOODS.find((f) => f.en === en)?.emoji ?? ''

export function FeedGame({ onDone, onExit }: { onDone: (r: Result) => void; onExit: () => void }) {
  const { p: prof, mut } = useGame()
  const rounds = useMemo<Round[]>(() => pickWeighted(FOODS, (v) => `vocab:food:${v.en}`, prof!, 6).map((t) => {
    const key = `vocab:food:${t.en}`, k = choiceCount(prof!, key)
    const others = shuffle(FOODS.filter((f) => f.en !== t.en)).slice(0, k - 1).map((f) => f.en)
    return { skill: key, answer: t.en, choices: shuffle([t.en, ...others]), say: () => sayEn(t.en), slow: () => sayEn(t.en, true) }
  }), []) // eslint-disable-line
  const [mood, setMood] = useState<Mood>('happy')
  const [anim, setAnim] = useState('idle')
  const [bite, setBite] = useState<string | null>(null)
  const [drag, setDrag] = useState<{ id: string; x: number; y: number } | null>(null)
  const petRef = useRef<HTMLDivElement>(null)
  const g = useRounds(rounds, {
    act: 'feed', intro: 'אני רעב! תקשיבי מה אני רוצה לאכול, ותני לי.',
    onCorrect: async (r) => {
      setBite(r.answer); setMood('eat'); setAnim('eat'); sfx('munch')
      mut((pr) => { pr.needs.hunger = Math.min(100, pr.needs.hunger + 6); pr.needs.t = Date.now() })
      await waitMs(900)
      if (Math.random() < 0.5) await sayEn('Yummy!'); else await sayHe(rnd(PRAISE))
      await waitMs(500)
      setBite(null); setMood('happy'); setAnim('idle')
    },
    onWrong: () => { setMood('wow'); setTimeout(() => setMood('happy'), 900) },
  })
  if (g.done) return <Shell onExit={onExit}><Summary res={{ ok: g.ok, total: g.total }} onNext={() => onDone({ ok: g.ok, total: g.total })} /></Shell>
  const r = g.r
  if (!r) return null

  const down = (id: string) => (e: React.PointerEvent) => {
    if (g.locked || g.hidden.includes(id)) return
    const sx = e.clientX, sy = e.clientY; let moved = false
    const mv = (ev: PointerEvent) => { if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 10) moved = true; if (moved) setDrag({ id, x: ev.clientX, y: ev.clientY }) }
    const up = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); setDrag(null)
      if (!moved) { g.pick(id); return }
      const b = petRef.current?.getBoundingClientRect()
      if (b && ev.clientX > b.left && ev.clientX < b.right && ev.clientY > b.top && ev.clientY < b.bottom) g.pick(id)
    }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up)
  }
  return (
    <Shell onExit={onExit} pips={g.total} cur={g.i} cls="pg-feed">
      <div className="pg-stage">
        <div className="pg-think">
          <Speaker big onPlay={() => r.say()} slow={() => r.slow!()} />
          {g.solved ? <b className="pg-word en" dir="ltr">{r.answer}</b> : <span className="pg-q">?</span>}
        </div>
        <div ref={petRef} className="pg-pet-hit">
          <PetSVG kind={g.p.pet.kind} color={g.p.pet.color} worn={g.p.worn} mood={mood} anim={anim} className="pg-pet" />
          {bite && <span className="emoji pg-bite">{emojiOf(bite)}</span>}
        </div>
      </div>
      <div className="pg-plate">
        {r.choices.map((id) => (
          <button key={g.i + id} data-cid={id} aria-label="food" onPointerDown={down(id)}
            className={`pg-food ${g.hidden.includes(id) ? 'gone' : ''} ${g.solved === id ? 'eaten' : ''} ${g.glow(id) ? 'pg-glow' : ''} ${drag?.id === id ? 'dragging' : ''}`}>
            <span className="emoji">{emojiOf(id)}</span>
          </button>
        ))}
      </div>
      {drag && <div className="ghost" style={{ left: drag.x, top: drag.y }}><span className="emoji" style={{ fontSize: 72 }}>{emojiOf(drag.id)}</span></div>}
      <DemoHand target={r.answer} show={g.demo} />
    </Shell>
  )
}
