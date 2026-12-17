// Sound hunt: hear the letter's sound, find the picture that starts with it (x: that ends with it).
import { useMemo } from 'react'
import { LETTERS, picId } from '../../content'
import { sayEn, sayLetterSound } from '../../audio'
import { SpeakBtn } from '../../kit'
import { Pic } from '../../art/Pic'
import { shuffle, useChoice, useIntro, type StepProps } from '../shared'

const SAME_SOUND: Record<string, string> = { c: 'k', k: 'c', q: 'ck' } // letters that open with the same sound

export function SoundHunt({ step, api }: StepProps<{ t: 'sound-hunt'; l: string }>) {
  const { l } = step, info = LETTERS[l], end = l === 'x'
  const { target, choices } = useMemo(() => {
    const target = shuffle(info.hunt)[0] ?? info.word
    const clash = l + (SAME_SOUND[l] ?? '')
    const pool = Object.entries(LETTERS).filter(([k]) => !clash.includes(k)).flatMap(([, v]) => [v.word, ...v.hunt])
      .filter((w) => (end ? !w.includes('x') : !clash.includes(w[0])) && !w.includes('-'))
    return { target, choices: shuffle([target, ...shuffle([...new Set(pool)]).slice(0, 3)]) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const play = () => sayLetterSound(l)
  const c = useChoice(target, api, { skills: [`sound:${l}`], hint: 'כִּמְעַט! תַּקְשִׁיבִי שׁוּב לַצְּלִיל.', onMiss: play, sayRight: () => sayEn(target) })
  useIntro(async (live) => {
    await api.say(end ? 'אֵיזוֹ מִלָּה נִגְמֶרֶת בַּצְּלִיל הַזֶּה?' : 'אֵיזוֹ תְּמוּנָה מַתְחִילָה בַּצְּלִיל הַזֶּה?')
    if (live()) await play()
  })
  return (
    <div className="ln-step enter">
      <div className="ln-cue"><SpeakBtn big play={play} label="הַצְּלִיל" /></div>
      <div className="ln-grid two">
        {choices.map((w) => (
          <button key={w} className={`tile ln-pic-tile ${c.cls(w)}`} onClick={() => c.pick(w)} aria-label={w}>
            <Pic id={picId(w)} size={112} />
            {c.won && w === target && <span className="en ln-pic-word"><b>{end ? '' : w[0]}</b>{end ? w : w.slice(1)}</span>}
          </button>
        ))}
      </div>
    </div>
  )
}
