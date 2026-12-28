import { Link } from 'react-router-dom'
import BeanShelf from './BeanShelf'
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
    <span className={`w-9 h-9 rounded-full overflow-hidden flex items-center justify-center text-[13px] font-sans font-bold shrink-0 ${me ? 'bg-[#b8d04a] text-[#2a1a10]' : 'bg-cafe-dark/10 text-cafe-dark'}`}>
      {foto ? <img src={foto} alt="" className="w-full h-full object-cover" /> : initials}
    </span>
  )
}

// Ten beans make a cup. Your shelf, and the shelves of your coffee friends, ranked by beans.
// For now they are only counters: no prizes yet.
export default function CupsCard() {
  const { beans } = useVisitas()
  const { usuario } = useUsuario()
  const { user } = useAuth()
  const { confirmados } = useCafeteros()
  const friendBeans = useFriendBeans(confirmados.map((f) => f.id))
  const cups = Math.floor(beans / PER_CUP)
  const toNext = PER_CUP - (beans % PER_CUP)

  const rows = [
    { id: 'me', nombre: usuario.nombre || 'You', foto: usuario.foto, beans, me: true, coffee: usuario.cafeFavorito, shop: shopName(usuario.cafeteriaFavoritaId) },
    ...confirmados.map((f) => ({ id: f.id, nombre: f.nombre || f.username, foto: f.foto_url, beans: friendBeans[f.id], me: false, coffee: f.cafe_favorito, shop: shopName(f.cafeteria_favorita_id) })),
  ].sort((a, b) => (b.beans ?? -1) - (a.beans ?? -1))
  const plural = (n, word) => `${n} ${n === 1 ? word : `${word}s`}`

  return (
    <section aria-label="Your shelf">
      <h2 className="text-lg font-display font-bold text-cafe-dark">Your shelf</h2>
      <p className="text-sm text-cafe-accent">{plural(cups, 'cup')} · {plural(beans % PER_CUP, 'bean')} in the jar</p>
      <div className="mt-8"><BeanShelf beans={beans} /></div>
      <p className="font-hand text-2xl text-cafe-dark text-right mt-3">{toNext === PER_CUP && beans === 0 ? 'Your first bean is waiting' : `${toNext} more for your next cup`}</p>

      <h3 className="mt-6 text-lg font-display font-bold text-cafe-dark">Coffee friends</h3>
      {confirmados.length > 0 && (
        <ol className="flex flex-col gap-6 mt-3">
          {rows.map((r, i) => (
            <li key={r.id}>
              <div className="flex items-center gap-2 px-1 mb-1">
                <span className="text-base font-display font-bold text-cafe-dark">{r.beans == null ? '·' : `${i + 1}.`}</span>
                <Face foto={r.foto} nombre={r.nombre} me={r.me} />
                <span className="flex-1 min-w-0">
                  <span className="block truncate text-sm font-sans font-bold text-cafe-dark">{r.me ? 'You' : r.nombre}</span>
                  {(r.coffee || r.shop) && <span className="block truncate text-[11px] font-sans text-cafe-accent">{[r.coffee, r.shop].filter(Boolean).join(' · ')}</span>}
                </span>
                <span className="text-[13px] font-sans text-cafe-dark tabular-nums">{r.beans == null ? '—' : `${plural(Math.floor(r.beans / PER_CUP), 'cup')} · ${plural(r.beans, 'bean')}`}</span>
              </div>
              <BeanShelf beans={r.beans ?? 0} size="sm" />
            </li>
          ))}
        </ol>
      )}
      {!user && <p className="text-sm font-sans text-cafe-accent mt-1"><Link to="/login" className="underline underline-offset-2 font-bold text-cafe-dark">Sign in</Link> to add coffee friends, compare shelves and count every visit.</p>}
      {user && confirmados.length === 0 && <p className="text-sm font-sans text-cafe-accent mt-1"><Link to="/cafeteros" className="underline underline-offset-2 font-bold text-cafe-dark">Add coffee friends</Link> to compare shelves.</p>}
    </section>
  )
}
