// Picture library: every word picture is a small watercolour-style SVG drawn in code (viewBox 0 0 100 100).
// Drawings live in pics-a.tsx (ids a..l) and pics-b.tsx (ids m..z, plus multi-word ids). Shared filters in <ArtDefs/>.
import type { CSSProperties, ReactElement } from 'react'
import { PICS_A } from './pics-a'
import { PICS_B } from './pics-b'

export type PicFn = () => ReactElement
export const PICS: Record<string, PicFn> = { ...PICS_A, ...PICS_B }
export const hasPic = (id: string) => id in PICS

/** <Pic id="apple" size={120} />. Unknown ids draw a soft blank page so nothing breaks while art is added. */
export function Pic({ id, size = 96, className = '', style, label }: { id: string; size?: number | string; className?: string; style?: CSSProperties; label?: string }) {
  const draw = PICS[id]
  return (
    <svg className={`pic ${className}`} width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={label ?? id} style={style}>
      {draw ? draw() : <g opacity=".5"><ellipse cx="50" cy="54" rx="34" ry="30" fill="#eadcbc" filter="url(#wc)" /><text x="50" y="60" textAnchor="middle" fontSize="14" fill="#9a8266" fontFamily="Andika">{id}</text></g>}
    </svg>
  )
}

/** Mount once (App). Filters every drawing can use:
 *  url(#wc)       watercolour edge: wobbly, bleeding outline for fills
 *  url(#wc-soft)  gentler wobble for small shapes / faces
 *  url(#grain)    paper grain multiplied into a fill
 *  url(#bloom)    soft inner glow for highlights
 *  url(#ink)      slightly rough ink line for strokes */
export function ArtDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden focusable="false">
      <defs>
        <filter id="wc" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="4.5" result="d" />
          <feGaussianBlur in="d" stdDeviation="0.35" result="b" />
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="8" result="g" />
          <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.9 1.05" result="ga" />
          <feComposite in="b" in2="ga" operator="in" result="tex" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="tex" /></feMerge>
        </filter>
        <filter id="wc-soft" x="-8%" y="-8%" width="116%" height="116%">
          <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="5" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" />
        </filter>
        <filter id="ink" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="1" seed="11" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" />
        </filter>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="2" result="g" />
          <feColorMatrix in="g" type="saturate" values="0" result="gs" />
          <feBlend in="SourceGraphic" in2="gs" mode="multiply" result="m" />
          <feComposite in="m" in2="SourceGraphic" operator="in" />
        </filter>
        <filter id="bloom"><feGaussianBlur stdDeviation="2.4" /></filter>
      </defs>
    </svg>
  )
}
