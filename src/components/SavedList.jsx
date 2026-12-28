import { Link } from 'react-router-dom'
import cafes from '../data/cafes.json'
import { useFavoritos } from '../context/FavoritosContext'
import { CoffeeCupIcon, HeartIcon, PinIcon } from './Icons'

// The coffees you saved with the heart, on your profile. Only you see this list.
export default function SavedList() {
  const { favoritos, toggleFavorito } = useFavoritos()
  const list = cafes.filter((c) => favoritos.includes(c.id))

  return (
    <section className="mt-8" aria-label="Saved coffees">
      <h2 className="text-lg font-display font-bold text-cafe-dark mb-3">Saved coffees</h2>
      {list.length === 0 ? (
        <p className="rounded-2xl bg-[#faf4ec] px-4 py-5 text-sm text-cafe-accent text-center">Tap the heart on a café to keep it here.</p>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {list.map((c) => (
            <li key={c.id} className="flex items-center gap-1 bg-[#faf4ec] rounded-2xl p-3 shadow-sm">
              <Link to={`/cafe/${c.id}`} className="flex flex-1 min-w-0 items-center gap-3">
                <span className="w-14 h-14 rounded-xl bg-cafe-accent/10 overflow-hidden shrink-0 flex items-center justify-center">
                  {c.fotos?.[0] ? <img src={c.fotos[0]} alt="" className="w-full h-full object-cover" /> : <CoffeeCupIcon size={22} className="text-cafe-accent/30" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-base font-display font-bold text-cafe-dark truncate">{c.nombre}</span>
                  <span className="text-xs text-cafe-accent/70 flex items-center gap-1"><PinIcon size={11} />{c.barrio}</span>
                </span>
              </Link>
              <button onClick={() => toggleFavorito(c.id)} aria-label={`Remove ${c.nombre} from saved`} className="w-11 h-11 shrink-0 flex items-center justify-center text-cafe-dark">
                <HeartIcon size={18} filled />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
