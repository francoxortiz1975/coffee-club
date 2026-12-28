import ScrollText from './ScrollText'

// The café's story, one short line under another, each lighting up with the scroll.
export default function ScrollLines({ lines, className = '' }) {
  return (
    <div className={`flex flex-col gap-5 ${className}`}>
      {lines.map((t, i) => (
        <p key={i} className={`font-sans tracking-tight ${i === 0 ? 'text-[26px] leading-[1.12] font-semibold' : 'text-[18px] leading-snug font-medium'}`}><ScrollText text={t} /></p>
      ))}
    </div>
  )
}
