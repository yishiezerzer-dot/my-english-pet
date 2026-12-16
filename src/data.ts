// Educational + game content. Everything is data-driven so new letters/words/items can be added here.
export type PetKind = 'kitten' | 'puppy' | 'bunny' | 'fox' | 'panda' | 'hamster' | 'unicorn' | 'dragon'
export type RoomId = 'bedroom' | 'kitchen' | 'bathroom' | 'garden' | 'playground' | 'clothes' | 'toys' | 'adventure'
export type ProfileId = 'coral' | 'shanel'

export const PETS: { kind: PetKind; he: string; en: string; colors: string[]; sound: string; say: string }[] = [
  { kind: 'kitten', he: 'חתלתול', en: 'kitten', colors: ['#ffc58a', '#c9c9d6', '#fff1dc', '#8f7a6a', '#ffb3c7', '#f4a261'], sound: 'meow', say: 'מיאו' },
  { kind: 'puppy', he: 'כלבלב', en: 'puppy', colors: ['#e0b080', '#fff1dc', '#9c7a5b', '#c9c9d6', '#f4a261', '#ffd7a8'], sound: 'woof', say: 'הב הב' },
  { kind: 'bunny', he: 'ארנבון', en: 'bunny', colors: ['#ffffff', '#ffc2d9', '#d9c7ff', '#cfe9ff', '#e8d5b7', '#ffe29a'], sound: 'squeak', say: 'איי' },
  { kind: 'fox', he: 'שועל', en: 'fox', colors: ['#f48a3c', '#ffb36b', '#d9d9e3', '#c96b3a', '#ffd166', '#a9d6e5'], sound: 'yip', say: 'יפ יפ' },
  { kind: 'panda', he: 'פנדה', en: 'panda', colors: ['#ffffff', '#ffe3ef', '#e3f2ff', '#e6ffe9', '#fff4cf', '#efe3ff'], sound: 'munch', say: 'אמממ' },
  { kind: 'hamster', he: 'אוגר', en: 'hamster', colors: ['#f2c88b', '#ffe8c7', '#d9a066', '#e8e8f0', '#ffc2d9', '#bfa58a'], sound: 'squeak', say: 'צ׳יק צ׳יק' },
  { kind: 'unicorn', he: 'חד קרן', en: 'unicorn', colors: ['#ffffff', '#ffd1ec', '#d9c7ff', '#c7ecff', '#ffe6a8', '#c9ffe0'], sound: 'sparkle', say: 'היי' },
  { kind: 'dragon', he: 'דרקון', en: 'dragon', colors: ['#7fd6a0', '#9ad0ff', '#ff9aa8', '#c9a3ff', '#ffd166', '#ff9f68'], sound: 'roar', say: 'רר' },
]

export const PET_NAMES = ['לולו', 'מימי', 'פופי', 'קוקי', 'נוקי', 'בלה', 'ג׳ינג׳י', 'סוכר']

export const WALLS: Record<string, { a: string; b: string; he: string }> = {
  'wall-pink': { a: '#ffd9e8', b: '#ffc2da', he: 'ורוד' },
  'wall-blue': { a: '#d6ecff', b: '#b9dcff', he: 'כחול' },
  'wall-mint': { a: '#d6f7e6', b: '#b6ecd0', he: 'ירוק' },
  'wall-lilac': { a: '#e6dbff', b: '#d2c0ff', he: 'סגול' },
  'wall-sun': { a: '#fff0c2', b: '#ffe08f', he: 'צהוב' },
}

