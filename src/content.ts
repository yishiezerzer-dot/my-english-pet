// All learning content. Hebrew strings may carry niqqud; audio keys ignore niqqud (see heKey in audio.ts).
// Every English word that shows a picture uses <Pic id="..."> with the word itself as the id (spaces -> '-').

// ---------- Letters (taught in phonics order) ----------
export const PHONICS_ORDER = 'satpinckehrmdgoulfbjzwvyxq'.split('')
export const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'.split('')
/** Letter groups: after each group comes a words lesson and a review lesson. */
export const LETTER_GROUPS = ['satp', 'in', 'ckeh', 'rmd', 'goul', 'fb', 'jzw', 'vyxq']

export interface LetterInfo {
  name: string      // respelling the voice reads as the letter name ("bee")
  sound: string     // respelled isolated sound, fallback only (recordings in audio/phonemes/<l>.mp3 win)
  word: string      // key picture word ("B is for ball")
  he: string        // Hebrew meaning of the key word
  hunt: string[]    // 2-3 more picture words that START with the letter's sound in US English (sound-hunt games).
                    // Left out on purpose: orange (/ɔ/, not the /ɑ/ of octopus) and envelope (/ɛ/ or /ɑ/ by speaker)
  heSound: string   // closest Hebrew letter/sound, to explain the sound ("כמו ס")
}
export const LETTERS: Record<string, LetterInfo> = {
  s: { name: 'ess', sound: 'sssss', word: 'sun', he: 'שֶׁמֶשׁ', hunt: ['sock', 'snake', 'six'], heSound: 'כְּמוֹ ס' },
  a: { name: 'ay', sound: 'aah', word: 'apple', he: 'תַּפּוּחַ', hunt: ['ant', 'alligator', 'astronaut'], heSound: 'כְּמוֹ אֶ פְּתוּחָה' },
  t: { name: 'tee', sound: 'tuh', word: 'tiger', he: 'נָמֵר', hunt: ['tent', 'tooth', 'turtle'], heSound: 'כְּמוֹ ט' },
  p: { name: 'pee', sound: 'puh', word: 'pig', he: 'חֲזִיר', hunt: ['pen', 'pizza', 'penguin'], heSound: 'כְּמוֹ פּ' },
  i: { name: 'eye', sound: 'ih', word: 'insect', he: 'חֶרֶק', hunt: ['igloo', 'ink', 'iguana'], heSound: 'כְּמוֹ אִ קְצָרָה' },
  n: { name: 'en', sound: 'nnnnn', word: 'nose', he: 'אַף', hunt: ['nest', 'net', 'nut'], heSound: 'כְּמוֹ נ' },
  c: { name: 'see', sound: 'kuh', word: 'cat', he: 'חָתוּל', hunt: ['cup', 'car', 'cake'], heSound: 'כְּמוֹ ק' },
  k: { name: 'kay', sound: 'kuh', word: 'kite', he: 'עֲפִיפוֹן', hunt: ['king', 'key', 'kangaroo'], heSound: 'כְּמוֹ ק' },
  e: { name: 'ee', sound: 'eh', word: 'egg', he: 'בֵּיצָה', hunt: ['elephant', 'elbow'], heSound: 'כְּמוֹ אֶ' },
  h: { name: 'aitch', sound: 'hhh', word: 'hat', he: 'כּוֹבַע', hunt: ['house', 'horse', 'hand'], heSound: 'כְּמוֹ ה' },
  r: { name: 'ar', sound: 'rrrr', word: 'rainbow', he: 'קֶשֶׁת', hunt: ['rabbit', 'ring', 'robot'], heSound: 'ר רַכָּה, בְּלִי לְגַלְגֵּל' },
  m: { name: 'em', sound: 'mmmmm', word: 'moon', he: 'יָרֵחַ', hunt: ['mouse', 'milk', 'map'], heSound: 'כְּמוֹ מ' },
  d: { name: 'dee', sound: 'duh', word: 'dog', he: 'כֶּלֶב', hunt: ['duck', 'door', 'drum'], heSound: 'כְּמוֹ ד' },
  g: { name: 'gee', sound: 'guh', word: 'goat', he: 'עֵז', hunt: ['gift', 'guitar', 'grapes'], heSound: 'כְּמוֹ ג' },
  o: { name: 'oh', sound: 'aw', word: 'octopus', he: 'תְּמָנוּן', hunt: ['ox', 'otter'], heSound: 'כְּמוֹ אוֹ פְּתוּחָה' },
  u: { name: 'you', sound: 'uh', word: 'umbrella', he: 'מִטְרִיָּה', hunt: ['up', 'under', 'umpire'], heSound: 'כְּמוֹ אַ קְצָרָה' },
  l: { name: 'el', sound: 'llll', word: 'lion', he: 'אַרְיֵה', hunt: ['leaf', 'lemon', 'lamp'], heSound: 'כְּמוֹ ל' },
  f: { name: 'eff', sound: 'ffff', word: 'fish', he: 'דָּג', hunt: ['frog', 'flower', 'fox'], heSound: 'כְּמוֹ פ' },
  b: { name: 'bee', sound: 'buh', word: 'ball', he: 'כַּדּוּר', hunt: ['bear', 'banana', 'bed'], heSound: 'כְּמוֹ בּ' },
  j: { name: 'jay', sound: 'juh', word: 'juice', he: 'מִיץ', hunt: ['jam', 'jellyfish', 'jacket'], heSound: 'כְּמוֹ ג׳' },
  z: { name: 'zee', sound: 'zzzz', word: 'zebra', he: 'זֶבְּרָה', hunt: ['zoo', 'zero', 'zipper'], heSound: 'כְּמוֹ ז' },
  w: { name: 'double you', sound: 'wuh', word: 'worm', he: 'תּוֹלַעַת', hunt: ['watch', 'whale', 'window'], heSound: 'כְּמוֹ ו׳ עִם שְׂפָתַיִם עֲגֻלּוֹת' },
  v: { name: 'vee', sound: 'vvvv', word: 'van', he: 'מִסְחָרִית', hunt: ['violin', 'vase', 'volcano'], heSound: 'כְּמוֹ ו' },
  y: { name: 'why', sound: 'yuh', word: 'yo-yo', he: 'יוֹ-יוֹ', hunt: ['yak', 'yarn', 'yogurt'], heSound: 'כְּמוֹ י' },
  x: { name: 'ex', sound: 'ks', word: 'box', he: 'קֻפְסָה', hunt: ['fox', 'six', 'ox'], heSound: 'כְּמוֹ קְס, בְּסוֹף הַמִּלָּה' },
  q: { name: 'cue', sound: 'kwuh', word: 'queen', he: 'מַלְכָּה', hunt: ['quilt', 'question', 'quiet'], heSound: 'כְּמוֹ ק וְו׳ בְּיַחַד' },
}
// ---------- sounds and word segments ----------
/** Recorded sound of a letter (audio/phonemes/<id>.mp3): c shares /k/ with k; q is /kw/ (always written qu); x is /ks/. */
export const soundOf = (l: string) => (l === 'c' ? 'k' : l)
/** Graphemes of a word, one sound each. Explicit where the spelling is not one letter per sound: qu is one (/kw/).
 *  x stays one grapheme for /ks/ (box = b|o|x). scripts/audit.ts lists every bank word with its segments. */
