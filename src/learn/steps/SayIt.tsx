// Optional: say it aloud, hear yourself. Recorded and played back on the device only; never graded; always skippable.
import { useEffect, useRef, useState } from 'react'
import { recordAndPlayback, sayEn } from '../../audio'
import { Btn, EnSentence, Icon, SpeakBtn } from '../../kit'
import { useIntro, type StepProps } from '../shared'

export function SayIt({ step, api }: StepProps<{ t: 'say-it'; en: string }>) {
  const [st, setSt] = useState<'ready' | 'wait' | 'rec' | 'done'>('ready')
  const long = step.en.includes(' ')
  // one controller per attempt: `cancel` = skip / leave the step, `stop` = the child taps to finish early
  const ctl = useRef<{ cancel: AbortController; stop: AbortController } | null>(null)
  const gone = useRef(false)
  useEffect(() => () => { gone.current = true; ctl.current?.cancel.abort() }, [])
  useIntro(async (live) => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') { api.next(); return } // no microphone here: skip quietly
    await api.say('רוֹצָה לְהַגִּיד בְּקוֹל? לַחֲצִי עַל הַמִּיקְרוֹפוֹן, תַּגִּידִי, וְתִשְׁמְעִי אֶת עַצְמֵךְ.')
    if (live()) await sayEn(step.en)
  })
  const rec = async () => {
    if (st === 'rec') { ctl.current?.stop.abort(); return } // second tap: stop and play back now
    if (st === 'wait') return
    const c = { cancel: new AbortController(), stop: new AbortController() }
    ctl.current = c
    setSt('wait') // waiting for the permission prompt
    const r = await recordAndPlayback({ maxMs: long ? 6000 : 4000, cancel: c.cancel.signal, stop: c.stop.signal, onRecording: () => { if (!gone.current) setSt('rec') } })
    if (gone.current || r === 'cancelled' || ctl.current !== c) return
    if (r !== 'played') { api.next(); return } // microphone refused or failed: move on without fuss
    setSt('done')
    void api.say('יָפֶה מְאוֹד! רוֹצָה לְנַסּוֹת שׁוּב?')
  }
  const skip = () => { ctl.current?.cancel.abort(); api.next() }
  return (
    <div className="ln-step ln-sayit enter">
      <div className="sheet ln-sayit-card">
        <EnSentence s={step.en} size={long ? 32 : 52} />
        <SpeakBtn play={() => sayEn(step.en)} slow={() => sayEn(step.en, true)} />
      </div>
      <button className={`ln-mic ${st === 'rec' ? 'rec' : ''}`} disabled={st === 'wait'} onClick={rec} aria-label={st === 'rec' ? 'לַעֲצֹר' : 'מִיקְרוֹפוֹן'}>
        <Icon n={st === 'rec' ? 'check' : 'mic'} size={46} />
      </button>
      <span className="he-text muted">{st === 'rec' ? 'מַקְלִיטִים... עַכְשָׁו תַּגִּידִי!' : 'לַחֲצִי וְתַגִּידִי בְּקוֹל'}</span>
      <span className="he-text muted" style={{ fontSize: 15 }}>הַהַקְלָטָה נִשְׁמַעַת רַק כָּאן, וְלֹא נִשְׁמֶרֶת.</span>
      <div className="ln-next on">
        <Btn tone={st === 'done' ? 'sage' : 'paper'} size="big" wide onClick={skip}>{st === 'done' ? 'מַמְשִׁיכוֹת' : 'דַּלְּגִי'} <Icon n="next" size={28} /></Btn>
      </div>
    </div>
  )
}