// ---------- Letters ----------
export const PHONICS_ORDER = 'satpinckehrmdgoulfbjzwvyxq'.split('')
export interface LetterInfo { name: string; sound: string; word: string; emoji: string; he: string }
// name = respelling TTS reads reliably; sound = respelled isolated sound (fallback only — recordings in public/audio/phonemes/<l>.mp3 win)
export const LETTERS: Record<string, LetterInfo> = {
  s: { name: 'ess', sound: 'sssss', word: 'sun', emoji: '☀️', he: 'שמש' },
  a: { name: 'ay', sound: 'aah', word: 'apple', emoji: '🍎', he: 'תפוח' },
  t: { name: 'tee', sound: 'tuh', word: 'tiger', emoji: '🐯', he: 'נמר' },
  p: { name: 'pee', sound: 'puh', word: 'pig', emoji: '🐷', he: 'חזיר' },
  i: { name: 'eye', sound: 'ih', word: 'insect', emoji: '🐜', he: 'חרק' },
  n: { name: 'en', sound: 'nnnnn', word: 'nose', emoji: '👃', he: 'אף' },
  c: { name: 'see', sound: 'kuh', word: 'cat', emoji: '🐱', he: 'חתול' },
  k: { name: 'kay', sound: 'kuh', word: 'kite', emoji: '🪁', he: 'עפיפון' },
  e: { name: 'ee', sound: 'eh', word: 'egg', emoji: '🥚', he: 'ביצה' },
  h: { name: 'aitch', sound: 'hhh', word: 'hat', emoji: '🎩', he: 'כובע' },
  r: { name: 'ar', sound: 'rrrr', word: 'rainbow', emoji: '🌈', he: 'קשת' },
  m: { name: 'em', sound: 'mmmmm', word: 'moon', emoji: '🌙', he: 'ירח' },
  d: { name: 'dee', sound: 'duh', word: 'dog', emoji: '🐶', he: 'כלב' },
  g: { name: 'gee', sound: 'guh', word: 'goat', emoji: '🐐', he: 'עז' },
  o: { name: 'oh', sound: 'aw', word: 'octopus', emoji: '🐙', he: 'תמנון' },
  u: { name: 'you', sound: 'uh', word: 'umbrella', emoji: '☂️', he: 'מטרייה' },
  l: { name: 'el', sound: 'llll', word: 'lion', emoji: '🦁', he: 'אריה' },
  f: { name: 'eff', sound: 'ffff', word: 'fish', emoji: '🐟', he: 'דג' },
  b: { name: 'bee', sound: 'buh', word: 'ball', emoji: '⚽', he: 'כדור' },
  j: { name: 'jay', sound: 'juh', word: 'juice', emoji: '🧃', he: 'מיץ' },
  z: { name: 'zee', sound: 'zzzz', word: 'zebra', emoji: '🦓', he: 'זברה' },
  w: { name: 'double you', sound: 'wuh', word: 'worm', emoji: '🪱', he: 'תולעת' },
  v: { name: 'vee', sound: 'vvvv', word: 'van', emoji: '🚐', he: 'ואן' },
  y: { name: 'why', sound: 'yuh', word: 'yo-yo', emoji: '🪀', he: 'יו-יו' },
  x: { name: 'ex', sound: 'ks', word: 'box', emoji: '📦', he: 'קופסה' },
  q: { name: 'cue', sound: 'kwuh', word: 'queen', emoji: '👸', he: 'מלכה' },
}
export const CONFUSABLE = ['bd', 'pq', 'mn', 'ij', 'ce', 'gq', 'ou', 'sz', 'vw', 'kh', 'lt', 'fi']

