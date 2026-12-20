// Sound hunt: every picture's English word is heard first (and again from its own speaker button), then the letter's
// sound; the child picks the picture whose word starts with it (x: ends with it). Choosing and listening are separate taps.
import { useEffect, useMemo, useState } from 'react'
import { LETTERS, huntPool, keyMark, picId } from '../../content'
import { hasSound, sayEn, sayLetterSound, waitMs } from '../../audio'
import { Icon, SpeakBtn } from '../../kit'
import { Pic } from '../../art/Pic'
import { shuffle, useChoice, useIntro, type StepProps } from '../shared'

export function SoundHunt({ step, api }: StepProps<{ t: 'sound-hunt'; l: string; words?: string[] }>) {
  const { l } = step, info = LETTERS[l], end = l === 'x'
  const { target, choices } = useMemo(() => {
    if (step.words) return { target: step.words[0], choices: shuffle(step.words) }
    const { distractors } = huntPool(l)
    const target = shuffle(info.hunt.filter((w) => !w.includes('-')))[0] ?? info.word
    return { target, choices: shuffle([target, ...shuffle(distractors).slice(0, 3)]) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const [ready, setReady] = useState(true) // false: no recorded sound, the cue is the key word and the question is not scored
  useEffect(() => { void hasSound(l).then(setReady) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const [lit, setLit] = useState(-1)
  const play = async () => { await sayLetterSound(l) }
  const c = useChoice(target, api, { skills: [`sound:${l}`], hint: 'כִּמְעַט! תַּקְשִׁיבִי שׁוּב לַצְּלִיל.', onMiss: play, sayRight: () => sayEn(target), free: !ready })
  useIntro(async (live) => {
    await api.say(end ? 'אֵיזוֹ מִלָּה נִגְמֶרֶת בַּצְּלִיל הַזֶּה?' : 'אֵיזוֹ תְּמוּנָה מַתְחִילָה בַּצְּלִיל הַזֶּה?')
    for (let i = 0; i < choices.length; i++) { // the words first: she cannot match a sound to a picture she cannot name
      if (!live()) return
      setLit(i); await sayEn(choices[i]); await waitMs(200)
    }
    if (!live()) return
    setLit(-1); await play()
  })
  const word = (w: string) => { const [a, b, z] = keyMark(l, w); return <>{a}<b>{b}</b>{z}</> } // x at the end, qu together
  return (
    <div className="ln-step enter">
      <div className="ln-cue"><SpeakBtn big play={play} label="הַצְּלִיל" /></div>
      <div className="ln-grid two">
        {choices.map((w, i) => (
          <div key={w} className="ln-pic-cell">
            <button className={`tile ln-pic-tile ${c.cls(w)} ${lit === i ? 'playing' : ''}`} onClick={() => c.pick(w)} aria-label={w}>
              <Pic id={picId(w)} size={112} />
              {c.won && w === target && <span className="en ln-pic-word">{word(w)}</span>}
            </button>
            <button className="icon-btn ln-pic-say" onClick={() => { setLit(-1); void sayEn(w) }} aria-label={`הַמִּלָּה ${w}`}><Icon n="speaker" size={20} /></button>
          </div>
        ))}
      </div>
    </div>
  )
}
