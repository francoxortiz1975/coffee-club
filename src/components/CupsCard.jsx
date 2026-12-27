import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { cupSVG } from '../lib/beanArt'
import { useVisitas } from '../context/VisitasContext'
import { useUsuario } from '../context/UsuarioContext'
import { useAuth } from '../context/AuthContext'
import { useCafeteros } from '../context/CafeterosContext'
import { useFriendBeans } from '../lib/useFriendBeans'
import cafes from '../data/cafes.json'

const PER_CUP = 10
const shopName = (id) => cafes.find((c) => c.id === id)?.nombre || ''

function Face({ foto, nombre, me }) {
  const initials = (nombre || '?').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()
  return (
    <span className={`w-9 h-9 rounded-full overflow-hidden flex items-center justify-center text-[13px] font-sans font-bold shrink-0 ${me ? 'bg-[#b8d04a] text-[#2a1a10]' : 'bg-beige/15 text-beige'}`}>
      {foto ? <img src={foto} alt="" className="w-full h-full object-cover" /> : initials}
    </span>
  )
}

// Ten beans make a cup. Your cups and beans, and the same two numbers for your coffee friends, ranked.
// For now they are only counters: no prizes yet.
export default function CupsCard() {
  const { visitas } = useVisitas()
  const { usuario } = useUsuario()
  const { user } = useAuth()
  const { confirmados } = useCafeteros()
  const friendBeans = useFriendBeans(confirmados.map((f) => f.id))
  const cup = useMemo(() => ({ __html: cupSVG() }), [])

  const beans = visitas.length
  const cups = Math.floor(beans / PER_CUP)
  const toNext = PER_CUP - (beans % PER_CUP)

  const rows = [
    { id: 'me', nombre: usuario.nombre || 'You', foto: usuario.foto, beans, me: true, coffee: usuario.cafeFavorito, shop: shopName(usuario.cafeteriaFavoritaId) },
    ...confirmados.map((f) => ({ id: f.id, nombre: f.nombre || f.username, foto: f.foto_url, beans: friendBeans[f.id], me: false, coffee: f.cafe_favorito, shop: shopName(f.cafeteria_favorita_id) })),
  ].sort((a, b) => (b.beans ?? -1) - (a.beans ?? -1))

  return (
    <section className="rounded-3xl bg-[#2a1a10] text-beige p-5 shadow-lg" aria-label="Cups">
      <div className="flex items-center gap-4">
        <span className="w-16 h-16 shrink-0 [&_svg]:w-full [&_svg]:h-full [&_svg]:block [&_svg]:overflow-visible" role="img" aria-label="Coffee cup" dangerouslySetInnerHTML={cup} />
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-sans font-semibold tracking-[0.14em] text-[#b8d04a]">CUPS</p>
          <p className="font-display font-bold text-[44px] leading-none tabular-nums">{cups}</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-sans font-semibold tracking-[0.14em] text-beige/60">BEANS</p>
          <p className="font-display font-bold text-[28px] leading-none tabular-nums">{beans}</p>
        </div>
      </div>

      <div className="mt-4 h-1.5 rounded-full bg-beige/15 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={PER_CUP} aria-valuenow={beans % PER_CUP}>
        <div className="h-full rounded-full bg-[#b8d04a]" style={{ width: `${((beans % PER_CUP) / PER_CUP) * 100}%` }} />
      </div>
      <p className="text-xs font-sans text-beige/70 mt-2">Ten beans make a cup. {toNext === PER_CUP ? 'Your next bean starts a new cup.' : `${toNext} ${toNext === 1 ? 'bean' : 'beans'} to your next cup.`}</p>

      <div className="mt-5 pt-4 border-t border-beige/15">
        <p className="text-[11px] font-sans font-semibold tracking-[0.14em] text-beige/60 mb-2">COFFEE FRIENDS</p>
        <ol className="flex flex-col gap-1">
          {rows.map((r, i) => (
            <li key={r.id} className={`flex items-center gap-3 rounded-xl px-2 py-1.5 ${r.me ? 'bg-beige/10' : ''}`}>
              <span className="w-5 text-center text-sm font-display font-bold text-beige/50 tabular-nums">{r.beans == null ? '·' : i + 1}</span>
              <Face foto={r.foto} nombre={r.nombre} me={r.me} />
              <span className="flex-1 min-w-0">
                <span className="block truncate text-sm font-sans font-semibold">{r.me ? 'You' : r.nombre}</span>
                {(r.coffee || r.shop) && <span className="block truncate text-[11px] font-sans text-beige/55">{[r.coffee, r.shop].filter(Boolean).join(' · ')}</span>}
              </span>
              <span className="text-sm font-sans tabular-nums text-beige/80">
                {r.beans == null ? '—' : <><b className="font-bold text-beige">{Math.floor(r.beans / PER_CUP)}</b> {Math.floor(r.beans / PER_CUP) === 1 ? 'cup' : 'cups'} · {r.beans} {r.beans === 1 ? 'bean' : 'beans'}</>}
              </span>
            </li>
          ))}
        </ol>
        {!user && <p className="text-xs font-sans text-beige/60 mt-3"><Link to="/login" className="underline underline-offset-2 text-[#b8d04a]">Sign in</Link> to add coffee friends and compare cups.</p>}
        {user && confirmados.length === 0 && <p className="text-xs font-sans text-beige/60 mt-3">Add coffee friends to compare cups and beans.</p>}
      </div>
    </section>
  )
}
