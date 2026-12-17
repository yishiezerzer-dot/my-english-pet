// Alphabet song: A to Z at a gentle rhythm, each letter lights up with its key-word picture.
import { useRef, useState } from 'react'
import { ALPHABET, LETTERS, picId } from '../../content'
import { sayLetterName, waitMs } from '../../audio'
import { Btn, Icon } from '../../kit'
import { Pic } from '../../art/Pic'
import { NextBtn, useIntro, type StepProps } from '../shared'

export function AlphabetSong({ api }: StepProps<{ t: 'alphabet-song' }>) {
  const [cur, setCur] = useState(-1)
  const [busy, setBusy] = useState(false)
  const [sung, setSung] = useState(false)
  const run = useRef(0)
  const sing = async (live: () => boolean = () => true) => {
    const my = ++run.current
    setBusy(true)
    for (let i = 0; i < ALPHABET.length; i++) {
      if (!live() || my !== run.current) return
      setCur(i)
      await Promise.all([sayLetterName(ALPHABET[i]), waitMs(520)])
      await waitMs(140)
    }
    if (!live() || my !== run.current) return
    setCur(-1); setBusy(false); setSung(true)
  }
  useIntro(async (live) => {
    await api.say('בּוֹאִי נָשִׁיר אֶת הָאָלֶף־בֵּית בְּאַנְגְּלִית! הַקְשִׁיבִי וְהִסְתַּכְּלִי.')
    if (live()) await sing(live)
  })
  const tap = (i: number) => { run.current++; setBusy(false); setCur(i); void sayLetterName(ALPHABET[i]) }
  const l = cur >= 0 ? ALPHABET[cur] : null
  return (
    <div className="ln-step ln-song">
      <div className="sheet ln-song-stage">
        {l ? <>
          <span className="en big-letter ln-song-big">{l.toUpperCase()}<small>{l}</small></span>
          <span className="col" style={{ alignItems: 'center', gap: 0 }}><Pic id={picId(LETTERS[l].word)} size={92} /><span className="en ln-song-word">{LETTERS[l].word}</span></span>
        </> : <span className="en big-letter ln-song-big">ABC</span>}
      </div>
      <div className="ln-abc" dir="ltr">
        {ALPHABET.map((x, i) => <button key={x} className={`ln-abc-cell ${i === cur ? 'lit' : ''} ${i < cur ? 'past' : ''}`} onClick={() => tap(i)}><span className="en">{x.toUpperCase()}{x}</span></button>)}
      </div>
      <Btn tone="sky" disabled={busy} onClick={() => sing()}><Icon n="replay" /> שׁוּב מֵהַהַתְחָלָה</Btn>
      <NextBtn show={sung} onClick={api.next} />
    </div>
  )
}
