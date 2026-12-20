// Play vocabulary per girl (docs/CLAUDE-REVIEW.md section 4.4). Games and care use words she already knows, plus at most
// one new word per game per kind, shown first ("a new word!"), asked right after and once more later. Listening is tracked
// apart from the lessons, under listen:<word>. A word heard fewer than two times is asked alone ("carrot"); after that the
// bunny uses the full request ("I am hungry. I want a carrot!").
import type { Profile } from '../model'
import { shuffle } from './common'

export const listenKey = (en: string) => `listen:${en}`
/** Times she picked this word right on hearing it (in any game or room). */
export function heardCount(p: Profile, en: string) { const s = p.skills[listenKey(en)]; return s ? s.ok + (s.guided ?? 0) : 0 }
/** A word is asked on its own until she has picked it right twice. */
export const wordFirst = (p: Profile, en: string) => heardCount(p, en) < 2

/** Words she knows from play (or the two starters of the kind), and the next new one in bank order (null when none). */
export function playSet<T>(p: Profile, all: T[], key: (t: T) => string, starters: string[]): { familiar: T[]; fresh: T | null } {
  const familiar = all.filter((t) => starters.includes(key(t)) || heardCount(p, key(t)) > 0)
  return { familiar, fresh: all.find((t) => !familiar.includes(t)) ?? null }
}

export interface PlayRound<T> { item: T; demo?: boolean; fresh?: boolean }
/** n questions: with a new word, its demonstration comes first, it is asked right after and again as the fourth question;
 *  the rest are familiar words (shuffled, no immediate repeat when avoidable). */
export function playOrder<T>(familiar: T[], fresh: T | null, n: number): PlayRound<T>[] {
  const out: PlayRound<T>[] = fresh ? [{ item: fresh, demo: true }] : []
  let bag: T[] = [], k = 0
  while (k < n) {
    if (fresh && (k === 0 || k === 3 || !familiar.length)) { out.push({ item: fresh, fresh: true }); k++; continue }
    if (!bag.length) bag = shuffle(familiar)
    const prev = out[out.length - 1]?.item
    const i = bag.length > 1 && bag[bag.length - 1] === prev ? bag.length - 2 : bag.length - 1
    out.push({ item: bag.splice(i, 1)[0] }); k++
  }
  return out
}
/** The answer choices for one question: the target and up to `n - 1` others from the words in play. */
export const choicesFor = <T,>(target: T, pool: T[], n: number) => shuffle([target, ...shuffle(pool.filter((x) => x !== target)).slice(0, n - 1)])
