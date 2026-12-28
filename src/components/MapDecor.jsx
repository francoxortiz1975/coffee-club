import './parisMap.css'

// The parts of the parchment look that sit on top of any map: old paper edges, ribbon title, compass, zoom buttons.
export default function MapDecor({ onZoomIn, onZoomOut, onFit, onAll, onLocate, badge }) {
  const stop = (e) => e.stopPropagation()
  return (
    <>
      <div className="pm-burn" />
      <svg className="pm-ribbon" viewBox="0 0 220 34" aria-hidden="true">
        <path d="M2 4H218L208 17l10 13H2L12 17Z" fill="#d9d2bf" stroke="#3b2410" strokeWidth="1.2" />
        <text x="110" y="23" textAnchor="middle" fontFamily="Parisienne, cursive" fontSize="19" fill="#4a2410">Paris · Coffee Quest</text>
      </svg>
      <div className="pm-zoom">
        <button type="button" aria-label="Zoom in" onPointerDown={stop} onClick={onZoomIn}>+</button>
        <button type="button" aria-label="Zoom out" onPointerDown={stop} onClick={onZoomOut}>−</button>
        <button type="button" aria-label="Show the cafés" onPointerDown={stop} onClick={onFit}>◎</button>
        {onLocate && (
          <button type="button" aria-label="Show where I am" onPointerDown={stop} onClick={onLocate}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v3.6M12 17.9v3.6M2.5 12h3.6M17.9 12h3.6" />
            </svg>
          </button>
        )}
        <button type="button" aria-label="Show all of Paris" className="pm-all" onPointerDown={stop} onClick={onAll}>All</button>
        {badge && <button type="button" aria-label={`My Paris: ${badge.label} coffee shops stamped. Show only mine`} aria-pressed={badge.on} className={`pm-all pm-mine ${badge.on ? 'on' : ''}`} onPointerDown={stop} onClick={badge.onClick}>{badge.label}</button>}
      </div>
    </>
  )
}
