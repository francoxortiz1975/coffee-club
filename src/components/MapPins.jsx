import { useMemo } from 'react'
import './parisMap.css'

/* Every café is a round coin with a coffee cup in the middle: brown until you have been there, green once you have. */
export function CupPin({ visited }) {
  // visited uses the same lime as the rest of the app (#b8d04a), with the espresso cup and edge
  const fill = visited ? '#b8d04a' : '#6b4c3b'
  const edge = '#2a1a10'
  const rim = visited ? '#2a1a10' : '#d8bfa6'
  const cup = visited ? '#2a1a10' : '#f6ecd8'
  return (
    <svg width="38" height="38" viewBox="-19 -19 38 38" aria-hidden="true">
      <circle r="16.5" fill={fill} stroke={edge} strokeWidth="1.6" />
      <circle r="13.4" fill="none" stroke={rim} strokeOpacity={visited ? 0.35 : 0.55} strokeWidth="1" />
      {/* drawn around the middle of the coin: steam to saucer is centred, and the handle balances the body */}
      <g fill="none" stroke={cup} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-3-9c-.9 1.1.9 2 0 3.2M1-9c-.9 1.1.9 2 0 3.2" strokeOpacity=".8" />
        <path d="M-6.8-3H4.8v5a5.8 5.8 0 0 1-11.6 0z" />
        <path d="M4.8-1.2h.9a2.4 2.4 0 0 1 0 4.8h-.9" />
        <path d="M-8.2 9.4h14.4" />
      </g>
    </svg>
  )
}

/* The café pins, drawn as buttons over any map. items are [{ c, x, y }] in screen pixels.
   Pins closer than ~34px merge into a numbered badge (the selected café always stays on its own). */
export default function MapPins({ items, stamped, mode, selectedId, onSelect, onCluster, showLabels }) {
  const clusters = useMemo(() => {
    const out = []
    items.forEach((p, idx) => {
      const it = { ...p, idx }
      const solo = p.c.id === selectedId
      const near = solo ? null : out.find((g) => !g.solo && Math.hypot(g.x - p.x, g.y - p.y) < 34)
      if (near) {
        near.members.push(it)
        near.x = near.members.reduce((a, m) => a + m.x, 0) / near.members.length
        near.y = near.members.reduce((a, m) => a + m.y, 0) / near.members.length
      } else out.push({ members: [it], x: p.x, y: p.y, solo })
    })
    return out
  }, [items, selectedId])

  return clusters.map((g) => {
    if (g.members.length > 1) {
      const allIn = g.members.every((m) => stamped.has(m.c.id))
      return (
        <button
          key={g.members.map((m) => m.c.id).join('+')}
          type="button"
          className="pm-pin pm-cluster"
          style={{ left: g.x, top: g.y }}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => onCluster(g.members)}
          aria-label={`${g.members.length} coffee shops here, zoom in`}
        >
          <span className={allIn ? 'pm-in' : ''}>{g.members.length}</span>
        </button>
      )
    }
    const { c, x, y, idx } = g.members[0]
    const visited = stamped.has(c.id)
    const dim = mode === 'mine' && !visited
    const sel = c.id === selectedId
    return (
      <button
        key={c.id}
        type="button"
        className={`pm-pin ${sel ? 'pm-sel' : ''} ${idx % 2 ? 'pm-up' : ''}`}
        style={{ left: x, top: y, opacity: dim ? 0.38 : 1 }}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={() => onSelect(c.id, g.members[0])}
        aria-label={`${c.nombre}${visited ? ', visited' : ''}`}
        aria-pressed={sel}
      >
        <CupPin visited={visited} />
        {(showLabels || sel) && <span className="pm-label">{c.nombre}</span>}
      </button>
    )
  })
}
