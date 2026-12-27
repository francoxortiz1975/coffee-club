import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { slurps, chapters } from '../data/journey'
import { getRead, markRead } from '../lib/journeyProgress'
import { ArrowLeftIcon } from '../components/Icons'
import ReaderHead from '../components/ReaderHead'
import TypeText from '../components/TypeText'
import Reveal from '../components/Reveal'
import '../components/slurpTag.css'

// A slurp as a hang tag whose lines write themselves like a typewriter as you scroll down to them.
// Paragraphs become lines; a "1. … 2. …" paragraph becomes one bubble per step.
function toBubbles(slurp) {
  const out = [`Let’s talk about this: ${slurp.title}.`]
  for (const p of slurp.body) {
    if (/^1\.\s/.test(p)) p.split(/(?<=[.!?])\s+(?=\d+\.\s)/).forEach((t) => out.push(t))
    else out.push(p)
  }
  return out
}

function Bubbles({ slurp, next, chapter }) {
  const lines = useState(() => toBubbles(slurp).slice(1))[0]

  return (
    <div className="px-5 pb-8">
      <ReaderHead
        eyebrow={`${slurp.kind}${chapter ? ' · ' + chapter.title : ''}`}
        title={slurp.title}
        aside={<span className="tag-stamp"><span className="block text-[15px] font-bold">{slurp.minutes}</span>min</span>}
      />

      {/* Every line writes itself as it scrolls into view, one at a time (see TypeText). */}
      <div className="mt-6 flex flex-col gap-6">
        {lines.map((t, i) => (
          <p key={i} className="font-sans font-medium text-[18px] leading-snug"><TypeText text={t} /></p>
        ))}
      </div>

      <Reveal className="mt-12">
        <div className="flex items-end justify-end gap-3">
          <div className="text-right font-sans font-bold leading-tight">
            <p className="text-[13px] tracking-wide">{(chapter?.title || '').toUpperCase()}</p>
            <p className="font-sans font-bold text-[26px]">{slurp.kind}</p>
          </div>
        </div>
        <span className="tag-rule mt-3" />
        <div className="tag-perf mt-6 pt-5 flex flex-col gap-3">
          {next && <Link to={`/journey/${next.id}`} className="tag-btn solid flex items-center justify-between gap-3 py-3"><span className="text-[11px] tracking-[0.12em]">NEXT</span><span className="flex-1 text-left text-base leading-tight">{next.title}</span>›</Link>}
          <Link to="/" className="tag-btn flex items-center justify-center">Back to Discover</Link>
        </div>
      </Reveal>
    </div>
  )
}

export default function JourneySlurp() {
  const { id } = useParams()
  const navigate = useNavigate()
  const i = slurps.findIndex((l) => l.id === id)
  const slurp = slurps[i]

  useEffect(() => { if (slurp) markRead(slurp.id) }, [slurp])

  if (!slurp) {
    return (
      <div className="px-4 pt-16 text-center">
        <p className="text-cafe-dark font-display font-bold">Slurp not found</p>
        <Link to="/" className="inline-block mt-4 text-sm font-semibold text-cafe-accent underline">Back to Discover</Link>
      </div>
    )
  }
  const read = getRead()
  const next = slurps.slice(i + 1).find((l) => !read.has(l.id) && l.id !== slurp.id) || slurps.slice(0, i).find((l) => !read.has(l.id))
  const chapter = chapters.find((c) => c.id === slurp.chapter)

  return (
    <div className="tag tag-paper min-h-screen pb-16 -mb-24">
      <div className="sticky top-0 z-20 flex items-center px-2 tag-paper" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <button onClick={() => navigate(-1)} aria-label="Back" className="w-11 h-11 flex items-center justify-center active:scale-95 transition-transform"><ArrowLeftIcon size={22} /></button>
      </div>
      <Bubbles key={slurp.id} slurp={slurp} next={next} chapter={chapter} />
    </div>
  )
}
