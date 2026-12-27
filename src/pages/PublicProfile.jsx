import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import cafes from '../data/cafes.json'
import { findProfile, PER_CUP } from '../lib/profiles'
import { useAuth } from '../context/AuthContext'
import { useCafeteros } from '../context/CafeterosContext'
import { ArrowLeftIcon, UserIcon } from '../components/Icons'

// Someone's profile, opened from their @username or the link they share (/u/their-username). You can only reach it by
// knowing the exact name: there is no list of people. Beans and favourites show when they are public or your coffee friend.
export default function PublicProfile() {
  const { username } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { relacionCon, enviarSolicitud, cancelarSolicitud } = useCafeteros()
  const [state, setState] = useState({ for: null, perfil: null })   // for = the username this answer belongs to

  useEffect(() => {
    if (!user) return undefined
    let alive = true
    findProfile(username).then((perfil) => { if (alive) setState({ for: username, perfil }) })
    return () => { alive = false }
  }, [username, user])

  const head = (
    <div className="flex items-center gap-3 mb-5">
      <button onClick={() => navigate(-1)} aria-label="Back" className="-ml-2 w-11 h-11 flex items-center justify-center text-cafe-dark/70 active:scale-95 transition-transform"><ArrowLeftIcon size={20} /></button>
      <h1 className="text-2xl font-display font-bold text-cafe-dark">@{username}</h1>
    </div>
  )
  const wrap = (children) => <div className="min-h-screen px-4 pb-6" style={{ paddingTop: 'calc(16px + env(safe-area-inset-top))' }}>{head}{children}</div>

  if (!user) {
    return wrap(
      <div className="text-center py-10">
        <p className="text-cafe-dark font-display text-lg mb-4">Sign in to see coffee profiles</p>
        <Link to="/login" className="inline-block bg-cafe-dark text-[#b8d04a] text-sm font-bold px-6 py-3 rounded-2xl ring-2 ring-[#b8d04a]/40">Sign in</Link>
      </div>,
    )
  }
  if (state.for !== username) return wrap(<p className="text-sm text-cafe-accent/60 italic text-center py-10">Looking…</p>)
  const p = state.perfil
  if (!p) return wrap(<p className="text-sm text-cafe-accent/60 italic text-center py-10">No one with that exact @username.</p>)
  if (p.id === user.id) return <Navigate to="/beans" replace />

  const rel = relacionCon(p.id)
  const beans = p.beans == null ? null : Number(p.beans)
  const shop = cafes.find((c) => c.id === p.cafeteria_favorita_id)?.nombre

  return wrap(
    <>
      <div className="flex flex-col items-center text-center mb-6">
        <div className="w-24 h-24 rounded-full bg-[#faf4ec] border-4 border-[#faf4ec] shadow-md overflow-hidden flex items-center justify-center mb-3">
          {p.foto_url ? <img src={p.foto_url} alt={p.nombre} className="w-full h-full object-cover" /> : <UserIcon size={40} className="text-cafe-accent/40" />}
        </div>
        <h2 className="text-xl font-display font-bold text-cafe-dark leading-tight">{p.nombre}</h2>
        <p className="text-sm text-cafe-accent/60 mt-0.5">@{p.username}</p>
        <div className="mt-4">
          {rel === 'confirmado' ? <span className="text-[11px] uppercase tracking-widest text-[#8a9d2e] font-bold">coffee friend</span>
            : rel === 'enviada' ? <button onClick={() => cancelarSolicitud(p.id)} className="text-[11px] font-semibold border border-cafe-accent/30 text-cafe-accent px-4 min-h-9 rounded-full">Cancel request</button>
            : rel === 'recibida' ? <span className="text-[11px] uppercase tracking-widest text-cafe-accent/60">invited you</span>
            : <button onClick={() => enviarSolicitud(p.id)} className="text-[11px] font-bold bg-cafe-dark text-[#b8d04a] px-4 min-h-9 rounded-full">Add as coffee friend</button>}
        </div>
      </div>

      {p.visible && beans != null ? (
        <>
          <div className="rounded-3xl bg-[#2a1a10] text-beige p-5 shadow-lg flex items-center justify-around mb-4">
            <div className="text-center">
              <p className="text-[11px] font-sans font-semibold tracking-[0.14em] text-[#b8d04a]">CUPS</p>
              <p className="font-display font-bold text-[44px] leading-none tabular-nums">{Math.floor(beans / PER_CUP)}</p>
            </div>
            <div className="w-px h-12 bg-beige/15" />
            <div className="text-center">
              <p className="text-[11px] font-sans font-semibold tracking-[0.14em] text-beige/60">BEANS</p>
              <p className="font-display font-bold text-[44px] leading-none tabular-nums">{beans}</p>
            </div>
          </div>
          <div className="bg-[#faf4ec] rounded-2xl shadow-sm flex items-stretch divide-x divide-cafe-accent/15">
            <div className="flex-1 flex flex-col items-center justify-center py-3 px-2 text-center">
              <p className="text-sm font-sans font-bold text-cafe-dark line-clamp-1">{p.cafe_favorito || '—'}</p>
              <p className="text-[11px] uppercase tracking-widest text-cafe-accent/50 mt-1">Favorite coffee</p>
            </div>
            <div className="flex-1 flex flex-col items-center justify-center py-3 px-2 text-center">
              <p className="text-sm font-sans font-bold text-cafe-dark line-clamp-1">{shop || '—'}</p>
              <p className="text-[11px] uppercase tracking-widest text-cafe-accent/50 mt-1">Favorite coffee shop</p>
            </div>
          </div>
        </>
      ) : (
        <p className="text-sm text-cafe-accent/70 text-center bg-[#faf4ec] rounded-2xl shadow-sm px-5 py-6">
          {p.visibilidad === 'public' ? 'Their beans and favourites are not available right now.' : 'Their beans and favourites are for coffee friends only. Add them to see more.'}
        </p>
      )}
    </>,
  )
}
