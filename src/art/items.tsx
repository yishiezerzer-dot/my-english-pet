// Shop items drawn on their own (clothes, toys, home things), watercolour storybook style, viewBox 0 0 100 100.
// Food ids are word pictures, so they come from <Pic>.
import type { ReactElement } from 'react'
import { itemById } from '../content'
import { Pic } from './Pic'
import { Wash, INK, shade } from './Bunny'

const L = ({ d, c = INK, w = 2, o }: { d: string; c?: string; w?: number; o?: number }) =>
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
const Ground = ({ rx = 30, y = 91 }: { rx?: number; y?: number }) =>
  <ellipse cx="50" cy={y} rx={rx} ry="4" fill="#8a6a48" opacity=".18" filter="url(#wc-soft)" />
const Shine = ({ d }: { d: string }) => <path d={d} fill="none" stroke="#fffdf6" strokeWidth="3" strokeLinecap="round" opacity=".7" />
const dk = (c: string) => shade(c, -45)

function flower(x: number, y: number, c: string, r: number, k: string | number) {
  return <g key={k} transform={`translate(${x} ${y})`}>
    {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy={-r * .62} rx={r * .48} ry={r * .62} fill={c} stroke={shade(c, -50)} strokeWidth=".8" transform={`rotate(${a})`} />)}
    <circle r={r * .36} fill="#f2c24e" stroke="#b8872a" strokeWidth=".7" />
  </g>
}

