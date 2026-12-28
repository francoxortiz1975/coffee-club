import { useEffect, useState } from 'react'
import confetti from 'canvas-confetti'
import cafes from '../data/cafes.json'
import { useVisitas } from '../context/VisitasContext'
import BeanShelf from './BeanShelf'

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Plays once for every new bean: it falls into the jar. The tenth fills the jar, which turns into a cup on the shelf.
function Reveal({ fresh, onClose }) {
  const cafe = cafes.find((c) => c.id === fresh.cafeId)
  const tenth = fresh.n % 10 === 0
  const [turned, setTurned] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const landing = reduced() ? 0 : 1300
    const timers = [
      setTimeout(() => {
        setDone(true)
        if (tenth) setTurned(true)
        if (!reduced()) confetti({ particleCount: tenth ? 140 : 40, spread: 70, origin: { y: 0.6 }, colors: ['#b8d04a', '#f5f0e8', '#d2a972'], disableForReducedMotion: true })
      }, tenth ? landing + 700 : landing),
    ]
    return () => timers.forEach(clearTimeout)
  }, [tenth])

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const left = 10 - (fresh.n % 10)
  return (
    <div role="dialog" aria-modal="true" aria-label="Your new bean" className="fixed inset-0 z-[60] overflow-y-auto bg-[#160d07]/95 text-[#f5f0e8]">
      <div className="min-h-full max-w-sm mx-auto flex flex-col items-center justify-center px-6" style={{ paddingTop: 'calc(32px + env(safe-area-inset-top))', paddingBottom: 'calc(32px + env(safe-area-inset-bottom))' }}>
        <p className="text-[11px] font-sans font-semibold tracking-[0.14em] text-[#cdbba3]">YOU WERE AT</p>
        <p className="font-display font-bold text-[26px] leading-tight text-center mt-1">{cafe?.nombre || 'a new café'}</p>
        <div className="w-full mt-20">
          <BeanShelf key={turned ? 'cup' : 'jar'} beans={fresh.n} full={tenth && !turned} drop={!turned} pop={turned} dark />
        </div>
        <p className="font-hand text-[28px] leading-tight text-[#b8d04a] text-center mt-6 min-h-16" aria-live="polite">
          {!done ? '' : tenth ? 'A new cup on your shelf.' : `${left} more for your next cup`}
        </p>
        <button onClick={onClose} className="min-h-12 px-10 mt-2 rounded-full bg-[#b8d04a] text-[#1f1409] text-base font-bold active:scale-95 transition-transform">Done</button>
      </div>
    </div>
  )
}

export default function CollectReveal() {
  const { fresh, clearFresh } = useVisitas()
  return fresh ? <Reveal key={fresh.key} fresh={fresh} onClose={clearFresh} /> : null
}
