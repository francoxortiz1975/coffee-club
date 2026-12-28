import { useMemo } from 'react'
import { Coffee } from '@phosphor-icons/react'
import './parisMap.css'

/* Every café is a map drop with a coffee cup: brown until you have been there, app lime (with a brown cup) once you have.
   The tip of the drop is the exact spot of the café (see .pm-drop in parisMap.css). */
export function CupPin({ visited }) {
  return (
    <svg className="pm-drop" width="40" height="50" viewBox="0 0 40 50" aria-hidden="true">
      <path d="M20 49C20 49 2 31 2 19a18 18 0 0 1 36 0C38 31 20 49 20 49z" fill={visited ? '#b8d04a' : '#4a2f20'} />
      <Coffee weight="fill" size={22} x={9} y={8} color={visited ? '#4a2f20' : '#f5f0e8'} />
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