const SEG_OVERRIDE: Record<string, string[]> = { quiz: ['qu', 'i', 'z'] }
export const segments = (w: string) => SEG_OVERRIDE[w] ?? w.split('')
/** Sound id of a grapheme: qu -> q, c -> k, otherwise the letter. */
export const segSound = (g: string) => (g === 'qu' ? 'q' : soundOf(g))
/** The part of a key word that carries the letter's sound, to mark it: x ends box, q is written qu. */
export function keyMark(l: string, word: string): [string, string, string] {
  const i = l === 'x' ? word.lastIndexOf('x') : 0, n = l === 'q' ? 2 : 1
  return [word.slice(0, i), word.slice(i, i + n), word.slice(i + n)]
}
/** First sound of a picture word, by sound not spelling: c and k (and the k of qu) start the same way. */
export const onset = (w: string) => ({ c: 'k', q: 'k' } as Record<string, string>)[w[0]] ?? w[0]
/** Sound-hunt candidates for a letter: its key word + hunt words as targets, and every other picture word whose first
 *  sound differs (for x, which ends words: every word without an x sound at the end). No hyphenated words. */
export function huntPool(l: string): { targets: string[]; distractors: string[] } {
  const info = LETTERS[l], end = l === 'x'
  const all = [...new Set(Object.values(LETTERS).flatMap((v) => [v.word, ...v.hunt]))].filter((w) => !w.includes('-'))
  const targets = [info.word, ...info.hunt].filter((w) => !w.includes('-'))
  const distractors = all.filter((w) => !targets.includes(w) && (end ? !/(x|cks|ks)$/.test(w) && !w.includes('x') : onset(w) !== onset(l)))
  return { targets, distractors }
}
/** Pairs that look or sound alike: offered together on purpose once a letter is known. */
export const CONFUSABLE = ['bd', 'pq', 'mn', 'ij', 'ce', 'gq', 'ou', 'sz', 'vw', 'kh', 'lt', 'fi']