const ART: Record<string, (c: string) => ReactElement> = {
  // ---------- clothes ----------
  'red-hat': (c) => <g>
    <Ground rx={30} />
    <Wash d="M24 70 C20 42 35 27 50 27 C66 27 81 42 76 70 Z" fill={c} ink={dk(c)} edge={dk(c)} />
    <L d="M38 32 C34 46 34 58 36 68 M50 29 C49 44 49 56 50 68 M62 32 C66 46 66 58 64 68" c={shade(c, -25)} o={.5} />
    <Shine d="M31 48 C33 40 37 35 42 32" />
    <Wash d="M18 64 C36 58 64 58 82 64 C85 71 84 78 81 82 C64 76 36 76 19 82 C16 78 15 71 18 64 Z" fill={shade(c, 14)} ink={dk(c)} />
    <L d="M28 66 v9 M38 64 v9 M50 63 v9 M62 64 v9 M72 66 v9" c={dk(c)} w={1.2} o={.45} />
    <Wash d="M50 12 C58 11 63 17 61 22 C64 28 57 33 51 31 C44 34 37 28 39 23 C36 17 43 11 50 12 Z" fill="#fbf3e6" ink={dk(c)} w={1.8} soft />
  </g>,
  'pink-bow': (c) => <g>
    <Wash d="M50 48 C40 30 16 26 14 40 C12 56 34 62 50 48 Z" fill={c} ink={dk(c)} edge={dk(c)} />
    <Wash d="M50 48 C60 30 84 26 86 40 C88 56 66 62 50 48 Z" fill={c} ink={dk(c)} edge={dk(c)} />
    <L d="M22 38 C28 36 36 40 42 45 M78 38 C72 36 64 40 58 45" c={dk(c)} w={1.3} o={.5} />
    <Wash d="M46 52 C42 62 36 72 30 80 L38 82 C44 74 48 64 50 54 Z" fill={shade(c, -10)} ink={dk(c)} w={1.8} />
    <Wash d="M54 52 C58 62 64 72 70 80 L62 82 C56 74 52 64 50 54 Z" fill={shade(c, -10)} ink={dk(c)} w={1.8} />
    <Wash d="M44 44 C44 40 56 40 56 44 L56 53 C56 57 44 57 44 53 Z" fill={shade(c, -18)} ink={dk(c)} w={1.8} soft />
    <Shine d="M20 36 C22 32 26 31 30 32" />
  </g>,
  'blue-scarf': (c) => <g>
    <Wash d="M28 50 C26 62 24 72 26 82 L40 82 C39 72 41 62 43 52 Z" fill={shade(c, -12)} ink={dk(c)} />
    <L d="M27 82 l0 6 M31 82 l0 6 M35 82 l0 6 M39 82 l0 6" c={dk(c)} />
    <Wash d="M58 52 C61 64 64 74 62 86 L76 86 C77 74 74 62 72 50 Z" fill={c} ink={dk(c)} />
    <L d="M63 86 l0 6 M67 86 l0 6 M71 86 l0 6 M75 86 l0 6" c={dk(c)} />
    <L d="M60 64 L73 62 M61 75 L75 74 M26 64 L41 62 M25 74 L40 73" c={shade(c, 50)} w={2.6} o={.8} />
    <Wash d="M16 34 C34 24 66 24 84 34 C87 42 85 50 80 55 C64 46 36 46 20 55 C15 50 13 42 16 34 Z" fill={c} ink={dk(c)} edge={dk(c)} />
    <L d="M20 42 C36 35 64 35 80 42" c={shade(c, 50)} w={2.6} o={.8} />
  </g>,
  'yellow-dress': (c) => <g>
    <Ground rx={32} y={92} />
    <Wash d="M37 12 L44 12 C46 19 54 19 56 12 L63 12 C65 22 67 32 64 42 C73 56 80 70 85 86 C66 93 34 93 15 86 C20 70 27 56 36 42 C33 32 35 22 37 12 Z" fill={c} ink={dk(c)} edge={dk(c)} />
    <L d="M36 44 C52 47 54 47 64 44" c={dk(c)} w={1.6} />
    <L d="M30 58 C28 70 26 78 24 86 M44 50 C42 64 42 76 42 89 M58 50 C60 64 60 76 60 89 M70 58 C72 70 74 78 76 86" c={shade(c, -25)} w={1.6} o={.45} />
    <L d="M20 80 C40 86 60 86 80 80" c={shade(c, 45)} w={3.4} o={.75} />
    <Wash d="M50 16 C45 14 40 14 40 19 C41 24 47 24 50 20 C53 24 59 24 60 19 C60 14 55 14 50 16 Z" fill="#fffaf0" ink={dk(c)} w={1.4} soft />
    <circle cx="50" cy="29" r="1.8" fill="#fffaf0" stroke={dk(c)} strokeWidth="1" /><circle cx="50" cy="36" r="1.8" fill="#fffaf0" stroke={dk(c)} strokeWidth="1" />
  </g>,
  'green-shirt': (c) => <g>
    <Ground rx={30} y={92} />
    <Wash d="M36 14 C42 19 58 19 64 14 C72 17 80 22 86 30 C83 37 79 42 74 44 L70 41 C71 56 72 70 71 84 C57 89 43 89 29 84 C28 70 29 56 30 41 L26 44 C21 42 17 37 14 30 C20 22 28 17 36 14 Z" fill={c} ink={dk(c)} edge={dk(c)} />
    <L d="M40 16 Q50 26 60 16" c={dk(c)} w={1.8} />
    <L d="M30 42 C30 36 29 32 27 30 M70 42 C70 36 71 32 73 30" c={dk(c)} w={1.4} o={.6} />
    <Wash d="M54 50 C58 49 65 49 67 50 L66 60 C62 62 58 62 55 60 Z" fill={shade(c, -14)} ink={dk(c)} w={1.3} soft />
    <L d="M30 78 C44 82 56 82 70 78" c={shade(c, 40)} w={3} o={.7} />
    <Shine d="M36 26 C34 34 34 42 35 50" />
  </g>,
  'purple-glasses': (c) => {
    const ring = (cx: number) => `M${cx - 16} 52 C${cx - 16} 42 ${cx - 8} 36 ${cx} 36 C${cx + 9} 36 ${cx + 16} 43 ${cx + 16} 52 C${cx + 16} 61 ${cx + 9} 68 ${cx} 68 C${cx - 9} 68 ${cx - 16} 61 ${cx - 16} 52 Z`
    return <g>
      <Ground rx={34} y={84} />
      <L d="M16 48 L6 40 M84 48 L94 40" c={dk(c)} w={3} />
      <path d={ring(30)} fill="#cfe3ee" opacity=".55" filter="url(#wc-soft)" /><path d={ring(70)} fill="#cfe3ee" opacity=".55" filter="url(#wc-soft)" />
      <path d={ring(30)} fill="none" stroke={c} strokeWidth="5" filter="url(#ink)" /><path d={ring(70)} fill="none" stroke={c} strokeWidth="5" filter="url(#ink)" />
      <path d={ring(30)} fill="none" stroke={dk(c)} strokeWidth="1.1" opacity=".6" /><path d={ring(70)} fill="none" stroke={dk(c)} strokeWidth="1.1" opacity=".6" />
      <L d="M45 49 Q50 44 55 49" c={c} w={4} />
      <L d="M22 44 q5 -4 10 -3 M62 44 q5 -4 10 -3" c="#fff" w={2.2} o={.9} />
    </g>
  },
  'flower-crown': (c) => <g>
    <Ground rx={34} y={84} />
    <path d="M14 56 C14 44 86 44 86 56 C86 68 14 68 14 56 Z" fill="none" stroke="#5f8a4e" strokeWidth="3.2" filter="url(#ink)" />
    {[[18, 52, -60], [30, 45, -20], [50, 43, 0], [70, 45, 20], [82, 52, 60], [24, 64, 30], [50, 69, 0], [76, 64, -30]].map(([x, y, a], i) =>
      <ellipse key={i} cx={x} cy={y} rx="6" ry="2.8" fill="#79a46a" stroke="#58814b" strokeWidth=".8" transform={`rotate(${a} ${x} ${y})`} />)}
    {[[22, 50, c, 7], [40, 45, '#fbf3e6', 6], [60, 45, '#f2c24e', 6], [78, 50, c, 7], [16, 60, '#d8d0ea', 5.5], [36, 66, c, 7.5], [64, 66, '#fbf3e6', 7], [84, 60, '#d8d0ea', 5.5], [50, 68, '#f2c24e', 6]]
      .map(([x, y, col, r], i) => flower(x as number, y as number, col as string, r as number, i))}
  </g>,
  'orange-cape': (c) => <g>
    <Ground rx={36} y={92} />
    <Wash d="M36 14 C44 18 56 18 64 14 C73 34 82 60 89 86 C74 92 62 86 50 91 C38 86 26 92 11 86 C18 60 27 34 36 14 Z" fill={c} ink={dk(c)} edge={dk(c)} />
    <L d="M24 82 C30 58 36 38 40 20 M76 82 C70 58 64 38 60 20 M50 88 C50 64 50 40 50 22" c={shade(c, -25)} w={2} o={.5} />
    <Shine d="M33 34 C30 46 27 58 25 68" />
    <Wash d="M50 18 C43 10 34 12 36 19 C38 25 45 23 50 20 C55 23 62 25 64 19 C66 12 57 10 50 18 Z" fill="#f2c24e" ink="#9b6b1e" w={1.6} soft />
    <L d="M48 21 L44 32 M52 21 L56 32" c="#b8872a" w={2.2} />
  </g>,
  'gold-crown': (c) => <g>
    <Ground rx={30} y={84} />
    <Wash d="M20 76 C19 62 17 46 15 30 C23 38 31 46 35 52 C40 42 45 31 50 18 C55 31 60 42 65 52 C69 46 77 38 85 30 C83 46 81 62 80 76 C60 81 40 81 20 76 Z" fill={c} ink={shade(c, -70)} edge={shade(c, -50)} />
    <L d="M22 66 C40 70 60 70 78 66" c={shade(c, -40)} w={2} />
    <ellipse cx="50" cy="68" rx="5.5" ry="4.5" fill="#d8889a" stroke={shade(c, -70)} strokeWidth="1.2" />
    <ellipse cx="32" cy="69" rx="3.6" ry="3" fill="#78a9c4" stroke={shade(c, -70)} strokeWidth="1" /><ellipse cx="68" cy="69" rx="3.6" ry="3" fill="#79a46a" stroke={shade(c, -70)} strokeWidth="1" />
    {[[15, 29], [50, 16], [85, 29]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.6" fill={c} stroke={shade(c, -70)} strokeWidth="1.2" />)}
    <Shine d="M24 40 L26 60 M44 40 L45 56" />
  </g>,

  // ---------- toys ----------
  ball: () => <g>
    <Ground rx={26} />
    <Wash d="M50 16 C70 16 84 31 84 51 C84 71 69 86 50 86 C30 86 16 71 16 51 C16 31 31 16 50 16 Z" fill="#d9534a" ink="#8e3a2a" edge="#8e3a2a" />
    <Wash d="M22 36 C36 44 64 44 79 34 C83 40 84 46 84 52 C66 60 34 60 16 52 C16 46 18 40 22 36 Z" fill="#fbf3e6" ink="#8e3a2a" w={1.8} />
    <Wash d="M30 22 C40 26 60 26 70 22 C64 18 57 16 50 16 C43 16 36 18 30 22 Z" fill="#78a9c4" ink="#8e3a2a" w={1.6} soft />
    <Shine d="M28 64 C32 72 38 77 44 80" />
    <ellipse cx="34" cy="30" rx="7" ry="4" transform="rotate(-30 34 30)" fill="#fff" opacity=".55" filter="url(#bloom)" />
  </g>,
  teddy: () => <g>
    <Ground rx={30} />
    <Wash d="M30 18 C22 14 14 22 18 30 C20 34 26 34 30 30 Z" fill="#b98a5e" edge="#7d5636" />
    <Wash d="M70 18 C78 14 86 22 82 30 C80 34 74 34 70 30 Z" fill="#b98a5e" edge="#7d5636" />
    <Wash d="M26 86 C18 86 16 76 22 70 C28 66 36 70 36 78 C36 84 32 86 26 86 Z" fill="#b98a5e" edge="#7d5636" />
    <Wash d="M74 86 C82 86 84 76 78 70 C72 66 64 70 64 78 C64 84 68 86 74 86 Z" fill="#b98a5e" edge="#7d5636" />
    <Wash d="M50 46 C64 46 72 58 70 72 C68 84 58 88 50 88 C42 88 32 84 30 72 C28 58 36 46 50 46 Z" fill="#c99a6c" edge="#7d5636" />
    <ellipse cx="50" cy="70" rx="11" ry="12" fill="#ead2ae" opacity=".8" filter="url(#wc-soft)" />
    <Wash d="M30 56 C22 58 18 66 22 72 C26 74 32 68 34 62 Z" fill="#b98a5e" w={2} />
    <Wash d="M70 56 C78 58 82 66 78 72 C74 74 68 68 66 62 Z" fill="#b98a5e" w={2} />
    <Wash d="M50 14 C64 14 74 24 74 36 C74 48 63 54 50 54 C37 54 26 48 26 36 C26 24 36 14 50 14 Z" fill="#c99a6c" edge="#7d5636" />
    <ellipse cx="25" cy="24" rx="4" ry="4.5" fill="#ead2ae" /><ellipse cx="75" cy="24" rx="4" ry="4.5" fill="#ead2ae" />
    <ellipse cx="50" cy="42" rx="10" ry="7.5" fill="#ead2ae" stroke={INK} strokeWidth="1.4" />
    <path d="M46 38.5 C46 36 54 36 54 38.5 C54 41 51 42 50 42 C49 42 46 41 46 38.5 Z" fill="#4a3626" />
    <L d="M50 42 L50 45 M46 46 Q50 48 54 46" w={1.5} />
    <ellipse cx="41" cy="31" rx="2.6" ry="3.2" fill="#33241a" /><ellipse cx="59" cy="31" rx="2.6" ry="3.2" fill="#33241a" />
    <circle cx="42" cy="30" r="1" fill="#fff" /><circle cx="60" cy="30" r="1" fill="#fff" />
    <Wash d="M50 55 C44 49 37 50 38 56 C39 61 45 59 50 56 C55 59 61 61 62 56 C63 50 56 49 50 55 Z" fill="#d8889a" ink="#a05c63" w={1.5} soft />
  </g>,
  kite: () => <g>
    <L d="M50 72 C44 78 50 82 46 88 C42 94 48 96 44 99" w={1.4} />
    <Wash d="M47 82 l-6 -4 l1 7 Z" fill="#e8b64a" w={1.2} soft /><Wash d="M46 91 l6 -3 l-1 7 Z" fill="#78a9c4" w={1.2} soft />
    <Wash d="M50 8 L50 44 L22 38 Z" fill="#d9534a" ink={null} /><Wash d="M50 8 L78 38 L50 44 Z" fill="#e8b64a" ink={null} />
    <Wash d="M22 38 L50 44 L50 72 Z" fill="#78a9c4" ink={null} /><Wash d="M50 44 L78 38 L50 72 Z" fill="#79a46a" ink={null} />
    <path d="M50 8 C60 18 70 28 78 38 C68 50 58 62 50 72 C42 62 32 50 22 38 C30 28 40 18 50 8 Z" fill="none" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" filter="url(#ink)" />
    <L d="M50 9 L50 71 M23 38 C40 41 60 41 77 38" c="#8a6a48" w={1.6} />
    <Shine d="M44 18 L33 32" />
  </g>,
  drum: () => <g>
    <Ground rx={34} y={88} />
    <Wash d="M16 36 C16 28 84 28 84 36 L82 74 C82 84 18 84 18 74 Z" fill="#d9534a" ink="#8e3a2a" edge="#8e3a2a" />
    <path d="M18 44 L30 74 L42 44 L54 78 L66 44 L78 74" fill="none" stroke="#f2c24e" strokeWidth="2.2" strokeLinejoin="round" />
    <Wash d="M17 70 C30 80 70 80 83 70 L83 76 C70 86 30 86 17 76 Z" fill="#f2c24e" ink="#8e3a2a" w={1.6} soft />
    <Wash d="M16 36 C16 27 84 27 84 36 C84 45 16 45 16 36 Z" fill="#fbf3e6" ink="#8e3a2a" w={2.2} />
    <Wash d="M17 38 C30 46 70 46 83 38 L83 44 C70 52 30 52 17 44 Z" fill="#f2c24e" ink="#8e3a2a" w={1.6} soft />
    <L d="M30 12 L52 32 M72 10 L56 32" c="#8a6a48" w={3} />
    <circle cx="29" cy="11" r="4" fill="#e9d3bd" stroke={INK} strokeWidth="1.4" /><circle cx="73" cy="9" r="4" fill="#e9d3bd" stroke={INK} strokeWidth="1.4" />
  </g>,
  guitar: () => <g transform="rotate(-32 50 52)">
    <Ground rx={26} y={92} />
    <Wash d="M46 8 L54 8 L55 20 L45 20 Z" fill="#8a5a36" ink={INK} w={1.6} soft />
    <circle cx="43" cy="11" r="1.6" fill="#e8b64a" /><circle cx="43" cy="16" r="1.6" fill="#e8b64a" /><circle cx="57" cy="11" r="1.6" fill="#e8b64a" /><circle cx="57" cy="16" r="1.6" fill="#e8b64a" />
    <Wash d="M47 20 L53 20 L53 54 L47 54 Z" fill="#a8744a" ink={INK} w={1.6} soft />
    <Wash d="M50 46 C60 46 64 52 62 58 C70 62 74 70 72 78 C70 88 60 92 50 92 C40 92 30 88 28 78 C26 70 30 62 38 58 C36 52 40 46 50 46 Z" fill="#e39a4f" ink="#8a5a36" edge="#9b6b1e" />
    <ellipse cx="50" cy="68" rx="7" ry="7.5" fill="#5a3a22" />
    <Wash d="M42 82 L58 82 L58 86 L42 86 Z" fill="#6e4a2e" ink={null} soft />
    <L d="M48 12 L48 84 M50 12 L50 84 M52 12 L52 84" c="#fbf3e6" w={.7} />
    <Shine d="M34 62 C32 70 33 78 37 84" />
  </g>,
  robot: () => <g>
    <Ground rx={28} />
    <L d="M50 18 L50 9" w={2} /><circle cx="50" cy="8" r="4" fill="#d9534a" stroke={INK} strokeWidth="1.5" />
    <Wash d="M30 20 C42 18 58 18 70 20 C72 28 72 36 70 44 C58 46 42 46 30 44 C28 36 28 28 30 20 Z" fill="#a9c2cf" edge="#567f97" />
    <Wash d="M24 50 C40 48 60 48 76 50 C78 62 78 74 76 84 C60 86 40 86 24 84 C22 74 22 62 24 50 Z" fill="#78a9c4" edge="#567f97" />
    <Wash d="M24 54 C16 58 12 66 14 72 L20 72 C20 66 23 62 26 60 Z" fill="#a9c2cf" w={2} />
    <Wash d="M76 54 C84 58 88 66 86 72 L80 72 C80 66 77 62 74 60 Z" fill="#a9c2cf" w={2} />
    <ellipse cx="40" cy="31" rx="5.5" ry="6" fill="#fbf3e6" stroke={INK} strokeWidth="1.4" /><ellipse cx="60" cy="31" rx="5.5" ry="6" fill="#fbf3e6" stroke={INK} strokeWidth="1.4" />
    <circle cx="41" cy="32" r="2.6" fill="#33241a" /><circle cx="61" cy="32" r="2.6" fill="#33241a" />
    <L d="M43 39 Q50 43 57 39" w={1.8} />
    <Wash d="M36 58 C44 57 56 57 64 58 L63 70 C56 71 44 71 37 70 Z" fill="#e8f2f7" ink="#567f97" w={1.4} soft />
    <circle cx="44" cy="64" r="2.4" fill="#d9534a" /><circle cx="51" cy="64" r="2.4" fill="#e8b64a" /><circle cx="58" cy="64" r="2.4" fill="#79a46a" />
    <L d="M36 77 L64 77" c="#567f97" w={1.6} />
    <ellipse cx="33" cy="36" rx="3" ry="2" fill="#ee8f9c" opacity=".6" /><ellipse cx="67" cy="36" rx="3" ry="2" fill="#ee8f9c" opacity=".6" />
  </g>,

  // ---------- home ----------
  rug: () => <g>
    <Wash d="M50 34 C78 34 94 44 94 58 C94 72 78 80 50 80 C22 80 6 72 6 58 C6 44 22 34 50 34 Z" fill="#d8889a" edge="#b26579" />
    <path d="M50 41 C72 41 85 48 85 58 C85 68 72 73 50 73 C28 73 15 68 15 58 C15 48 28 41 50 41 Z" fill="#f3d1d6" opacity=".9" filter="url(#wc-soft)" />
    <path d="M50 48 C64 48 72 52 72 58 C72 64 64 67 50 67 C36 67 28 64 28 58 C28 52 36 48 50 48 Z" fill="#e8b64a" opacity=".75" filter="url(#wc-soft)" />
    <path d="M50 41 C72 41 85 48 85 58 C85 68 72 73 50 73 C28 73 15 68 15 58 C15 48 28 41 50 41 Z" fill="none" stroke="#b26579" strokeWidth="1.4" strokeDasharray="3 3" />
    {flower(50, 58, '#fbf3e6', 5, 'f')}
    <L d="M8 56 l-4 0 M8 62 l-4 1 M92 56 l4 0 M92 62 l4 1 M10 50 l-4 -1 M90 50 l4 -1" c="#b26579" w={1.4} />
  </g>,
  lamp: () => <g>
    <Ground rx={22} y={92} />
    <ellipse cx="50" cy="36" rx="34" ry="30" fill="#f7d98a" opacity=".35" filter="url(#bloom)" />
    <Wash d="M32 14 C42 11 58 11 68 14 L78 42 C62 46 38 46 22 42 Z" fill="#f2c24e" ink="#9b6b1e" edge="#b8872a" />
    <L d="M36 18 L30 40 M50 14 L50 42 M64 18 L70 40" c="#b8872a" w={1.3} o={.45} />
    <L d="M22 42 C38 46 62 46 78 42" c="#c2623a" w={3} />
    <Wash d="M47 46 L53 46 L54 82 L46 82 Z" fill="#a8744a" w={1.6} soft />
    <Wash d="M30 84 C34 78 66 78 70 84 C70 90 30 90 30 84 Z" fill="#8a5a36" />
    <Shine d="M32 22 L28 36" />
  </g>,
  plant: () => <g>
    <Ground rx={24} y={92} />
    <L d="M50 60 C48 46 40 36 28 30 M50 60 C52 44 60 32 72 26 M50 60 C50 44 50 30 50 14" c="#58814b" w={2.2} />
    {[[28, 28, -40, 11], [72, 24, 40, 11], [50, 14, 0, 10], [36, 42, -70, 9], [64, 40, 70, 9], [22, 46, -100, 8], [78, 46, 100, 8]].map(([x, y, a, s], i) =>
      <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
        <Wash d={`M0 ${s} C${-s * .8} ${s * .3} ${-s * .7} ${-s * .6} 0 ${-s} C${s * .7} ${-s * .6} ${s * .8} ${s * .3} 0 ${s} Z`} fill={i % 2 ? '#79a46a' : '#8fba78'} ink="#58814b" w={1.4} />
        <L d={`M0 ${s * .8} L0 ${-s * .7}`} c="#58814b" w={1} o={.6} />
      </g>)}
    <Wash d="M30 58 C42 56 58 56 70 58 L65 88 C56 91 44 91 35 88 Z" fill="#c2623a" ink="#7a3a1e" edge="#9b4626" />
    <Wash d="M27 56 C42 53 58 53 73 56 L72 64 C58 67 42 67 28 64 Z" fill="#d98660" ink="#7a3a1e" w={1.8} />
    <Shine d="M37 68 L39 84" />
  </g>,
  books: () => <g>
    <Ground rx={36} y={90} />
    <Wash d="M14 74 C34 72 66 72 86 74 L86 86 C66 88 34 88 14 86 Z" fill="#78a9c4" edge="#567f97" />
    <L d="M18 80 C36 79 64 79 82 80" c="#fbf3e6" w={1.6} />
    <Wash d="M20 62 C38 60 62 60 80 62 L80 74 C62 76 38 76 20 74 Z" fill="#d9534a" edge="#8e3a2a" />
    <L d="M24 68 C40 67 60 67 76 68" c="#f2c24e" w={1.6} />
    <Wash d="M16 50 C36 48 64 48 84 50 L84 62 C64 64 36 64 16 62 Z" fill="#79a46a" edge="#58814b" />
    <L d="M20 56 C38 55 62 55 80 56" c="#fbf3e6" w={1.6} />
    <Wash d="M58 48 L70 12 L82 16 L70 50 Z" fill="#8a6aa0" edge="#6b4f80" />
    <L d="M70 20 L77 22 M66 32 L73 34" c="#f2c24e" w={1.6} />
    <Wash d="M30 48 C30 40 34 34 40 34 L46 34 L46 48 Z" fill="#e39a4f" w={1.6} soft />
  </g>,
  sofa: () => <g>
    <Ground rx={42} y={90} />
    <Wash d="M14 36 C14 26 22 22 50 22 C78 22 86 26 86 36 L86 62 L14 62 Z" fill="#8a6aa0" edge="#6b4f80" />
    <Wash d="M8 48 C8 40 20 40 22 48 L22 80 L8 80 Z" fill="#9b7cb2" edge="#6b4f80" />
    <Wash d="M92 48 C92 40 80 40 78 48 L78 80 L92 80 Z" fill="#9b7cb2" edge="#6b4f80" />
    <Wash d="M20 58 C30 54 70 54 80 58 L80 78 L20 78 Z" fill="#b79bc9" edge="#6b4f80" />
    <L d="M50 56 L50 78" c="#6b4f80" w={1.6} />
    <Wash d="M24 40 C30 34 42 36 42 46 C36 52 26 50 24 40 Z" fill="#e8b64a" w={1.8} />
    <Wash d="M76 40 C70 34 58 36 58 46 C64 52 74 50 76 40 Z" fill="#d8889a" w={1.8} />
    <L d="M12 80 L12 86 M88 80 L88 86" c="#5a3a22" w={3} />
    <Shine d="M24 28 C34 26 44 26 52 26" />
  </g>,
  window: () => <g>
    <Wash d="M18 12 C38 10 62 10 82 12 L84 84 C62 86 38 86 16 84 Z" fill="#fbf3e6" edge="#a8744a" />
    <path d="M24 18 L76 18 L77 78 L23 78 Z" fill="#a3c7da" filter="url(#wc)" />
    <path d="M24 56 C40 50 60 52 77 58 L77 78 L23 78 Z" fill="#8fba78" filter="url(#wc)" opacity=".9" />
    <ellipse cx="62" cy="30" rx="6" ry="6" fill="#f2c24e" filter="url(#wc-soft)" />
    <path d="M30 34 C30 30 36 28 38 31 C40 27 48 28 47 33 C50 34 49 38 46 38 L32 38 C28 38 28 35 30 34 Z" fill="#fffdf6" opacity=".9" filter="url(#wc-soft)" />
    <L d="M50 18 L50 78 M23 48 L77 48" c="#a8744a" w={3} />
    <path d="M24 18 L76 18 L77 78 L23 78 Z" fill="none" stroke={INK} strokeWidth="1.6" />
    <Wash d="M12 10 C22 12 30 14 34 16 C28 34 24 56 26 80 C20 82 14 82 10 80 Z" fill="#d8889a" edge="#b26579" w={1.8} />
    <Wash d="M88 10 C78 12 70 14 66 16 C72 34 76 56 74 80 C80 82 86 82 90 80 Z" fill="#d8889a" edge="#b26579" w={1.8} />
    <Wash d="M12 86 C36 84 64 84 88 86 L88 92 C64 90 36 90 12 92 Z" fill="#a8744a" w={1.6} soft />
  </g>,
}

/** <ItemArt id="red-hat" size={64} />: any shop item. Food ids draw the matching word picture. */
export function ItemArt({ id, size = 80 }: { id: string; size?: number }) {
  const draw = ART[id]
  if (!draw) return <Pic id={id} size={size} label={itemById(id)?.en} />
  const it = itemById(id)
  return (
    <svg className="item-art" width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={it?.en ?? id} style={{ overflow: 'visible' }}>
      {draw(it?.color || '#d9534a')}
    </svg>
  )
}