// ---------- Decodable words (CVC) ----------
export interface WordInfo { w: string; emoji: string; he: string }
export const WORDS: WordInfo[] = [
  { w: 'sat', emoji: '🧘', he: 'ישבה' }, { w: 'pin', emoji: '📌', he: 'סיכה' }, { w: 'tap', emoji: '🚰', he: 'ברז' },
  { w: 'pan', emoji: '🍳', he: 'מחבת' }, { w: 'nap', emoji: '😴', he: 'תנומה' }, { w: 'ant', emoji: '🐜', he: 'נמלה' },
  { w: 'cat', emoji: '🐱', he: 'חתול' }, { w: 'hat', emoji: '🎩', he: 'כובע' }, { w: 'pen', emoji: '🖊️', he: 'עט' },
  { w: 'hen', emoji: '🐔', he: 'תרנגולת' }, { w: 'net', emoji: '🥅', he: 'רשת' }, { w: 'map', emoji: '🗺️', he: 'מפה' },
  { w: 'dog', emoji: '🐶', he: 'כלב' }, { w: 'pig', emoji: '🐷', he: 'חזיר' }, { w: 'sun', emoji: '☀️', he: 'שמש' },
  { w: 'bus', emoji: '🚌', he: 'אוטובוס' }, { w: 'bed', emoji: '🛏️', he: 'מיטה' }, { w: 'cup', emoji: '☕', he: 'כוס' },
  { w: 'fox', emoji: '🦊', he: 'שועל' }, { w: 'van', emoji: '🚐', he: 'ואן' }, { w: 'web', emoji: '🕸️', he: 'קורי עכביש' },
  { w: 'log', emoji: '🪵', he: 'בול עץ' }, { w: 'rat', emoji: '🐀', he: 'חולדה' }, { w: 'mop', emoji: '🧹', he: 'מגב' },
  { w: 'jug', emoji: '🫗', he: 'קנקן' }, { w: 'zip', emoji: '🤐', he: 'רוכסן' },
]

