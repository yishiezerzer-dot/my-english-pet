// Everything the bunny says in English during free play. Each line is a literal inside sayEn('...') so the audio
// script (scripts/gen_audio.py) can pre-record it; `t` is the same text shown on screen, `he` its Hebrew meaning.
import { sayEn } from '../audio'

export interface Line { t: string; he: string; play: () => Promise<void> }
const ln = (t: string, he: string, play: () => Promise<void>): Line => ({ t, he, play })

// ---------- kitchen: food requests (by item id) ----------
export const FOOD_ASK: Record<string, Line> = {
  carrot: ln('I am hungry. I want a carrot!', 'אֲנִי רְעֵבָה. אֲנִי רוֹצָה גֶּזֶר!', () => sayEn('I am hungry. I want a carrot!')),
  lettuce: ln('I am hungry. I want some lettuce!', 'אֲנִי רְעֵבָה. אֲנִי רוֹצָה חַסָּה!', () => sayEn('I am hungry. I want some lettuce!')),
  water: ln('I am thirsty. I want some water!', 'אֲנִי צְמֵאָה. אֲנִי רוֹצָה מַיִם!', () => sayEn('I am thirsty. I want some water!')),
  apple: ln('I am hungry. I want an apple!', 'אֲנִי רְעֵבָה. אֲנִי רוֹצָה תַּפּוּחַ!', () => sayEn('I am hungry. I want an apple!')),
  banana: ln('I am hungry. I want a banana!', 'אֲנִי רְעֵבָה. אֲנִי רוֹצָה בָּנָנָה!', () => sayEn('I am hungry. I want a banana!')),
  strawberry: ln('I am hungry. I want a strawberry!', 'אֲנִי רְעֵבָה. אֲנִי רוֹצָה תּוּת!', () => sayEn('I am hungry. I want a strawberry!')),
  grapes: ln('I am hungry. I want some grapes!', 'אֲנִי רְעֵבָה. אֲנִי רוֹצָה עֲנָבִים!', () => sayEn('I am hungry. I want some grapes!')),
  cookie: ln('I am hungry. I want a cookie!', 'אֲנִי רְעֵבָה. אֲנִי רוֹצָה עוּגִיָּה!', () => sayEn('I am hungry. I want a cookie!')),
  cake: ln('I am hungry. I want some cake!', 'אֲנִי רְעֵבָה. אֲנִי רוֹצָה עוּגָה!', () => sayEn('I am hungry. I want some cake!')),
  'ice-cream': ln('I am hungry. I want an ice cream!', 'אֲנִי רְעֵבָה. אֲנִי רוֹצָה גְּלִידָה!', () => sayEn('I am hungry. I want an ice cream!')),
}
export const YUM = ln('Yum! Thank you!', 'יַאמִּי! תּוֹדָה!', () => sayEn('Yum! Thank you!'))
export const NO_THANKS = ln('No, thank you!', 'לֹא, תּוֹדָה!', () => sayEn('No, thank you!'))
export const FULL = ln('I am full. Thank you!', 'אֲנִי שְׂבֵעָה. תּוֹדָה!', () => sayEn('I am full. Thank you!'))

