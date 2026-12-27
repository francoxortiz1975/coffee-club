import { useEffect, useRef, useState } from 'react'
import './reveal.css'

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
let last = 0   // when the last block was set to appear: blocks that show up together come one after another

// A block that rises into place the first time it scrolls into view. Blocks that enter together are staggered.
export default function Reveal({ className = '', children }) {
  const ref = useRef(null)
  const still = useState(reduced)[0]
  const [on, setOn] = useState(still)
  const [delay, setDelay] = useState(0)

  useEffect(() => {
    if (on) return
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      const now = performance.now()
      const at = Math.max(now, last + 110)
      last = at
      setDelay(Math.round(at - now))
      setOn(true)
      io.disconnect()
    }, { rootMargin: '0px 0px -8% 0px' })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [on])

  return <div ref={ref} className={`rv ${on ? 'on' : ''} ${className}`} style={on ? { transitionDelay: `${delay}ms` } : undefined}>{children}</div>
}