// ---------- Vocabulary ----------
export type VocabCat = 'animals' | 'food' | 'colors' | 'numbers' | 'clothes' | 'body' | 'family' | 'toys' | 'school' | 'furniture' | 'actions' | 'emotions'
export interface Vocab { en: string; he: string; cat: VocabCat; emoji?: string; color?: string; num?: number }
export const VOCAB_CATS: { id: VocabCat; he: string; emoji: string }[] = [
  { id: 'animals', he: 'חיות', emoji: '🦁' }, { id: 'food', he: 'אוכל', emoji: '🍎' }, { id: 'colors', he: 'צבעים', emoji: '🎨' },
  { id: 'numbers', he: 'מספרים', emoji: '🔢' }, { id: 'clothes', he: 'בגדים', emoji: '👕' }, { id: 'body', he: 'חלקי הגוף', emoji: '🖐️' },
  { id: 'family', he: 'משפחה', emoji: '👪' }, { id: 'toys', he: 'צעצועים', emoji: '🧸' }, { id: 'school', he: 'בית ספר', emoji: '🎒' },
  { id: 'furniture', he: 'רהיטים', emoji: '🛋️' }, { id: 'actions', he: 'פעולות', emoji: '🏃' }, { id: 'emotions', he: 'רגשות', emoji: '😊' },
]
const v = (cat: VocabCat, en: string, he: string, emoji: string): Vocab => ({ cat, en, he, emoji })
const col = (en: string, he: string, color: string): Vocab => ({ cat: 'colors', en, he, color })
const num = (n: number, en: string, he: string): Vocab => ({ cat: 'numbers', en, he, num: n })
export const VOCAB: Vocab[] = [
  v('animals', 'cat', 'חתול', '🐱'), v('animals', 'dog', 'כלב', '🐶'), v('animals', 'bird', 'ציפור', '🐦'), v('animals', 'fish', 'דג', '🐟'),
  v('animals', 'horse', 'סוס', '🐴'), v('animals', 'cow', 'פרה', '🐮'), v('animals', 'lion', 'אריה', '🦁'), v('animals', 'monkey', 'קוף', '🐵'),
  v('food', 'apple', 'תפוח', '🍎'), v('food', 'banana', 'בננה', '🍌'), v('food', 'bread', 'לחם', '🍞'), v('food', 'milk', 'חלב', '🥛'),
  v('food', 'cake', 'עוגה', '🍰'), v('food', 'egg', 'ביצה', '🥚'), v('food', 'pizza', 'פיצה', '🍕'), v('food', 'water', 'מים', '💧'),
  col('red', 'אדום', '#ef4b4b'), col('blue', 'כחול', '#3b82f6'), col('yellow', 'צהוב', '#facc15'), col('green', 'ירוק', '#22c55e'),
  col('pink', 'ורוד', '#f472b6'), col('purple', 'סגול', '#a855f7'), col('orange', 'כתום', '#fb923c'), col('white', 'לבן', '#ffffff'),
  num(1, 'one', 'אחד'), num(2, 'two', 'שניים'), num(3, 'three', 'שלוש'), num(4, 'four', 'ארבע'), num(5, 'five', 'חמש'), num(6, 'six', 'שש'),
  v('clothes', 'shirt', 'חולצה', '👕'), v('clothes', 'shoes', 'נעליים', '👟'), v('clothes', 'dress', 'שמלה', '👗'), v('clothes', 'socks', 'גרביים', '🧦'),
  v('clothes', 'hat', 'כובע', '🧢'), v('clothes', 'coat', 'מעיל', '🧥'),
  v('body', 'hand', 'יד', '✋'), v('body', 'eye', 'עין', '👁️'), v('body', 'nose', 'אף', '👃'), v('body', 'ear', 'אוזן', '👂'),
  v('body', 'mouth', 'פה', '👄'), v('body', 'foot', 'כף רגל', '🦶'),
  v('family', 'mom', 'אמא', '👩'), v('family', 'dad', 'אבא', '👨'), v('family', 'baby', 'תינוק', '👶'), v('family', 'sister', 'אחות', '👧'),
  v('family', 'brother', 'אח', '👦'), v('family', 'grandma', 'סבתא', '👵'),
  v('toys', 'ball', 'כדור', '⚽'), v('toys', 'teddy', 'דובי', '🧸'), v('toys', 'kite', 'עפיפון', '🪁'), v('toys', 'robot', 'רובוט', '🤖'),
  v('toys', 'drum', 'תוף', '🥁'), v('toys', 'doll', 'בובה', '🪆'),
  v('school', 'book', 'ספר', '📖'), v('school', 'pen', 'עט', '🖊️'), v('school', 'bag', 'תיק', '🎒'), v('school', 'pencil', 'עיפרון', '✏️'),
  v('school', 'scissors', 'מספריים', '✂️'), v('school', 'ruler', 'סרגל', '📏'),
  v('furniture', 'bed', 'מיטה', '🛏️'), v('furniture', 'chair', 'כיסא', '🪑'), v('furniture', 'sofa', 'ספה', '🛋️'), v('furniture', 'lamp', 'מנורה', '💡'),
  v('furniture', 'door', 'דלת', '🚪'), v('furniture', 'window', 'חלון', '🪟'),
  v('actions', 'run', 'לרוץ', '🏃'), v('actions', 'jump', 'לקפוץ', '🤸'), v('actions', 'eat', 'לאכול', '🍽️'), v('actions', 'sleep', 'לישון', '😴'),
  v('actions', 'dance', 'לרקוד', '💃'), v('actions', 'read', 'לקרוא', '📚'),
  v('emotions', 'happy', 'שמח', '😊'), v('emotions', 'sad', 'עצוב', '😢'), v('emotions', 'angry', 'כועס', '😠'), v('emotions', 'sleepy', 'עייף', '🥱'),
  v('emotions', 'scared', 'מפחד', '😨'), v('emotions', 'surprised', 'מופתע', '😮'),
  // added for the pet mini-games (src/games): feed, balloons, "Bunny says"
  v('animals', 'rabbit', 'ארנב', '🐰'), v('animals', 'duck', 'ברווז', '🦆'), v('animals', 'frog', 'צפרדע', '🐸'), v('animals', 'bear', 'דוב', '🐻'),
  v('food', 'carrot', 'גזר', '🥕'), v('food', 'cookie', 'עוגייה', '🍪'), v('food', 'cheese', 'גבינה', '🧀'), v('food', 'grapes', 'ענבים', '🍇'),
  v('food', 'strawberry', 'תות', '🍓'),
  col('black', 'שחור', '#2b2b36'), col('brown', 'חום', '#8b5a2b'),
  num(7, 'seven', 'שבע'), num(8, 'eight', 'שמונה'), num(9, 'nine', 'תשע'), num(10, 'ten', 'עשר'),
  v('body', 'hair', 'שיער', '💇‍♀️'), v('body', 'arm', 'זרוע', '💪'), v('body', 'leg', 'רגל', '🦵'),
  v('family', 'grandpa', 'סבא', '👴'),
  v('actions', 'clap', 'למחוא כפיים', '👏'), v('actions', 'wave', 'לנפנף', '👋'), v('actions', 'swim', 'לשחות', '🏊'), v('actions', 'sing', 'לשיר', '🎤'),
]
/** "Bunny says" commands: spoken English instruction → the vocab word it practises (skill key vocab:<cat>:<word>). */
export const COMMANDS: { en: string; word: string; cat: 'body' | 'actions'; anim: string }[] = [
  { en: 'Touch your nose!', word: 'nose', cat: 'body', anim: 'wave' }, { en: 'Touch your ear!', word: 'ear', cat: 'body', anim: 'wave' },
  { en: 'Touch your mouth!', word: 'mouth', cat: 'body', anim: 'wave' }, { en: 'Touch your eye!', word: 'eye', cat: 'body', anim: 'wave' },
  { en: 'Touch your hair!', word: 'hair', cat: 'body', anim: 'wave' }, { en: 'Touch your arm!', word: 'arm', cat: 'body', anim: 'wave' },
  { en: 'Touch your leg!', word: 'leg', cat: 'body', anim: 'jump' }, { en: 'Wave your hand!', word: 'hand', cat: 'body', anim: 'wave' },
  { en: 'Stamp your foot!', word: 'foot', cat: 'body', anim: 'jump' },
  { en: 'Jump!', word: 'jump', cat: 'actions', anim: 'jump' }, { en: 'Run!', word: 'run', cat: 'actions', anim: 'jump' },
  { en: 'Dance!', word: 'dance', cat: 'actions', anim: 'dance' }, { en: 'Sleep!', word: 'sleep', cat: 'actions', anim: 'sleep' },
  { en: 'Eat!', word: 'eat', cat: 'actions', anim: 'eat' }, { en: 'Clap!', word: 'clap', cat: 'actions', anim: 'dance' },
  { en: 'Wave!', word: 'wave', cat: 'actions', anim: 'wave' }, { en: 'Swim!', word: 'swim', cat: 'actions', anim: 'wave' },
  { en: 'Sing!', word: 'sing', cat: 'actions', anim: 'dance' },
]
export const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'.split('')

