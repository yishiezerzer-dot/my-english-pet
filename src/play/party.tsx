// The team party: both girls reached the weekly goal together. Dancing bunnies, petals, a shared reward.
import { useEffect, useRef, useState } from 'react'
import { useGame } from '../state'
import { Bunny } from '../art/Bunny'
import { Btn, Coin, He } from '../kit'
import { confetti, sayHe, sfx } from '../audio'
import { itemById } from '../content'
import { PROFILES } from '../model'
import { SayBubble } from './common'
import { PARTY } from './lines'
import { ItemArt, Scene } from './world'

export const PARTY_COINS = 25
export const PARTY_ITEM = 'gold-crown'

export function Party({ onDone }: { onDone: () => void }) {
  const { db, mutDb } = useGame()
  const [claimed, setClaimed] = useState(false)
  const paid = useRef(false)
  const girls = PROFILES.map((g) => ({ ...g, pr: db.profiles[g.id] })).filter((g) => g.pr?.adopted)
  useEffect(() => {
    if (!paid.current) { // a ref survives StrictMode's double effect run: pay once
      paid.current = true
      // Both girls share the reward: coins and the gold crown for each bunny.
      mutDb((d) => {
        if (d.team.claimed) return
        d.team.claimed = true
        for (const g of PROFILES) { const pr = d.profiles[g.id]; if (pr?.adopted) { pr.coins += PARTY_COINS; pr.inv[PARTY_ITEM] = 1 } }
      })
      setClaimed(true)
    }
    confetti(); sfx('cheer')
    const t1 = setTimeout(async () => { await PARTY.play(); await sayHe('עֲשִׂיתֶן אֶת זֶה יַחַד! כָּל הַכָּבוֹד לִשְׁתֵּיכֶן!'); confetti() }, 500)
    const t2 = setInterval(confetti, 4500)
    return () => { clearTimeout(t1); clearInterval(t2) }
  }, []) // eslint-disable-line
  return (
    <div className="fp-party">
      <div className="fp-scene"><Scene room="party">
        <SayBubble line={PARTY} />
        <div className="fp-party-floor">
          {girls.map((g, i) => (
            <div key={g.id} className="fp-party-guest" style={{ animationDelay: `${i * 0.35}s` }}>
              <Bunny color={g.pr!.bunny.color} worn={g.pr!.bunny.worn} mood="excited" anim="dance" size={girls.length > 1 ? 130 : 170} />
              <span className="fp-name-tag">{g.he}</span>
            </div>
          ))}
        </div>
      </Scene></div>
      <div className="sheet col center fp-party-card">
        <He className="he-title fp-party-title">מְסִבָּה! הִשְׁלַמְתֶּן אֶת הָאֶתְגָּר הַמְּשֻׁתָּף</He>
        <div className="row" style={{ justifyContent: 'center', gap: 16 }}>
          <span className="chip"><Coin /> +{PARTY_COINS}</span>
          <span className="fp-gift"><ItemArt id={PARTY_ITEM} size={56} /><span className="en">{itemById(PARTY_ITEM)!.en}</span></span>
        </div>
        <span className="muted" style={{ fontSize: 15 }}>{claimed ? 'הַפְּרָס נִכְנַס לִשְׁתֵּי הָאַרְנָבוֹנוֹת' : ''}</span>
        <Btn tone="sage" wide onClick={onDone}>חֲזָרָה הַבַּיְתָה</Btn>
      </div>
    </div>
  )
}