// ---------- Decodable words (consonant-vowel-consonant) ----------
export interface WordInfo { w: string; he: string }
export const WORDS: WordInfo[] = [
  { w: 'sat', he: 'יָשְׁבָה' }, { w: 'at', he: 'בְּ / לְיַד' }, { w: 'tap', he: 'בֶּרֶז' }, { w: 'pat', he: 'לְלַטֵּף' },
  { w: 'pin', he: 'סִכָּה' }, { w: 'tin', he: 'פַּח' }, { w: 'pan', he: 'מַחֲבַת' }, { w: 'nap', he: 'תְּנוּמָה' },
  { w: 'ant', he: 'נְמָלָה' }, { w: 'sit', he: 'לָשֶׁבֶת' }, { w: 'tip', he: 'קָצֶה' }, { w: 'pit', he: 'בּוֹר' },
  { w: 'cat', he: 'חָתוּל' }, { w: 'can', he: 'פַּחִית' }, { w: 'cap', he: 'כּוֹבַע מִצְחִיָּה' }, { w: 'kit', he: 'עֶרְכָּה' },
  { w: 'hat', he: 'כּוֹבַע' }, { w: 'hen', he: 'תַּרְנְגֹלֶת' }, { w: 'pen', he: 'עֵט' }, { w: 'net', he: 'רֶשֶׁת' },
  { w: 'ten', he: 'עֶשֶׂר' }, { w: 'hip', he: 'מֹתֶן' },
  { w: 'rat', he: 'חֻלְדָּה' }, { w: 'map', he: 'מַפָּה' }, { w: 'man', he: 'אִישׁ' }, { w: 'mat', he: 'שָׁטִיחַ קָטָן' },
  { w: 'red', he: 'אָדֹם' }, { w: 'dad', he: 'אַבָּא' }, { w: 'mud', he: 'בֹּץ' },
  { w: 'dog', he: 'כֶּלֶב' }, { w: 'pig', he: 'חֲזִיר' }, { w: 'sun', he: 'שֶׁמֶשׁ' }, { w: 'cup', he: 'סֵפֶל' },
  { w: 'log', he: 'בּוּל עֵץ' }, { w: 'mop', he: 'מַגָּב' }, { w: 'pot', he: 'סִיר' }, { w: 'hot', he: 'חַם' },
  { w: 'leg', he: 'רֶגֶל' }, { w: 'lip', he: 'שָׂפָה' }, { w: 'gum', he: 'מַסְטִיק' }, { w: 'run', he: 'לָרוּץ' },
  { w: 'fan', he: 'מְאַוְרֵר' }, { w: 'fox', he: 'שׁוּעָל' }, { w: 'bus', he: 'אוֹטוֹבּוּס' }, { w: 'bed', he: 'מִטָּה' },
  { w: 'bag', he: 'תִּיק' }, { w: 'bat', he: 'עֲטַלֵּף' }, { w: 'fig', he: 'תְּאֵנָה' }, { w: 'bug', he: 'חֶרֶק' },
  { w: 'jam', he: 'רִבָּה' }, { w: 'jet', he: 'מָטוֹס סִילוֹן' }, { w: 'zip', he: 'רוֹכְסָן' }, { w: 'web', he: 'קוּרֵי עַכָּבִישׁ' },
  { w: 'wig', he: 'פֵּאָה' }, { w: 'jug', he: 'כַּד' },
  { w: 'van', he: 'מִסְחָרִית' }, { w: 'vet', he: 'וֶטֶרִינָר' }, { w: 'yes', he: 'כֵּן' }, { w: 'box', he: 'קֻפְסָה' },
  { w: 'six', he: 'שֵׁשׁ' }, { w: 'quiz', he: 'חִידוֹן' },
]
/** The words each letter group teaches on purpose (one list per LETTER_GROUPS entry): modeled, practiced, then checked
 *  in its words lesson and the only words its review and later reviews ask for. The map title of a words lesson is its
 *  list. Other decodable words are offered once as a guided "new word to try" and never checked. */
export const CORE_WORDS = [
  ['at', 'sat', 'pat', 'tap'], ['pin', 'sit', 'nap', 'tin'], ['cat', 'hen', 'kit', 'net'], ['rat', 'map', 'red', 'dad'],
  ['dog', 'sun', 'pot', 'leg'], ['fan', 'bed', 'bus', 'fig'], ['jam', 'zip', 'web', 'jug'], ['van', 'yes', 'box', 'quiz'],
]
/** Core words of groups 0..gi. */
export const coreUpTo = (gi: number) => CORE_WORDS.slice(0, Math.max(0, gi + 1)).flat()
/** Words a learner can sound out with the letters she has met. */
export const decodable = (known: string[]) => WORDS.filter((x) => x.w.split('').every((c) => known.includes(c)))

// ---------- Sight words (can't be sounded out; learned by heart) ----------
export interface SightWord { w: string; he: string; ex: string; exHe: string; pic: string }
export const SIGHT_WORDS: SightWord[] = [
  { w: 'I', he: 'אֲנִי', ex: 'I am a cat.', exHe: 'אֲנִי חֲתוּלָה.', pic: 'cat' },
  { w: 'a', he: '(מִלַּת יָחִיד)', ex: 'I see a dog.', exHe: 'אֲנִי רוֹאָה כֶּלֶב.', pic: 'dog' },
  { w: 'the', he: 'הַ־', ex: 'The sun is hot.', exHe: 'הַשֶּׁמֶשׁ חַמָּה.', pic: 'sun' },
  { w: 'is', he: '(הוּא / הִיא)', ex: 'It is red.', exHe: 'זֶה אָדֹם.', pic: 'red' },
  { w: 'see', he: 'רוֹאָה', ex: 'I see a pig.', exHe: 'אֲנִי רוֹאָה חֲזִיר.', pic: 'pig' },
  { w: 'my', he: 'שֶׁלִּי', ex: 'My hat is red.', exHe: 'הַכּוֹבַע שֶׁלִּי אָדֹם.', pic: 'hat' },
  { w: 'like', he: 'אוֹהֶבֶת', ex: 'I like jam.', exHe: 'אֲנִי אוֹהֶבֶת רִבָּה.', pic: 'jam' },
  { w: 'can', he: 'יְכוֹלָה', ex: 'I can run.', exHe: 'אֲנִי יְכוֹלָה לָרוּץ.', pic: 'run' },
  { w: 'you', he: 'אַתְּ / אַתָּה', ex: 'I see you.', exHe: 'אֲנִי רוֹאָה אוֹתָךְ.', pic: 'eye' },
  { w: 'it', he: 'זֶה', ex: 'It is a box.', exHe: 'זוֹ קֻפְסָה.', pic: 'box' },
  { w: 'and', he: 'וְ־', ex: 'A cat and a dog.', exHe: 'חָתוּל וְכֶלֶב.', pic: 'cat-and-dog' },
  { w: 'he', he: 'הוּא', ex: 'He is my dad.', exHe: 'הוּא אַבָּא שֶׁלִּי.', pic: 'dad' },
  { w: 'she', he: 'הִיא', ex: 'She is my mom.', exHe: 'הִיא אִמָּא שֶׁלִּי.', pic: 'mom' },
  { w: 'we', he: 'אֲנַחְנוּ', ex: 'We can sit.', exHe: 'אֲנַחְנוּ יְכוֹלוֹת לָשֶׁבֶת.', pic: 'sit' },
  { w: 'go', he: 'לָלֶכֶת / לִנְסֹעַ', ex: 'Go, go, go!', exHe: 'קָדִימָה, קָדִימָה!', pic: 'run' },
  { w: 'no', he: 'לֹא', ex: 'No, it is not hot.', exHe: 'לֹא, זֶה לֹא חַם.', pic: 'no' },
  { w: 'look', he: 'תִּרְאִי / תִּסְתַּכְּלִי', ex: 'Look at the bus!', exHe: 'תִּרְאִי אֶת הָאוֹטוֹבּוּס!', pic: 'bus' },
  { w: 'this', he: 'זֶה / זֹאת', ex: 'This is my bag.', exHe: 'זֶה הַתִּיק שֶׁלִּי.', pic: 'bag' },
  { w: 'have', he: 'יֵשׁ לִי', ex: 'I have a pen.', exHe: 'יֵשׁ לִי עֵט.', pic: 'pen' },
  { w: 'to', he: 'אֶל / לְ־', ex: 'Go to bed.', exHe: 'לְכִי לִישֹׁן.', pic: 'bed' },
]
/** Sight words in teaching order, 4 per lesson. */
export const SIGHT_LESSONS = [['I', 'a', 'the', 'is'], ['see', 'my', 'like', 'can'], ['you', 'it', 'and', 'he'], ['she', 'we', 'go', 'no'], ['look', 'this', 'have', 'to']]

