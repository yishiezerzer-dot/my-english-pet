// The games corner: five short mini-games (6-8 rounds each) that teach through play. Reward at the end (GameFrame).
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useGame } from '../state'
import { Bunny, type Anim } from '../art/Bunny'
import { Pic } from '../art/Pic'
import { He, Icon, SpeakBtn } from '../kit'
import { firstIntro, sayEn, sayHe, sayLetterName, sfx } from '../audio'
import { COMMANDS, ITEMS, LETTERS, VOCAB, coreUpTo, LETTER_GROUPS, picId } from '../content'
import { lettersMet } from '../model'
import { GameFrame, SayBubble, pickOne, shuffle, wait } from './common'
import { Balloon, GardenCarrot, PIcon } from './icons'
import { FOOD_ASK } from './lines'
import { choicesFor, listenKey, playOrder, playSet, wordFirst, type PlayRound } from './vocab'
import { NextBtn } from '../learn/shared'

export type GameId = 'feed' | 'hop' | 'says' | 'balloons' | 'memory'
export const GAMES: { id: GameId; he: string; en: string }[] = [
  { id: 'feed', he: 'מַאֲכִילוֹת אֶת הָאַרְנָבוֹנֶת', en: 'Feed the bunny' },
  { id: 'hop', he: 'קְפִיצוֹת בָּאָלֶף־בֵּית', en: 'Alphabet hop' },
  { id: 'says', he: 'הָאַרְנָבוֹנֶת אוֹמֶרֶת', en: 'Bunny says' },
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
/** A new word before it is asked for: Maya says a new word is coming, then Noa says it. Each game starts this from its
 *  round prompt, so on the first round it follows the game's instructions instead of being cut off by them. */
async function sayNewWord(en: string, alive: { current: boolean }) { await sayHe('הִנֵּה מִילָּה חֲדָשָׁה!'); if (alive.current) await sayEn(en) }
/** The new word's card: its picture (tap to hear it again), the word and its meaning, and a continue button. */
function NewWordCard({ en, he, pic, onDone }: { en: string; he: string; pic: ReactNode; onDone: () => void }) {
  return (
    <div className="fp-new sheet">
      <He className="fp-new-tag">מִילָּה חֲדָשָׁה</He>
      <button className="fp-new-pic" onClick={() => { sfx('tap'); void sayEn(en) }} aria-label={en}>{pic}</button>
      <b className="en fp-new-word">{en}</b>
      <span className="he-text muted">{he}</span>
      <NextBtn onClick={onDone} />
    </div>
  )
}
/** Log one answer in play: right first try on a familiar word = alone, on the new word = guided, after a miss = helped. */
function useListenLog() {
  const { answer } = useGame()
  const missed = useRef(false)
  return {
    miss: () => { missed.current = true },
    right: (en: string, fresh?: boolean) => { answer(listenKey(en), missed.current ? 'helped' : fresh ? 'guided' : 'alone'); missed.current = false },
  }
}
function MiniBunny({ anim, size = 120, onTap }: { anim: Anim; size?: number; onTap?: () => void }) {
  const { p } = useGame()
  return <Bunny color={p!.bunny.color} worn={p!.bunny.worn} mood={anim === 'shake' ? 'thinking' : 'happy'} anim={anim} size={size} onTap={onTap} />
}

// ---------------- 1. Feed the bunny: she asks for a food in English; tap the right picture ----------------
const FOODS = ITEMS.filter((i) => i.cat === 'food')
type Food = (typeof FOODS)[number]
function FeedGame({ onExit, onAgain }: GP) {
  const { p } = useGame()
  // familiar foods (or carrot and water), plus one new one; a food heard fewer than two times is asked by its word alone
  const { rounds, wordOnly } = useMemo(() => {
    const { familiar, fresh } = playSet(p!, FOODS, (f) => f.id, ['carrot', 'water'])
    const pool = fresh ? [...familiar, fresh] : familiar
    return { rounds: playOrder(familiar, fresh, 6).map((r) => ({ ...r, choices: choicesFor(r.item, pool, 3) })), wordOnly: new Set(pool.filter((f) => wordFirst(p!, f.id)).map((f) => f.id)) }
  }, []) // eslint-disable-line
  const asks = rounds.filter((r) => !r.demo).length
  const [i, setI] = useState(0)
  const [bad, setBad] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  const b = useBunnyAnim(), log = useListenLog()
  const r = rounds[i]
  const ask = (f: Food) => (wordOnly.has(f.id) ? sayEn(f.en) : FOOD_ASK[f.id].play())
  const start = (k: number) => { const x = rounds[k]; if (x) void (x.demo ? sayNewWord(x.item.en, alive) : ask(x.item)) }
  const alive = useIntro('feed', INTRO.feed, () => start(0))
  const go = (k: number) => { setI(k); start(k) }
  const pick = async (id: string) => {
    if (ok || !r || r.demo) return
    if (id !== r.item.id) { log.miss(); setBad(id); setTimeout(() => setBad(null), 500); sfx('oops'); b.flash('shake'); return ask(r.item) }
    log.right(r.item.id, r.fresh)
    setOk(id); sfx('munch'); b.flash('eat', 1200); sayEn(LABEL[id])
    await wait(1300); if (!alive.current) return
    setOk(null); go(i + 1)
  }
  const done = i >= rounds.length
  const at = rounds.slice(0, i).filter((x) => !x.demo).length
  return (
    <GameFrame title="מַאֲכִילוֹת" intro={INTRO.feed} rounds={asks} at={at} done={done} onExit={onExit} onAgain={onAgain}>
      {r?.demo && <NewWordCard key={i} en={r.item.en} he={r.item.he} pic={<Pic id={r.item.id} size={120} />} onDone={() => go(i + 1)} />}
      {r && !r.demo && <>
        {wordOnly.has(r.item.id) ? <SayBubble line={{ t: r.item.en, he: r.item.he, play: () => sayEn(r.item.en) }} /> : <SayBubble line={FOOD_ASK[r.item.id]} />}
        <div className="fp-game-bunny"><MiniBunny anim={b.anim} size={140} onTap={() => ask(r.item)} /></div>
        <div className="fp-choices three">
          {r.choices.map((f) => <button key={i + f.id} className={`tile ${bad === f.id ? 'wrong' : ''} ${ok === f.id ? 'right' : ''} ${ok && ok !== f.id ? 'dim' : ''}`} onClick={() => { sfx('tap'); pick(f.id) }}><Pic id={f.id} size={86} /></button>)}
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
  const { p } = useGame()
  const rounds = useMemo(() => {
    const { familiar, fresh } = playSet(p!, COMMANDS, (c) => c.word, ['jump', 'eat'])
    const pool = fresh ? [...familiar, fresh] : familiar
    return playOrder(familiar, fresh, 6).map((r) => ({ ...r, choices: choicesFor(r.item, pool, 3).map((c) => c.word) }))
  }, []) // eslint-disable-line
  const asks = rounds.filter((r) => !r.demo).length
  const [i, setI] = useState(0)
  const [bad, setBad] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  const b = useBunnyAnim(), log = useListenLog()
  const r = rounds[i]
  const act = (k: number) => { const x = rounds[k]; if (!x) return; if (x.demo) return sayNewWord(x.item.word, alive); b.flash(ACT[x.item.anim], 2200); return sayEn(x.item.en) }
  const alive = useIntro('says', INTRO.says, () => act(0))
  const go = (k: number) => { setI(k); act(k) }
  const pick = async (w: string) => {
    if (ok || !r || r.demo) return
    if (w !== r.item.word) { log.miss(); setBad(w); setTimeout(() => setBad(null), 500); sfx('oops'); return act(i) }
    log.right(r.item.word, r.fresh)
    setOk(w); sfx('good'); sayEn(r.item.word)
    await wait(1200); if (!alive.current) return
    setOk(null); go(i + 1)
  }
  const at = rounds.slice(0, i).filter((x) => !x.demo).length
  return (
    <GameFrame title="Bunny says" intro={INTRO.says} rounds={asks} at={at} done={i >= rounds.length} onExit={onExit} onAgain={onAgain}>
      {r?.demo && <NewWordCard key={i} en={r.item.word} he="" pic={<Pic id={picId(r.item.word)} size={120} />} onDone={() => go(i + 1)} />}
      {r && !r.demo && <>
        <div className="fp-says-cmd" dir="ltr"><button className="fp-replay" aria-label="שׁוּב" onClick={() => act(i)}><Icon n="speaker" size={22} /></button><span className="en">{r.item.en}</span></div>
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
type V = (typeof VOCAB)[number]
interface BRound { mode: 'color' | 'num'; target: V; demo?: boolean; fresh?: boolean; balloons: { key: string; color: string; label?: string }[] }
/** Eight questions, colours and numbers in turn, from the ones she knows (two starters each) plus one new of each. */
function makeBalloons(p: Parameters<typeof playSet>[0]): BRound[] {
  const plan = (all: V[], starters: string[]) => { const { familiar, fresh } = playSet(p, all, (v) => v.en, starters); return { order: playOrder(familiar, fresh, 4), pool: fresh ? [...familiar, fresh] : familiar } }
  const c = plan(COLORS, ['red', 'blue']), n = plan(NUMS, ['one', 'two'])
  const paint = shuffle(COLORS).map((x) => x.color!)
  const toRound = (mode: 'color' | 'num', r: PlayRound<V>, pool: V[]): BRound => {
    const vs = choicesFor(r.item, pool, 4)
    return { mode, target: r.item, demo: r.demo, fresh: r.fresh, balloons: vs.map((v, j) => (mode === 'color' ? { key: v.en, color: v.color! } : { key: v.en, color: paint[j % paint.length], label: String(v.num) })) }
  }
  const cs = c.order.map((r) => toRound('color', r, c.pool)), ns = n.order.map((r) => toRound('num', r, n.pool))
  const out: BRound[] = []
  while (cs.length || ns.length) { // demos stay right before their first question
    for (const list of [cs, ns]) { if (!list.length) continue; const x = list.shift()!; out.push(x); if (x.demo && list.length) out.push(list.shift()!) }
  }
  return out
}
function BalloonGame({ onExit, onAgain }: GP) {
  const { p } = useGame()
  const rounds = useMemo(() => makeBalloons(p!), []) // eslint-disable-line
  const asks = rounds.filter((r) => !r.demo).length
  const [i, setI] = useState(0)
  const [popped, setPopped] = useState<string | null>(null)
  const [bad, setBad] = useState<string | null>(null)
  const log = useListenLog()
  const r = rounds[i]
  const start = (k: number) => { const x = rounds[k]; if (x) void (x.demo ? sayNewWord(x.target.en, alive) : sayEn(x.target.en)) }
  const alive = useIntro('balloons', INTRO.balloons, () => start(0))
  const go = (k: number) => { setI(k); start(k) }
  const pop = async (k: string) => {
    if (popped || !r || r.demo) return
    if (k !== r.target.en) { log.miss(); setBad(k); setTimeout(() => setBad(null), 500); sfx('oops'); return sayEn(r.target.en) }
    log.right(r.target.en, r.fresh)
    setPopped(k); sfx('pop')
    await wait(900); if (!alive.current) return
    setPopped(null); go(i + 1)
  }
  const at = rounds.slice(0, i).filter((x) => !x.demo).length
  return (
    <GameFrame title="Balloons" intro={INTRO.balloons} rounds={asks} at={at} done={i >= rounds.length} onExit={onExit} onAgain={onAgain}>
      {r?.demo && <NewWordCard key={i} en={r.target.en} he={r.target.he} onDone={() => go(i + 1)}
        pic={<Balloon color={r.mode === 'color' ? r.target.color! : '#e9a6a6'} label={r.mode === 'num' ? String(r.target.num) : undefined} size={110} />} />}
      {r && !r.demo && <>
        <div className="fp-ask"><SpeakBtn big play={() => sayEn(r.target.en)} /><He className="fp-mode">{r.mode === 'color' ? 'אֵיזֶה צֶבַע?' : 'אֵיזֶה מִסְפָּר?'}</He></div>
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
/** Words with a picture she has met: key words of her letters, core words she practiced, words she knows from play. */
function memoryWords(p: Parameters<typeof playSet>[0]): string[] {
  const met = lettersMet(p)
  const groups = LETTER_GROUPS.filter((g) => g.split('').every((l) => met.includes(l))).length
  const keys = met.map((l) => LETTERS[l].word).filter((w) => !w.includes('-'))
  const core = coreUpTo(groups - 1).filter((w) => w !== 'at')
  const play = [...FOODS.map((f) => f.id), ...VOCAB.filter((v) => v.cat === 'animals').map((v) => v.en)].filter((w) => !/[ -]/.test(w) && (p.skills[listenKey(w)]?.ok ?? 0) + (p.skills[listenKey(w)]?.guided ?? 0) > 0)
  const all = [...new Set([...shuffle(keys).slice(0, 3), ...shuffle(core).slice(0, 3), ...shuffle(play)])]
  return all.length >= 3 ? all : [...new Set([...all, 'carrot', 'water', 'sun', 'apple'])]
}
interface Card { k: number; w: string; face: 'word' | 'pic' }
function MemoryGame({ onExit, onAgain }: GP) {
  const { p } = useGame()
  const words = useMemo(() => shuffle(memoryWords(p!)).slice(0, 6), []) // eslint-disable-line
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
  feed: 'הָאַרְנָבוֹנֶת רְעֵבָה! הַקְשִׁיבִי מָה הִיא רוֹצָה, וּבַחֲרִי אֶת הַתְּמוּנָה הַנְּכוֹנָה.',
  hop: 'עִזְרִי לָאַרְנָבוֹנֶת לִקְפֹּץ לְפִי סֵדֶר הָאוֹתִיּוֹת. לַחֲצִי עַל הָאוֹת הַבָּאָה!',
  says: 'הָאַרְנָבוֹנֶת אוֹמֶרֶת מָה לַעֲשׂוֹת. בַּחֲרִי אֶת הַתְּמוּנָה הַמַּתְאִימָה!',
  balloons: 'הַקְשִׁיבִי לַצֶּבַע אוֹ לַמִּסְפָּר, וּפוֹצְצִי אֶת הַבָּלוֹן הַנָּכוֹן!',
  memory: 'הַפְכִי שְׁנֵי קְלָפִים, וּמִצְאִי מִלָּה וּתְמוּנָה שֶׁמַּתְאִימוֹת!',
}