// ---------- bathroom ----------
export type BodyPart = 'ears' | 'nose' | 'hands' | 'tummy' | 'feet'
export const WASH: Record<BodyPart, Line> = {
  ears: ln('Wash my ears!', 'תִּרְחֲצִי אֶת הָאָזְנַיִם שֶׁלִּי!', () => sayEn('Wash my ears!')),
  nose: ln('Wash my nose!', 'תִּרְחֲצִי אֶת הָאַף שֶׁלִּי!', () => sayEn('Wash my nose!')),
  hands: ln('Wash my hands!', 'תִּרְחֲצִי אֶת הַיָּדַיִם שֶׁלִּי!', () => sayEn('Wash my hands!')),
  tummy: ln('Wash my tummy!', 'תִּרְחֲצִי אֶת הַבֶּטֶן שֶׁלִּי!', () => sayEn('Wash my tummy!')),
  feet: ln('Wash my feet!', 'תִּרְחֲצִי אֶת כַּפּוֹת הָרַגְלַיִם שֶׁלִּי!', () => sayEn('Wash my feet!')),
}
export const DIRTY = ln('I am dirty. Wash me, please!', 'אֲנִי מְלֻכְלֶכֶת. תִּרְחֲצִי אוֹתִי, בְּבַקָּשָׁה!', () => sayEn('I am dirty. Wash me, please!'))
export const CLEAN = ln('I am clean! Thank you!', 'אֲנִי נְקִיָּה! תּוֹדָה!', () => sayEn('I am clean! Thank you!'))
export const NOT_THERE = ln('Not there!', 'לֹא שָׁם!', () => sayEn('Not there!'))

// ---------- living room: play and sleep ----------
export const TOY_ASK: Record<string, Line> = {
  ball: ln('Throw the ball!', 'תִּזְרְקִי אֶת הַכַּדּוּר!', () => sayEn('Throw the ball!')),
  teddy: ln('Give me the teddy!', 'תְּנִי לִי אֶת הַדֻּבִּי!', () => sayEn('Give me the teddy!')),
  kite: ln('Fly the kite!', 'תַּעֲפִי אֶת הָעֲפִיפוֹן!', () => sayEn('Fly the kite!')),
  drum: ln('Play the drum!', 'תְּנַגְּנִי בַּתֹּף!', () => sayEn('Play the drum!')),
  guitar: ln('Play the guitar!', 'תְּנַגְּנִי בַּגִּיטָרָה!', () => sayEn('Play the guitar!')),
  robot: ln('Give me the robot!', 'תְּנִי לִי אֶת הָרוֹבּוֹט!', () => sayEn('Give me the robot!')),
}
export const TICKLE = ln('Tickle me!', 'תְּדַגְדְּגִי אוֹתִי!', () => sayEn('Tickle me!'))
export const LETS_PLAY = ln("Let's play!", 'בּוֹאִי נְשַׂחֵק!', () => sayEn("Let's play!"))
export const FUN = ln('This is fun!', 'זֶה כֵּיף!', () => sayEn('This is fun!'))
export const SLEEPY = ln('I am sleepy. Turn off the light, please!', 'אֲנִי עֲיֵפָה. תְּכַבִּי אֶת הָאוֹר, בְּבַקָּשָׁה!', () => sayEn('I am sleepy. Turn off the light, please!'))
export const GOOD_NIGHT = ln('Good night!', 'לַיְלָה טוֹב!', () => sayEn('Good night!'))
export const GOOD_MORNING = ln('Good morning!', 'בֹּקֶר טוֹב!', () => sayEn('Good morning!'))
export const HAPPY = ln('I am happy!', 'אֲנִי שְׂמֵחָה!', () => sayEn('I am happy!'))
export const HELLO = ln('Hello! I love you!', 'שָׁלוֹם! אֲנִי אוֹהֶבֶת אוֹתָךְ!', () => sayEn('Hello! I love you!'))

