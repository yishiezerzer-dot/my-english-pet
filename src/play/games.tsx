// The games corner: five short mini-games (6-8 rounds each) that teach through play. Reward at the end (GameFrame).
import { useEffect, useMemo, useRef, useState } from 'react'
import { useGame } from '../state'
import { Bunny, type Anim } from '../art/Bunny'
import { Pic } from '../art/Pic'
import { He, Icon, SpeakBtn } from '../kit'
import { firstIntro, sayEn, sayHe, sayLetterName, sfx } from '../audio'
import { COMMANDS, ITEMS, LETTERS, VOCAB, picId } from '../content'
import { lettersMet } from '../model'
import { GameFrame, SayBubble, pickOne, shuffle, wait } from './common'
import { Balloon, GardenCarrot, PIcon } from './icons'
import { FOOD_ASK } from './lines'

export type GameId = 'feed' | 'hop' | 'says' | 'balloons' | 'memory'
export const GAMES: { id: GameId; he: string; en: string }[] = [
  { id: 'feed', he: 'מַאֲכִילוֹת אֶת הָאַרְנָבוֹנָה', en: 'Feed the bunny' },
  { id: 'hop', he: 'קְפִיצוֹת בָּאָלֶף־בֵּית', en: 'Alphabet hop' },
  { id: 'says', he: 'הָאַרְנָבוֹנָה אוֹמֶרֶת', en: 'Bunny says' },
  { id: 'balloons', he: 'בָּלוֹנִים', en: 'Balloons' },
  { id: 'memory', he: 'זִכָּרוֹן מִלִּים', en: 'Word memory' },
]

/** Runs one game; `key` remounts it for "again". */
export function GameRunner({ id, onExit }: { id: GameId; onExit: () => void }) {
  const [n, setN] = useState(0)
  const again = () => setN((x) => x + 1)
  switch (id) {
    case 'feed': return <FeedGame key={n} onExit={onExit} onAgain={again} />
    case 'hop': return <HopGame key={n} onExit={onExit} onAgain={again} />
    case 'says': return <SaysGame key={n} onExit={onExit} onAgain={again} />
    case 'balloons': return <BalloonGame key={n} onExit={onExit} onAgain={again} />
    case 'memory': return <MemoryGame key={n} onExit={onExit} onAgain={again} />
  }
}
type GP = { onExit: () => void; onAgain: () => void }

/** Speak the Hebrew instructions (first time this launch), then the round's prompt. */
function useIntro(game: GameId, intro: string, prompt: () => Promise<void> | void) {
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    const t = setTimeout(async () => { if (firstIntro(game)) await sayHe(intro); if (alive.current) prompt() }, 300)
    return () => { alive.current = false; clearTimeout(t) }
  }, []) // eslint-disable-line
  return alive
}
function useBunnyAnim() {
  const [anim, setAnim] = useState<Anim>('idle')
  const t = useRef<number | undefined>(undefined)
  const flash = (a: Anim, ms = 1100) => { setAnim(a); clearTimeout(t.current); t.current = window.setTimeout(() => setAnim('idle'), ms) }
  return { anim, flash }
}
function MiniBunny({ anim, size = 120, onTap }: { anim: Anim; size?: number; onTap?: () => void }) {
  const { p } = useGame()
  return <Bunny color={p!.bunny.color} worn={p!.bunny.worn} mood={anim === 'shake' ? 'thinking' : 'happy'} anim={anim} size={size} onTap={onTap} />
}

