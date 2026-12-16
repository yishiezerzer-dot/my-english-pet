import { useEffect, useRef, useState } from 'react'
import { LETTERS, WORDS, type ProfileId } from './data'
import { buildableWords, introduce, level, lvl, masteredLetters, masteredWords, nextLetter, newProfile, skillAcc, weakSkills, type DB, type Profile } from './engine'
import { recordedPhonemes, sfx, voiceStatus } from './audio'
import { useGame } from './store'

const NAMES: Record<ProfileId, string> = { coral: 'קורל', shanel: 'שאנל' }
const dot = (l: ReturnType<typeof level>) => <i className={`ld ${l}`} title={l} />
const fmt = (s: number) => (s >= 3600 ? `${Math.floor(s / 3600)} שע׳ ${Math.floor((s % 3600) / 60)} דק׳` : `${Math.round(s / 60)} דק׳`)
const last7 = () => Array.from({ length: 7 }, (_, i) => new Date(Date.now() - (6 - i) * 864e5).toLocaleDateString('en-CA'))

function describe(k: string) {
  const [m, x] = k.split(':'), [a, b] = (x || '').split('>')
  const l = (s?: string) => (s && s.length === 1 ? s.toUpperCase() : s)
  switch (m) {
    case 'name': return `שם האות ${l(a)}`
    case 'sound': return `צליל האות ${l(a)}`
    case 'vis': return `זיהוי חזותי של ${l(a)}`
    case 'case': return `התאמת אות גדולה/קטנה ${l(a)}`
    case 'first': return `צליל ראשון ${l(a)}`
    case 'word': return `בניית המילה ${a}`
    case 'vocab': return `אוצר מילים: ${x?.split('>')[0]}`
    case 'cloth': return `בגדים: ${a}`
    case 'phrase': return `ביטוי: ${a}`
    case 'abc': return `סדר האלף-בית: ${l(a)}`
    default: return k
  }
}