// ---------- garden: pick by colour and number ----------
export interface Pick { line: Line; n: number; kind: string } // kind: a flower colour or 'carrot'
const pk = (n: number, kind: string, line: Line): Pick => ({ n, kind, line })
export const GARDEN: Pick[] = [
  pk(2, 'red', ln('Pick two red flowers!', 'תִּקְטְפִי שְׁנֵי פְּרָחִים אֲדֻמִּים!', () => sayEn('Pick two red flowers!'))),
  pk(3, 'red', ln('Pick three red flowers!', 'תִּקְטְפִי שְׁלוֹשָׁה פְּרָחִים אֲדֻמִּים!', () => sayEn('Pick three red flowers!'))),
  pk(4, 'red', ln('Pick four red flowers!', 'תִּקְטְפִי אַרְבָּעָה פְּרָחִים אֲדֻמִּים!', () => sayEn('Pick four red flowers!'))),
  pk(2, 'yellow', ln('Pick two yellow flowers!', 'תִּקְטְפִי שְׁנֵי פְּרָחִים צְהֻבִּים!', () => sayEn('Pick two yellow flowers!'))),
  pk(3, 'yellow', ln('Pick three yellow flowers!', 'תִּקְטְפִי שְׁלוֹשָׁה פְּרָחִים צְהֻבִּים!', () => sayEn('Pick three yellow flowers!'))),
  pk(4, 'yellow', ln('Pick four yellow flowers!', 'תִּקְטְפִי אַרְבָּעָה פְּרָחִים צְהֻבִּים!', () => sayEn('Pick four yellow flowers!'))),
  pk(2, 'blue', ln('Pick two blue flowers!', 'תִּקְטְפִי שְׁנֵי פְּרָחִים כְּחֻלִּים!', () => sayEn('Pick two blue flowers!'))),
  pk(3, 'blue', ln('Pick three blue flowers!', 'תִּקְטְפִי שְׁלוֹשָׁה פְּרָחִים כְּחֻלִּים!', () => sayEn('Pick three blue flowers!'))),
  pk(4, 'blue', ln('Pick four blue flowers!', 'תִּקְטְפִי אַרְבָּעָה פְּרָחִים כְּחֻלִּים!', () => sayEn('Pick four blue flowers!'))),
  pk(2, 'pink', ln('Pick two pink flowers!', 'תִּקְטְפִי שְׁנֵי פְּרָחִים וְרֻדִּים!', () => sayEn('Pick two pink flowers!'))),
  pk(3, 'pink', ln('Pick three pink flowers!', 'תִּקְטְפִי שְׁלוֹשָׁה פְּרָחִים וְרֻדִּים!', () => sayEn('Pick three pink flowers!'))),
  pk(4, 'pink', ln('Pick four pink flowers!', 'תִּקְטְפִי אַרְבָּעָה פְּרָחִים וְרֻדִּים!', () => sayEn('Pick four pink flowers!'))),
  pk(2, 'purple', ln('Pick two purple flowers!', 'תִּקְטְפִי שְׁנֵי פְּרָחִים סְגֻלִּים!', () => sayEn('Pick two purple flowers!'))),
  pk(3, 'purple', ln('Pick three purple flowers!', 'תִּקְטְפִי שְׁלוֹשָׁה פְּרָחִים סְגֻלִּים!', () => sayEn('Pick three purple flowers!'))),
  pk(2, 'carrot', ln('Pick two carrots!', 'תִּקְטְפִי שְׁנֵי גְּזָרִים!', () => sayEn('Pick two carrots!'))),
  pk(3, 'carrot', ln('Pick three carrots!', 'תִּקְטְפִי שְׁלוֹשָׁה גְּזָרִים!', () => sayEn('Pick three carrots!'))),
  pk(4, 'carrot', ln('Pick four carrots!', 'תִּקְטְפִי אַרְבָּעָה גְּזָרִים!', () => sayEn('Pick four carrots!'))),
]
export const COUNT_EN: Record<number, () => Promise<void>> = { 1: () => sayEn('one'), 2: () => sayEn('two'), 3: () => sayEn('three'), 4: () => sayEn('four'), 5: () => sayEn('five') }
export const THANK_YOU = ln('Thank you!', 'תּוֹדָה!', () => sayEn('Thank you!'))

