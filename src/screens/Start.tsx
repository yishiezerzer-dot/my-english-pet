// Splash, choosing who plays, adopting the bunny, the hub (today's lesson / play with the bunny) and grown-up settings.
import { useEffect, useState } from 'react'
import { useGame } from '../state'
import { Btn, Bar, Coin, Screen, He, Icon, IconBtn, ParentGate, Star, TopBar } from '../kit'
import { Bunny } from '../art/Bunny'
import { enableAudio, sayHe, sfx, confetti } from '../audio'
import { adoptGreeting, hubGreeting } from '../voice-lines'
import { BUNNY_COLORS, BUNNY_NAMES } from '../content'
import { PATH } from '../curriculum'
import { PROFILES, TEAM_GOAL, bunnyLevel, dailyDone, nextLessonIndex, streak, type ProfileId } from '../model'
import './start.css'

export function Splash({ onStart }: { onStart: () => void }) {
  return (
    <Screen className="splash">
      <div className="splash-sky" aria-hidden />
      <div className="col center grow enter">
        <h1 className="splash-title en">My English<br />Bunny</h1>
        <He tap={false} className="splash-sub">לוֹמְדוֹת אַנְגְּלִית עִם אַרְנָבוֹנֶת</He>
        <Bunny color={BUNNY_COLORS[0]} mood="happy" anim="wave" size={190} />
        <Btn size="big" onClick={() => { enableAudio(); onStart() }}><Icon n="play" size={28} /> מַתְחִילוֹת</Btn>
      </div>
    </Screen>
  )
}

export function ProfilePick({ onPick }: { onPick: () => void }) {
  const { db, select } = useGame()
  useEffect(() => { const t = setTimeout(() => sayHe('מִי מְשַׂחֶקֶת עַכְשָׁו?'), 300); return () => clearTimeout(t) }, [])
  return (
    <Screen>
      <div className="col center grow enter">
        <h2 className="he-title" style={{ fontSize: 38, margin: 0 }}>מִי מְשַׂחֶקֶת עַכְשָׁו?</h2>
        <div className="profiles">
          {PROFILES.map(({ id, he }, i) => {
            const pr = db.profiles[id]
            return (
              <button key={id} className={`sheet profile-card ${i ? 'tilt-r' : 'tilt-l'}`} onClick={() => { sfx('tap'); enableAudio(); select(id as ProfileId); onPick() }}>
                {pr?.adopted ? <Bunny color={pr.bunny.color} worn={pr.bunny.worn} mood="happy" size={110} /> : <div className="profile-empty"><Icon n="heart" size={46} /></div>}
                <span className="he-title" style={{ fontSize: 34 }}>{he}</span>
                {pr?.adopted && <span className="muted" style={{ fontSize: 16 }}>{pr.bunny.name}</span>}
              </button>
            )
          })}
        </div>
      </div>
    </Screen>
  )
}

