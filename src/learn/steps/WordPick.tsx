// Word pick: see a picture, read the printed words on her own (they stay silent until she answers), pick the one it shows.
import { useMemo } from 'react'
import { picId } from '../../content'
import { sayEn } from '../../audio'
import { Pic } from '../../art/Pic'
import { shuffle, useChoice, useIntro, type StepProps } from '../shared'

export function WordPick({ step, api }: StepProps<{ t: 'word-pick'; w: string; choices: string[] }>) {
  const { w } = step
  const cards = useMemo(() => shuffle([...new Set([w, ...step.choices])]), []) // eslint-disable-line react-hooks/exhaustive-deps
  const c = useChoice(w, api, { skills: [`word:${w}`], hint: 'כִּמְעַט! בּוֹאִי נַגִּיד אֶת הַצְּלִילִים אֶחָד אַחֲרֵי הַשֵּׁנִי.', sayRight: () => sayEn(w) })
  useIntro(() => api.say('אֵיזוֹ מִילָּה מַתְאִימָה לַתְּמוּנָה?'))
  return (
    <div className="ln-step enter">
      <div className="ln-cue"><Pic id={picId(w)} size={140} /></div>
      <div className={`ln-grid ${cards.length > 2 ? 'three' : 'two'}`}>
        {cards.map((x, i) => (
          <button key={x} className={`tile ln-word-card ${i % 2 ? 'tilt-r' : 'tilt-l'} ${c.cls(x)}`} onClick={() => c.pick(x)}>
            <span className="en">{x}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
