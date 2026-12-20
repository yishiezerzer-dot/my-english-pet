// Match case: tap a capital letter, then its small letter (either order). Matched pairs share a colour.
import { useMemo, useState } from 'react'
import { sayLetterName } from '../../audio'
import { shuffle, useIntro, type StepProps } from '../shared'

const PAIR_COLORS = ['sage', 'sky', 'rose', 'plum', 'honey']
type Pick = { l: string; up: boolean }

export function MatchCase({ step, api }: StepProps<{ t: 'match-case'; letters: string[] }>) {
  const letters = useMemo(() => [...new Set(step.letters)], []) // eslint-disable-line react-hooks/exhaustive-deps
  const ups = useMemo(() => shuffle(letters), []) // eslint-disable-line react-hooks/exhaustive-deps
  const lows = useMemo(() => shuffle(letters), []) // eslint-disable-line react-hooks/exhaustive-deps
  const [sel, setSel] = useState<Pick | null>(null)
  const [done, setDone] = useState<string[]>([])
  const [bad, setBad] = useState<Pick[]>([])
  const [mixed, setMixed] = useState<string[]>([]) // letters she paired wrongly: only these count as helped
  useIntro(() => api.say('חַבְּרִי כָּל אוֹת גְּדוֹלָה לָאוֹת הַקְּטַנָּה שֶׁלָּהּ.'))

  const tap = (p: Pick) => {
    if (done.includes(p.l)) return
    void sayLetterName(p.l)
    if (!sel || sel.up === p.up) { setSel(p); setBad([]); return }
    if (sel.l === p.l) {
      const nd = [...done, p.l]
      setDone(nd); setSel(null)
      if (nd.length === letters.length) api.right(letters.map((x) => `case:${x}`), { say: () => sayLetterName(p.l), free: letters.length < 2, helped: mixed.map((x) => `case:${x}`) })
      else api.pop()
    } else {
      setBad([sel, p]); setSel(null)
      setMixed((m) => [...new Set([...m, sel.l, p.l])])
      void api.miss('כִּמְעַט! תִּסְתַּכְּלִי שׁוּב עַל הַצּוּרָה שֶׁל הָאוֹת.')
    }
  }
  const cls = (p: Pick) => {
    const i = done.indexOf(p.l)
    if (i >= 0) return `matched c-${PAIR_COLORS[i % PAIR_COLORS.length]}`
    if (sel && sel.l === p.l && sel.up === p.up) return 'selected'
    if (bad.some((b) => b.l === p.l && b.up === p.up)) return 'wrong'
    return ''
  }
  const row = (list: string[], up: boolean) => (
    <div className="ln-case-row" dir="ltr">
      {list.map((l) => <button key={l} className={`tile ln-case-tile ${cls({ l, up })}`} onClick={() => tap({ l, up })} aria-label={l}>
        <span className="en big-letter">{up ? l.toUpperCase() : l}</span>
      </button>)}
    </div>
  )
  return (
    <div className="ln-step enter">
      <div className="ln-case-label he-text muted">אוֹתִיּוֹת גְּדוֹלוֹת</div>
      {row(ups, true)}
      <div className="ln-case-vine" aria-hidden />
      {row(lows, false)}
      <div className="ln-case-label he-text muted">אוֹתִיּוֹת קְטַנּוֹת</div>
    </div>
  )
}