export interface Phrase { en: string; he: string; emoji: string }
export const PHRASES: Phrase[] = [
  { en: 'Hello!', he: 'שלום!', emoji: '👋' }, { en: 'Good morning!', he: 'בוקר טוב!', emoji: '🌅' },
  { en: 'Thank you!', he: 'תודה!', emoji: '🙏' }, { en: 'I am hungry.', he: 'אני רעבה.', emoji: '🤤' },
  { en: 'I am happy.', he: 'אני שמחה.', emoji: '😄' }, { en: 'I want water.', he: 'אני רוצה מים.', emoji: '🚰' },
  { en: "Let's play!", he: 'בואו נשחק!', emoji: '🎾' }, { en: 'Good night!', he: 'לילה טוב!', emoji: '🌙' },
  { en: 'Yes!', he: 'כן!', emoji: '👍' }, { en: 'No!', he: 'לא!', emoji: '👎' },
  { en: 'I am sad.', he: 'אני עצובה.', emoji: '😢' }, { en: 'I like apples.', he: 'אני אוהבת תפוחים.', emoji: '🍎😋' },
  { en: 'Happy birthday!', he: 'יום הולדת שמח!', emoji: '🎂' }, { en: 'I love you!', he: 'אני אוהבת אותך!', emoji: '🥰' },
]
export const SENTENCES: { s: string; emoji: string; he: string; needs: string }[] = [
  { s: 'I see a cat.', emoji: '🐱', he: 'אני רואה חתול', needs: 'cat' },
  { s: 'I see a dog.', emoji: '🐶', he: 'אני רואה כלב', needs: 'dog' },
  { s: 'I have a hat.', emoji: '🎩', he: 'יש לי כובע', needs: 'hat' },
  { s: 'The sun is hot.', emoji: '☀️', he: 'השמש חמה', needs: 'sun' },
  { s: 'I like my pet.', emoji: '🐾', he: 'אני אוהבת את חיית המחמד שלי', needs: '' },
]

