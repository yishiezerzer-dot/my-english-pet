import { useEffect, useState } from 'react'
import { GameProvider, useGame } from './store'
import { Adopt, ProfilePick, Splash } from './Onboarding'
import { Home } from './Home'
import { Session, SoloGame } from './Play'
import { Dashboard } from './Dashboard'
import { CaptionHost, ConfettiHost, ToastHost } from './ui'
import { audioEnabled, sayHe, stopSpeaking } from './audio'

type Route = { n: 'splash' } | { n: 'profile' } | { n: 'adopt' } | { n: 'home' } | { n: 'session' } | { n: 'solo'; g: string } | { n: 'dash' }

let greeted: string | null = null // greet once per launch (per child), not after every game

function Router() {
  const { p, select } = useGame()
  const [r, setR] = useState<Route>({ n: 'splash' })
  const go = (n: Route) => { stopSpeaking(); setR(n) }
  useEffect(() => { if (r.n === 'home' && p && audioEnabled() && greeted !== p.id) { greeted = p.id; const t = setTimeout(() => sayHe(`שלום! אני ${p.pet.name}. בואי נשחק!`), 600); return () => clearTimeout(t) } }, [r.n]) // eslint-disable-line
  switch (r.n) {
    case 'splash': return <Splash onStart={() => go({ n: 'profile' })} />
    case 'profile': return <ProfilePick onPick={() => setTimeout(() => go({ n: 'home' }), 0)} />
    default: break
  }
  if (!p) return <ProfilePick onPick={() => go({ n: 'home' })} />
  if (!p.adopted && r.n !== 'dash') return <Adopt onDone={() => go({ n: 'home' })} />
  switch (r.n) {
    case 'adopt': return <Adopt onDone={() => go({ n: 'home' })} />
    case 'session': return <Session onExit={() => go({ n: 'home' })} />
    case 'solo': return <SoloGame game={r.g} onExit={() => go({ n: 'home' })} />
    case 'dash': return <Dashboard onClose={() => go({ n: 'home' })} />
    default: return <Home onSession={() => go({ n: 'session' })} onSolo={(g) => go({ n: 'solo', g })} onParent={() => go({ n: 'dash' })} onSwitch={() => { select(null); go({ n: 'profile' }) }} />
  }
}

export default function App() {
  return (
    <GameProvider>
      <div className="app"><Router /></div>
      <CaptionHost /><ConfettiHost /><ToastHost />
    </GameProvider>
  )
}