// ---------- wardrobe ----------
export const WEAR_NAME: Record<string, Line> = {
  'red-hat': ln('A red hat!', 'כּוֹבַע אָדֹם!', () => sayEn('A red hat!')),
  'pink-bow': ln('A pink bow!', 'פַּפְּיוֹן וָרֹד!', () => sayEn('A pink bow!')),
  'blue-scarf': ln('A blue scarf!', 'צָעִיף כָּחֹל!', () => sayEn('A blue scarf!')),
  'yellow-dress': ln('A yellow dress!', 'שִׂמְלָה צְהֻבָּה!', () => sayEn('A yellow dress!')),
  'green-shirt': ln('A green shirt!', 'חֻלְצָה יְרֻקָּה!', () => sayEn('A green shirt!')),
  'purple-glasses': ln('Purple glasses!', 'מִשְׁקָפַיִם סְגֻלִּים!', () => sayEn('Purple glasses!')),
  'flower-crown': ln('A flower crown!', 'זֵר פְּרָחִים!', () => sayEn('A flower crown!')),
  'orange-cape': ln('An orange cape!', 'גְּלִימָה כְּתֻמָּה!', () => sayEn('An orange cape!')),
  'gold-crown': ln('A gold crown!', 'כֶּתֶר זָהָב!', () => sayEn('A gold crown!')),
}
export const WEAR_ASK: Record<string, Line> = {
  'red-hat': ln('Put on the red hat!', 'שִׂימִי עָלַי אֶת הַכּוֹבַע הָאָדֹם!', () => sayEn('Put on the red hat!')),
  'pink-bow': ln('Put on the pink bow!', 'שִׂימִי עָלַי אֶת הַפַּפְּיוֹן הַוָּרֹד!', () => sayEn('Put on the pink bow!')),
  'blue-scarf': ln('Put on the blue scarf!', 'שִׂימִי עָלַי אֶת הַצָּעִיף הַכָּחֹל!', () => sayEn('Put on the blue scarf!')),
  'yellow-dress': ln('Put on the yellow dress!', 'שִׂימִי עָלַי אֶת הַשִּׂמְלָה הַצְּהֻבָּה!', () => sayEn('Put on the yellow dress!')),
  'green-shirt': ln('Put on the green shirt!', 'שִׂימִי עָלַי אֶת הַחֻלְצָה הַיְּרֻקָּה!', () => sayEn('Put on the green shirt!')),
  'purple-glasses': ln('Put on the purple glasses!', 'שִׂימִי עָלַי אֶת הַמִּשְׁקָפַיִם הַסְּגֻלִּים!', () => sayEn('Put on the purple glasses!')),
  'flower-crown': ln('Put on the flower crown!', 'שִׂימִי עָלַי אֶת זֵר הַפְּרָחִים!', () => sayEn('Put on the flower crown!')),
  'orange-cape': ln('Put on the orange cape!', 'שִׂימִי עָלַי אֶת הַגְּלִימָה הַכְּתֻמָּה!', () => sayEn('Put on the orange cape!')),
  'gold-crown': ln('Put on the gold crown!', 'שִׂימִי עָלַי אֶת כֶּתֶר הַזָּהָב!', () => sayEn('Put on the gold crown!')),
}
export const LOOK = ln('Look at me!', 'תִּסְתַּכְּלִי עָלַי!', () => sayEn('Look at me!'))

// ---------- rooms (English names, said when she walks in) ----------
export type Room = 'living' | 'kitchen' | 'bath' | 'garden'
export const ROOM_EN: Record<Room, { t: string; he: string; play: () => Promise<void> }> = {
  living: { t: 'living room', he: 'סָלוֹן', play: () => sayEn('living room') },
  kitchen: { t: 'kitchen', he: 'מִטְבָּח', play: () => sayEn('kitchen') },
  bath: { t: 'bathroom', he: 'אַמְבַּטְיָה', play: () => sayEn('bathroom') },
  garden: { t: 'garden', he: 'גִּנָּה', play: () => sayEn('garden') },
}
export const PARTY = ln("It's party time!", 'הִגִּיעַ זְמַן מְסִבָּה!', () => sayEn("It's party time!"))
