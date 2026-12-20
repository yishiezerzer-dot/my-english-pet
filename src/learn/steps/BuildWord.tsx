// Build the word: hear it, then tap the letter tiles in order to fill the slots.
import { useMemo, useRef, useState } from 'react'
import { picId, segments } from '../../content'
import { sayEn, sayLetterSound } from '../../audio'
import { SpeakBtn } from '../../kit'
import { Pic } from '../../art/Pic'
import { shuffle, useIntro, type StepProps } from '../shared'

export function BuildWord({ step, api }: StepProps<{ t: 'build-word'; w: string; pool: string[] }>) {
  const { w } = step, segs = segments(w) // one tile per sound: quiz = qu | i | z
  // every grapheme of the word (repeats included) plus up to two extra letters
  const tiles = useMemo(() => shuffle([...segs, ...shuffle(step.pool.filter((c) => !w.includes(c))).slice(0, 2)].map((c, id) => ({ c, id }))), []) // eslint-disable-line react-hooks/exhaustive-deps
  const [used, setUsed] = useState<number[]>([])
  const [bad, setBad] = useState(-1)
  const taps = useRef(0)
  const filled = used.length
  const done = filled === segs.length
  const play = () => sayEn(w)
  useIntro(async (live) => {
    await api.say('שִׁמְעִי אֶת הַמִּלָּה וּבְנִי אוֹתָהּ מֵהָאוֹתִיּוֹת.')
    if (live()) await play()
  })
  const tap = (t: { c: string; id: number }) => {
    if (done || used.includes(t.id)) return
    if (t.c === segs[filled]) taps.current++ // a later tap cancels a pending hint
    if (t.c === segs[filled]) {
      const u = [...used, t.id]; setUsed(u); setBad(-1)
      if (u.length === segs.length) api.right([`build:${w}`], { say: play })
      else void sayLetterSound(t.c)
    } else {
      setBad(t.id)
      const n = ++taps.current, at = filled
      void api.miss('כִּמְעַט! אֵיזוֹ אוֹת עוֹשָׂה אֶת הַצְּלִיל הַזֶּה?').then(() => { if (taps.current === n) void sayLetterSound(segs[at]) })
    }
  }
  return (
    <div className="ln-step enter">
      <div className="ln-cue"><SpeakBtn big play={play} slow={() => sayEn(w, true)} label="הַמִּלָּה" /><Pic id={picId(w)} size={96} /></div>
      <div className={`ln-slots ${done ? 'done' : ''}`} dir="ltr">
        {segs.map((_, i) => {
          const t = i < filled ? tiles.find((x) => x.id === used[i]) : null
          return <span key={i} className={`ln-slot ${t ? 'full' : ''} ${i === filled && !done ? 'next' : ''}`}><span className="en">{t?.c ?? ''}</span></span>
        })}
      </div>
      <div className="ln-tiles" dir="ltr">
        {tiles.map((t) => (
          <button key={t.id} className={`tile ln-letter-tile small ${used.includes(t.id) ? 'gone' : ''} ${bad === t.id ? 'wrong' : ''}`} onClick={() => tap(t)} aria-label={t.c}>
            <span className="en big-letter">{t.c}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
