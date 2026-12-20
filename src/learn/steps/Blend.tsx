// Blend: the letters light up one by one with their sounds, then the whole word, then its picture appears.
import { useState } from 'react'
import { WORDS, picId, segments } from '../../content'
import { blendWord, sayEn, sayLetterSound } from '../../audio'
import { Btn, Icon } from '../../kit'
import { Pic } from '../../art/Pic'
import { NextBtn, useIntro, type StepProps } from '../shared'

export function Blend({ step, api }: StepProps<{ t: 'blend'; w: string }>) {
  const { w } = step, he = WORDS.find((x) => x.w === w)?.he ?? ''
  const [lit, setLit] = useState(-1)
  const [busy, setBusy] = useState(false)
  const [shown, setShown] = useState(false)
  const run = async (live: () => boolean = () => true) => {
    setBusy(true)
    await blendWord(w, (i) => { if (live()) setLit(i) })
    if (!live()) return
    setLit(-1); setBusy(false); setShown(true)
  }
  useIntro(async (live) => {
    await api.say('בּוֹאִי נְחַבֵּר אֶת הַצְּלִילִים לְמִלָּה!')
    if (live()) await run(live)
  })
  return (
    <div className="ln-step ln-blend enter">
      <div className="ln-blend-word" dir="ltr">
        {segments(w).map((c, i) => (
          <button key={i} className={`ln-blend-letter ${lit === i ? 'lit' : ''} ${lit > i ? 'past' : ''}`} onClick={() => sayLetterSound(c)}>
            <span className="en">{c}</span>
          </button>
        ))}
      </div>
      <div className="ln-blend-arrow" aria-hidden><span className={lit >= 0 ? 'go' : ''} /></div>
      <div className={`ln-reveal sheet ${shown ? 'on' : ''}`}>
        {shown && <>
          <button onClick={() => sayEn(w)} aria-label={w}><Pic id={picId(w)} size={130} /></button>
          <div className="col" style={{ gap: 2 }}>
            <button className="en ln-reveal-word" onClick={() => sayEn(w)}>{w}</button>
            <span className="he-text muted">{he}</span>
          </div>
        </>}
      </div>
      <Btn tone="sky" disabled={busy} onClick={() => run()}><Icon n="replay" /> שׁוּב</Btn>
      <NextBtn show={shown} onClick={api.next} />
    </div>
  )
}
