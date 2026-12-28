import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import cafes from '../data/cafes.json'
import StarRating from '../components/StarRating'
import { useFavoritos } from '../context/FavoritosContext'
import { ArrowLeftIcon, UsersIcon, HeartIcon, ShareIcon, CoffeeCupIcon, CoffeeBeanIcon, CameraIcon, PinIcon, ExternalLinkIcon, InviteIcon } from '../components/Icons'
import { useVisitas } from '../context/VisitasContext'
import { useRecuerdos } from '../context/RecuerdosContext'
import { useAuth } from '../context/AuthContext'
import RecuerdoModal from '../components/RecuerdoModal'
import PhotoLightbox from '../components/PhotoLightbox'
import ScrollLines from '../components/ScrollLines'
import ScrollText from '../components/ScrollText'
import ReaderHead from '../components/ReaderHead'
import Reveal from '../components/Reveal'
import Reviews from '../components/Reviews'
import { OCASION_LABELS } from '../lib/ocasiones'
import { toLines } from '../lib/textLines'

const PLACEHOLDER_FOTOS = [null, null, null]

export default function CafeDetalle() {
  const { id } = useParams()
  const navigate = useNavigate()
  const cafe = cafes.find((c) => c.id === id)
  const [copied, setCopied] = useState(false)
  const { favoritos, toggleFavorito } = useFavoritos()
  const esFavorito = cafe ? favoritos.includes(cafe.id) : false
  const { visitas, toggleVisita, beansAt, canRepeat, hadToday, addBean } = useVisitas()
  const yaVisitado = cafe ? visitas.includes(cafe.id) : false
  const { user } = useAuth()
  const { getRecuerdo } = useRecuerdos()
  const recuerdo = cafe ? getRecuerdo(cafe.id) : null
  const [recuerdoAbierto, setRecuerdoAbierto] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(null) // null = cerrado, número = abierto en esa foto

  // Tracking de engagement para el banner de instalación
  useEffect(() => {
    if (!cafe) return
    const actual = Number(localStorage.getItem('samay_cafe_opens') ?? 0)
    localStorage.setItem('samay_cafe_opens', String(actual + 1))
    window.dispatchEvent(new CustomEvent('samay:cafe-abierto'))
  }, [cafe?.id])

  async function handleShare() {
    const url = window.location.href
    const text = `${cafe.nombre} — ${cafe.especialidad}. Found it on Sumay Coffee Club:`
    if (navigator.share) {
      await navigator.share({ title: cafe.nombre, text, url })
    } else {
      await navigator.clipboard.writeText(`${text} ${url}`)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (!cafe) {
    return <div className="p-8 text-center text-cafe-accent"><p>Coffee shop not found.</p></div>
  }

  const fotos = cafe.fotos.length > 0 ? cafe.fotos : PLACEHOLDER_FOTOS

  return (
    <div className="relative min-h-screen">
      {/* Hero foto */}
      <div className="relative z-10 w-full h-64 bg-cafe-accent/10 flex items-center justify-center">
        {cafe.fotos[0] ? (
          <button
            onClick={() => setLightboxIndex(0)}
            className="w-full h-full block active:opacity-90"
            aria-label="View photo larger"
          >
            <img src={cafe.fotos[0]} alt={cafe.nombre} className="w-full h-full object-cover" />
          </button>
        ) : (
          <CoffeeCupIcon size={56} className="text-cafe-accent/20" />
        )}
        <button
          onClick={() => navigate(-1)}
          className="absolute left-4 bg-white/80 backdrop-blur-sm text-cafe-dark rounded-full w-9 h-9 flex items-center justify-center shadow"
          style={{ top: 'calc(16px + env(safe-area-inset-top))' }}
        >
          <ArrowLeftIcon size={18} />
        </button>
        <button
          onClick={() => toggleFavorito(cafe.id)}
          className={`absolute right-16 bg-white/80 backdrop-blur-sm rounded-full w-9 h-9 flex items-center justify-center shadow transition-colors ${esFavorito ? 'text-[#b8d04a]' : 'text-cafe-accent/50'}`}
          style={{ top: 'calc(16px + env(safe-area-inset-top))' }}
        >
          <HeartIcon size={17} filled={esFavorito} />
        </button>
        <button
          onClick={handleShare}
          className="absolute right-4 bg-white/80 backdrop-blur-sm text-cafe-dark rounded-full w-9 h-9 flex items-center justify-center shadow"
          style={{ top: 'calc(16px + env(safe-area-inset-top))' }}
        >
          {copied ? <span className="text-xs font-bold text-green-600">✓</span> : <ShareIcon size={17} />}
        </button>
        {/* Invitar — destacado: café con ícono lima */}
        <Link
          to={`/invitacion/${cafe.id}/setup`}
          className="absolute right-4 bg-cafe-dark text-[#b8d04a] rounded-full w-10 h-10 flex items-center justify-center shadow-lg ring-2 ring-[#b8d04a]/40 active:scale-95 transition-transform"
          style={{ top: 'calc(64px + env(safe-area-inset-top))' }}
          aria-label="Invite"
        >
          <InviteIcon size={18} />
        </Link>
      </div>

      <div className="relative z-10 px-5 py-5">
        <ReaderHead
          eyebrow={cafe.barrio}
          title={cafe.nombre}
          aside={cafe.precio ? <span className="text-base text-cafe-accent font-semibold">{cafe.precio}</span> : null}
        />
        <div className="h-3" />

        <Reveal>
        <div className="mb-3 text-amber-500">
          {cafe.rating != null && <StarRating rating={cafe.rating} />}
        </div>

        <div className="flex flex-wrap gap-1.5 mb-4">
          <span className="inline-block text-xs bg-beige border border-cafe-accent/30 text-cafe-accent rounded-full px-3 py-1">{cafe.tipo}</span>
          {cafe.ocasiones.map((o) => <span key={o} className="inline-block text-xs bg-cafe-dark text-beige rounded-full px-3 py-1">{OCASION_LABELS[o] ?? o}</span>)}
        </div>
        </Reveal>

        {/* Visited toggle + Recuerdo — grid 2 columnas */}
        <Reveal>
        <div className="grid grid-cols-2 gap-2.5 mb-5">
          {/* Izquierda: visited toggle */}
          <button
            onClick={() => {
              // unmarking takes back every bean from this café: ask when there is more than one
              if (yaVisitado && beansAt(cafe.id) > 1 && !window.confirm(`Remove this café and its ${beansAt(cafe.id)} beans?`)) return
              toggleVisita(cafe.id)
            }}
            className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl py-4 px-2 transition-colors ${
              yaVisitado
                ? 'bg-cafe-dark text-beige'
                : 'bg-[#faf4ec] border border-dashed border-cafe-accent/30 text-cafe-accent/70'
            }`}
          >
            <CoffeeBeanIcon size={26} className={yaVisitado ? '' : 'opacity-30'} />
            <span className="text-xs font-semibold leading-tight">
              {yaVisitado ? 'Been here' : 'Still to visit'}
            </span>
          </button>

          {/* Derecha: recuerdo. Solo activa si está logueado + visitado */}
          {user && yaVisitado ? (
            recuerdo?.foto_url ? (
              <button
                onClick={() => setRecuerdoAbierto(true)}
                className="relative rounded-2xl overflow-hidden bg-[#faf4ec] shadow-sm active:scale-[0.98] transition-transform"
              >
                <img src={recuerdo.foto_url} alt="" className="w-full h-full object-cover absolute inset-0" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="relative z-10 h-full flex flex-col justify-end p-3 text-left min-h-[100px]">
                  <p className="text-[11px] uppercase tracking-widest text-white/70">My souvenir</p>
                  {recuerdo.nota
                    ? <p className="text-xs text-white font-sans italic line-clamp-2 leading-tight mt-1">"{recuerdo.nota}"</p>
                    : <p className="text-[11px] text-white/60 italic mt-1">Tap to edit</p>}
                </div>
              </button>
            ) : (
              <button
                onClick={() => setRecuerdoAbierto(true)}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl py-4 px-2 bg-[#faf4ec] border border-dashed border-cafe-accent/30 active:scale-[0.98] transition-transform"
              >
                <CameraIcon size={26} className="text-cafe-accent/70" />
                <span className="text-xs font-semibold text-cafe-accent/80 leading-tight">Add a souvenir</span>
              </button>
            )
          ) : (
            <div className="flex flex-col items-center justify-center gap-1.5 rounded-2xl py-4 px-2 bg-[#faf4ec]/40 border border-dashed border-cafe-accent/15 opacity-50">
              <CameraIcon size={26} className="text-cafe-accent/40" />
              <span className="text-[11px] text-cafe-accent/50 leading-tight text-center">
                {user ? 'Mark as visited first' : 'Sign in to save souvenirs'}
              </span>
            </div>
          )}
        </div>
        </Reveal>

        {yaVisitado && canRepeat && (
          <button
            onClick={() => addBean(cafe.id)}
            disabled={hadToday(cafe.id)}
            className="w-full min-h-12 mb-5 rounded-2xl text-sm font-bold bg-[#b8d04a] text-cafe-dark disabled:bg-[#faf4ec] disabled:text-cafe-accent/70 active:scale-[0.98] transition-transform"
          >
            {hadToday(cafe.id) ? "Today's bean is in your jar" : 'Back again today? Add a bean'}
          </button>
        )}

        {cafe.descripcion && <ScrollLines lines={toLines(cafe.descripcion)} className="text-cafe-dark my-8" />}

        {cafe.cultura && (
          <Reveal>
          <div className="rounded-2xl bg-cafe-dark text-beige p-5 mb-6">
            <p className="flex items-center gap-2 text-[11px] font-sans font-semibold tracking-[0.14em] text-[#b8d04a]"><UsersIcon size={18} />CULTURE</p>
            <p className="font-sans font-semibold text-[19px] leading-snug mt-2"><ScrollText text={cafe.cultura} /></p>
          </div>
          </Reveal>
        )}

        {cafe.origenes?.length > 0 && (
          <Reveal>
          <div className="mb-6">
            <p className="text-[11px] font-sans font-semibold tracking-[0.14em] text-cafe-accent mb-3">ORIGINS</p>
            <div className="flex gap-3 overflow-x-auto -mx-5 px-5 no-scrollbar snap-x">
              {cafe.origenes.map((o) => (
                <div key={o.pais} className="snap-start shrink-0 w-44 rounded-2xl bg-[#faf4ec] shadow-sm p-4">
                  <p className="text-[52px] leading-none" aria-hidden="true">{o.bandera}</p>
                  <p className="font-sans font-bold text-lg text-cafe-dark mt-2">{o.pais}</p>
                  <p className="text-sm text-cafe-dark/70 mt-0.5 leading-snug">{o.nota}</p>
                </div>
              ))}
            </div>
          </div>
          </Reveal>
        )}

        <Reviews key={cafe.id} cafeId={cafe.id} />

        {/* Slide de fotos — tap abre lightbox fullscreen */}
        <Reveal>
        <h2 className="text-sm font-semibold text-cafe-dark mb-3">Photos</h2>
        <div className="flex gap-3 overflow-x-auto pb-3 -mx-5 px-5 snap-x snap-mandatory no-scrollbar">
          {fotos.map((foto, i) => (
            <button
              key={i}
              type="button"
              onClick={() => foto && setLightboxIndex(i)}
              disabled={!foto}
              className="shrink-0 w-44 h-32 rounded-xl overflow-hidden bg-cafe-accent/10 flex items-center justify-center snap-start active:scale-[0.97] transition-transform"
            >
              {foto
                ? <img src={foto} alt={`${cafe.nombre} ${i + 1}`} className="w-full h-full object-cover" />
                : <CoffeeCupIcon size={28} className="text-cafe-accent/20" />
              }
            </button>
          ))}
        </div>
        </Reveal>

        {cafe.googleMaps && (
          <Reveal><a href={cafe.googleMaps} target="_blank" rel="noopener noreferrer"
            className="mt-6 flex items-center justify-center gap-2 w-full bg-cafe-dark text-beige text-sm font-semibold py-3 rounded-2xl active:scale-95 transition-transform">
            <PinIcon size={15} /> Directions & hours
          </a></Reveal>
        )}

        {cafe.instagram && (
          <Reveal><a href={cafe.instagram.startsWith('http') ? cafe.instagram : `https://instagram.com/${cafe.instagram.replace('@', '')}`} target="_blank" rel="noopener noreferrer"
            className="mt-3 flex items-center justify-center gap-2 w-full border border-cafe-accent/30 text-cafe-accent text-sm font-medium py-3 rounded-2xl active:scale-95 transition-transform">
            <ExternalLinkIcon size={15} /> Instagram
          </a></Reveal>
        )}
      </div>

      {recuerdoAbierto && (
        <RecuerdoModal cafe={cafe} onClose={() => setRecuerdoAbierto(false)} />
      )}

      {lightboxIndex !== null && cafe.fotos.length > 0 && (
        <PhotoLightbox
          fotos={cafe.fotos}
          indexInicial={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </div>
  )
}
