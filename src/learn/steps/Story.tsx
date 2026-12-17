// Story: a picture book, one page per screen (tap words, read aloud with karaoke, Hebrew on request), then one question.
import { useState } from 'react'
import { STORIES } from '../../content'
import { Btn, He, Icon } from '../../kit'
import { Pic } from '../../art/Pic'
import { sfx } from '../../audio'
import { Words, readAloud, shuffle, useChoice, useIntro, type StepProps, type StepApi } from '../shared'

export function Story({ step, api }: StepProps<{ t: 'story'; id: string }>) {
  const st = STORIES.find((x) => x.id === step.id)!
  const [pg, setPg] = useState(0)
  const [dir, setDir] = useState<1 | -1>(1)
  const [lit, setLit] = useState(-1)
  const [he, setHe] = useState(false)
  const [busy, setBusy] = useState(false)
  const quiz = pg >= st.pages.length
  useIntro(() => api.say('בּוֹאִי נִקְרָא סִפּוּר! לַחֲצִי עַל מִלָּה כְּדֵי לִשְׁמֹעַ אוֹתָהּ.'))
  const turn = (d: 1 | -1) => {
    sfx('whoosh'); setDir(d); setHe(false); setLit(-1)
    const n = Math.max(0, Math.min(st.pages.length, pg + d))
    setPg(n)
  }
  const read = async () => { setBusy(true); await readAloud(st.pages[pg].s, setLit); setBusy(false) }
  if (quiz) return <StoryQuiz key="q" st={st} api={api} onBack={() => turn(-1)} />
  const page = st.pages[pg]
  return (
    <div className="ln-step ln-story">
      <div key={pg} className={`ln-page sheet ${dir > 0 ? 'turn-in' : 'turn-back'}`}>
        {pg === 0 && <div className="ln-story-title"><span className="en">{st.title}</span><He className="ln-story-title-he">{st.titleHe}</He></div>}
        <div className="ln-page-pic"><Pic id={page.pic} size={pg === 0 ? 150 : 176} /></div>
        <Words s={page.s} lit={lit} size={page.s.length > 24 ? 28 : 32} />
        <div className="ln-he-slot">{he ? <He className="ln-example-he">{page.he}</He> : null}</div>
        <span className="ln-page-no en">{pg + 1}</span>
      </div>
      <div className="row ln-story-tools">
        <Btn tone="sky" size="small" disabled={busy} onClick={read}><Icon n="speaker" size={22} /> לִשְׁמֹעַ</Btn>
        <Btn tone="paper" size="small" onClick={() => setHe((x) => !x)}>{he ? 'לְהַסְתִּיר' : 'בְּעִבְרִית'}</Btn>
      </div>
      <div className="row ln-story-nav">
        <button className="icon-btn" aria-label="עַמּוּד קוֹדֵם" disabled={pg === 0} style={{ opacity: pg === 0 ? 0.35 : 1 }} onClick={() => turn(-1)}><Icon n="back" /></button>
        <div className="pips grow">{st.pages.map((_, i) => <i key={i} className={i < pg ? 'done' : i === pg ? 'now' : ''} />)}</div>
        <Btn onClick={() => turn(1)}>{pg === st.pages.length - 1 ? 'לַשְּׁאֵלָה' : 'הָלְאָה'} <Icon n="next" /></Btn>
      </div>
    </div>
  )
}

function StoryQuiz({ st, api, onBack }: { st: (typeof STORIES)[number]; api: StepApi; onBack: () => void }) {
  const [opts] = useState(() => shuffle(st.q.options))
  const c = useChoice(st.q.answer, api, { skills: [], hint: 'כִּמְעַט! אֶפְשָׁר לַחֲזֹר לַסִּפּוּר וּלְחַפֵּשׂ.' })
  useIntro(() => api.say(st.q.he))
  return (
    <div className="ln-step enter">
      <div className="sheet ln-quiz-q"><He>{st.q.he}</He></div>
      <div className="ln-grid three">
        {opts.map((x) => <button key={x} className={`tile ln-pic-tile ${c.cls(x)}`} onClick={() => c.pick(x)} aria-label={x}><Pic id={x} size={92} /></button>)}
      </div>
      <Btn tone="paper" size="small" onClick={onBack}><Icon n="back" size={22} /> חֲזָרָה לַסִּפּוּר</Btn>
    </div>
  )
}
