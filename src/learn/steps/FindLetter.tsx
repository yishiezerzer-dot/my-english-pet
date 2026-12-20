// Find the letter: hear its name or its sound, tap the right letter.
import { useEffect, useMemo, useState } from 'react'
import { hasSound, sayLetterName, sayLetterSound } from '../../audio'
import { SpeakBtn } from '../../kit'
import { shuffle, useChoice, useIntro, type StepProps } from '../shared'

export function FindLetter({ step, api }: StepProps<{ t: 'find-letter'; l: string; by: 'name' | 'sound'; pool: string[] }>) {
  const { l, by } = step
  // c and k make the same sound: never offer both in a sound question
  const tiles = useMemo(() => shuffle([...new Set([l, ...step.pool.filter((x) => !(by === 'sound' && 'ck'.includes(x) && 'ck'.includes(l) && x !== l))])]), []) // eslint-disable-line react-hooks/exhaustive-deps
  // without a recorded sound the cue is the key word ("sun"): the question still plays, but is not scored
  const [ready, setReady] = useState(by === 'name')
  useEffect(() => { if (by === 'sound') void hasSound(l).then(setReady) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const play = async () => { if (by === 'name') await sayLetterName(l); else await sayLetterSound(l) }
  const c = useChoice(l, api, { free: !ready,
    skills: [by === 'name' ? `letter:${l}` : `sound:${l}`],
    hint: 'כִּמְעַט! בּוֹאִי נַקְשִׁיב שׁוּב.', onMiss: play,
    sayRight: () => (by === 'name' ? sayLetterName(l) : sayLetterSound(l, true)),
  })
  useIntro(async (live) => {
    await api.say(by === 'name' ? 'לַחֲצִי עַל הָאוֹת שֶׁשָּׁמַעַתְּ.' : 'לַחֲצִי עַל הָאוֹת שֶׁעוֹשָׂה אֶת הַצְּלִיל הַזֶּה.')
    if (live()) await play()
  })
  return (
    <div className="ln-step enter">
      <div className="ln-cue"><SpeakBtn big play={play} label={by === 'name' ? 'שֵׁם הָאוֹת' : 'הַצְּלִיל'} /></div>
      <div className={`ln-grid ${tiles.length > 3 ? 'two' : 'three'}`}>
        {tiles.map((x) => (
          <button key={x} className={`tile ln-letter-tile ${c.cls(x)}`} onClick={() => c.pick(x)} aria-label={x}>
            <span className="en big-letter">{by === 'name' ? <>{x.toUpperCase()}<small>{x}</small></> : x}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
