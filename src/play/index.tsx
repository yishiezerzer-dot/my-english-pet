// Free play with the bunny: her home (rooms + care in English), wardrobe, shop, games corner and the team party.
import { useState, type CSSProperties, type ReactNode } from 'react'
import { useGame } from '../state'
import { Pic } from '../art/Pic'
import { CoinChip, He, Icon, IconBtn } from '../kit'
import { sayEn, sfx, stopSpeaking } from '../audio'
import { ITEMS, itemById } from '../content'
import { TEAM_GOAL, bunnyLevel, dailyDone } from '../model'
import { NeedMeters, type NeedKey } from './common'
import { Bath, Garden, Kitchen, Living } from './care'
import { GAMES, GameRunner, type GameId } from './games'
import { Balloon, PIcon, type PlayIconName } from './icons'
import { ROOM_EN, type Room } from './lines'
import { Party } from './party'
import { Shop } from './shop'
import { Wardrobe } from './wardrobe'
import { ItemArt, Scene, placedSpots } from './world'
import './play.css'

type View = 'home' | 'wardrobe' | 'shop' | 'games' | 'party' | { game: GameId }
const ROOMS: Room[] = ['living', 'kitchen', 'bath', 'garden']
const NEED_ROOM: Record<NeedKey, Room> = { hunger: 'kitchen', fun: 'living', clean: 'bath', energy: 'living' }

export function BunnyHome({ onBack, onPath }: { onBack: () => void; onPath: () => void }) {
  const { p, db } = useGame()
  const [view, setView] = useState<View>('home')
  const [room, setRoom] = useState<Room>('living')
  const [visit, setVisit] = useState(0) // remounts the room activity (a fresh request) on every visit
  const [night, setNight] = useState(false)
  const [decor, setDecor] = useState(false)
  const pr = p!
  const go = (v: View) => { stopSpeaking(); setDecor(false); setView(v) }
  const enter = (r: Room) => { stopSpeaking(); sfx('whoosh'); setDecor(false); setNight(false); setRoom(r); setVisit((v) => v + 1) }
  const teamDone = (db.team.done.coral ?? 0) + (db.team.done.shanel ?? 0) >= TEAM_GOAL
  const partyReady = teamDone && !db.team.claimed

  if (view === 'wardrobe') return <Frame><Wardrobe onBack={() => go('home')} onShop={() => go('shop')} /></Frame>
  if (view === 'shop') return <Frame><Shop onBack={() => go('home')} onDecorate={() => { go('home'); setDecor(true) }} /></Frame>
  if (view === 'games') return <Frame><GamesMenu onBack={() => go('home')} onPlay={(id) => go({ game: id })} /></Frame>
  if (view === 'party') return <Frame><Party onDone={() => go('home')} /></Frame>
  if (typeof view === 'object') return <Frame><GameRunner id={view.game} onExit={() => go('games')} /></Frame>

  const lv = bunnyLevel(pr.xp)
  const ownsHome = ITEMS.some((i) => i.cat === 'home' && (pr.inv[i.id] ?? 0) > 0)
  return (
    <Frame>
      <header className="topbar">
        <IconBtn n="back" label="חֲזָרָה" onClick={() => { stopSpeaking(); onBack() }} />
        <div className="title fp-title"><span>{pr.bunny.name}</span><span className="fp-level">שָׁלָב {lv.level}</span></div>
        <CoinChip />
      </header>
      <NeedMeters needs={pr.needs} onTap={(k) => enter(NEED_ROOM[k])} />
      <div className={`fp-scene ${decor ? 'decor' : ''}`}>
        <Scene room={room} night={night}>
          <Placed room={room} decor={decor} />
          {!decor && (room === 'kitchen' ? <Kitchen key={visit} />
            : room === 'bath' ? <Bath key={visit} />
              : room === 'garden' ? <Garden key={visit} />
                : <Living key={visit} night={night} setNight={setNight} />)}
        </Scene>
      </div>
      <nav className={`fp-rooms ${ownsHome ? 'five' : ''}`}>
        {ROOMS.map((r) => (
          <button key={r} className={`fp-room ${room === r ? 'on' : ''}`} onClick={() => enter(r)}>
            <PIcon n={r} size={30} /><span className="en">{ROOM_EN[r].t}</span>
          </button>
        ))}
        {ownsHome && (
          <button className={`fp-room fp-decor ${decor ? 'on' : ''}`} onClick={() => { sfx('tap'); stopSpeaking(); if (decor) setVisit((v) => v + 1); setDecor(!decor) }}>
            {decor ? <Icon n="check" size={30} /> : <PIcon n="decor" size={30} />}<span>{decor ? 'סִיַּמְתִּי' : 'לְסַדֵּר'}</span>
          </button>
        )}
      </nav>
      <nav className="fp-dock">
        {partyReady && <button className="fp-dock-btn party" onClick={() => { sfx('sparkle'); go('party') }}><PIcon n="party" size={34} /><span>מְסִבָּה!</span></button>}
        <DockBtn icon="wardrobe" he="בְּגָדִים" onClick={() => go('wardrobe')} />
        <DockBtn icon="shop" he="חֲנוּת" onClick={() => go('shop')} />
        <DockBtn icon="games" he="מִשְׂחָקִים" onClick={() => go('games')} />
        {!dailyDone(pr) && <button className="fp-dock-btn lesson" onClick={() => { sfx('tap'); stopSpeaking(); onPath() }}><Icon n="map" size={30} /><span>לַשִּׁעוּר</span></button>}
      </nav>
    </Frame>
  )
}