// ---------- Sentences (only decodable words + sight words) ----------
export interface Sentence { s: string; he: string; pic: string; lesson: number }
export const SENTENCES: Sentence[] = [
  { s: 'I see a cat.', he: 'אֲנִי רוֹאָה חָתוּל.', pic: 'cat', lesson: 1 },
  { s: 'I see a dog.', he: 'אֲנִי רוֹאָה כֶּלֶב.', pic: 'dog', lesson: 1 },
  { s: 'The sun is hot.', he: 'הַשֶּׁמֶשׁ חַמָּה.', pic: 'sun', lesson: 1 },
  { s: 'It is a pig.', he: 'זֶה חֲזִיר.', pic: 'pig', lesson: 1 },
  { s: 'My hat is red.', he: 'הַכּוֹבַע שֶׁלִּי אָדֹם.', pic: 'red-hat', lesson: 2 },
  { s: 'I like jam.', he: 'אֲנִי אוֹהֶבֶת רִבָּה.', pic: 'jam', lesson: 2 },
  { s: 'I can run.', he: 'אֲנִי יְכוֹלָה לָרוּץ.', pic: 'run', lesson: 2 },
  { s: 'The cat is on the mat.', he: 'הֶחָתוּל עַל הַשָּׁטִיחַ.', pic: 'cat-on-mat', lesson: 2 },
  { s: 'A cat and a dog.', he: 'חָתוּל וְכֶלֶב.', pic: 'cat-and-dog', lesson: 3 },
  { s: 'It is in the box.', he: 'זֶה בַּקֻּפְסָה.', pic: 'box', lesson: 3 },
  { s: 'He has a big bag.', he: 'יֵשׁ לוֹ תִּיק גָּדוֹל.', pic: 'bag', lesson: 3 },
  { s: 'The hen is in the pen.', he: 'הַתַּרְנְגֹלֶת בַּלּוּל.', pic: 'hen', lesson: 3 },
  { s: 'She can see the bus.', he: 'הִיא רוֹאָה אֶת הָאוֹטוֹבּוּס.', pic: 'bus', lesson: 4 },
  { s: 'We sit in the sun.', he: 'אֲנַחְנוּ יוֹשְׁבוֹת בַּשֶּׁמֶשׁ.', pic: 'sun', lesson: 4 },
  { s: 'The fox is in the log.', he: 'הַשּׁוּעָל בְּתוֹךְ בּוּל הָעֵץ.', pic: 'fox', lesson: 4 },
  { s: 'No, the pot is hot!', he: 'לֹא, הַסִּיר חַם!', pic: 'pot', lesson: 4 },
  { s: 'Look at the big red bus!', he: 'תִּרְאִי אֶת הָאוֹטוֹבּוּס הָאָדֹם הַגָּדוֹל!', pic: 'bus', lesson: 5 },
  { s: 'This is my pet.', he: 'זוֹ חַיַּת הַמַּחְמָד שֶׁלִּי.', pic: 'rabbit', lesson: 5 },
  { s: 'I have a pen and a bag.', he: 'יֵשׁ לִי עֵט וְתִיק.', pic: 'pen', lesson: 5 },
  { s: 'Go to bed, little pig.', he: 'לֵךְ לִישֹׁן, חֲזַרְזִיר.', pic: 'pig', lesson: 5 },
  { s: 'The bug is on my leg.', he: 'הַחֶרֶק עַל הָרֶגֶל שֶׁלִּי.', pic: 'bug', lesson: 6 },
  { s: 'Dad and I get on the bus.', he: 'אַבָּא וַאֲנִי עוֹלִים לָאוֹטוֹבּוּס.', pic: 'bus', lesson: 6 },
  { s: 'I can see a fox and a hen.', he: 'אֲנִי רוֹאָה שׁוּעָל וְתַרְנְגֹלֶת.', pic: 'fox', lesson: 6 },
  { s: 'Is it a cat? No, it is a dog!', he: 'זֶה חָתוּל? לֹא, זֶה כֶּלֶב!', pic: 'dog', lesson: 6 },
]
export const SENTENCE_LESSONS = 6

