// Prints every line the app can speak that lives in data (not in screen code), as JSON. Used by gen_audio.py.
// Run: node --experimental-strip-types scripts/dump_content.ts
import { COMMANDS, ITEMS, LETTERS, PHRASES, SENTENCES, SIGHT_WORDS, STORIES, VOCAB, WORDS, BUNNY_NAMES } from '../src/content.ts'
import { TEMPLATE_LINES } from '../src/voice-lines.ts'

const en = new Set<string>()
for (const l of Object.values(LETTERS)) { en.add(l.word); l.hunt.forEach((h) => en.add(h)) }
WORDS.forEach((x) => en.add(x.w))
SIGHT_WORDS.forEach((x) => { en.add(x.w); en.add(x.ex) })
SENTENCES.forEach((x) => en.add(x.s))
STORIES.forEach((s) => { en.add(s.title); s.pages.forEach((p) => en.add(p.s)) })
VOCAB.forEach((x) => en.add(x.en)); COMMANDS.forEach((x) => en.add(x.en)); PHRASES.forEach((x) => en.add(x.en)); ITEMS.forEach((x) => en.add(x.en))
const letters = Object.fromEntries(Object.entries(LETTERS).map(([k, v]) => [k, v.name]))
console.log(JSON.stringify({ en: [...en], letters, names: BUNNY_NAMES, he_templates: TEMPLATE_LINES }))
