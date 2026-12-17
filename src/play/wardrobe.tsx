// Wardrobe: dress the bunny with clothes she owns. She names each item in English, and sometimes asks for one.
import { useEffect, useRef, useState } from 'react'
import { useGame } from '../state'
import { Bunny, type Anim } from '../art/Bunny'
import { Btn, He, IconBtn } from '../kit'
import { sayHe, sfx, stopSpeaking } from '../audio'
import { ITEMS, type Slot } from '../content'
import { SayBubble, pickOne, praise, wait } from './common'
import { PIcon } from './icons'
import { LOOK, NO_THANKS, WEAR_ASK, WEAR_NAME, type Line } from './lines'
import { ItemArt } from './world'

const SLOT_HE: Record<Slot, string> = { head: 'רֹאשׁ', ears: 'אָזְנַיִם', face: 'פָּנִים', neck: 'צַוָּאר', body: 'גּוּף', back: 'גַּב' }

export function Wardrobe({ onBack, onShop }: { onBack: () => void; onShop: () => void }) {
  const { p, mut, earn } = useGame()
  const pr = p!
  const owned = ITEMS.filter((i) => i.cat === 'clothes' && (pr.inv[i.id] ?? 0) > 0)
  const [line, setLine] = useState<Line | null>(null)
  const [want, setWant] = useState<string | null>(null)
  const [anim, setAnim] = useState<Anim>('idle')
  const [bad, setBad] = useState<string | null>(null)
  const alive = useRef(true)
  const seq = useRef(0) // bumped by every tap: a delayed follow-up line only plays if nothing happened since
  const t = useRef<number | undefined>(undefined)
  const flash = (a: Anim, ms = 1200) => { setAnim(a); clearTimeout(t.current); t.current = window.setTimeout(() => setAnim('idle'), ms) }
  const worn = pr.bunny.worn

  const askSomething = async (wornNow: string[]) => {
    const opts = owned.filter((i) => !wornNow.includes(i.id))
    if (owned.length < 2 || !opts.length) return
    const it = pickOne(opts); setWant(it.id); setLine(WEAR_ASK[it.id]); flash('talk', 1500); await WEAR_ASK[it.id].play()
  }
  useEffect(() => {
    alive.current = true
    const go = async () => {
      await wait(300); if (!alive.current) return
      if (!owned.length) return sayHe('עֲדַיִן אֵין לָהּ בְּגָדִים. אֶפְשָׁר לִקְנוֹת בַּחֲנוּת!')
      setLine(LOOK); await LOOK.play(); await wait(300); if (alive.current) askSomething(worn)
    }
    go()
    return () => { alive.current = false; stopSpeaking() }
  }, []) // eslint-disable-line

  const toggle = async (id: string, slot: Slot) => {
    if (worn.includes(id)) { seq.current++; sfx('whoosh'); mut((p) => { p.bunny.worn = p.bunny.worn.filter((w) => w !== id) }); return }
    if (want && id !== want) { setBad(id); setTimeout(() => setBad(null), 500); sfx('oops'); flash('shake'); const my = ++seq.current; setLine(NO_THANKS); await NO_THANKS.play(); if (alive.current && seq.current === my) { setLine(WEAR_ASK[want]); WEAR_ASK[want].play() } return }
    seq.current++
    const slotOf = (x: string) => ITEMS.find((i) => i.id === x)?.slot
    const next = [...worn.filter((w) => slotOf(w) !== slot), id]
    mut((p) => { p.bunny.worn = next })
    sfx('sparkle'); flash('hop', 1100); setLine(WEAR_NAME[id])
    if (want === id) {
      setWant(null); earn(1, 1); await WEAR_NAME[id].play(); if (!alive.current) return; await praise()
      const my = seq.current; await wait(1500); if (alive.current && seq.current === my && Math.random() < 0.7) askSomething(next)
    } else await WEAR_NAME[id].play()
  }

  return (
    <div className="fp-panel">
      <header className="topbar">
        <IconBtn n="back" label="חֲזָרָה" onClick={onBack} />
        <div className="title">אָרוֹן הַבְּגָדִים</div>
        <span style={{ width: 52 }} />
      </header>
      <div className="fp-dress-stage">
        {line && <SayBubble line={line} />}
        <Bunny color={pr.bunny.color} worn={worn} mood="happy" anim={anim} size={170} onTap={() => (want ? WEAR_ASK[want].play() : LOOK.play())} />
      </div>
      {owned.length ? (
        <div className="fp-grid scroll" dir="ltr">
          {owned.map((it) => (
            <button key={it.id} className={`fp-card-item ${worn.includes(it.id) ? 'on' : ''} ${bad === it.id ? 'wrong' : ''}`} onClick={() => toggle(it.id, it.slot!)}>
              <ItemArt id={it.id} size={70} />
              <span className="en fp-item-en">{it.en}</span>
              <span className="fp-item-he">{worn.includes(it.id) ? 'לוֹבֶשֶׁת' : SLOT_HE[it.slot!]}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="col center grow">
          <He>עֲדַיִן אֵין לָהּ בְּגָדִים. אֶפְשָׁר לִקְנוֹת בַּחֲנוּת!</He>
          <Btn tone="plum" onClick={onShop}><PIcon n="shop" size={30} /> לַחֲנוּת</Btn>
        </div>
      )}
    </div>
  )
}