// ---------- Stories (each page is one short sentence with a picture) ----------
export interface Story { id: string; title: string; titleHe: string; pages: { s: string; he: string; pic: string }[]; q: { he: string; options: string[]; answer: string } }
export const STORIES: Story[] = [
  { id: 'cat-nap', title: 'The Cat Naps', titleHe: 'הֶחָתוּל מְנַמְנֵם', pages: [
    { s: 'I see a cat.', he: 'אֲנִי רוֹאָה חָתוּל.', pic: 'cat' },
    { s: 'The cat is on the mat.', he: 'הֶחָתוּל עַל הַשָּׁטִיחַ.', pic: 'cat-on-mat' },
    { s: 'The sun is hot.', he: 'הַשֶּׁמֶשׁ חַמָּה.', pic: 'sun' },
    { s: 'The cat naps in the sun.', he: 'הֶחָתוּל מְנַמְנֵם בַּשֶּׁמֶשׁ.', pic: 'nap' }],
    q: { he: 'אֵיפֹה הֶחָתוּל מְנַמְנֵם?', options: ['sun', 'bus', 'box'], answer: 'sun' } },
  { id: 'red-bus', title: 'The Red Bus', titleHe: 'הָאוֹטוֹבּוּס הָאָדֹם', pages: [
    { s: 'Look at the bus!', he: 'תִּרְאִי אֶת הָאוֹטוֹבּוּס!', pic: 'bus' },
    { s: 'The bus is big and red.', he: 'הָאוֹטוֹבּוּס גָּדוֹל וְאָדֹם.', pic: 'bus' },
    { s: 'Dad and I get on the bus.', he: 'אַבָּא וַאֲנִי עוֹלִים לָאוֹטוֹבּוּס.', pic: 'dad' },
    { s: 'We go to the zoo!', he: 'אֲנַחְנוּ נוֹסְעִים לְגַן הַחַיּוֹת!', pic: 'zoo' }],
    q: { he: 'לְאָן הֵם נוֹסְעִים?', options: ['zoo', 'bed', 'sun'], answer: 'zoo' } },
  { id: 'fox-hen', title: 'The Fox and the Hen', titleHe: 'הַשּׁוּעָל וְהַתַּרְנְגֹלֶת', pages: [
    { s: 'The hen is in the pen.', he: 'הַתַּרְנְגֹלֶת בַּלּוּל.', pic: 'hen' },
    { s: 'A fox can see the hen.', he: 'שׁוּעָל רוֹאֶה אֶת הַתַּרְנְגֹלֶת.', pic: 'fox' },
    { s: 'The hen can run!', he: 'הַתַּרְנְגֹלֶת יְכוֹלָה לָרוּץ!', pic: 'run' },
    { s: 'The fox is sad. The hen is not.', he: 'הַשּׁוּעָל עָצוּב. הַתַּרְנְגֹלֶת לֹא.', pic: 'fox' }],
    q: { he: 'מִי בָּרְחָה מֵהַשּׁוּעָל?', options: ['hen', 'cat', 'pig'], answer: 'hen' } },
  { id: 'my-bunny', title: 'My Bunny', titleHe: 'הָאַרְנָבוֹנֶת שֶׁלִּי', pages: [
    { s: 'This is my pet.', he: 'זוֹ חַיַּת הַמַּחְמָד שֶׁלִּי.', pic: 'rabbit' },
    { s: 'She likes to hop.', he: 'הִיא אוֹהֶבֶת לִקְפֹּץ.', pic: 'jump' },
    { s: 'She has a red hat.', he: 'יֵשׁ לָהּ כּוֹבַע אָדֹם.', pic: 'red-hat' },
    { s: 'I love my bunny!', he: 'אֲנִי אוֹהֶבֶת אֶת הָאַרְנָבוֹנֶת שֶׁלִּי!', pic: 'heart' }],
    q: { he: 'אֵיזֶה כּוֹבַע יֵשׁ לָהּ?', options: ['red-hat', 'cap', 'crown'], answer: 'red-hat' } },
  { id: 'big-pig', title: 'The Big Pig', titleHe: 'הַחֲזִיר הַגָּדוֹל', pages: [
    { s: 'It is a big pig.', he: 'זֶה חֲזִיר גָּדוֹל.', pic: 'pig' },
    { s: 'The pig is in the mud.', he: 'הַחֲזִיר בַּבֹּץ.', pic: 'mud' },
    { s: 'The pig likes the mud.', he: 'הַחֲזִיר אוֹהֵב אֶת הַבֹּץ.', pic: 'pig' },
    { s: 'Go to bed, big pig!', he: 'לֵךְ לִישֹׁן, חֲזִיר גָּדוֹל!', pic: 'bed' }],
    q: { he: 'אֵיפֹה הַחֲזִיר מְשַׂחֵק?', options: ['mud', 'bus', 'cup'], answer: 'mud' } },
  { id: 'six-ants', title: 'Six Ants', titleHe: 'שֵׁשׁ נְמָלִים', pages: [
    { s: 'I see six ants.', he: 'אֲנִי רוֹאָה שֵׁשׁ נְמָלִים.', pic: 'ant' },
    { s: 'The ants like jam.', he: 'הַנְּמָלִים אוֹהֲבוֹת רִבָּה.', pic: 'jam' },
    { s: 'The jam is in a pot.', he: 'הָרִבָּה בְּתוֹךְ סִיר.', pic: 'pot' },
    { s: 'The ants get in the pot. Yum!', he: 'הַנְּמָלִים נִכְנָסוֹת לַסִּיר. יַאמִּי!', pic: 'ant' }],
    q: { he: 'מָה הַנְּמָלִים אוֹהֲבוֹת?', options: ['jam', 'egg', 'hat'], answer: 'jam' } },
]

