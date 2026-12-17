// Sentence build: put the shuffled word tiles in order, then hear the sentence read aloud.
import { useMemo, useState } from 'react'
import { SENTENCES } from '../../content'
import { sayEn } from '../../audio'
import { He, SpeakBtn } from '../../kit'
import { Pic } from '../../art/Pic'
import { Words, readAloud, shuffle, useIntro, type StepProps } from '../shared'

const bare = (w: string) => w.replace(/[^A-Za-z']/g, '')

export function SentenceBuild({ step, api }: StepProps<{ t: 'sentence-build'; s: string }>) {
  const { s } = step, info = SENTENCES.find((x) => x.s === s)
  const words = s.split(' ')
  const tiles = useMemo(() => {
    const t = words.map((w, id) => ({ w: bare(w), id }))
    let sh = shuffle(t)
    for (let k = 0; k < 4 && sh.every((x, i) => x.w === t[i].w); k++) sh = shuffle(t) // never already in order
    return sh
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const [used, setUsed] = useState<number[]>([])
  const [bad, setBad] = useState(-1)
  const [lit, setLit] = useState(-1)
  const done = used.length === words.length
  useIntro(() => api.say('סַדְּרִי אֶת הַמִּלִּים לְפִי הַסֵּדֶר שֶׁל הַמִּשְׁפָּט.'))
  const tap = (t: { w: string; id: number }) => {
    if (done || used.includes(t.id)) return
    const want = bare(words[used.length])
    if (t.w === want) {
      const u = [...used, t.id]; setUsed(u); setBad(-1)
      if (u.length === words.length) api.right([`sentence:${s}`], { say: () => readAloud(s, setLit) })
      else void sayEn(t.w)
    } else {
      setBad(t.id)
      void api.miss('כִּמְעַט! אֵיזוֹ מִלָּה בָּאָה עַכְשָׁו?').then(() => sayEn(want))
    }
  }
  return (
    <div className="ln-step enter">
      <div className="ln-cue">
        {info && <Pic id={info.pic} size={88} />}
        <div className="col" style={{ gap: 6, alignItems: 'center' }}>
          <SpeakBtn play={() => readAloud(s, setLit)} label="הַמִּשְׁפָּט" />
          {info && <He className="ln-example-he">{info.he}</He>}
        </div>
      </div>
      <div className={`ln-sentence-line sheet ${done ? 'done' : ''}`}>
        {done ? <Words s={s} lit={lit} size={30} /> : (
          <div className="ln-built" dir="ltr">
            {used.map((id) => <span key={id} className="en ln-built-word">{tiles.find((t) => t.id === id)!.w}</span>)}
            <span className="ln-built-gap" />
          </div>
        )}
      </div>
      <div className="ln-tiles" dir="ltr">
        {tiles.map((t) => (
          <button key={t.id} className={`tile ln-word-tile ${used.includes(t.id) ? 'gone' : ''} ${bad === t.id ? 'wrong' : ''}`} onClick={() => tap(t)}>
            <span className="en">{t.w}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
