// Alphabet order: tap the scrambled letters in A to Z order.
import { useMemo, useState } from 'react'
import { ALPHABET } from '../../content'
import { sayLetterName } from '../../audio'
import { shuffle, useIntro, type StepProps } from '../shared'

export function AlphabetOrder({ step, api }: StepProps<{ t: 'alphabet-order'; from: string; n: number }>) {
  const seq = useMemo(() => { const i = ALPHABET.indexOf(step.from); return ALPHABET.slice(i, i + step.n) }, [step.from, step.n])
  const tiles = useMemo(() => shuffle(seq), []) // eslint-disable-line react-hooks/exhaustive-deps
  const [n, setN] = useState(0)
  const [bad, setBad] = useState('')
  const done = n === seq.length
  useIntro(() => api.say('לַחֲצִי עַל הָאוֹתִיּוֹת לְפִי הַסֵּדֶר שֶׁל הָאָלֶף־בֵּית.'))
  const tap = (l: string) => {
    if (done || seq.indexOf(l) < n) return
    if (l === seq[n]) {
      setN(n + 1); setBad('')
      if (n + 1 === seq.length) api.right([], { say: () => sayLetterName(l) })
      else void sayLetterName(l)
    } else {
      setBad(l)
      void api.miss('כִּמְעַט! אֵיזוֹ אוֹת בָּאָה עַכְשָׁו? הַקְשִׁיבִי.').then(() => sayLetterName(seq[n]))
    }
  }
  return (
    <div className="ln-step enter">
      <div className="ln-order-line sheet" dir="ltr">
        {seq.map((l, i) => <span key={l} className={`ln-order-slot ${i < n ? 'full' : ''} ${i === n ? 'next' : ''}`}><span className="en">{i < n ? l.toUpperCase() : ''}</span></span>)}
      </div>
      <div className="ln-tiles ln-order-tiles" dir="ltr">
        {tiles.map((l) => (
          <button key={l} className={`tile ln-letter-tile small ${seq.indexOf(l) < n ? 'gone' : ''} ${bad === l ? 'wrong' : ''}`} onClick={() => tap(l)} aria-label={l}>
            <span className="en big-letter">{l.toUpperCase()}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