// ---------- Shop ----------
export type ShopCat = 'food' | 'cloth' | 'toy' | 'decor'
export interface Item { id: string; cat: ShopCat; en: string; he: string; price: number; emoji?: string; color?: string; slot?: string; kind?: string; free?: boolean; boost?: number }
export const ITEMS: Item[] = [
  { id: 'bread', cat: 'food', en: 'bread', he: 'לחם', price: 0, emoji: '🍞', free: true, boost: 20 },
  { id: 'water', cat: 'food', en: 'water', he: 'מים', price: 0, emoji: '💧', free: true, boost: 12 },
  { id: 'apple', cat: 'food', en: 'apple', he: 'תפוח', price: 5, emoji: '🍎', boost: 30 },
  { id: 'banana', cat: 'food', en: 'banana', he: 'בננה', price: 5, emoji: '🍌', boost: 30 },
  { id: 'carrot', cat: 'food', en: 'carrot', he: 'גזר', price: 4, emoji: '🥕', boost: 28 },
  { id: 'milk', cat: 'food', en: 'milk', he: 'חלב', price: 4, emoji: '🥛', boost: 25 },
  { id: 'cookie', cat: 'food', en: 'cookie', he: 'עוגייה', price: 6, emoji: '🍪', boost: 35 },
  { id: 'pizza', cat: 'food', en: 'pizza', he: 'פיצה', price: 12, emoji: '🍕', boost: 50 },
  { id: 'icecream', cat: 'food', en: 'ice cream', he: 'גלידה', price: 10, emoji: '🍦', boost: 45 },
  { id: 'cake', cat: 'food', en: 'cake', he: 'עוגה', price: 15, emoji: '🍰', boost: 60 },
  { id: 'bow', cat: 'cloth', en: 'pink bow', he: 'פפיון ורוד', price: 8, color: '#ff7eb6', slot: 'ear', kind: 'bow' },
  { id: 'partyhat', cat: 'cloth', en: 'blue hat', he: 'כובע כחול', price: 10, color: '#4f8dff', slot: 'head', kind: 'partyhat' },
  { id: 'crown', cat: 'cloth', en: 'yellow crown', he: 'כתר צהוב', price: 20, color: '#ffd23f', slot: 'head', kind: 'crown' },
  { id: 'glasses', cat: 'cloth', en: 'purple glasses', he: 'משקפיים סגולים', price: 12, color: '#9b5de5', slot: 'face', kind: 'glasses' },
  { id: 'scarf', cat: 'cloth', en: 'red scarf', he: 'צעיף אדום', price: 12, color: '#ef476f', slot: 'neck', kind: 'scarf' },
  { id: 'bowtie', cat: 'cloth', en: 'green bow tie', he: 'עניבת פפיון ירוקה', price: 9, color: '#2fbf71', slot: 'neck', kind: 'bowtie' },
  { id: 'cape', cat: 'cloth', en: 'orange cape', he: 'גלימה כתומה', price: 25, color: '#ff9f1c', slot: 'back', kind: 'cape' },
  { id: 'flowers', cat: 'cloth', en: 'pink flowers', he: 'פרחים ורודים', price: 14, color: '#ff9ecb', slot: 'head', kind: 'flowers' },
  { id: 'ball', cat: 'toy', en: 'ball', he: 'כדור', price: 0, emoji: '⚽', free: true },
  { id: 'teddy', cat: 'toy', en: 'teddy', he: 'דובי', price: 8, emoji: '🧸' },
  { id: 'kite', cat: 'toy', en: 'kite', he: 'עפיפון', price: 10, emoji: '🪁' },
  { id: 'drum', cat: 'toy', en: 'drum', he: 'תוף', price: 10, emoji: '🥁' },
  { id: 'guitar', cat: 'toy', en: 'guitar', he: 'גיטרה', price: 12, emoji: '🎸' },
  { id: 'robot', cat: 'toy', en: 'robot', he: 'רובוט', price: 15, emoji: '🤖' },
  { id: 'wall-pink', cat: 'decor', en: 'pink wall', he: 'קיר ורוד', price: 0, kind: 'wall', free: true },
  { id: 'wall-blue', cat: 'decor', en: 'blue wall', he: 'קיר כחול', price: 0, kind: 'wall', free: true },
  { id: 'wall-mint', cat: 'decor', en: 'green wall', he: 'קיר ירוק', price: 0, kind: 'wall', free: true },
  { id: 'wall-lilac', cat: 'decor', en: 'purple wall', he: 'קיר סגול', price: 12, kind: 'wall' },
  { id: 'wall-sun', cat: 'decor', en: 'yellow wall', he: 'קיר צהוב', price: 12, kind: 'wall' },
  { id: 'rug', cat: 'decor', en: 'rug', he: 'שטיח', price: 10, kind: 'rug' },
  { id: 'lamp', cat: 'decor', en: 'lamp', he: 'מנורה', price: 8, kind: 'lamp' },
  { id: 'plant', cat: 'decor', en: 'plant', he: 'עציץ', price: 6, kind: 'plant' },
  { id: 'poster', cat: 'decor', en: 'picture', he: 'תמונה', price: 8, kind: 'poster' },
  { id: 'books', cat: 'decor', en: 'books', he: 'ספרים', price: 10, kind: 'books' },
]
export const itemById = (id: string) => ITEMS.find((i) => i.id === id)!