export function Dashboard({ onClose }: { onClose: () => void }) {
  const { db, mutDb, replaceAll, p: cur } = useGame()
  const [id, setId] = useState<ProfileId>(cur?.id ?? 'coral')
  const [rec, setRec] = useState<string[]>([])
  const [vs] = useState(voiceStatus())
  const fileRef = useRef<HTMLInputElement>(null)
  const pr: Profile | undefined = db.profiles[id]
  useEffect(() => { recordedPhonemes().then(setRec) }, [])
  const setCfg = (patch: Partial<Profile['cfg']>) => mutDb((d) => { const x = d.profiles[id]; if (x) Object.assign(x.cfg, patch) })
  const setSet = (patch: Partial<DB['settings']>) => mutDb((d) => Object.assign(d.settings, patch))

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(db, null, 1)], { type: 'application/json' }), a = document.createElement('a')
    a.href = URL.createObjectURL(blob); a.download = `my-english-pet-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(a.href)
  }
  const importJSON = async (f?: File) => {
    if (!f) return
    try { const d = JSON.parse(await f.text()) as DB; if (d.v !== 1 || !d.profiles) throw new Error('bad'); for (const k of Object.keys(d.profiles) as ProfileId[]) d.profiles[k] = { ...newProfile(k), ...d.profiles[k]! }; replaceAll(d); alert('הנתונים שוחזרו בהצלחה') } catch { alert('הקובץ אינו תקין') }
  }

  return (
    <div className="dash" dir="rtl">
      <div className="dash-top">
        <button className="btn round" onClick={() => { sfx('tap'); onClose() }} aria-label="close">✕</button>
        <h1>לוח הורים / אחות גדולה</h1>
        <div className="tabs">{(['coral', 'shanel'] as ProfileId[]).map((k) => <button key={k} className={id === k ? 'on' : ''} onClick={() => setId(k)}>{NAMES[k]}</button>)}</div>
      </div>
      <div className="dash-body">
        <section className="card warn-card">
          <h2>סטטוס שמע</h2>
          <p>קול עברי בדפדפן: <b>{vs.he ? 'קיים ✓' : 'לא נמצא ✗ – יוצגו כתוביות בלבד'}</b> · קול אנגלי: <b>{vs.en ? 'קיים ✓' : 'לא נמצא ✗'}</b></p>
          <p>הקלטות צלילי אותיות אמיתיות (public/audio/phonemes/x.mp3): <b>{rec.length}/26</b>{rec.length < 26 && ' – חסרות הקלטות. כרגע משתמשים בהגייה מסונתזת (קירוב בלבד, עלולה להוסיף תנועה אחרי עיצורים).'}</p>
        </section>
        {!pr ? <section className="card"><p>עדיין לא נוצר פרופיל ל{NAMES[id]}.</p></section> : <Child p={pr} setCfg={setCfg} id={id} mutDb={mutDb} />}
        <section className="card">
          <h2>שמע</h2>
          <label>קריינות <input type="range" min={0} max={1} step={0.05} value={db.settings.narr} onChange={(e) => setSet({ narr: +e.target.value })} /></label>
          <label>מוזיקה <input type="range" min={0} max={1} step={0.05} value={db.settings.music} onChange={(e) => setSet({ music: +e.target.value })} /></label>
          <label>אפקטים <input type="range" min={0} max={1} step={0.05} value={db.settings.sfx} onChange={(e) => setSet({ sfx: +e.target.value })} /></label>
          <label className="chk"><input type="checkbox" checked={db.settings.slow} onChange={(e) => setSet({ slow: e.target.checked })} /> הגייה אנגלית איטית תמיד</label>
        </section>
        <section className="card">
          <h2>גיבוי ושחזור</h2>
          <p>הנתונים נשמרים רק במכשיר הזה (localStorage). אין שליחה לשום שרת.</p>
          <button className="btn pill" onClick={exportJSON}>ייצוא קובץ התקדמות</button>{' '}
          <button className="btn pill" onClick={() => fileRef.current?.click()}>שחזור מקובץ</button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => importJSON(e.target.files?.[0])} />
        </section>
      </div>
    </div>
  )
}

function Child({ p, setCfg, id, mutDb }: { p: Profile; setCfg: (c: Partial<Profile['cfg']>) => void; id: ProfileId; mutDb: (fn: (d: DB) => void) => void }) {
  const days = last7(), week = days.map((d) => p.daily[d] || { sec: 0, ok: 0, miss: 0 })
  const max = Math.max(60, ...week.map((w) => w.sec))
  const ml = masteredLetters(p), mw = masteredWords(p)
  const weak = weakSkills(p).slice(0, 6)
  const conf = Object.entries(p.confusions).sort((a, b) => b[1] - a[1]).slice(0, 6)
  const hardSounds = p.introduced.filter((l) => skillAcc(p.skills[`sound:${l}`]) < 0.6 && (p.skills[`sound:${l}`]?.ok ?? 0) + (p.skills[`sound:${l}`]?.miss ?? 0) >= 2)
  const nameOnly = p.introduced.filter((l) => lvl(p, `name:${l}`) === 'mastered' && lvl(p, `sound:${l}`) !== 'mastered')
  const read = Object.entries(p.skills).filter(([k]) => k.startsWith('word:'))
  const readAcc = read.length ? Math.round((read.reduce((a, [, s]) => a + s.ok, 0) / Math.max(1, read.reduce((a, [, s]) => a + s.ok + s.miss, 0))) * 100) : 0
  const vocabSeen = Object.keys(p.skills).filter((k) => /^(vocab|cloth|phrase):/.test(k) && p.skills[k].ok > 0).length
  const tot = Object.values(p.daily).reduce((a, d) => a + d.sec, 0)
  const rec: string[] = []
  if (!p.introduced.length) rec.push('להתחיל בהרפתקה היומית ⭐ – היא תלמד את שתי האותיות הראשונות.')
  weak.slice(0, 3).forEach((w) => rec.push(`תרגול נוסף: ${describe(w.k)} (טעויות חוזרות)`))
  if (nameOnly.length) rec.push(`האותיות ${nameOnly.map((l) => l.toUpperCase()).join(', ')}: השם נלמד, הצליל עדיין לא. מומלץ: פיצוץ בועות וחיפוש אוצר.`)
  if (p.introduced.length >= 3 && !mw.length) rec.push('לנסות "בונים מילים" כדי לחבר צלילים למילים.')
  if (!rec.length) rec.push('להמשיך בהרפתקה היומית; המשחק יבחר חומר לחזרה אוטומטית.')
  const nl = nextLetter(p)
  return (
    <>
      <section className="card grid2">
        <div><h2>זמן למידה</h2><p>היום: <b>{fmt(p.daily[days[6]]?.sec || 0)}</b> · השבוע: <b>{fmt(week.reduce((a, w) => a + w.sec, 0))}</b> · סה״כ: <b>{fmt(tot)}</b></p>
          <div className="bars">{week.map((w, i) => <div key={i} className="bar"><div style={{ height: `${(w.sec / max) * 100}%` }} /><small>{days[i].slice(8)}</small><em>{w.ok + w.miss ? Math.round((w.ok / (w.ok + w.miss)) * 100) + '%' : ''}</em></div>)}</div>
          <small>עמודה = דקות ביום · מתחת: אחוז הצלחה</small></div>
        <div><h2>סיכום</h2><ul>
          <li>אותיות שהוצגו: <b>{p.introduced.length}</b>/26</li><li>אותיות שנלמדו היטב (שם + צליל): <b>{ml.length}</b></li>
          <li>מילים שנלמדו היטב: <b>{mw.length}</b> (זמינות לבנייה: {buildableWords(p).length}/{WORDS.length})</li>
          <li>דיוק קריאה/בנייה: <b>{readAcc}%</b></li><li>פריטי אוצר מילים שנענו נכון: <b>{vocabSeen}</b></li></ul></div>
      </section>
      <section className="card">
        <h2>אותיות: זיהוי · שם · צליל · גדולה/קטנה</h2>
        {!p.introduced.length ? <p>טרם הוצגו אותיות.</p> : <table className="lt"><thead><tr><th>אות</th><th>ראייה</th><th>שם</th><th>צליל</th><th>גד׳/קט׳</th></tr></thead><tbody>
          {p.introduced.map((l) => <tr key={l}><td className="en" dir="ltr"><b>{l.toUpperCase()} {l}</b></td><td>{dot(level(p.skills[`vis:${l}`]))}</td><td>{dot(level(p.skills[`name:${l}`]))}</td><td>{dot(level(p.skills[`sound:${l}`]))}</td><td>{dot(level(p.skills[`case:${l}`]))}</td></tr>)}</tbody></table>}
        <p className="legend"><i className="ld new" /> חדש <i className="ld learning" /> בלמידה <i className="ld mastered" /> נלמד היטב (דורש הצלחות חוזרות, כמה משחקים וכמה ימים)</p>
      </section>
      <section className="card grid2">
        <div><h2>אותיות שמתבלבלות</h2>{conf.length ? <ul>{conf.map(([k, n]) => <li key={k}>{describe(k.split('>')[0])} ← נבחר/הוחלף ב־<b className="en" dir="ltr">{k.split('>')[1]}</b> ({n}×)</li>)}</ul> : <p>אין עדיין.</p>}
          <h2>צלילים קשים</h2>{hardSounds.length ? <p className="en" dir="ltr">{hardSounds.map((l) => l.toUpperCase()).join('  ')}</p> : <p>אין עדיין.</p>}</div>
        <div><h2>מיומנויות שדורשות תרגול</h2>{weak.length ? <ul>{weak.map((w) => <li key={w.k}>{describe(w.k)} – {Math.round(skillAcc(w.s) * 100)}%</li>)}</ul> : <p>אין עדיין.</p>}
          <h2>המלצות להמשך</h2><ul>{rec.map((r, i) => <li key={i}>{r}</li>)}</ul></div>
      </section>
      <section className="card">
        <h2>הגדרות עבור {NAMES[id]}</h2>
        <label>אורך מפגש <select value={p.cfg.sessionMin} onChange={(e) => setCfg({ sessionMin: +e.target.value as 5 | 10 | 15 })}><option value={5}>5 דקות</option><option value={10}>10 דקות</option><option value={15}>15 דקות</option></select></label>
        <label>סיבובים בכל משחק <select value={p.cfg.rounds} onChange={(e) => setCfg({ rounds: +e.target.value })}>{[3, 4, 5, 6, 8].map((n) => <option key={n}>{n}</option>)}</select></label>
        <label>רמת קושי <select value={p.cfg.difficulty} onChange={(e) => setCfg({ difficulty: e.target.value as Profile['cfg']['difficulty'] })}><option value="easy">קל (פחות בחירות)</option><option value="normal">רגיל</option><option value="hard">קשה (אותיות דומות)</option></select></label>
        <label>אותיות חדשות ביום <select value={p.cfg.maxNew} onChange={(e) => setCfg({ maxNew: +e.target.value })}>{[1, 2, 3].map((n) => <option key={n}>{n}</option>)}</select></label>
        <label className="chk"><input type="checkbox" checked={p.cfg.hints} onChange={(e) => setCfg({ hints: e.target.checked })} /> רמזים חזותיים (הדגשה ויד מצביעה)</label>
        {nl && <p><button className="btn pill" onClick={() => mutDb((d) => { const x = d.profiles[id]; if (x) introduce(x, nl) })}>הצג עכשיו את האות הבאה: <b className="en" dir="ltr">{nl.toUpperCase()}</b></button> <small>(רצף פוניקה: s a t p i n c k e h r m d g o u l f b …)</small></p>}
      </section>
      <section className="card"><h2>מילים שנלמדו</h2><p className="en" dir="ltr">{mw.length ? mw.map((w) => w.w).join(' · ') : '—'}</p><small>{LETTERS.a && ''}</small></section>
    </>
  )
}