// ---------------- 1. Feed the bunny: she asks for a food in English; tap the right picture ----------------
const FOODS = ITEMS.filter((i) => i.cat === 'food')
function FeedGame({ onExit, onAgain }: GP) {
  const rounds = useMemo(() => shuffle(FOODS).slice(0, 6).map((f) => ({ id: f.id, choices: shuffle([f.id, ...shuffle(FOODS.filter((x) => x.id !== f.id)).slice(0, 2).map((x) => x.id)]) })), [])
  const [i, setI] = useState(0)
  const [bad, setBad] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  const b = useBunnyAnim()
  const r = rounds[i]
  const alive = useIntro('feed', INTRO.feed, () => FOOD_ASK[rounds[0].id].play())
  const pick = async (id: string) => {
    if (ok) return
    if (id !== r.id) { setBad(id); setTimeout(() => setBad(null), 500); sfx('oops'); b.flash('shake'); return FOOD_ASK[r.id].play() }
    setOk(id); sfx('munch'); b.flash('eat', 1200); sayEn(LABEL[id])
    await wait(1300); if (!alive.current) return
    setOk(null); setI(i + 1)
    if (i + 1 < rounds.length) FOOD_ASK[rounds[i + 1].id].play()
  }
  return (
    <GameFrame title="מַאֲכִילוֹת" intro={INTRO.feed} rounds={rounds.length} at={i} done={i >= rounds.length} onExit={onExit} onAgain={onAgain}>
      {r && <>
        <SayBubble line={FOOD_ASK[r.id]} />
        <div className="fp-game-bunny"><MiniBunny anim={b.anim} size={140} onTap={() => FOOD_ASK[r.id].play()} /></div>
        <div className="fp-choices three">
          {r.choices.map((id) => <button key={i + id} className={`tile ${bad === id ? 'wrong' : ''} ${ok === id ? 'right' : ''} ${ok && ok !== id ? 'dim' : ''}`} onClick={() => { sfx('tap'); pick(id) }}><Pic id={id} size={86} /></button>)}
        </div>
      </>}
    </GameFrame>
  )
}
const LABEL: Record<string, string> = Object.fromEntries(ITEMS.map((i) => [i.id, i.en]))

// ---------------- 2. Alphabet hop: tap the next letter so she hops A to Z ----------------
const CHUNKS = ['abcdefgh', 'hijklmno', 'opqrstuv', 'stuvwxyz']
let hopChunk = 0 // next chunk to play this launch (cycles)
function HopGame({ onExit, onAgain }: GP) {
  const chunk = useMemo(() => CHUNKS[hopChunk++ % CHUNKS.length].split(''), [])
  const rounds = chunk.length - 1
  const [i, setI] = useState(0) // letters reached = i + 1 (the first is given)
  const [bad, setBad] = useState<string | null>(null)
  const [hopKey, setHopKey] = useState(0)
  const target = chunk[i + 1]
  const choices = useMemo(() => target ? shuffle([target, ...shuffle('abcdefghijklmnopqrstuvwxyz'.split('').filter((l) => l !== target && !chunk.slice(0, i + 1).includes(l))).slice(0, 3)]) : [], [i]) // eslint-disable-line
  const alive = useIntro('hop', INTRO.hop, async () => { await sayLetterName(chunk[0]); await wait(250); if (alive.current) sayLetterName(chunk[1]) })
  const pick = async (l: string) => {
    if (l !== target) { setBad(l); setTimeout(() => setBad(null), 500); sfx('oops'); return sayLetterName(target) }
    sfx('good'); setHopKey((k) => k + 1); setI(i + 1)
    await sayLetterName(l); await wait(250); if (!alive.current) return
    if (i + 2 < chunk.length) sayLetterName(chunk[i + 2])
  }
  return (
    <GameFrame title="Alphabet hop" intro={INTRO.hop} rounds={rounds} at={i} done={i >= rounds} onExit={onExit} onAgain={onAgain}>
      <div className="fp-stones" dir="ltr">
        {chunk.map((l, k) => (
          <div key={l} className={`fp-stone ${k <= i ? 'on' : ''} ${k === i + 1 ? 'next' : ''}`} style={{ marginTop: k % 2 ? 26 : 0 }}>
            <b className="en">{k <= i ? `${l.toUpperCase()}${l}` : '?'}</b>
            {k === i && <span className="fp-hopper" key={hopKey}><MiniBunny anim="hop" size={54} /></span>}
          </div>
        ))}
        <div className="fp-stone goal" style={{ marginTop: chunk.length % 2 ? 26 : 0 }}><GardenCarrot size={36} /></div>
      </div>
      {target && <>
        <div className="center"><SpeakBtn big play={() => sayLetterName(target)} /></div>
        <div className="fp-choices four" dir="ltr">
          {choices.map((l) => <button key={i + l} className={`tile fp-letter ${bad === l ? 'wrong' : ''}`} onClick={() => { sfx('tap'); pick(l) }}><b className="en">{l.toUpperCase()}</b><small className="en">{l}</small></button>)}
        </div>
      </>}
    </GameFrame>
  )
}

