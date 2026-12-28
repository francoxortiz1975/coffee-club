import { useEffect, useRef, useState } from 'react'

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const clamp = (v) => Math.max(0, Math.min(1, v))
const DIM = 0.14   // how faint a word is before the scroll reaches it

// Text that lights up word by word as you scroll, and goes back if you scroll up: the scroll position is the
// animation, nothing runs on a timer. With reduced motion it is simply there.
export default function ScrollText({ text }) {
  const ref = useRef(null)
  const still = useState(reduced)[0]
  const words = text.split(' ')

  useEffect(() => {
    if (still) return
    let raf = 0
    const update = () => {
      raf = 0
      const el = ref.current
      if (!el) return
      const vh = window.innerHeight
      const r = el.getBoundingClientRect()
      // starts when the top is near the bottom of the screen, ends when the bottom passes the upper-middle
      let p = clamp((vh * 0.9 - r.top) / (vh * 0.3 + r.height))
      // at the end of the page there is nothing left to scroll, so finish
      const left = document.documentElement.scrollHeight - vh - window.scrollY
      p = Math.max(p, clamp(1 - left / (vh * 0.2)))
      const spans = el.querySelectorAll('[data-w]')
      spans.forEach((s, i) => { s.style.opacity = String(DIM + (1 - DIM) * clamp(p * (spans.length + 3) - i)) })
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    // photos and fonts arriving move the text, so measure again when the page changes height
    const ro = new ResizeObserver(onScroll)
    ro.observe(document.body)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { ro.disconnect(); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf) }
  }, [text, still])

  return (
    <span ref={ref}>
      {words.map((w, i) => <span key={i}><span data-w style={still ? undefined : { opacity: DIM }}>{w}</span>{i < words.length - 1 ? ' ' : ''}</span>)}
    </span>
  )
}