// ---------- Everyday vocabulary (free play: food, clothes, colours, numbers, body, actions...) ----------
export type VocabCat = 'animals' | 'food' | 'colors' | 'numbers' | 'clothes' | 'body' | 'family' | 'toys' | 'home' | 'actions' | 'feelings'
export interface Vocab { en: string; he: string; cat: VocabCat; color?: string; num?: number }
const v = (cat: VocabCat, en: string, he: string): Vocab => ({ cat, en, he })
const col = (en: string, he: string, color: string): Vocab => ({ cat: 'colors', en, he, color })
const num = (n: number, en: string, he: string): Vocab => ({ cat: 'numbers', en, he, num: n })
export const VOCAB: Vocab[] = [
  v('animals', 'cat', 'חָתוּל'), v('animals', 'dog', 'כֶּלֶב'), v('animals', 'bird', 'צִפּוֹר'), v('animals', 'fish', 'דָּג'),
  v('animals', 'horse', 'סוּס'), v('animals', 'cow', 'פָּרָה'), v('animals', 'lion', 'אַרְיֵה'), v('animals', 'monkey', 'קוֹף'),
  v('animals', 'rabbit', 'אַרְנָב'), v('animals', 'duck', 'בַּרְוָז'), v('animals', 'frog', 'צְפַרְדֵּעַ'), v('animals', 'bear', 'דֹּב'),
  v('food', 'apple', 'תַּפּוּחַ'), v('food', 'banana', 'בָּנָנָה'), v('food', 'bread', 'לֶחֶם'), v('food', 'milk', 'חָלָב'),
  v('food', 'cake', 'עוּגָה'), v('food', 'egg', 'בֵּיצָה'), v('food', 'pizza', 'פִּיצָה'), v('food', 'water', 'מַיִם'),
  v('food', 'carrot', 'גֶּזֶר'), v('food', 'cookie', 'עוּגִיָּה'), v('food', 'cheese', 'גְּבִינָה'), v('food', 'grapes', 'עֲנָבִים'),
  v('food', 'strawberry', 'תּוּת'), v('food', 'ice cream', 'גְּלִידָה'), v('food', 'lettuce', 'חַסָּה'),
  col('red', 'אָדֹם', '#d9534a'), col('blue', 'כָּחֹל', '#4a7fc4'), col('yellow', 'צָהֹב', '#f1c24a'), col('green', 'יָרֹק', '#6aa85a'),
  col('pink', 'וָרֹד', '#ec8fae'), col('purple', 'סָגֹל', '#9a72c2'), col('orange', 'כָּתֹם', '#ec9443'), col('white', 'לָבָן', '#fdfaf3'),
  col('black', 'שָׁחֹר', '#3b3432'), col('brown', 'חוּם', '#94643d'),
  num(1, 'one', 'אַחַת'), num(2, 'two', 'שְׁתַּיִם'), num(3, 'three', 'שָׁלוֹשׁ'), num(4, 'four', 'אַרְבַּע'), num(5, 'five', 'חָמֵשׁ'),
  num(6, 'six', 'שֵׁשׁ'), num(7, 'seven', 'שֶׁבַע'), num(8, 'eight', 'שְׁמוֹנֶה'), num(9, 'nine', 'תֵּשַׁע'), num(10, 'ten', 'עֶשֶׂר'),
  v('clothes', 'shirt', 'חֻלְצָה'), v('clothes', 'shoes', 'נַעֲלַיִם'), v('clothes', 'dress', 'שִׂמְלָה'), v('clothes', 'socks', 'גַּרְבַּיִם'),
  v('clothes', 'hat', 'כּוֹבַע'), v('clothes', 'coat', 'מְעִיל'), v('clothes', 'scarf', 'צָעִיף'), v('clothes', 'glasses', 'מִשְׁקָפַיִם'),
  v('clothes', 'bow', 'פַּפְּיוֹן'), v('clothes', 'crown', 'כֶּתֶר'),
  v('body', 'hand', 'יָד'), v('body', 'eye', 'עַיִן'), v('body', 'nose', 'אַף'), v('body', 'ear', 'אֹזֶן'), v('body', 'mouth', 'פֶּה'),
  v('body', 'foot', 'כַּף רֶגֶל'), v('body', 'hair', 'שֵׂעָר'), v('body', 'arm', 'זְרוֹעַ'), v('body', 'leg', 'רֶגֶל'),
  v('family', 'mom', 'אִמָּא'), v('family', 'dad', 'אַבָּא'), v('family', 'baby', 'תִּינוֹק'), v('family', 'sister', 'אָחוֹת'),
  v('family', 'brother', 'אָח'), v('family', 'grandma', 'סָבְתָא'), v('family', 'grandpa', 'סַבָּא'),
  v('toys', 'ball', 'כַּדּוּר'), v('toys', 'teddy', 'דֻּבִּי'), v('toys', 'kite', 'עֲפִיפוֹן'), v('toys', 'robot', 'רוֹבּוֹט'),
  v('toys', 'drum', 'תֹּף'), v('toys', 'doll', 'בֻּבָּה'), v('toys', 'guitar', 'גִּיטָרָה'),
  v('home', 'bed', 'מִטָּה'), v('home', 'chair', 'כִּסֵּא'), v('home', 'sofa', 'סַפָּה'), v('home', 'lamp', 'מְנוֹרָה'),
  v('home', 'door', 'דֶּלֶת'), v('home', 'window', 'חַלּוֹן'), v('home', 'bath', 'אַמְבַּטְיָה'), v('home', 'soap', 'סַבּוֹן'),
  v('home', 'plant', 'עָצִיץ'), v('home', 'rug', 'שָׁטִיחַ'),
  v('actions', 'run', 'לָרוּץ'), v('actions', 'jump', 'לִקְפֹּץ'), v('actions', 'eat', 'לֶאֱכֹל'), v('actions', 'sleep', 'לִישֹׁן'),
  v('actions', 'dance', 'לִרְקֹד'), v('actions', 'read', 'לִקְרֹא'), v('actions', 'clap', 'לִמְחֹא כַּפַּיִם'), v('actions', 'wave', 'לְנַפְנֵף'),
  v('actions', 'swim', 'לִשְׂחוֹת'), v('actions', 'sing', 'לָשִׁיר'), v('actions', 'wash', 'לִרְחֹץ'), v('actions', 'play', 'לְשַׂחֵק'),
  v('feelings', 'happy', 'שְׂמֵחָה'), v('feelings', 'sad', 'עֲצוּבָה'), v('feelings', 'angry', 'כּוֹעֶסֶת'), v('feelings', 'sleepy', 'עֲיֵפָה'),
  v('feelings', 'hungry', 'רְעֵבָה'), v('feelings', 'dirty', 'מְלֻכְלֶכֶת'),
]
export const VOCAB_CATS: { id: VocabCat; he: string }[] = [
  { id: 'animals', he: 'חַיּוֹת' }, { id: 'food', he: 'אֹכֶל' }, { id: 'colors', he: 'צְבָעִים' }, { id: 'numbers', he: 'מִסְפָּרִים' },
  { id: 'clothes', he: 'בְּגָדִים' }, { id: 'body', he: 'חֶלְקֵי הַגּוּף' }, { id: 'family', he: 'מִשְׁפָּחָה' }, { id: 'toys', he: 'צַעֲצוּעִים' },
  { id: 'home', he: 'בַּבַּיִת' }, { id: 'actions', he: 'פְּעֻלּוֹת' }, { id: 'feelings', he: 'רְגָשׁוֹת' },
]
/** "Bunny says" commands for free play. */
export const COMMANDS: { en: string; word: string; anim: 'wave' | 'jump' | 'dance' | 'sleep' | 'eat' }[] = [
  { en: 'Touch your nose!', word: 'nose', anim: 'wave' }, { en: 'Touch your ear!', word: 'ear', anim: 'wave' },
  { en: 'Touch your mouth!', word: 'mouth', anim: 'wave' }, { en: 'Touch your hair!', word: 'hair', anim: 'wave' },
  { en: 'Wave your hand!', word: 'hand', anim: 'wave' }, { en: 'Stamp your foot!', word: 'foot', anim: 'jump' },
  { en: 'Jump!', word: 'jump', anim: 'jump' }, { en: 'Run!', word: 'run', anim: 'jump' }, { en: 'Dance!', word: 'dance', anim: 'dance' },
  { en: 'Sleep!', word: 'sleep', anim: 'sleep' }, { en: 'Eat!', word: 'eat', anim: 'eat' }, { en: 'Clap!', word: 'clap', anim: 'dance' },
  { en: 'Sing!', word: 'sing', anim: 'dance' },
]
/** Short everyday phrases the bunny says and the girls can learn in free play. */
export const PHRASES: { en: string; he: string; pic: string }[] = [
  { en: 'Hello!', he: 'שָׁלוֹם!', pic: 'wave' }, { en: 'Good morning!', he: 'בֹּקֶר טוֹב!', pic: 'sun' },
  { en: 'Good night!', he: 'לַיְלָה טוֹב!', pic: 'moon' }, { en: 'Thank you!', he: 'תּוֹדָה!', pic: 'heart' },
  { en: 'I am hungry.', he: 'אֲנִי רְעֵבָה.', pic: 'hungry' }, { en: 'I am happy.', he: 'אֲנִי שְׂמֵחָה.', pic: 'happy' },
  { en: 'I am sleepy.', he: 'אֲנִי עֲיֵפָה.', pic: 'sleepy' }, { en: "Let's play!", he: 'בּוֹאִי נְשַׂחֵק!', pic: 'ball' },
  { en: 'I love you!', he: 'אֲנִי אוֹהֶבֶת אוֹתָךְ!', pic: 'heart' }, { en: 'Yes!', he: 'כֵּן!', pic: 'yes' }, { en: 'No!', he: 'לֹא!', pic: 'no' },
]

