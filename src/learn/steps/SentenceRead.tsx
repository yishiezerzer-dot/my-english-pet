// Sentence read: tap words to hear them, read aloud with karaoke, then pick the matching picture.
import { useMemo, useState } from 'react'
import { SENTENCES } from '../../content'
import { Btn, He, Icon } from '../../kit'
import { Pic } from '../../art/Pic'
import { Words, readAloud, shuffle, useChoice, useIntro, type StepProps } from '../shared'

export function SentenceRead({ step, api }: StepProps<{ t: 'sentence-read'; s: string; choices: string[] }>) {
  const { s } = step, he = SENTENCES.find((x) => x.s === s)?.he ?? ''
  const pic = SENTENCES.find((x) => x.s === s)?.pic ?? step.choices[0]
  const choices = useMemo(() => shuffle([...new Set([pic, ...step.choices])]), []) // eslint-disable-line react-hooks/exhaustive-deps
  const [lit, setLit] = useState(-1)
  const [busy, setBusy] = useState(false)
  const read = async () => { setBusy(true); await readAloud(s, setLit); setBusy(false) }
  const c = useChoice(pic, api, { skills: [`sentence:${s}`], hint: 'כִּמְעַט! בּוֹאִי נִקְרָא שׁוּב אֶת הַמִּשְׁפָּט.', onMiss: read, sayRight: () => readAloud(s, setLit) })
  useIntro(() => api.say('קִרְאִי אֶת הַמִּשְׁפָּט וּבַחֲרִי אֶת הַתְּמוּנָה שֶׁמַּתְאִימָה לוֹ.'))
  return (
    <div className="ln-step enter">
      <div className="sheet ln-sentence-card">
        <Words s={s} lit={lit} size={s.length > 22 ? 28 : 34} />
        {c.won ? <He className="ln-example-he">{he}</He> : <Btn tone="sky" size="small" disabled={busy} onClick={read}><Icon n="speaker" size={22} /> לִשְׁמֹעַ</Btn>}
      </div>
      <div className={`ln-grid ${choices.length > 3 ? 'two' : 'three'}`}>
        {choices.map((x) => <button key={x} className={`tile ln-pic-tile ${c.cls(x)}`} onClick={() => c.pick(x)} aria-label={x}><Pic id={x} size={choices.length > 3 ? 112 : 92} /></button>)}
      </div>
    </div>
  )
}