// ---------------- 3. Bunny says: she acts out an English command; choose the matching picture ----------------
const ACT: Record<string, Anim> = { wave: 'wave', jump: 'hop', dance: 'dance', sleep: 'sleep', eat: 'eat' }
function SaysGame({ onExit, onAgain }: GP) {
  const rounds = useMemo(() => shuffle(COMMANDS).slice(0, 6).map((c) => ({ c, choices: shuffle([c.word, ...shuffle(COMMANDS.filter((x) => x.word !== c.word)).slice(0, 2).map((x) => x.word)]) })), [])
  const [i, setI] = useState(0)
  const [bad, setBad] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  const b = useBunnyAnim()
  const r = rounds[i]
  const act = (k: number) => { const c = rounds[k].c; b.flash(ACT[c.anim], 2200); return sayEn(c.en) }
  const alive = useIntro('says', INTRO.says, () => act(0))
  const pick = async (w: string) => {
    if (ok) return
    if (w !== r.c.word) { setBad(w); setTimeout(() => setBad(null), 500); sfx('oops'); return act(i) }
    setOk(w); sfx('good'); sayEn(r.c.word)
    await wait(1200); if (!alive.current) return
    setOk(null); setI(i + 1); if (i + 1 < rounds.length) act(i + 1)
  }
  return (
    <GameFrame title="Bunny says" intro={INTRO.says} rounds={rounds.length} at={i} done={i >= rounds.length} onExit={onExit} onAgain={onAgain}>
      {r && <>
        <div className="fp-says-cmd" dir="ltr"><button className="fp-replay" aria-label="שׁוּב" onClick={() => act(i)}><Icon n="speaker" size={22} /></button><span className="en">{r.c.en}</span></div>
        <div className="fp-game-bunny"><MiniBunny anim={b.anim} size={150} onTap={() => act(i)} /></div>
        <div className="fp-choices three">
          {r.choices.map((w) => <button key={i + w} className={`tile ${bad === w ? 'wrong' : ''} ${ok === w ? 'right' : ''} ${ok && ok !== w ? 'dim' : ''}`} onClick={() => { sfx('tap'); pick(w) }}><Pic id={picId(w)} size={84} /></button>)}
        </div>
      </>}
    </GameFrame>
  )
}

// ---------------- 4. Balloons: pop the balloon with the colour or number she says ----------------
const COLORS = VOCAB.filter((v) => v.cat === 'colors' && v.en !== 'white')
const NUMS = VOCAB.filter((v) => v.cat === 'numbers')
interface BRound { mode: 'color' | 'num'; target: string; say: string; balloons: { key: string; color: string; label?: string }[] }
function makeBalloons(): BRound[] {
  return Array.from({ length: 8 }, (_, k) => {
    if (k % 2 === 0) {
      const cs = shuffle(COLORS).slice(0, 4), t = pickOne(cs)
      return { mode: 'color', target: t.en, say: t.en, balloons: shuffle(cs).map((c) => ({ key: c.en, color: c.color! })) }
    }
    const ns = shuffle(NUMS).slice(0, 4), t = pickOne(ns), paint = shuffle(COLORS)
    return { mode: 'num', target: t.en, say: t.en, balloons: ns.map((n, j) => ({ key: n.en, color: paint[j].color!, label: String(n.num) })) }
  })
}
function BalloonGame({ onExit, onAgain }: GP) {
  const rounds = useMemo(makeBalloons, [])
  const [i, setI] = useState(0)
  const [popped, setPopped] = useState<string | null>(null)
  const [bad, setBad] = useState<string | null>(null)
  const r = rounds[i]
  const alive = useIntro('balloons', INTRO.balloons, () => sayEn(rounds[0].say))
  const pop = async (k: string) => {
    if (popped) return
    if (k !== r.target) { setBad(k); setTimeout(() => setBad(null), 500); sfx('oops'); return sayEn(r.say) }
    setPopped(k); sfx('pop')
    await wait(900); if (!alive.current) return
    setPopped(null); setI(i + 1); if (i + 1 < rounds.length) sayEn(rounds[i + 1].say)
  }
  return (
    <GameFrame title="Balloons" intro={INTRO.balloons} rounds={rounds.length} at={i} done={i >= rounds.length} onExit={onExit} onAgain={onAgain}>
      {r && <>
        <div className="fp-ask"><SpeakBtn big play={() => sayEn(r.say)} /><He className="fp-mode">{r.mode === 'color' ? 'אֵיזֶה צֶבַע?' : 'אֵיזֶה מִסְפָּר?'}</He></div>
        <div className="fp-sky">
          {r.balloons.map((bl, j) => (
            <button key={i + bl.key} className={`fp-balloon ${popped === bl.key ? 'popped' : ''} ${bad === bl.key ? 'wrong' : ''}`} style={{ animationDelay: `${j * -0.7}s` }} aria-label={bl.key} onClick={() => pop(bl.key)}>
              <Balloon color={bl.color} label={bl.label} size={72} />
            </button>
          ))}
        </div>
      </>}
    </GameFrame>
  )
}

