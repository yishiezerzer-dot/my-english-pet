import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ACHIEVEMENTS, ITEMS, LETTERS, ROOMS, itemById, type Item, type RoomId, type ShopCat } from './data'
import { PetSVG, type Mood } from './PetSVG'
import { RoomBG } from './Rooms'
import { audioEnabled, confetti, sayEn, sayHe, sfx, waitMs } from './audio'
import { xpLevel } from './engine'
import { useGame } from './store'
import { DemoHand, Icon, ItemArt, Meter } from './ui'
import { AdventureMenu } from './Play'

const welcomed = new Set<string>(['bedroom'])
const owned = (inv: Record<string, number>, it: Item) => !!it.free || (inv[it.id] || 0) > 0

function ParentGate({ onOpen }: { onOpen: () => void }) {
  const [on, setOn] = useState(false); const t = useRef<number | undefined>(undefined)
  const start = () => { setOn(true); t.current = window.setTimeout(() => { setOn(false); onOpen() }, 2200) }
  const stop = () => { setOn(false); clearTimeout(t.current) }
  return <button className={`btn round gate ${on ? 'holding' : ''}`} aria-label="parents (hold)" onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onContextMenu={(e) => e.preventDefault()}><Icon n="gear" /></button>
}

export function Home({ onSession, onSolo, onParent, onSwitch }: { onSession: () => void; onSolo: (g: string) => void; onParent: () => void; onSwitch: () => void }) {
  const { p, mut, earn, answer } = useGame()
  const [room, setRoom] = useState<RoomId>('bedroom')
  const [anim, setAnim] = useState('idle'); const [mood, setMood] = useState<Mood>('happy')
  const [bubble, setBubble] = useState<ReactNode>(null)
  const [sleeping, setSleeping] = useState(false)
  const [panel, setPanel] = useState<'none' | 'shop' | 'wardrobe' | 'decor'>('none')
  const [tab, setTab] = useState<ShopCat>('toy')
  const [sel, setSel] = useState<string | null>(null)
  const [wish, setWish] = useState<string | null>(null)
  const [hearts, setHearts] = useState<number[]>([])
  const [drag, setDrag] = useState<{ item: Item; x: number; y: number } | null>(null)
  const [confirmRoom, setConfirmRoom] = useState<RoomId | null>(null)
  const [showAch, setShowAch] = useState(false)
  const rub = useRef(0); const busy = useRef(false)
  const petRef = useRef<HTMLDivElement>(null)
  const pet = p!
  const lv = xpLevel(pet.xp)

  const act = useCallback((a: string, m: Mood, ms = 1500) => { setAnim(a); setMood(m); setTimeout(() => { setAnim('idle'); setMood((x) => (x === 'sleep' ? x : 'happy')) }, ms) }, [])
  const bump = (k: 'hunger' | 'fun' | 'clean' | 'energy', v: number) => mut((pr) => { pr.needs[k] = Math.min(100, pr.needs[k] + v); pr.needs.t = Date.now() })
  const say = (n: ReactNode, ms = 2600) => { setBubble(n); setTimeout(() => setBubble(null), ms) }

  // pet occasionally says a word the child already learned
  useEffect(() => {
    const t = setInterval(() => {
      if (sleeping || !audioEnabled() || room === 'adventure' || !pet.introduced.length) return
      const l = pet.introduced[Math.floor(Math.random() * pet.introduced.length)], L = LETTERS[l]
      say(<span className="say-word"><span className="emoji">{L.emoji}</span><b className="en" dir="ltr">{L.word}</b></span>, 3200); sayEn(L.word)
    }, 38000)
    return () => clearInterval(t)
  }, [sleeping, room, pet.introduced.length]) // eslint-disable-line

  // kitchen wish: pet asks, in English, for something the child owns
  useEffect(() => {
    if (room !== 'kitchen' || sleeping) { setWish(null); return }
    const foods = ITEMS.filter((i) => i.cat === 'food' && owned(pet.inv, i))
    const f = foods[Math.floor(Math.random() * foods.length)]
    setWish(f.id); const t = setTimeout(() => sayEn(f.en), welcomed.has('kitchen:now') ? 2300 : 900); welcomed.delete('kitchen:now'); return () => clearTimeout(t)
  }, [room, sleeping]) // eslint-disable-line
  // "welcome to the kitchen" only on the first visit to each room per launch (the home greeting covers the bedroom)
  useEffect(() => {
    if (room === 'adventure' || welcomed.has(room)) return
    welcomed.add(room); if (room === 'kitchen') welcomed.add('kitchen:now')
    const t = setTimeout(() => sayHe(`ברוכה הבאה ל${ROOMS.find((r) => r.id === room)!.he}.`), 300); return () => clearTimeout(t)
  }, [room])

  const poke = () => { if (sleeping || busy.current) return; sfx('pop'); act('jump', 'laugh', 700); setHearts((h) => [...h, Date.now()]); setTimeout(() => setHearts((h) => h.slice(1)), 1200); if (Math.random() < 0.3) bump('fun', 2) }
  const stroke = (e: React.PointerEvent) => {
    if (!(e.buttons || e.pointerType === 'touch') || sleeping) return
    rub.current++
    if (rub.current % 10 === 0) {
      if (room === 'bathroom') { sfx('splash'); bump('clean', 8); act('laugh', 'laugh', 900); setHearts((h) => [...h, Date.now()]); setTimeout(() => setHearts((h) => h.slice(1)), 1200); if (pet.needs.clean >= 92) say('✨🫧✨') }
      else { sfx('sparkle'); bump('fun', 3); act('wave', 'laugh', 900); setHearts((h) => [...h, Date.now()]); setTimeout(() => setHearts((h) => h.slice(1)), 1200) }
    }
  }

  const feed = async (it: Item) => {
    if (busy.current || sleeping) return; busy.current = true
    mut((pr) => { if (!it.free) pr.inv[it.id] = Math.max(0, (pr.inv[it.id] || 1) - 1); pr.needs.hunger = Math.min(100, pr.needs.hunger + (it.boost || 20)); pr.needs.t = Date.now() })
    act('eat', 'eat', 1600); sfx('munch'); sayEn(it.en)
    if (wish === it.id) { earn(3, 4); answer(`vocab:food:${it.en}`, true, 'kitchen'); confetti(); sfx('good'); setWish(null); setTimeout(() => sayHe('בדיוק מה שרציתי! תודה!'), 1500) }
    await waitMs(1700); busy.current = false
  }
  const play = async (it: Item) => {
    if (busy.current || sleeping) return; busy.current = true
    bump('fun', 14); bump('energy', -2); act(Math.random() < 0.5 ? 'dance' : 'jump', 'laugh', 2200); sfx('sparkle'); sayEn(it.en)
    await waitMs(2200); busy.current = false
  }
  const toggleSleep = () => {
    if (!sleeping) { setSleeping(true); setMood('sleep'); setAnim('sleep'); sfx('whoosh'); sayHe('לילה טוב.'); bump('energy', 40) }
    else { setSleeping(false); setMood('wow'); setAnim('stretch'); sfx('sparkle'); sayHe('בוקר טוב!'); setTimeout(() => sayEn('Good morning!'), 1200); setTimeout(() => { setAnim('idle'); setMood('happy') }, 2000) }
  }
  const wear = (it: Item) => {
    mut((pr) => { if (pr.worn.includes(it.id)) pr.worn = pr.worn.filter((x) => x !== it.id); else pr.worn = [...pr.worn.filter((w) => itemById(w).slot !== it.slot), it.id] })
    sfx('sparkle'); act('wave', 'laugh', 1300); sayEn(it.en)
  }
  const buy = (it: Item) => {
    if (owned(pet.inv, it) && it.cat !== 'food') { return }
    if (pet.coins < it.price) { sfx('tap'); say('🪙?'); sayHe('צריך עוד קצת מטבעות. בואי נשחק באנגלית ונרוויח עוד!'); setRoom('adventure'); setPanel('none'); return }
    mut((pr) => { pr.coins -= it.price; pr.inv[it.id] = (pr.inv[it.id] || 0) + 1; if (it.cat === 'cloth') pr.worn = [...pr.worn.filter((w) => itemById(w).slot !== it.slot), it.id]; if (it.kind === 'wall') pr.wall = it.id; if (it.kind && ['rug', 'lamp', 'plant', 'poster', 'books'].includes(it.kind)) pr.placed = [...pr.placed.filter((x) => itemById(x).kind !== it.kind), it.id] })
    sfx('buy'); confetti(); act('dance', 'laugh', 2000); sayHe('קנית! כל הכבוד.'); setTimeout(() => sayEn(it.en), 1300); setSel(null)
  }
  const goRoom = (r: RoomId) => {
    const def = ROOMS.find((x) => x.id === r)!
    if (!pet.unlocked.includes(r)) {
      if (confirmRoom !== r) { setConfirmRoom(r); sfx('tap'); sayHe('החדר הזה נעול. לחצי שוב כדי לפתוח אותו במטבעות.'); return }
      if (pet.coins < def.cost) { sayHe('צריך עוד קצת מטבעות כדי לפתוח.'); return }
      mut((pr) => { pr.coins -= def.cost; pr.unlocked.push(r) }); confetti(); sfx('buy'); sayHe('החדר נפתח!'); setConfirmRoom(null)
    }
    sfx('whoosh'); setRoom(r); setPanel(r === 'clothes' ? 'shop' : r === 'toys' ? 'shop' : 'none'); setTab(r === 'clothes' ? 'cloth' : 'toy'); setSel(null)
  }

  // drag items onto the pet (tap also works)
  const down = (it: Item, onUse: (i: Item) => void) => (e: React.PointerEvent) => {
    const sx = e.clientX, sy = e.clientY; let moved = false
    const mv = (ev: PointerEvent) => { if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 10) moved = true; if (moved) setDrag({ item: it, x: ev.clientX, y: ev.clientY }) }
    const up = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); setDrag(null)
      if (ev.type === 'pointercancel') return
      if (!moved) { onUse(it); return }
      const r = petRef.current?.getBoundingClientRect()
      if (r && ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom) onUse(it)
    }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
  }

  const itemsOf = (cat: ShopCat) => ITEMS.filter((i) => i.cat === cat)
  const tile = (it: Item, onUse: (i: Item) => void, count?: number, active?: boolean) => (
    <button key={it.id} data-cid={it.id} className={`tray-item ${active ? 'on' : ''}`} onPointerDown={down(it, onUse)} aria-label={it.en}>
      <ItemArt item={it} size={52} />{count !== undefined && count > 0 && !it.free && <i className="count">{count}</i>}
    </button>
  )
  const shopTile = (it: Item) => {
    const has = owned(pet.inv, it) && it.cat !== 'food'
    return <button key={it.id} className={`shop-item ${sel === it.id ? 'sel' : ''} ${has ? 'has' : ''}`} onClick={() => { sfx('tap'); setSel(it.id); sayEn(it.en) }} aria-label={it.en}>
      <ItemArt item={it} size={56} />
      {has ? <i className="tick"><Icon n="check" size={18} /></i> : <span className="price"><Icon n="coin" size={18} />{it.price || 0}</span>}
    </button>
  }
  const selItem = sel ? itemById(sel) : null
  const trayFor = () => {
    if (room === 'kitchen') return panel === 'shop'
      ? <><div className="tray-row">{itemsOf('food').filter((i) => !i.free).map(shopTile)}</div></>
      : <div className="tray-row">{itemsOf('food').filter((i) => owned(pet.inv, i)).map((i) => tile(i, feed, pet.inv[i.id]))}</div>
    if (room === 'garden' || room === 'playground') return <div className="tray-row">{itemsOf('toy').filter((i) => owned(pet.inv, i)).map((i) => tile(i, play))}<button className="tray-item" onClick={() => { sfx('sparkle'); act('dance', 'laugh', 3000); bump('fun', 10) }} aria-label="dance"><span className="emoji" style={{ fontSize: 46 }}>💃</span></button></div>
    if (room === 'bedroom') return <div className="tray-row">
      <button className={`tray-item ${sleeping ? 'on' : ''}`} onClick={toggleSleep} aria-label="sleep"><span className="emoji" style={{ fontSize: 46 }}>{sleeping ? '☀️' : '🌙'}</span></button>
      <button className={`tray-item ${panel === 'wardrobe' ? 'on' : ''}`} onClick={() => { sfx('tap'); setPanel(panel === 'wardrobe' ? 'none' : 'wardrobe') }} aria-label="wardrobe"><span className="emoji" style={{ fontSize: 46 }}>👚</span></button>
      <button className={`tray-item ${panel === 'decor' ? 'on' : ''}`} onClick={() => { sfx('tap'); setPanel(panel === 'decor' ? 'none' : 'decor') }} aria-label="decor"><span className="emoji" style={{ fontSize: 46 }}>🖼️</span></button></div>
    if (room === 'bathroom') return <div className="tray-row"><button className="tray-item" onClick={() => { sfx('splash'); bump('clean', 25); act('laugh', 'laugh', 1800); setHearts((h) => [...h, Date.now()]); setTimeout(() => setHearts((h) => h.slice(1)), 1200) }} aria-label="shower"><span className="emoji" style={{ fontSize: 46 }}>🚿</span></button><button className="tray-item" onClick={() => { sfx('splash'); bump('clean', 20); act('wave', 'laugh', 1500) }} aria-label="soap"><span className="emoji" style={{ fontSize: 46 }}>🧼</span></button><button className="tray-item" onClick={() => { sfx('sparkle'); bump('clean', 10); act('jump', 'laugh', 1200) }} aria-label="brush"><span className="emoji" style={{ fontSize: 46 }}>🪥</span></button></div>
    if (room === 'clothes') return <div className="tray-row">{itemsOf('cloth').map(shopTile)}</div>
    if (room === 'toys') return <><div className="tray-tabs"><button className={tab === 'toy' ? 'on' : ''} onClick={() => { setTab('toy'); setSel(null) }}>🧸</button><button className={tab === 'decor' ? 'on' : ''} onClick={() => { setTab('decor'); setSel(null) }}>🖼️</button></div><div className="tray-row">{itemsOf(tab).filter((i) => !i.free).map(shopTile)}</div></>
    return null
  }
  const sub = () => {
    if (panel === 'wardrobe') return <div className="tray-row sub">{itemsOf('cloth').filter((i) => owned(pet.inv, i)).map((i) => tile(i, wear, undefined, pet.worn.includes(i.id)))}{!itemsOf('cloth').some((i) => owned(pet.inv, i)) && <button className="tray-item" onClick={() => goRoom('clothes')}><span className="emoji" style={{ fontSize: 46 }}>🛍️</span></button>}</div>
    if (panel === 'decor') return <div className="tray-row sub">{itemsOf('decor').filter((i) => owned(pet.inv, i)).map((i) => tile(i, (it) => mut((pr) => { if (it.kind === 'wall') pr.wall = it.id; else pr.placed = pr.placed.includes(it.id) ? pr.placed.filter((x) => x !== it.id) : [...pr.placed.filter((x) => itemById(x).kind !== it.kind), it.id]; sfx('pop') }), undefined, pet.wall === i.id || pet.placed.includes(i.id)))}</div>
    return null
  }
  const inShop = (room === 'clothes' || room === 'toys' || (room === 'kitchen' && panel === 'shop'))
  const nearEmpty = pet.coins < 3

  return (
    <div className={`home room-${room} ${sleeping ? 'night' : ''}`}>
      <RoomBG room={room} wall={pet.wall} placed={pet.placed} night={sleeping} tall={window.innerHeight > window.innerWidth} />
      <div className="topbar">
        <button className="btn round avatar-btn" onClick={onSwitch} aria-label="switch"><PetSVG kind={pet.pet.kind} color={pet.pet.color} className="pet-icon" /></button>
        <div className="chip"><Icon n="coin" size={26} /><b>{pet.coins}</b></div>
        <div className="chip"><Icon n="star" size={26} /><b>{pet.stars}</b></div>
        <div className="lvl" title="level"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" className="lvl-bg" /><circle cx="18" cy="18" r="15" className="lvl-fg" strokeDasharray={`${(lv.into / lv.need) * 94} 100`} /></svg><b>{lv.level}</b></div>
        <span className="grow" />
        <button className="btn round" onClick={() => { sfx('tap'); setShowAch(true) }} aria-label="trophies"><Icon n="trophy" /></button>
        <ParentGate onOpen={onParent} />
      </div>
      <div className="needs"><Meter v={pet.needs.hunger} color="#ff9f68" icon="🍎" /><Meter v={pet.needs.fun} color="#ff7eb6" icon="🎾" /><Meter v={pet.needs.clean} color="#6ec1ff" icon="🫧" /><Meter v={pet.needs.energy} color="#b69cff" icon="⚡" /></div>

      {room === 'adventure' ? <AdventureMenu onSession={onSession} onPlay={onSolo} /> : (
        <div className="stage">
          {bubble && <div className="speech">{bubble}</div>}
          {wish && room === 'kitchen' && !sleeping && <div className="speech wish"><span className="emoji">{itemById(wish).emoji}</span></div>}
          <div ref={petRef} className="pet-hit" onPointerMove={stroke}>
            {hearts.map((h) => <span key={h} className="heart">{room === 'bathroom' ? '🫧' : '💖'}</span>)}
            <PetSVG kind={pet.pet.kind} color={pet.pet.color} worn={pet.worn} mood={mood} anim={sleeping ? 'sleep' : anim} className="pet-main" onClick={poke} />
          </div>
          {pet.adopted && pet.pet.name && <div className="pet-name">{pet.pet.name}</div>}
        </div>
      )}

      {room !== 'adventure' && <div className={`tray ${inShop ? 'shop' : ''}`}>
        {room === 'kitchen' && <button className={`tray-item mode ${panel === 'shop' ? 'on' : ''}`} onClick={() => { sfx('tap'); setPanel(panel === 'shop' ? 'none' : 'shop'); setSel(null) }} aria-label="market"><span className="emoji" style={{ fontSize: 40 }}>{panel === 'shop' ? '🍽️' : '🛒'}</span></button>}
        {trayFor()}
        {sub()}
        {selItem && inShop && selItem.cat !== 'decor' || (selItem && selItem.cat === 'decor' && inShop) ? <div className="buy-bar">
          <ItemArt item={selItem!} size={44} />
          {owned(pet.inv, selItem!) && selItem!.cat !== 'food' ? <button className="btn go small" onClick={() => { if (selItem!.cat === 'cloth') wear(selItem!); else sfx('tap') }} aria-label="wear"><Icon n="check" size={32} /></button>
            : <button className="btn buy" onClick={() => buy(selItem!)} aria-label="buy"><Icon n="coin" size={30} /><b>{selItem!.price}</b></button>}
        </div> : null}
      </div>}

      <nav className="nav">
        {ROOMS.map((r) => <button key={r.id} className={`nav-btn ${room === r.id ? 'on' : ''} ${!pet.unlocked.includes(r.id) ? 'locked' : ''}`} onClick={() => goRoom(r.id)} aria-label={r.he} data-cid={'room-' + r.id}>
          <span className="emoji">{r.icon}</span>{!pet.unlocked.includes(r.id) && <span className="lock-badge">{confirmRoom === r.id ? <><Icon n="coin" size={16} />{r.cost}</> : <Icon n="lock" size={16} />}</span>}</button>)}
      </nav>
      {nearEmpty && room !== 'adventure' && !sleeping && <DemoHand target="room-adventure" show={true} />}
      {drag && <div className="ghost" style={{ left: drag.x, top: drag.y }}><ItemArt item={drag.item} size={60} /></div>}
      {showAch && <div className="modal" onClick={() => setShowAch(false)}><div className="modal-card ach-grid">{ACHIEVEMENTS.map((a) => <div key={a.id} className={`ach ${pet.ach.includes(a.id) ? 'got' : ''}`}><span>{a.icon}</span><small>{a.he}</small></div>)}</div></div>}
    </div>
  )
}
