// Meet a new letter: its two shapes, its name, its sound and its key picture word. The child taps each part to hear it.
import { useState } from 'react'
import { LETTERS, keyMark, picId } from '../../content'
import { sayEn, sayLetterName, sayLetterSound, waitMs } from '../../audio'
import { He, Icon } from '../../kit'
import { Pic } from '../../art/Pic'
import { NextBtn, useIntro, type StepProps } from '../shared'

type Part = 'name' | 'sound' | 'word'
export function MeetLetter({ step, api }: StepProps<{ t: 'meet-letter'; l: string }>) {
  const { l } = step, info = LETTERS[l], [kw0, kw1, kw2] = keyMark(l, info.word) // box: the x at the end; queen: qu
  const [heard, setHeard] = useState<Part[]>([])
  const [on, setOn] = useState<Part | null>(null)
  const hear = async (p: Part) => {
    setOn(p); setHeard((h) => (h.includes(p) ? h : [...h, p]))
    if (p === 'name') await sayLetterName(l)
    else if (p === 'sound') await sayLetterSound(l)
    else await sayEn(info.word)
    setOn((x) => (x === p ? null : x))
  }
  useIntro(async (live) => {
    await api.say('הִנֵּה אוֹת חֲדָשָׁה! לַחֲצִי עַל כָּל חֵלֶק כְּדֵי לִשְׁמֹעַ אוֹתוֹ.')
    if (!live()) return
    setOn('name'); await sayLetterName(l); await waitMs(300)
    if (live()) setOn(null)
  })
  const all = heard.length === 3
  const mark = (p: Part) => (heard.includes(p) ? 'heard' : 'fresh')
  return (
    <div className="ln-step ln-meet enter">
      <button className={`ln-letter-card ${mark('name')} ${on === 'name' ? 'playing' : ''}`} onClick={() => hear('name')} aria-label="שֵׁם הָאוֹת">
        <span className="en big-letter ln-lower">{l}</span>
        <span className="en big-letter ln-upper">{l.toUpperCase()}</span>
      </button>
      <div className="ln-meet-row">
        <button className={`ln-part ${mark('name')} ${on === 'name' ? 'playing' : ''}`} onClick={() => hear('name')}>
          <Icon n="speaker" size={24} /><span className="he-text">שֵׁם הָאוֹת</span>
        </button>
        <button className={`ln-part ${mark('sound')} ${on === 'sound' ? 'playing' : ''}`} onClick={() => hear('sound')}>
          <Icon n="speaker" size={24} /><span className="he-text">הַצְּלִיל</span>
        </button>
      </div>
      <div className="ln-sound-note sheet tight"><He>{info.heSound}</He></div>
      <button className={`ln-keyword sheet ${mark('word')} ${on === 'word' ? 'playing' : ''}`} onClick={() => hear('word')}>
        <Pic id={picId(info.word)} size={104} />
        <span className="col" style={{ gap: 2, alignItems: 'flex-start' }}>
          <span className="en ln-kw-en">{kw0}<b>{kw1}</b>{kw2}</span>
          <span className="he-text muted">{info.he}</span>
        </span>
        <span className="ln-kw-speak"><Icon n="speaker" size={24} /></span>
      </button>
      <NextBtn show={all} onClick={api.next} />
    </div>
  )
}
