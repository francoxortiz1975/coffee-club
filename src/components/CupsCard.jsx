import { useState } from 'react'
import { Link } from 'react-router-dom'
import BeanShelf from './BeanShelf'
import { useVisitas } from '../context/VisitasContext'
import { useUsuario } from '../context/UsuarioContext'
import { useAuth } from '../context/AuthContext'
import { useCafeteros } from '../context/CafeterosContext'
import { useFriendBeans } from '../lib/useFriendBeans'
import cafes from '../data/cafes.json'

const PER_CUP = 10
const FIRST = 4   // shelves shown before "See all"
const shopName = (id) => cafes.find((c) => c.id === id)?.nombre || ''

function Face({ foto, nombre, me }) {
  const initials = (nombre || '?').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()
  return (
    <span className={`w-9 h-9 rounded-full overflow-hidden flex items-center justify-center text-[13px] font-sans font-bold shrink-0 ${me ? 'bg-[#b8d04a] text-[#2a1a10]' : 'bg-beige/15 text-beige'}`}>
      {foto ? <img src={foto} alt="" className="w-full h-full object-cover" /> : initials}
    </span>
  )
}

// Ten beans make a cup. Your shelf and the shelves of your coffee friends in one card, ranked by beans.
// For now they are only counters: no prizes yet.
export default function CupsCard() {
  const [all, setAll] = useState(false)
  const { beans } = useVisitas()
  const { usuario } = useUsuario()
  const { user } = useAuth()
  const { confirmados } = useCafeteros()
  const friendBeans = useFriendBeans(confirmados.map((f) => f.id))
  const toNext = PER_CUP - (beans % PER_CUP)

  const rows = [
    { id: 'me', nombre: usuario.nombre || 'You', foto: usuario.foto, beans, me: true, coffee: usuario.cafeFavorito, shop: shopName(usuario.cafeteriaFavoritaId) },
    ...confirmados.map((f) => ({ id: f.id, nombre: f.nombre || f.username, foto: f.foto_url, beans: friendBeans[f.id], me: false, coffee: f.cafe_favorito, shop: shopName(f.cafeteria_favorita_id) })),
  ].sort((a, b) => (b.beans ?? -1) - (a.beans ?? -1))
  // Your own row is always on top, keeping the place you really have in the ranking; then everyone else in order.
  const ranked = rows.map((r, i) => ({ ...r, place: i + 1 })).sort((a, b) => Number(b.me) - Number(a.me))
  const plural = (n, word) => `${n} ${n === 1 ? word : `${word}s`}`

  return (
    <section aria-label="Coffee friends">
      <div className="rounded-3xl bg-[#2a1a10] text-beige p-4 shadow-lg">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-display font-bold">Coffee friends</h3>
          <Link to="/cafeteros" aria-label="Add coffee friends" className="w-11 h-11 rounded-full bg-[#b8d04a] text-[#2a1a10] text-2xl leading-none flex items-center justify-center active:scale-90 transition-transform">+</Link>
        </div>
        <ol className="flex flex-col gap-5 mt-3">
          {(all ? ranked : ranked.slice(0, FIRST)).map((r) => (
            <li key={r.id} className={`rounded-2xl p-2.5 ${r.me ? 'bg-beige/10' : ''}`}>
              <div className="flex items-center gap-2.5 mb-2">
                <span className="w-4 text-center text-sm font-display font-bold text-beige/60 tabular-nums">{r.beans == null ? '·' : r.place}</span>
                <Face foto={r.foto} nombre={r.nombre} me={r.me} />
                <span className="flex-1 min-w-0">
                  <span className="block truncate text-sm font-sans font-bold">{r.me ? 'You' : r.nombre}</span>
                  {(r.coffee || r.shop) && <span className="block truncate text-[11px] font-sans text-beige/60">{[r.coffee, r.shop].filter(Boolean).join(' · ')}</span>}
                </span>
                <span className="text-[13px] font-sans text-beige/85 tabular-nums">{r.beans == null ? '—' : `${plural(Math.floor(r.beans / PER_CUP), 'cup')} · ${plural(r.beans, 'bean')}`}</span>
              </div>
              <BeanShelf beans={r.beans ?? 0} size="sm" dark />
              {r.me && <p className="font-hand text-xl text-[#b8d04a] text-right mt-2 px-1">{beans === 0 ? 'Your first bean is waiting' : `${toNext} more for your next cup`}</p>}
            </li>
          ))}
        </ol>
        {ranked.length > FIRST && (
          <button onClick={() => setAll((v) => !v)} aria-expanded={all} className="mt-4 w-full min-h-11 rounded-full border border-beige/30 text-sm font-sans font-semibold active:scale-[0.98] transition-transform">
            {all ? 'Show less' : `See all ${ranked.length}`}
          </button>
        )}
        {!user && <p className="text-xs font-sans text-beige/70 mt-4"><Link to="/login" className="underline underline-offset-2 text-[#b8d04a]">Sign in</Link> to add coffee friends, compare shelves and count every visit.</p>}
        {user && confirmados.length === 0 && <p className="text-xs font-sans text-beige/70 mt-4">Tap + to add coffee friends and compare shelves.</p>}
      </div>
    </section>
  )
}
