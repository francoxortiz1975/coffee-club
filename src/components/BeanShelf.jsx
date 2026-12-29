import { useId, useMemo } from 'react'
import { beanSVG, cupSVG } from '../lib/beanArt'
import './beanShelf.css'

const PER_CUP = 10
const MAX_CUPS = 3
// where each bean rests (centre, in the jar's 100x140 box): four on the bottom, then three, then three
const SPOTS = [[37, 120], [60, 121], [22, 116], [77, 117], [48, 103], [28, 98], [71, 99], [39, 84], [62, 85], [51, 68]]
const tilt = (i) => { const x = Math.sin(i * 91.7 + 13.3) * 43758.5; return (x - Math.floor(x)) * 180 - 90 }
// the glass: screw mouth, sloped shoulders, a heavy rounded foot
const BODY = 'M25 15V24C25 31 7 35 7 52V121C7 131 14 136 25 136H75C86 136 93 131 93 121V52C93 35 75 31 75 24V15'

function Jar({ count, drop }) {
  const id = useId()
  const beans = useMemo(() => SPOTS.map((_, i) => ({ __html: beanSVG(i + 2, tilt(i)) })), [])
  return (
    <div className="bs-jar">
      <svg viewBox="0 0 100 140" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}g`} x1="0" x2="1">
            <stop offset="0" stopColor="#dff0ea" stopOpacity=".55" />
            <stop offset=".18" stopColor="#ffffff" stopOpacity=".12" />
            <stop offset=".75" stopColor="#ffffff" stopOpacity=".06" />
            <stop offset="1" stopColor="#b9d6cd" stopOpacity=".55" />
          </linearGradient>
        </defs>
        <ellipse cx="50" cy="136.5" rx="44" ry="4.5" className="bs-shadow" />
        <path d={`${BODY}Z`} fill={`url(#${id}g)`} />
      </svg>
      {SPOTS.slice(0, count).map(([x, y], i) => (
        <span key={i} className={`bs-bean ${drop && i === count - 1 ? 'bs-drop' : ''}`} style={{ left: `${x - 15}%`, top: `${((y - 15) / 140) * 100}%` }} dangerouslySetInnerHTML={beans[i]} />
      ))}
      <svg viewBox="0 0 100 140" aria-hidden="true" overflow="visible">
        {/* wall: a soft thick edge with a fine line outside it */}
        <path d={BODY} className="bs-wall" />
        <path d={BODY} className="bs-line" />
        <path d="M14 130Q50 138 86 130" className="bs-shine" strokeWidth="2.4" />
        {/* reflections */}
        <path d="M15 55V112" className="bs-shine" strokeWidth="6" opacity=".55" />
        <path d="M22 58V96" className="bs-shine" strokeWidth="1.6" opacity=".8" />
        <path d="M85 60V84M85 92V98" className="bs-shine" strokeWidth="2.4" opacity=".6" />
        <path d="M15 46Q19 37 29 32" className="bs-shine" strokeWidth="2.6" opacity=".8" />
        {/* screw mouth and a twine tie */}
        <rect x="21" y="5" width="58" height="11" rx="4.5" className="bs-rim" />
        <path d="M23 9H77M24 12.5H76" className="bs-thread" />
        <path d="M24 22Q50 26 76 22M24 25Q50 29 76 25" className="bs-twine" />
        <path d="M66 25q9 1 10 9M66 25q2 8-2 13" className="bs-twine" />
        <ellipse cx="66" cy="25" rx="2.6" ry="2" fill="#a9825a" />
      </svg>
    </div>
  )
}

// A shelf on the wall: the jar with the loose beans on the right, and the cups earned lining up leftwards from it
// (the first one beside the jar). Three cups show; the rest are counted in a "+n".
// `full` keeps ten beans in the jar (the moment before they become a cup); `drop` lets the last one fall in.
export default function BeanShelf({ beans, size = 'lg', drop = false, full = false, pop = false, dark = false }) {
  const holding = full ? PER_CUP : beans % PER_CUP
  const cups = Math.floor(beans / PER_CUP) - (full ? 1 : 0)
  const shown = Math.min(cups, MAX_CUPS)
  const cup = useMemo(() => Array.from({ length: MAX_CUPS }, () => ({ __html: cupSVG({ heart: false }) })), [])
  return (
    <div className={`bs bs-${size} ${dark ? 'bs-dark' : ''}`} role="img" aria-label={`${cups} ${cups === 1 ? 'cup' : 'cups'} on the shelf, ${holding} ${holding === 1 ? 'bean' : 'beans'} in the jar`}>
      <div className="bs-row">
        <div className="bs-cups">
          {Array.from({ length: shown }, (_, i) => <span key={i} className={`bs-cup ${pop && i === shown - 1 ? 'bs-pop' : ''}`} dangerouslySetInnerHTML={cup[i]} />)}
          {cups > MAX_CUPS && <span className="bs-more">+{cups - MAX_CUPS}</span>}
          {cups === 0 && <span className="bs-ghost" />}
        </div>
        <Jar count={holding} drop={drop} />
      </div>
      <div className="bs-plank" />
    </div>
  )
}