function Frame({ children }: { children: ReactNode }) { return <main className="paper fp-screen">{children}</main> }
function DockBtn({ icon, he, onClick }: { icon: PlayIconName; he: string; onClick: () => void }) {
  return <button className="fp-dock-btn" onClick={() => { sfx('tap'); onClick() }}><PIcon n={icon} size={34} /><span>{he}</span></button>
}

/** Home items standing in this room (each item has its own spot, from placedSpots). Saved as 'room:itemId'.
 *  Decorate mode: ghost spots for owned items not in this room (tap = put it here; it moves from any other room), tap a placed item to take it away. */
function Placed({ room, decor }: { room: Room; decor: boolean }) {
  const { p, mut } = useGame()
  const placed = new Set(p!.home.placed.filter((s) => s.startsWith(room + ':')).map((s) => s.split(':')[1]))
  const owned = (id: string) => (p!.inv[id] ?? 0) > 0
  const put = (id: string) => { sfx('sparkle'); sayEn(itemById(id)!.en); mut((pr) => { pr.home.placed = [...pr.home.placed.filter((s) => s.split(':')[1] !== id), `${room}:${id}`] }) }
  const take = (id: string) => { sfx('whoosh'); mut((pr) => { pr.home.placed = pr.home.placed.filter((s) => s !== `${room}:${id}`) }) }
  return <>
    {placedSpots(room).filter((s) => owned(s.id) && (placed.has(s.id) || decor)).map((s) => {
      const style = { left: `${s.x}%`, top: `${s.y}%`, ['--s' as string]: s.scale ?? 1 } as CSSProperties
      const here = placed.has(s.id)
      return <button key={s.id} className={`fp-placed ${here ? '' : 'ghost'} ${decor ? 'edit' : ''}`} style={style} disabled={!decor} aria-label={s.id}
        onClick={() => (here ? take(s.id) : put(s.id))}>
        <ItemArt id={s.id} size={80} />{decor && <span className={`fp-x ${here ? '' : 'add'}`}>{here ? <Icon n="close" size={16} /> : '+'}</span>}
      </button>
    })}
    {decor && <div className="fp-decor-tip"><He>לַחֲצִי עַל פְּרִיט שָׁקוּף כְּדֵי לָשִׂים אוֹתוֹ כָּאן, וְעַל פְּרִיט בַּחֶדֶר כְּדֵי לְהוֹרִיד אוֹתוֹ</He></div>}
  </>
}

function GamesMenu({ onBack, onPlay }: { onBack: () => void; onPlay: (id: GameId) => void }) {
  const art = (id: GameId) => {
    switch (id) {
      case 'feed': return <Pic id="carrot" size={64} />
      case 'hop': return <span className="fp-abc en">Aa Bb</span>
      case 'says': return <Pic id="dance" size={64} />
      case 'balloons': return <span className="row" style={{ gap: 0 }}><Balloon color="#d9534a" size={30} /><Balloon color="#4a7fc4" label="3" size={36} /><Balloon color="#f1c24a" size={30} /></span>
      case 'memory': return <span className="fp-mini-cards"><i className="en">cat</i><i><Pic id="cat" size={34} /></i></span>
    }
  }
  return (
    <div className="fp-panel">
      <header className="topbar">
        <IconBtn n="back" label="חֲזָרָה" onClick={onBack} />
        <div className="title">פִּנַּת הַמִּשְׂחָקִים</div>
        <CoinChip />
      </header>
      <div className="fp-games scroll enter">
        {GAMES.map((g, i) => (
          <button key={g.id} className={`sheet fp-game-card ${i % 2 ? 'tilt-r' : 'tilt-l'}`} onClick={() => { sfx('tap'); onPlay(g.id) }}>
            <span className="fp-game-art">{art(g.id)}</span>
            <span className="col grow" style={{ gap: 2, alignItems: 'flex-start' }}>
              <span className="he-title fp-game-he">{g.he}</span>
              <span className="en fp-game-en">{g.en}</span>
            </span>
            <span className="fp-game-go"><Icon n="play" size={24} /></span>
          </button>
        ))}
      </div>
    </div>
  )
}
