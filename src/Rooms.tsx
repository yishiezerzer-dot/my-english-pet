import { WALLS, itemById, type RoomId } from './data'
import { ItemArt } from './ui'

const floorWood = <g><rect y="210" width="400" height="90" fill="#e9c9a0" />{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${i * 60 - 20} 210 L${i * 80 - 70} 300`} stroke="#d9b488" strokeWidth="2" />)}</g>

// Portrait phones: extend each scene above (wall/sky) and below (floor) so the room fills a tall screen
// without cropping it down to a narrow sliver.
const EXT: Partial<Record<RoomId, [string, string]>> = {
  kitchen: ['#fff3d6', '#ffd7b0'], bathroom: ['#d4f1ff', '#bfe6f7'], garden: ['#bfe9ff', '#6fd08a'], playground: ['#c9ecff', '#f2d6a2'],
  clothes: ['#ffe3f1', '#f6c1dc'], toys: ['#e4f6ff', '#cde8a8'], adventure: ['#2e2a63', '#8f6bff'],
}
function TallExt({ room, wallTop }: { room: RoomId; wallTop: string }) {
  const [top, floor] = room === 'bedroom' ? [wallTop, '#e9c9a0'] : EXT[room] || ['#fbe9f2', '#e9c9a0']
  return <g>
    <rect x="-200" y="-240" width="800" height="250" fill={top} />
    <rect x="-200" y="290" width="800" height="120" fill={floor} />
    {room === 'kitchen' && [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => <rect key={i} x={i * 40} y="-240" width="40" height="250" fill={i % 2 ? '#ffe9b8' : '#fff3d6'} />)}
    {room === 'bathroom' && Array.from({ length: 8 }).map((_, i) => Array.from({ length: 5 }).map((__, j) => <rect key={i + '/' + j} x={i * 50 + 2} y={-(j + 1) * 44 + 2} width="46" height="40" rx="4" fill="#e9f8ff" />))}
    {room === 'adventure' && Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={(i * 89) % 400} cy={-((i * 61) % 200) - 6} r={(i % 3) + 1} fill="#fff" opacity=".7" />)}
    {(room === 'garden' || room === 'playground') && <g fill="#fff" opacity=".9"><ellipse cx="250" cy="-90" rx="40" ry="14" /><ellipse cx="280" cy="-100" rx="28" ry="12" /><ellipse cx="120" cy="-170" rx="34" ry="12" /></g>}
  </g>
}

export function RoomBG({ room, wall = 'wall-pink', placed = [], night = false, tall = false }: { room: RoomId; wall?: string; placed?: string[]; night?: boolean; tall?: boolean }) {
  const w = WALLS[wall] || WALLS['wall-pink']
  const body = (() => {
    switch (room) {
      case 'bedroom': {
        const pl = placed.map(itemById)
        const at = (kind: string) => pl.find((i) => i?.kind === kind)
        return <g>
          <defs><linearGradient id={`wl-${wall}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={w.a} /><stop offset="1" stopColor={w.b} /></linearGradient></defs>
          <rect width="400" height="220" fill={`url(#wl-${wall})`} />{floorWood}
          <g><rect x="40" y="38" width="96" height="92" rx="10" fill={night ? '#26325e' : '#bfe6ff'} stroke="#fff" strokeWidth="7" /><path d="M88 38v92M40 84h96" stroke="#fff" strokeWidth="5" />
            {night ? <g><circle cx="110" cy="62" r="12" fill="#fff6c9" /><circle cx="64" cy="108" r="2" fill="#fff" /><circle cx="76" cy="58" r="2" fill="#fff" /></g> : <circle cx="112" cy="62" r="11" fill="#ffe066" />}</g>
          <g transform="translate(262 150)"><rect x="0" y="20" width="120" height="48" rx="10" fill="#b69cff" /><rect x="0" y="0" width="120" height="30" rx="12" fill="#fff" /><rect x="6" y="6" width="40" height="22" rx="10" fill="#ffd9e8" /><rect x="-6" y="-10" width="14" height="80" rx="6" fill="#8d6bd8" /></g>
          {at('rug') && <ellipse cx="170" cy="262" rx="90" ry="22" fill="#ffb3c7" stroke="#ff7eb6" strokeWidth="4" />}
          {at('rug') && <ellipse cx="170" cy="262" rx="52" ry="11" fill="#fff" opacity=".55" />}
          {at('poster') && <g transform="translate(168 40) scale(1.1)"><ItemSvg id="poster" /></g>}
          {at('lamp') && <g transform="translate(222 140) scale(1.3)"><ItemSvg id="lamp" /></g>}
          {at('plant') && <g transform="translate(10 160) scale(1.6)"><ItemSvg id="plant" /></g>}
          {at('books') && <g transform="translate(210 110) scale(.9)"><rect x="-4" y="46" width="76" height="6" fill="#c08a5a" /><ItemSvg id="books" /></g>}
        </g>
      }
      case 'kitchen': return <g>
        <rect width="400" height="220" fill="#fff3d6" />{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => <rect key={i} x={i * 40} y="0" width="40" height="150" fill={i % 2 ? '#ffe9b8' : '#fff3d6'} />)}
        <rect y="210" width="400" height="90" fill="#ffd7b0" />
        <rect x="20" y="40" width="130" height="70" rx="8" fill="#ff9eb5" /><rect x="26" y="46" width="56" height="58" rx="5" fill="#ffc2d1" /><rect x="88" y="46" width="56" height="58" rx="5" fill="#ffc2d1" />
        <rect x="0" y="140" width="400" height="22" fill="#e8b98a" /><rect x="0" y="162" width="400" height="60" fill="#ffb3c7" />
        <circle cx="300" cy="90" r="38" fill="#fff" stroke="#9ad0ff" strokeWidth="6" /><path d="M300 90V64M300 90l16 10" stroke="#555" strokeWidth="4" strokeLinecap="round" />
        <g transform="translate(200 120)"><ellipse cx="0" cy="12" rx="30" ry="6" fill="#0001" /><rect x="-22" y="-14" width="44" height="26" rx="6" fill="#8fd3ff" /></g></g>
      case 'bathroom': return <g>
        <rect width="400" height="220" fill="#d4f1ff" />{Array.from({ length: 8 }).map((_, i) => Array.from({ length: 5 }).map((__, j) => <rect key={i + '-' + j} x={i * 50 + 2} y={j * 44 + 2} width="46" height="40" rx="4" fill="#e9f8ff" />))}
        <rect y="210" width="400" height="90" fill="#bfe6f7" />
        <g transform="translate(40 150)"><rect x="0" y="0" width="160" height="70" rx="26" fill="#fff" stroke="#9ad0ff" strokeWidth="5" /><circle cx="30" cy="-8" r="12" fill="#fff" opacity=".9" /><circle cx="52" cy="-16" r="9" fill="#fff" opacity=".9" /></g>
        <g transform="translate(300 40)"><rect width="70" height="90" rx="12" fill="#fff" stroke="#b69cff" strokeWidth="5" /><circle cx="35" cy="45" r="24" fill="#d9f0ff" /></g></g>
      case 'garden': return <g>
        <rect width="400" height="300" fill="#bfe9ff" /><circle cx="330" cy="50" r="26" fill="#ffe066" />
        <ellipse cx="90" cy="60" rx="46" ry="16" fill="#fff" /><ellipse cx="130" cy="50" rx="32" ry="14" fill="#fff" />
        <path d="M0 180 Q100 150 200 180 T400 170 V300 H0Z" fill="#8fe3a0" /><rect y="230" width="400" height="70" fill="#6fd08a" />
        <g transform="translate(40 70)"><rect x="40" y="70" width="22" height="90" fill="#a9744f" /><circle cx="50" cy="56" r="52" fill="#4ecb8d" /><circle cx="22" cy="80" r="30" fill="#5fd99a" /><circle cx="84" cy="76" r="30" fill="#5fd99a" /><circle cx="70" cy="34" r="8" fill="#ff6b6b" /><circle cx="36" cy="60" r="8" fill="#ff6b6b" /></g>
        {[290, 320, 350, 260].map((x, i) => <g key={x} transform={`translate(${x} ${226 + (i % 2) * 18})`}><path d="M0 0v22" stroke="#3aa76d" strokeWidth="4" /><circle r="8" fill={['#ff7eb6', '#ffd23f', '#b69cff', '#ff9f68'][i]} /><circle r="3" fill="#fff6" /></g>)}</g>
      case 'playground': return <g>
        <rect width="400" height="300" fill="#c9ecff" /><path d="M0 200 Q200 160 400 200 V300 H0Z" fill="#9be08a" /><rect y="244" width="400" height="56" fill="#f2d6a2" />
        <g transform="translate(30 60)" stroke="#ff7eb6" strokeWidth="8" strokeLinecap="round" fill="none"><path d="M0 130 L40 0 L80 130 M40 0 V-8 M20 0H60" /><path d="M24 60 V108 M56 60 V108" stroke="#444" strokeWidth="3" /><rect x="14" y="108" width="52" height="8" fill="#ffd23f" stroke="none" rx="4" /></g>
        <g transform="translate(240 90)"><path d="M0 120 L90 20 H140 V120" fill="#6ec1ff" stroke="#3a8de0" strokeWidth="6" strokeLinejoin="round" /><path d="M140 20 L190 120" stroke="#ffd23f" strokeWidth="26" strokeLinecap="round" /></g></g>
      case 'clothes': return <g>
        <rect width="400" height="220" fill="#ffe3f1" /><rect y="210" width="400" height="90" fill="#f6c1dc" />
        <path d="M30 60 H370" stroke="#b69cff" strokeWidth="7" strokeLinecap="round" />
        {[60, 120, 180, 240, 300].map((x, i) => <g key={x} transform={`translate(${x} 60)`}><path d="M0 0 v10 l-4 4" stroke="#999" strokeWidth="2" /><path d="M-24 22 L0 12 L24 22 L18 36 L10 32 V76 H-10 V32 L-18 36Z" fill={['#ff9ecb', '#9ad0ff', '#ffe066', '#b9f0c8', '#d9b8ff'][i]} /></g>)}
        <rect x="40" y="160" width="320" height="14" rx="6" fill="#d89ab9" /></g>
      case 'toys': return <g>
        <rect width="400" height="220" fill="#e4f6ff" /><rect y="210" width="400" height="90" fill="#cde8a8" />
        {[50, 130, 210].map((y) => <g key={y}><rect x="20" y={y - 10} width="360" height="12" rx="5" fill="#c08a5a" /></g>)}
        {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={36 + i * 50} y={22 + (i % 3) * 34} width="34" height="34" rx="8" fill={['#ff9ecb', '#ffe066', '#9ad0ff', '#b9f0c8', '#d9b8ff', '#ffb38a', '#a0e7e5'][i]} />)}</g>
      default: return <g>
        <rect width="400" height="300" fill="#2e2a63" />{Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={(i * 97) % 400} cy={(i * 53) % 190} r={(i % 3) + 1} fill="#fff" opacity=".8" />)}
        <path d="M0 210 Q100 170 200 205 T400 195 V300 H0Z" fill="#6c4fcf" /><path d="M0 250 Q120 220 240 250 T400 240 V300 H0Z" fill="#8f6bff" />
        <g transform="translate(300 40)"><path d="M0 60 A60 60 0 0 1 120 60" fill="none" stroke="#ff7eb6" strokeWidth="9" /><path d="M10 60 A50 50 0 0 1 110 60" fill="none" stroke="#ffd23f" strokeWidth="9" /><path d="M20 60 A40 40 0 0 1 100 60" fill="none" stroke="#7fd6a0" strokeWidth="9" /></g></g>
    }
  })()
  return <svg className="room-bg" viewBox={tall ? '0 -200 400 560' : '0 0 400 300'} preserveAspectRatio={tall ? 'xMidYMax slice' : 'xMidYMid slice'} aria-hidden>
    {tall && <TallExt room={room} wallTop={w.a} />}{body}{night && room === 'bedroom' && <rect x="-200" y="-240" width="800" height="650" fill="#12175a" opacity=".45" />}</svg>
}
function ItemSvg({ id }: { id: string }) { return <ItemArt item={itemById(id)} size={64} /> }
