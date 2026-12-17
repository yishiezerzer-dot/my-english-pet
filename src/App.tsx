import { useEffect, useState } from 'react'
import { GameProvider, useGame } from './state'
import { CaptionHost, PetalHost } from './kit'
import { ArtDefs } from './art/Pic'
import { stopSpeaking } from './audio'
import { Splash, ProfilePick, Adopt, Hub, Settings } from './screens/Start'
import { PathMap, LessonPlayer } from './learn'
import { BunnyHome } from './play'

export type Route = { n: 'splash' } | { n: 'profile' } | { n: 'hub' } | { n: 'map' } | { n: 'lesson'; id: string } | { n: 'home' } | { n: 'settings' }

function Router() {
  const { p, select } = useGame()
  const [r, setR] = useState<Route>({ n: 'splash' })
  const go = (n: Route) => { stopSpeaking(); setR(n); window.scrollTo(0, 0) }
  useEffect(() => { if (r.n !== 'splash' && r.n !== 'profile' && !p) setR({ n: 'profile' }) }, [r.n, p])
  if (r.n === 'splash') return <Splash onStart={() => go({ n: 'profile' })} />
  if (r.n === 'profile' || !p) return <ProfilePick onPick={() => go({ n: 'hub' })} />
  if (!p.adopted) return <Adopt onDone={() => go({ n: 'hub' })} />
  switch (r.n) {
    case 'map': return <PathMap onPlay={(id) => go({ n: 'lesson', id })} onBack={() => go({ n: 'hub' })} />
    case 'lesson': return <LessonPlayer lessonId={r.id} onExit={() => go({ n: 'map' })} onDone={() => go({ n: 'map' })} />
    case 'home': return <BunnyHome onBack={() => go({ n: 'hub' })} onPath={() => go({ n: 'map' })} />
    case 'settings': return <Settings onClose={() => go({ n: 'hub' })} />
    default: return <Hub onPath={() => go({ n: 'map' })} onHome={() => go({ n: 'home' })} onSettings={() => go({ n: 'settings' })} onSwitch={() => { select(null); go({ n: 'profile' }) }} />
  }
}

export default function App() {
  return (
    <GameProvider>
      <ArtDefs />
      <Router />
      <CaptionHost /><PetalHost />
    </GameProvider>
  )
}
