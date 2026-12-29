import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import cafes from '../data/cafes.json'
import Segmented from '../components/Segmented'
import NextPlan from '../components/NextPlan'
import InvitacionRow from '../components/InvitacionRow'
import { useInvitaciones } from '../context/InvitacionesContext'
import { isPast, isUpcoming } from '../lib/plans'

// Plans with people: the next one beside a + to start another; received / sent / past unfold below. Part of the Beans tab.
export function InviteBody() {
  const { enviadas, recibidas, eliminar, invKey } = useInvitaciones()
  const [view, setView] = useState('received')
  const [open, setOpen] = useState(() => window.location.hash === '#invitations')
  const [confirmando, setConfirmando] = useState(null)

  const lists = {
    received: recibidas.filter(isUpcoming).map((i) => ({ i, tipo: 'recibidas' })),
    sent: enviadas.filter(isUpcoming).map((i) => ({ i, tipo: 'enviadas' })),
    past: [...recibidas.filter(isPast).map((i) => ({ i, tipo: 'recibidas' })), ...enviadas.filter(isPast).map((i) => ({ i, tipo: 'enviadas' }))],
  }
  const rows = lists[view]
  const emptyText = {
    received: 'No invitations waiting. When a friend sends you one, it shows up here.',
    sent: 'You have not sent any invitations yet.',
    past: 'Past plans will show up here.',
  }[view]

  function pedirConfirmacion(tipo, inv) {
    const cafe = cafes.find((c) => c.id === inv.cafeId)
    setConfirmando({ tipo, key: invKey(inv), nombreCafe: cafe?.nombre ?? 'this invitation' })
  }
  function confirmarEliminar() {
    if (!confirmando) return
    eliminar(confirmando.tipo, confirmando.key)
    setConfirmando(null)
  }

  return (
    <div>
      <h2 className="text-lg font-display font-bold text-cafe-dark mb-3">Invitations</h2>
      <div className="flex items-stretch gap-3">
        <div className="peer flex-1 min-w-0 empty:hidden"><NextPlan variant="card" /></div>
        {/* with no plan yet the button takes the whole row and says what it does */}
        <Link
          to="/invite/new"
          aria-label="New invitation"
          className="min-w-16 min-h-12 peer-empty:flex-1 rounded-2xl bg-[#b8d04a] text-[#1f1409] flex items-center justify-center gap-2 shadow-md active:scale-95 transition-transform"
        >
          <span className="text-2xl leading-none">+</span>
          <span className="hidden [.peer:empty~a>&]:inline text-sm font-bold">New invitation</span>
        </Link>
      </div>

      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="mt-2 w-full min-h-11 px-1 flex items-center gap-2 text-sm font-sans font-semibold text-cafe-dark"
      >
        Received, sent and past
        {lists.received.length > 0 && <span className="min-w-5 h-5 px-1 rounded-full bg-[#7a2e1d] text-beige text-[11px] font-bold flex items-center justify-center">{lists.received.length}</span>}
        <span aria-hidden="true" className={`ml-auto text-lg leading-none transition-transform ${open ? 'rotate-90' : ''}`}>›</span>
      </button>

      {open && (
        <div className="flex flex-col gap-3 mt-1">
          <Segmented
            label="Invitations"
            value={view}
            onChange={setView}
            options={[
              { id: 'received', label: 'Received', badge: lists.received.length },
              { id: 'sent', label: 'Sent' },
              { id: 'past', label: 'Past' },
            ]}
          />
          <div className="bg-[#faf4ec] rounded-2xl px-4 py-3 shadow-sm">
            {rows.length === 0 ? (
              <p className="text-sm text-cafe-accent/70 py-3 text-center">{emptyText}</p>
            ) : (
              <div className="flex flex-col gap-3">
                {rows.map(({ i, tipo }) => (
                  <InvitacionRow key={`${tipo}-${invKey(i)}`} inv={i} tipo={tipo} onEliminar={() => pedirConfirmacion(tipo, i)} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {confirmando && (
        <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm flex items-center justify-center p-6" onClick={() => setConfirmando(null)}>
          <div className="bg-[#faf4ec] rounded-2xl p-6 max-w-xs w-full shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-display font-bold text-cafe-dark mb-2">Delete invitation?</h3>
            <p className="text-sm text-cafe-accent/70 mb-5">
              You are about to delete the invitation to <span className="font-semibold text-cafe-dark">{confirmando.nombreCafe}</span>. This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmando(null)} className="flex-1 min-h-11 rounded-xl text-sm font-semibold border border-cafe-accent/25 text-cafe-accent active:scale-95 transition-transform">Cancel</button>
              <button onClick={confirmarEliminar} className="flex-1 min-h-11 rounded-xl text-sm font-bold bg-cafe-dark text-beige active:scale-95 transition-transform">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// /invite now lives inside the Beans tab.
export default function Invite() {
  return <Navigate to="/beans" replace />
}
