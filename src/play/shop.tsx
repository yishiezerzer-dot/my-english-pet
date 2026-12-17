// The shop: food / clothes / toys / home. English names (tap to hear), prices in coins, items locked by bunny level.
import { useState } from 'react'
import { useGame } from '../state'
import { Pic } from '../art/Pic'
import { Btn, Coin, Icon, IconBtn } from '../kit'
import { sayEn, sayHe, sfx } from '../audio'
import { ITEMS, type Item, type ShopCat } from '../content'
import { bunnyLevel } from '../model'
import { ItemArt } from './world'

const CATS: { id: ShopCat; he: string; en: string }[] = [
  { id: 'food', he: 'אֹכֶל', en: 'food' }, { id: 'clothes', he: 'בְּגָדִים', en: 'clothes' },
  { id: 'toys', he: 'צַעֲצוּעִים', en: 'toys' }, { id: 'home', he: 'לַבַּיִת', en: 'home' },
]

export function Shop({ onBack, onDecorate }: { onBack: () => void; onDecorate: () => void }) {
  const { p, mut } = useGame()
  const pr = p!
  const [cat, setCat] = useState<ShopCat>('food')
  const [justBought, setJustBought] = useState<string | null>(null)
  const level = bunnyLevel(pr.xp).level
  const items = ITEMS.filter((i) => i.cat === cat && !i.free)
  const owns = (i: Item) => (pr.inv[i.id] ?? 0) > 0
  const buy = (i: Item) => {
    if ((i.minLevel ?? 1) > level) { sfx('oops'); return sayHe('הַפְּרִיט הַזֶּה נִפְתָּח בְּשָׁלָב גָּבוֹהַּ יוֹתֵר. כָּל שִׁעוּר מְקַדֵּם אוֹתָךְ!') }
    if (i.cat !== 'food' && owns(i)) return sayEn(i.en)
    if (pr.coins < i.price) { sfx('oops'); return sayHe('צָרִיךְ עוֹד מַטְבְּעוֹת. אֶפְשָׁר לְהַרְוִיחַ בַּמִּשְׂחָקִים וּבַשִּׁעוּרִים!') }
    sfx('buy')
    mut((p) => { p.coins -= i.price; p.inv[i.id] = i.cat === 'food' ? (p.inv[i.id] ?? 0) + 1 : 1 })
    setJustBought(i.id); setTimeout(() => setJustBought((x) => (x === i.id ? null : x)), 900)
    sayEn(i.en)
  }
  const hasHomeItems = ITEMS.some((i) => i.cat === 'home' && owns(i))
  return (
    <div className="fp-panel">
      <header className="topbar">
        <IconBtn n="back" label="חֲזָרָה" onClick={onBack} />
        <div className="title">הַחֲנוּת</div>
        <span className="chip"><Coin /> {pr.coins}</span>
      </header>
      <div className="fp-tabs">
        {CATS.map((c) => (
          <button key={c.id} className={`fp-tab ${cat === c.id ? 'on' : ''}`} onClick={() => { sfx('tap'); setCat(c.id) }}>
            <span className="he-title">{c.he}</span><span className="en">{c.en}</span>
          </button>
        ))}
      </div>
      <div className="fp-grid scroll" dir="ltr">
        {items.map((i) => {
          const locked = (i.minLevel ?? 1) > level, mine = i.cat !== 'food' && owns(i), poor = pr.coins < i.price
          return (
            <div key={i.id} className={`fp-card-item shop ${locked ? 'locked' : ''} ${justBought === i.id ? 'bought' : ''}`}>
              <button className="fp-shop-art" aria-label={i.en} onClick={() => { sfx('tap'); sayEn(i.en) }}>
                {i.cat === 'food' ? <Pic id={i.id} size={70} /> : <ItemArt id={i.id} size={70} />}
                {i.cat === 'food' && owns(i) && <b className="fp-count">{pr.inv[i.id]}</b>}
              </button>
              <button className="en fp-item-en" onClick={() => { sfx('tap'); sayEn(i.en) }}>{i.en}</button>
              {locked ? <button className="fp-price locked" dir="rtl" onClick={() => buy(i)}><Icon n="lock" size={18} /> שָׁלָב {i.minLevel}</button>
                : mine ? <span className="fp-price mine" dir="rtl"><Icon n="check" size={18} /> שֶׁלָּךְ</span>
                  : <button className={`fp-price buy ${poor ? 'poor' : ''}`} onClick={() => buy(i)}><Coin size={20} /> {i.price}</button>}
            </div>
          )
        })}
      </div>
      {cat === 'home' && hasHomeItems && <Btn tone="sage" wide onClick={onDecorate}>לְסַדֵּר אֶת הַבַּיִת</Btn>}
    </div>
  )
}