export function Adopt({ onDone }: { onDone: () => void }) {
  const { mut, p } = useGame()
  const pid = p?.id
  const [color, setColor] = useState(BUNNY_COLORS[0])
  const [name, setName] = useState(BUNNY_NAMES[0])
  useEffect(() => { const t = setTimeout(() => sayHe('זוֹ הָאַרְנָבוֹנֶת שֶׁלָּךְ! הִיא תִּלְמַד אִתָּךְ אַנְגְּלִית. בַּחֲרִי לָהּ צֶבַע וְשֵׁם.'), 400); return () => clearTimeout(t) }, [])
  return (
    <Screen>
      <TopBar title="הָאַרְנָבוֹנֶת שֶׁלִּי" />
      <div className="col grow enter" style={{ alignItems: 'center' }}>
        <Bunny color={color} mood="excited" anim="hop" size={170} />
        <div className="sheet col" style={{ width: '100%' }}>
          <He>אֵיזֶה צֶבַע?</He>
          <div className="row" style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
            {BUNNY_COLORS.map((c) => <button key={c} aria-label={c} className={`swatch ${c === color ? 'on' : ''}`} style={{ background: c }} onClick={() => { sfx('pop'); setColor(c) }} />)}
          </div>
          <He>אֵיזֶה שֵׁם?</He>
          <div className="row" style={{ flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
            {BUNNY_NAMES.map((n) => <button key={n} className={`name-chip ${n === name ? 'on' : ''}`} onClick={() => { sfx('tap'); setName(n); sayHe(n) }}>{n}</button>)}
          </div>
        </div>
        <Btn size="big" tone="sage" onClick={() => { if (pid) welcomeNext = { id: pid, name }; mut((p) => { p.adopted = true; p.bunny.color = color; p.bunny.name = name }); confetti(); onDone() }}>
          <Icon n="heart" size={26} /> זוֹ הִיא!
        </Btn>
      </div>
    </Screen>
  )
}

let greeted: string | null = null // greet once per launch per girl
/** Set by Adopt: the hub greets a just-adopted bunny with her adoption line (one complete welcome, then it clears). */
let welcomeNext: { id: string; name: string } | null = null
export function Hub({ onPath, onHome, onSettings, onSwitch }: { onPath: () => void; onHome: () => void; onSettings: () => void; onSwitch: () => void }) {
  const { p, db } = useGame()
  const pr = p!
  const next = PATH[nextLessonIndex(pr)]
  const done = dailyDone(pr), st = streak(pr), lv = bunnyLevel(pr.xp)
  const team = (db.team.done.coral ?? 0) + (db.team.done.shanel ?? 0)
  useEffect(() => {
    if (greeted === pr.id) return
    // marked only when the greeting really starts: a quick remount (or React's dev double-run) must not swallow it
    const t = setTimeout(() => {
      greeted = pr.id
      const fresh = welcomeNext?.id === pr.id ? welcomeNext.name : null
      welcomeNext = null
      void sayHe(fresh ? adoptGreeting(fresh) : hubGreeting(pr.bunny.name, done))
    }, 500)
    return () => clearTimeout(t)
  }, [pr.id]) // eslint-disable-line
  return (
    <Screen className="hub">
      <header className="topbar">
        <IconBtn n="back" label="הַחְלָפַת יַלְדָּה" onClick={onSwitch} />
        <span className="chip" title="רֶצֶף יָמִים"><Star size={22} /> {st}</span>
        <span className="chip"><Coin /> {pr.coins}</span>
        <span className="grow" />
        <ParentGate onOpen={onSettings} />
      </header>
      <div className="hub-stage">
        <Bunny color={pr.bunny.color} worn={pr.bunny.worn} mood={done ? 'proud' : 'happy'} anim="idle" size={180} onTap={() => sayHe(done ? 'אֲנִי כָּל כָּךְ גֵּאָה בָּךְ!' : 'בּוֹאִי נִלְמַד מַשֶּׁהוּ חָדָשׁ!')} />
        <div className="hub-level">
          <span className="he-title" style={{ fontSize: 22 }}>{pr.bunny.name} · שָׁלָב {lv.level}</span>
          <Bar v={(lv.into / lv.need) * 100} />
        </div>
      </div>
      <div className="col enter">
        <button className={`sheet today-card ${done ? 'done' : ''}`} onClick={() => { sfx('tap'); onPath() }}>
          <span className="he-title today-label">{done ? 'סִיַּמְתְּ אֶת הַשִּׁעוּר שֶׁל הַיּוֹם!' : 'הַשִּׁעוּר שֶׁל הַיּוֹם'}</span>
          {next ? <><span className="en today-en">{next.titleEn}</span><span className="muted">{next.titleHe}</span></> : <span className="muted">סִיַּמְתְּ אֶת כָּל הַדֶּרֶךְ!</span>}
          <span className="today-go"><Icon n="map" size={30} /></span>
        </button>
        <Btn size="big" tone="rose" wide onClick={onHome}><Icon n="heart" size={26} /> לְשַׂחֵק עִם {pr.bunny.name}</Btn>
        <div className="sheet tight team">
          <span className="he-title" style={{ fontSize: 20 }}>אֶתְגָּר מְשֻׁתָּף הַשָּׁבוּעַ</span>
          <span className="muted" style={{ fontSize: 15 }}>{Math.min(team, TEAM_GOAL)} מִתּוֹךְ {TEAM_GOAL} שִׁעוּרִים, שְׁתֵּיכֶן יַחַד, וְיֵשׁ מְסִבָּה לָאַרְנָבוֹנוֹת!</span>
          <Bar v={(team / TEAM_GOAL) * 100} />
        </div>
      </div>
    </Screen>
  )
}

export function Settings({ onClose }: { onClose: () => void }) {
  const { db, mutDb } = useGame()
  const s = db.settings
  const set = (k: 'narr' | 'music' | 'sfx', v: number) => mutDb((d) => { d.settings[k] = v })
  const [confirm, setConfirm] = useState<ProfileId | null>(null)
  return (
    <Screen>
      <TopBar title="הַגְדָּרוֹת" onBack={onClose} />
      <div className="col scroll">
        <div className="sheet col">
          {([['narr', 'קוֹל הַקְּרִיאָה'], ['music', 'מוּזִיקָה'], ['sfx', 'צְלִילִים']] as const).map(([k, he]) => (
            <label key={k} className="row"><span className="grow">{he}</span>
              <input type="range" min={0} max={1} step={0.1} value={s[k]} onChange={(e) => set(k, +e.target.value)} style={{ width: 160 }} /></label>
          ))}
          <label className="row"><span className="grow">שָׁלָב "תַּגִּידִי בְּקוֹל" (מִיקְרוֹפוֹן)</span>
            <input type="checkbox" checked={s.mic} onChange={(e) => mutDb((d) => { d.settings.mic = e.target.checked; d.settings.micChosen = true })} style={{ width: 26, height: 26 }} /></label>
        </div>
        <div className="sheet col">
          <span className="he-title" style={{ fontSize: 22 }}>לְהַתְחִיל מֵחָדָשׁ</span>
          {PROFILES.map(({ id, he }) => db.profiles[id] && (confirm === id
            ? <div key={id} className="row"><span className="grow">לִמְחֹק אֶת כָּל הַהִתְקַדְּמוּת שֶׁל {he}?</span><Btn size="small" tone="rose" onClick={() => { mutDb((d) => { delete d.profiles[id]; if (d.current === id) d.current = null }); setConfirm(null) }}>כֵּן</Btn><Btn size="small" tone="paper" onClick={() => setConfirm(null)}>לֹא</Btn></div>
            : <Btn key={id} size="small" tone="paper" onClick={() => setConfirm(id)}>{he}: לְהַתְחִיל מֵחָדָשׁ</Btn>))}
        </div>
      </div>
    </Screen>
  )
}
