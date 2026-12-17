// Meet a sight word: the word big, its Hebrew meaning, then inside its example sentence (karaoke read-aloud).
import { useState } from 'react'
import { SIGHT_WORDS } from '../../content'
import { sayEn } from '../../audio'
import { Btn, He, Icon } from '../../kit'
import { Pic } from '../../art/Pic'
import { NextBtn, Words, readAloud, useIntro, type StepProps } from '../shared'

export function SightMeet({ step, api }: StepProps<{ t: 'sight-meet'; w: string }>) {
  const sw = SIGHT_WORDS.find((x) => x.w === step.w)!
  const [lit, setLit] = useState(-1)
  const [read, setRead] = useState(false)
  const [busy, setBusy] = useState(false)
  const go = async (live: () => boolean = () => true) => { setBusy(true); await readAloud(sw.ex, setLit, live); if (live()) { setBusy(false); setRead(true) } }
  useIntro(async (live) => {
    await api.say('זוֹ מִלָּה שֶׁזּוֹכְרִים בְּעַל פֶּה. הִסְתַּכְּלִי עָלֶיהָ טוֹב!')
    if (!live()) return
    await sayEn(sw.w)
    if (live()) await go(live)
  })
  return (
    <div className="ln-step ln-sight enter">
      <button className="ln-sight-card" onClick={() => sayEn(sw.w)}>
        <span className="en ln-sight-word">{sw.w}</span>
        <span className="ln-kw-speak"><Icon n="speaker" size={24} /></span>
      </button>
      <He className="ln-sight-he">{sw.he}</He>
      <div className="sheet ln-example">
        <Pic id={sw.pic} size={96} />
        <div className="col" style={{ gap: 6, flex: 1, minWidth: 0 }}>
          <Words s={sw.ex} lit={lit} size={28} mark={sw.w} />
          <He className="ln-example-he">{sw.exHe}</He>
        </div>
      </div>
      <Btn tone="sky" disabled={busy} onClick={() => go()}><Icon n="speaker" /> לִשְׁמֹעַ</Btn>
      <NextBtn show={read} onClick={api.next} />
    </div>
  )
}
