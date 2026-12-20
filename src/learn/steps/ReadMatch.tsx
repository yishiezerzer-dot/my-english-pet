// Read the word (sound it out), then choose its picture.
import { useMemo, useState } from 'react'
import { picId, segments } from '../../content'
import { blendWord, sayEn, sayLetterSound } from '../../audio'
import { Icon } from '../../kit'
import { Pic } from '../../art/Pic'
import { shuffle, useChoice, useIntro, type StepProps } from '../shared'

export function ReadMatch({ step, api }: StepProps<{ t: 'read-match'; w: string; choices: string[] }>) {
  const { w } = step
  const choices = useMemo(() => shuffle([...new Set([w, ...step.choices])]), []) // eslint-disable-line react-hooks/exhaustive-deps
  const [lit, setLit] = useState(-1)
  const help = () => { if (!c.won) api.helped(); return blendWord(w, setLit).then(() => setLit(-1)) }
  const c = useChoice(w, api, { skills: [`word:${w}`], hint: 'כִּמְעַט! בּוֹאִי נַגִּיד אֶת הַצְּלִילִים אֶחָד אַחֲרֵי הַשֵּׁנִי.', onMiss: help, sayRight: () => sayEn(w) })
  useIntro(() => api.say('קִרְאִי אֶת הַמִּלָּה וּבַחֲרִי אֶת הַתְּמוּנָה הַנְּכוֹנָה.'))
  return (
    <div className="ln-step enter">
      <div className="ln-read-card sheet">
        <div className="ln-read-word" dir="ltr">
          {segments(w).map((ch, i) => <button key={i} className={`en ${lit === i ? 'lit' : ''}`} onClick={() => sayLetterSound(ch)}>{ch}</button>)}
        </div>
        <button className="icon-btn ln-help" aria-label="עֶזְרָה" onClick={help}><Icon n="slow" /></button>
      </div>
      <div className={`ln-grid ${choices.length > 3 ? 'two' : 'three'}`}>
        {choices.map((x) => (
          <button key={x} className={`tile ln-pic-tile ${c.cls(x)}`} onClick={() => c.pick(x)} aria-label={x}><Pic id={picId(x)} size={choices.length > 3 ? 112 : 92} /></button>
        ))}
      </div>
    </div>
  )
}
