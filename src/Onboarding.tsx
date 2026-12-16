import { useEffect, useState, type JSX } from 'react'
import { PET_NAMES, PETS, WALLS, itemById, type PetKind, type ProfileId } from './data'
import { PetSVG } from './PetSVG'
import { RoomBG } from './Rooms'
import { audioEnabled, confetti, enableAudio, sayEn, sayHe, sfx, voiceStatus } from './audio'
import { useGame } from './store'
import { Icon, ItemArt } from './ui'

export function Splash({ onStart }: { onStart: () => void }) {
  const [vs, setVs] = useState(voiceStatus())
  useEffect(() => { const h = () => setVs(voiceStatus()); window.speechSynthesis?.addEventListener?.('voiceschanged', h); return () => window.speechSynthesis?.removeEventListener?.('voiceschanged', h) }, [])
  return (
    <div className="splash" onClick={() => { enableAudio(); sfx('good'); onStart() }} role="button" tabIndex={0} aria-label="start">
      <div className="splash-title en" dir="ltr">My English Pet</div>
      <div className="splash-pets">{(['kitten', 'puppy', 'bunny', 'panda'] as PetKind[]).map((k, i) => <PetSVG key={k} kind={k} color={PETS.find((x) => x.kind === k)!.colors[i % 3]} anim="idle" className="pet-splash" style={{ animationDelay: `${i * 0.3}s` }} />)}</div>
      <button className="btn go pulse-big" aria-label="play"><svg viewBox="0 0 24 24" width="64" height="64"><path d="M7 4l14 8-14 8z" fill="currentColor" /></svg></button>
      <div className="splash-sound"><Icon n="speaker" size={28} /></div>
      {!vs.he && <div className="voice-note">🔇 אין קול עברי בדפדפן – יופיעו כתוביות. מומלץ Chrome או Edge עם קול עברי.</div>}
    </div>
  )
}

const AVATARS: Record<ProfileId, { he: string; bg: string; svg: JSX.Element }> = {
  coral: { he: 'קורל', bg: 'linear-gradient(160deg,#ffd1ec,#ff9ecb)', svg: <svg viewBox="0 0 100 100"><g fill="#ff6fa8">{[0, 60, 120, 180, 240, 300].map((r) => <ellipse key={r} cx="50" cy="22" rx="14" ry="20" transform={`rotate(${r} 50 50)`} />)}</g><circle cx="50" cy="50" r="26" fill="#ffe3b8" /><circle cx="42" cy="47" r="3.5" fill="#333" /><circle cx="58" cy="47" r="3.5" fill="#333" /><path d="M41 58q9 9 18 0" stroke="#333" strokeWidth="3" fill="none" strokeLinecap="round" /></svg> },
  shanel: { he: 'שאנל', bg: 'linear-gradient(160deg,#cfe4ff,#9ec6ff)', svg: <svg viewBox="0 0 100 100"><path d="M50 8l11 24 26 3-19 18 5 26-23-13-23 13 5-26L13 35l26-3z" fill="#ffd23f" stroke="#f0a500" strokeWidth="3" strokeLinejoin="round" /><circle cx="42" cy="48" r="3.5" fill="#333" /><circle cx="58" cy="48" r="3.5" fill="#333" /><path d="M42 58q8 8 16 0" stroke="#333" strokeWidth="3" fill="none" strokeLinecap="round" /><ellipse cx="36" cy="55" rx="4" ry="2.5" fill="#ff9ecb" /><ellipse cx="64" cy="55" rx="4" ry="2.5" fill="#ff9ecb" /></svg> },
}

export function ProfilePick({ onPick }: { onPick: () => void }) {
  const { db, select } = useGame()
  useEffect(() => { const t = setTimeout(() => sayHe('בחרי את התמונה שלך.'), 500); return () => clearTimeout(t) }, [])
  return (
    <div className="profile-pick">
      {(['coral', 'shanel'] as ProfileId[]).map((id) => {
        const pr = db.profiles[id]
        return (
          <button key={id} className="avatar-card" style={{ background: AVATARS[id].bg }} aria-label={AVATARS[id].he}
            onClick={() => { sfx('good'); sayHe(AVATARS[id].he); select(id); onPick() }}>
            <div className="avatar-img">{AVATARS[id].svg}</div>
            {pr?.adopted ? <PetSVG kind={pr.pet.kind} color={pr.pet.color} worn={pr.worn} className="pet-mini" anim="idle" /> : <span className="egg">🥚</span>}
          </button>
        )
      })}
    </div>
  )
}

