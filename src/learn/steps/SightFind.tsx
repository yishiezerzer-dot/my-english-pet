// Sight find: hear a sight word, tap its card.
import { useMemo } from 'react'
import { sayEn } from '../../audio'
import { SpeakBtn } from '../../kit'
import { shuffle, useChoice, useIntro, type StepProps } from '../shared'

export function SightFind({ step, api }: StepProps<{ t: 'sight-find'; w: string; choices: string[]; key?: 'word' }>) {
  const { w } = step
  const cards = useMemo(() => shuffle([...new Set([w, ...step.choices])]), []) // eslint-disable-line react-hooks/exhaustive-deps
  const play = () => sayEn(w)
  const c = useChoice(w, api, { skills: [`${step.key ?? 'sight'}:${w}`], hint: 'כִּמְעַט! תַּקְשִׁיבִי שׁוּב.', onMiss: play, sayRight: play })
  useIntro(async (live) => {
    await api.say('שִׁמְעִי אֶת הַמִּלָּה וְלַחֲצִי עָלֶיהָ.')
    if (live()) await play()
  })
  return (
    <div className="ln-step enter">
      <div className="ln-cue"><SpeakBtn big play={play} slow={() => sayEn(w, true)} label="הַמִּלָּה" /></div>
      <div className="ln-grid two">
        {cards.map((x, i) => (
          <button key={x} className={`tile ln-word-card ${i % 2 ? 'tilt-r' : 'tilt-l'} ${c.cls(x)}`} onClick={() => c.pick(x)}>
            <span className="en">{x}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
