// Optional: say it aloud, hear yourself. Recorded and played back on the device only; never graded; always skippable.
import { useState } from 'react'
import { recordAndPlayback, sayEn } from '../../audio'
import { Btn, EnSentence, Icon, SpeakBtn } from '../../kit'
import { useIntro, type StepProps } from '../shared'

export function SayIt({ step, api }: StepProps<{ t: 'say-it'; en: string }>) {
  const [st, setSt] = useState<'ready' | 'rec' | 'done'>('ready')
  const long = step.en.includes(' ')
  useIntro(async (live) => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') { api.next(); return } // no microphone here: skip quietly
    await api.say('רוֹצָה לְהַגִּיד בְּקוֹל? לַחֲצִי עַל הַמִּיקְרוֹפוֹן, תַּגִּידִי, וְתִשְׁמְעִי אֶת עַצְמֵךְ.')
    if (live()) await sayEn(step.en)
  })
  const rec = async () => {
    setSt('rec')
    const ok = await recordAndPlayback(long ? 3800 : 2500)
    if (!ok) { api.next(); return } // microphone refused or failed: move on without fuss
    setSt('done')
    void api.say('יָפֶה מְאוֹד! רוֹצָה לְנַסּוֹת שׁוּב?')
  }
  return (
    <div className="ln-step ln-sayit enter">
      <div className="sheet ln-sayit-card">
        <EnSentence s={step.en} size={long ? 32 : 52} />
        <SpeakBtn play={() => sayEn(step.en)} slow={() => sayEn(step.en, true)} />
      </div>
      <button className={`ln-mic ${st === 'rec' ? 'rec' : ''}`} disabled={st === 'rec'} onClick={rec} aria-label="מִיקְרוֹפוֹן">
        <Icon n="mic" size={46} />
      </button>
      <span className="he-text muted">{st === 'rec' ? 'מַקְלִיטִים... עַכְשָׁו תַּגִּידִי!' : 'לַחֲצִי וְתַגִּידִי בְּקוֹל'}</span>
      <div className="ln-next on">
        <Btn tone={st === 'done' ? 'sage' : 'paper'} size="big" wide onClick={api.next}>{st === 'done' ? 'מַמְשִׁיכוֹת' : 'דַּלְּגִי'} <Icon n="next" size={28} /></Btn>
      </div>
    </div>
  )
}