// ---------------- 5. Word memory: match English word cards to pictures ----------------
const EVERYDAY = VOCAB.filter((v) => ['animals', 'food', 'toys', 'clothes', 'home'].includes(v.cat) && !v.en.includes(' ')).map((v) => v.en)
interface Card { k: number; w: string; face: 'word' | 'pic' }
function MemoryGame({ onExit, onAgain }: GP) {
  const { p } = useGame()
  const words = useMemo(() => {
    const met = shuffle(lettersMet(p!).map((l) => LETTERS[l].word).filter((w) => !w.includes('-')))
    const pool = [...new Set([...met.slice(0, 3), ...shuffle(EVERYDAY)])]
    return pool.slice(0, 6)
  }, []) // eslint-disable-line
  const cards = useMemo<Card[]>(() => shuffle(words.flatMap((w) => [{ w, face: 'word' as const }, { w, face: 'pic' as const }])).map((c, k) => ({ ...c, k })), [words])
  const [open, setOpen] = useState<number[]>([])
  const [found, setFound] = useState<string[]>([])
  const [bad, setBad] = useState(false)
  const lock = useRef(false)
  useIntro('memory', INTRO.memory, () => undefined)
  const flip = async (c: Card) => {
    if (lock.current || open.includes(c.k) || found.includes(c.w)) return
    sfx('tap'); if (c.face === 'word') sayEn(c.w)
    const o = [...open, c.k]; setOpen(o)
    if (o.length < 2) return
    lock.current = true
    const [a, b] = o.map((k) => cards[k])
    if (a.w === b.w) { await wait(450); sfx('good'); setFound((f) => [...f, a.w]); setOpen([]); sayEn(a.w) }
    else { await wait(900); setBad(true); sfx('oops'); await wait(350); setBad(false); setOpen([]) }
    lock.current = false
  }
  return (
    <GameFrame title="Word memory" intro={INTRO.memory} rounds={words.length} at={found.length} done={found.length >= words.length} onExit={onExit} onAgain={onAgain}>
      <div className="fp-memory" dir="ltr">
        {cards.map((c) => {
          const up = open.includes(c.k) || found.includes(c.w)
          return (
            <button key={c.k} className={`fp-card ${up ? 'up' : ''} ${found.includes(c.w) ? 'found' : ''} ${bad && open.includes(c.k) ? 'wrong' : ''}`} onClick={() => flip(c)} aria-label="card">
              <span className="fp-card-in">
                <span className="fp-card-back"><PIcon n="garden" size={30} /></span>
                <span className="fp-card-face">{c.face === 'word' ? <b className="en">{c.w}</b> : <Pic id={picId(c.w)} size={62} />}</span>
              </span>
            </button>
          )
        })}
      </div>
    </GameFrame>
  )
}

const INTRO = {
  feed: 'הָאַרְנָבוֹנָה רְעֵבָה! הַקְשִׁיבִי מָה הִיא רוֹצָה, וּבַחֲרִי אֶת הַתְּמוּנָה הַנְּכוֹנָה.',
  hop: 'עִזְרִי לָאַרְנָבוֹנָה לִקְפֹּץ לְפִי סֵדֶר הָאוֹתִיּוֹת. לַחֲצִי עַל הָאוֹת הַבָּאָה!',
  says: 'הָאַרְנָבוֹנָה אוֹמֶרֶת מָה לַעֲשׂוֹת. בַּחֲרִי אֶת הַתְּמוּנָה הַמַּתְאִימָה!',
  balloons: 'הַקְשִׁיבִי לַצֶּבַע אוֹ לַמִּסְפָּר, וּפוֹצְצִי אֶת הַבָּלוֹן הַנָּכוֹן!',
  memory: 'הַפְכִי שְׁנֵי קְלָפִים, וּמִצְאִי מִלָּה וּתְמוּנָה שֶׁמַּתְאִימוֹת!',
}