export const ROOMS: { id: RoomId; he: string; icon: string; cost: number }[] = [
  { id: 'bedroom', he: 'חדר השינה', icon: '🛏️', cost: 0 },
  { id: 'kitchen', he: 'מטבח', icon: '🍳', cost: 0 },
  { id: 'bathroom', he: 'מקלחת', icon: '🛁', cost: 0 },
  { id: 'garden', he: 'גינה', icon: '🌳', cost: 30 },
  { id: 'playground', he: 'מגרש המשחקים', icon: '🎠', cost: 60 },
  { id: 'clothes', he: 'חנות הבגדים', icon: '👗', cost: 0 },
  { id: 'toys', he: 'חנות הצעצועים', icon: '🧸', cost: 0 },
  { id: 'adventure', he: 'הרפתקה באנגלית', icon: '⭐', cost: 0 },
]

export const ACHIEVEMENTS: { id: string; he: string; icon: string }[] = [
  { id: 'first-letter', he: 'האות הראשונה', icon: '🔤' }, { id: 'five-letters', he: 'חמש אותיות', icon: '🖐️' },
  { id: 'first-master', he: 'למדתי אות עד הסוף', icon: '🏅' }, { id: 'first-word', he: 'המילה הראשונה', icon: '📖' },
  { id: 'coins-50', he: '50 מטבעות', icon: '🪙' }, { id: 'first-buy', he: 'קנייה ראשונה', icon: '🛍️' },
  { id: 'dressed', he: 'הלבשתי את החיה', icon: '👗' }, { id: 'three-days', he: 'שלושה ימי למידה', icon: '📅' },
  { id: 'try-again', he: 'לא מוותרת!', icon: '💪' },
]
