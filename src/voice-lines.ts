// Hebrew lines built from a template at runtime. The app speaks them through these functions, and
// scripts/dump_content.ts expands every variant so scripts/gen_audio.py records each one (no regex guessing).
import { BUNNY_NAMES } from './content'

export const adoptGreeting = (name: string) => `שָׁלוֹם! אֲנִי ${name}. בּוֹאִי נִלְמַד יַחַד!`
export const hubGreeting = (name: string, doneToday: boolean) => doneToday
  ? 'כָּל הַכָּבוֹד! סִיַּמְתְּ אֶת הַשִּׁעוּר שֶׁל הַיּוֹם. רוֹצָה לְשַׂחֵק אִתִּי?'
  : `שָׁלוֹם! אֲנִי ${name}. בּוֹאִי נַעֲשֶׂה אֶת הַשִּׁעוּר שֶׁל הַיּוֹם!`

/** Every variant of every template above: 8 names x (adoption, daily greeting) + the name-free "done" greeting. */
export const TEMPLATE_LINES: string[] = [...new Set(BUNNY_NAMES.flatMap((n) => [adoptGreeting(n), hubGreeting(n, false), hubGreeting(n, true)]))]