type Step = 'pet' | 'color' | 'acc' | 'name' | 'room'
const STEPS: Step[] = ['pet', 'color', 'acc', 'name', 'room']
const SAY: Record<Step, string> = {
  pet: 'בחרי חיה! לחצי על החיה שאת הכי אוהבת.', color: 'עכשיו בחרי צבע.', acc: 'רוצה אביזר? בחרי אחד, או המשיכי.',
  name: 'איך נקרא לחיה שלך? בחרי שם.', room: 'ולסיום, בחרי חדר לחיה.',
}
export function Adopt({ onDone }: { onDone: () => void }) {
  const { mut, p } = useGame()
  const [s, setS] = useState(0)
  const [kind, setKind] = useState<PetKind>('kitten')
  const [color, setColor] = useState(PETS[0].colors[0])
  const [acc, setAcc] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [wall, setWall] = useState('wall-pink')
  const [anim, setAnim] = useState('idle')
  const step = STEPS[s]
  const meta = PETS.find((x) => x.kind === kind)!
  useEffect(() => { const t = setTimeout(() => sayHe(SAY[step]), 450); return () => clearTimeout(t) }, [step])
  const pickKind = (k: PetKind) => { sfx('pop'); setKind(k); const m = PETS.find((x) => x.kind === k)!; setColor(m.colors[0]); setAnim('jump'); setTimeout(() => setAnim('idle'), 700); sayEn(m.en).then(() => sayHe(m.he)) }
  const finish = () => {
    const nm = name || 'לולו'
    mut((pr) => { pr.adopted = true; pr.pet = { kind, color, name: nm }; pr.wall = wall; if (acc) { pr.inv[acc] = 1; pr.worn = [acc] } })
    confetti(); sfx('cheer'); sayHe('וואו! זו החיה החדשה שלך! אני כל כך שמחה.'); setTimeout(onDone, 2600)
  }
  const next = () => { sfx('tap'); if (s === STEPS.length - 1) finish(); else setS(s + 1) }
  return (
    <div className="adopt">
      <div className="adopt-pips">{STEPS.map((x, i) => <i key={x} className={i <= s ? 'on' : ''} />)}</div>
      <div className="adopt-stage">
        <PetSVG kind={kind} color={color} worn={acc ? [acc] : []} anim={anim} className="pet-big" />
        {step === 'name' && <div className="name-badge">{name || '…'}</div>}
      </div>
      <div className="adopt-panel">
        {step === 'pet' && <div className="pet-grid">{PETS.map((x) => <button key={x.kind} className={`pet-card ${kind === x.kind ? 'sel' : ''}`} onClick={() => pickKind(x.kind)} aria-label={x.en}><PetSVG kind={x.kind} color={x.colors[0]} className="pet-chip" /></button>)}</div>}
        {step === 'color' && <div className="swatches">{meta.colors.map((c) => <button key={c} className={`sw ${color === c ? 'sel' : ''}`} style={{ background: c }} onClick={() => { sfx('pop'); setColor(c) }} aria-label="color" />)}</div>}
        {step === 'acc' && <div className="swatches">
          <button className={`sw ${acc === null ? 'sel' : ''}`} onClick={() => setAcc(null)} aria-label="none"><span className="none-x">✕</span></button>
          {['bow', 'partyhat', 'glasses'].map((id) => <button key={id} className={`sw ${acc === id ? 'sel' : ''}`} onClick={() => { sfx('pop'); setAcc(id); sayEn(itemById(id).en) }} aria-label={id}><ItemArt item={itemById(id)} size={56} /></button>)}
        </div>}
        {step === 'name' && <div className="names">
          {PET_NAMES.map((n) => <button key={n} className={`name-chip ${name === n ? 'sel' : ''}`} onClick={() => { sfx('pop'); setName(n); sayHe(n) }}>{n}</button>)}
          <input className="name-input" value={name} maxLength={12} placeholder="✏️" onChange={(e) => setName(e.target.value)} aria-label="name" />
        </div>}
        {step === 'room' && <div className="room-pick">{Object.keys(WALLS).slice(0, 3).map((w) => <button key={w} className={`room-card ${wall === w ? 'sel' : ''}`} onClick={() => { sfx('pop'); setWall(w); sayHe(WALLS[w].he) }} aria-label={w}><RoomBG room="bedroom" wall={w} /></button>)}</div>}
      </div>
      <div className="adopt-nav">
        <button className="btn round" disabled={s === 0} onClick={() => { sfx('tap'); setS(s - 1) }} aria-label="back"><Icon n="back" /></button>
        <button className="btn speaker" onClick={() => sayHe(SAY[step])} aria-label="repeat"><Icon n="speaker" /></button>
        <button className="btn go" onClick={next} aria-label="next"><Icon n={s === STEPS.length - 1 ? 'check' : 'next'} size={44} /></button>
      </div>
      {!audioEnabled() && p && null}
    </div>
  )
}
