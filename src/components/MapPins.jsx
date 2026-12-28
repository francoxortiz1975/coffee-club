import { useMemo } from 'react'
import './parisMap.css'

/* One coffee cup for every café: brown until you have been there, green once you have. */
export function CupPin({ visited }) {
  const fill = visited ? '#5f8a2e' : '#6b4c3b'
  const edge = visited ? '#2f4a14' : '#2a1a10'
  return (
    <svg width="30" height="30" viewBox="-15 -15 30 30" aria-hidden="true">
      <g fill="none" stroke={edge} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-3.2-12.2c-1 1.3 1 2.4 0 3.8M1.2-12.2c-1 1.3 1 2.4 0 3.8" strokeOpacity=".75" />
        <path d="M6.6-3.6h2.4a3.3 3.3 0 0 1 0 6.6H5.4" />
        <path d="M-9.4-6.4H7v7.6a8.2 8.2 0 0 1-8.2 8.2h-.2a8.2 8.2 0 0 1-8-8.2z" fill={fill} />
        <path d="M-12 12.6h21" />
      </g>
      <path d="M-6.6-3.4v4.4" stroke="#fff" strokeOpacity=".4" strokeWidth="1.6" strokeLinecap="round" fill="none" />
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
