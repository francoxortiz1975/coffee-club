import { useEffect, useRef, useState } from 'react'
import { acquireTyping, cancelTyping, releaseTyping } from '../lib/typeQueue'
import '../components/slurpTag.css'

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Text that writes itself, once, when it scrolls into view and it is its turn (one text writes at a time, see
// lib/typeQueue.js). If it was scrolled past before its turn came, it is simply there. The space it needs is reserved
// from the start, so nothing jumps. With reduced motion it is simply there.
function Typed({ text, speed }) {
  const ref = useRef(null)
  const still = useState(reduced)[0]
  const [seen, setSeen] = useState(still)    // it came into view
  const [go, setGo] = useState(still)        // it is its turn to write
  const queued = useRef(false)
  const [n, setN] = useState(still ? text.length : 0)
  // Long paragraphs write faster, so a block never takes more than about two seconds.
  const per = Math.max(6, Math.min(speed, 2000 / Math.max(1, text.length)))

  useEffect(() => {
    if (seen) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { rootMargin: '0px 0px -12% 0px' })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [seen])

  useEffect(() => {
    if (!seen || queued.current) return
    queued.current = true
    const key = ref.current
    acquireTyping(key, () => {
      if (key.getBoundingClientRect().bottom < 0) { setN(text.length); setGo(true); releaseTyping(key); return }
      setGo(true)
    })
    return () => cancelTyping(key)
  }, [seen, text.length])

  useEffect(() => {
    if (!go) return
    if (n >= text.length) { releaseTyping(ref.current); return }
    const ch = text[n - 1]
    const id = setTimeout(() => setN((x) => x + 1), n === 0 ? 120 : /[.!?]/.test(ch) ? per * 7 : /[,;:]/.test(ch) ? per * 3 : per)
    return () => clearTimeout(id)
  }, [go, n, text, per])

  const typing = go && n < text.length
  return (
    <span ref={ref} aria-label={text}>
      <span aria-hidden="true">{text.slice(0, n)}{typing && <span className="tag-caret" />}</span>
      <span aria-hidden="true" className="opacity-0">{text.slice(n)}</span>
    </span>
  )
}

export default function TypeText({ text, speed = 20 }) {
  return <Typed key={text} text={text} speed={speed} />
}