// ---------- Shop & wardrobe (names are English words the girls learn) ----------
export type ShopCat = 'food' | 'clothes' | 'toys' | 'home'
export type Slot = 'head' | 'ears' | 'face' | 'neck' | 'body' | 'back'
export interface Item { id: string; cat: ShopCat; en: string; he: string; price: number; slot?: Slot; color?: string; boost?: number; minLevel?: number; free?: boolean }
export const ITEMS: Item[] = [
  { id: 'carrot', cat: 'food', en: 'carrot', he: 'גֶּזֶר', price: 0, boost: 20, free: true },
  { id: 'lettuce', cat: 'food', en: 'lettuce', he: 'חַסָּה', price: 0, boost: 15, free: true },
  { id: 'water', cat: 'food', en: 'water', he: 'מַיִם', price: 0, boost: 10, free: true },
  { id: 'apple', cat: 'food', en: 'apple', he: 'תַּפּוּחַ', price: 4, boost: 25 }, { id: 'banana', cat: 'food', en: 'banana', he: 'בָּנָנָה', price: 4, boost: 25 },
  { id: 'strawberry', cat: 'food', en: 'strawberry', he: 'תּוּת', price: 5, boost: 30 }, { id: 'grapes', cat: 'food', en: 'grapes', he: 'עֲנָבִים', price: 5, boost: 30 },
  { id: 'cookie', cat: 'food', en: 'cookie', he: 'עוּגִיָּה', price: 6, boost: 35 }, { id: 'cake', cat: 'food', en: 'cake', he: 'עוּגָה', price: 12, boost: 50, minLevel: 3 },
  { id: 'ice-cream', cat: 'food', en: 'ice cream', he: 'גְּלִידָה', price: 10, boost: 45, minLevel: 2 },
  { id: 'red-hat', cat: 'clothes', en: 'red hat', he: 'כּוֹבַע אָדֹם', price: 10, slot: 'head', color: '#d9534a' },
  { id: 'pink-bow', cat: 'clothes', en: 'pink bow', he: 'פַּפְּיוֹן וָרֹד', price: 8, slot: 'ears', color: '#ec8fae' },
  { id: 'blue-scarf', cat: 'clothes', en: 'blue scarf', he: 'צָעִיף כָּחֹל', price: 12, slot: 'neck', color: '#4a7fc4', minLevel: 2 },
  { id: 'yellow-dress', cat: 'clothes', en: 'yellow dress', he: 'שִׂמְלָה צְהֻבָּה', price: 18, slot: 'body', color: '#f1c24a', minLevel: 2 },
  { id: 'green-shirt', cat: 'clothes', en: 'green shirt', he: 'חֻלְצָה יְרֻקָּה', price: 14, slot: 'body', color: '#6aa85a', minLevel: 2 },
  { id: 'purple-glasses', cat: 'clothes', en: 'purple glasses', he: 'מִשְׁקָפַיִם סְגֻלִּים', price: 14, slot: 'face', color: '#9a72c2', minLevel: 3 },
  { id: 'flower-crown', cat: 'clothes', en: 'flower crown', he: 'זֵר פְּרָחִים', price: 16, slot: 'head', color: '#ec8fae', minLevel: 3 },
  { id: 'orange-cape', cat: 'clothes', en: 'orange cape', he: 'גְּלִימָה כְּתֻמָּה', price: 22, slot: 'back', color: '#ec9443', minLevel: 4 },
  { id: 'gold-crown', cat: 'clothes', en: 'gold crown', he: 'כֶּתֶר זָהָב', price: 30, slot: 'head', color: '#f1c24a', minLevel: 5 },
  { id: 'ball', cat: 'toys', en: 'ball', he: 'כַּדּוּר', price: 0, free: true }, { id: 'teddy', cat: 'toys', en: 'teddy', he: 'דֻּבִּי', price: 8 },
  { id: 'kite', cat: 'toys', en: 'kite', he: 'עֲפִיפוֹן', price: 10, minLevel: 2 }, { id: 'drum', cat: 'toys', en: 'drum', he: 'תֹּף', price: 10, minLevel: 2 },
  { id: 'guitar', cat: 'toys', en: 'guitar', he: 'גִּיטָרָה', price: 14, minLevel: 3 }, { id: 'robot', cat: 'toys', en: 'robot', he: 'רוֹבּוֹט', price: 16, minLevel: 4 },
  { id: 'rug', cat: 'home', en: 'rug', he: 'שָׁטִיחַ', price: 8 }, { id: 'lamp', cat: 'home', en: 'lamp', he: 'מְנוֹרָה', price: 8 },
  { id: 'plant', cat: 'home', en: 'plant', he: 'עָצִיץ', price: 6 }, { id: 'books', cat: 'home', en: 'books', he: 'סְפָרִים', price: 10, minLevel: 2 },
  { id: 'sofa', cat: 'home', en: 'sofa', he: 'סַפָּה', price: 20, minLevel: 3 }, { id: 'window', cat: 'home', en: 'window', he: 'חַלּוֹן', price: 12, minLevel: 2 },
]
export const itemById = (id: string) => ITEMS.find((i) => i.id === id)
export const BUNNY_COLORS = ['#fbf6ee', '#e9d3bd', '#c9b8a6', '#f3d1d6', '#d8d0ea', '#a8a09a']
export const BUNNY_NAMES = ['לוּלוּ', 'מִימִי', 'פּוֹפִּי', 'קוּקִי', 'נוּקִי', 'בֶּלָה', 'שׁוֹקוֹ', 'סֻכָּרִיָּה']

/** Picture ids used anywhere in the app (word slug: lower case, spaces -> '-'). The art library draws each one. */
export const picId = (w: string) => w.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '')
export function allPictureIds(): string[] {
  const s = new Set<string>()
  for (const l of Object.values(LETTERS)) { s.add(picId(l.word)); l.hunt.forEach((h) => s.add(picId(h))) }
  WORDS.forEach((x) => s.add(picId(x.w)))
  SIGHT_WORDS.forEach((x) => s.add(x.pic)); SENTENCES.forEach((x) => s.add(x.pic))
  STORIES.forEach((st) => { st.pages.forEach((p) => s.add(p.pic)); st.q.options.forEach((o) => s.add(o)) })
  VOCAB.filter((x) => x.cat !== 'colors' && x.cat !== 'numbers').forEach((x) => s.add(picId(x.en)))
  PHRASES.forEach((x) => s.add(x.pic)); ITEMS.forEach((x) => s.add(x.id))
  return [...s].sort()
}
