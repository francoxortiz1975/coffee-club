import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import cafes from '../data/cafes.json'
import { useCityCafes } from '../lib/city'
import { useInvitaciones } from '../context/InvitacionesContext'
import WizardHead from '../components/WizardHead'
import { CoffeeCupIcon, PinIcon } from '../components/Icons'

const STEPS = ['Where to?', 'Who is it for?', 'When?']
const field = 'w-full rounded-2xl bg-white border border-cafe-accent/25 px-4 min-h-12 text-base text-cafe-dark outline-none focus:border-cafe-dark'
const label = 'text-sm font-semibold text-cafe-accent block mb-1.5'

// A new invitation in three steps. Coming from a café (/invitacion/:id/setup) the first one is already answered.
export default function InviteWizard() {
  const { id } = useParams()
  const navigate = useNavigate()
  const cityCafes = useCityCafes()
  const { agregarEnviada } = useInvitaciones()
  const [picked, setPicked] = useState(null)
  const [step, setStep] = useState(id ? 1 : 0)
  const [q, setQ] = useState('')
  const [nombre, setNombre] = useState('')
  const [receptor, setReceptor] = useState('')
  const [fecha, setFecha] = useState('')
  const [hora, setHora] = useState('')

  const cafe = cafes.find((c) => c.id === (id ?? picked))
  if (id && !cafe) return <p className="p-8 text-center text-cafe-accent">Coffee shop not found.</p>

  const list = cityCafes.filter((c) => `${c.nombre} ${c.barrio}`.toLowerCase().includes(q.toLowerCase()))
  const back = () => (step === 0 || (id && step === 1) ? navigate(-1) : setStep(step - 1))

  function next(e) {
    e.preventDefault()
    if (step === 1) { setStep(2); return }
    if (step !== 2) return
    const data = { nombre: nombre.trim(), receptor: receptor.trim(), fecha, hora }
    agregarEnviada({ cafeId: cafe.id, ...data })
    const params = new URLSearchParams()
    if (data.nombre) params.set('nombre', data.nombre)
    if (data.receptor) params.set('para', data.receptor)
    if (data.fecha) params.set('fecha', data.fecha)
    if (data.hora) params.set('hora', data.hora)
    navigate(`/invitacion/${cafe.id}?${params.toString()}`)
  }

  return (
    <form onSubmit={next} className="min-h-screen px-5 pb-32" style={{ paddingTop: 'calc(16px + env(safe-area-inset-top))' }}>
      <WizardHead step={step} total={STEPS.length} title={STEPS[step]} onBack={back} />

      {step === 0 && (
        <>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault() }} placeholder="Search coffee shops..." aria-label="Search coffee shops" className={`${field} mb-4`} />
          <div className="flex flex-col gap-2.5">
            {list.map((c) => (
              <button key={c.id} type="button" onClick={() => { setPicked(c.id); setStep(1) }} className="flex items-center gap-3 text-left bg-[#faf4ec] rounded-2xl p-3 shadow-sm active:scale-[0.99] transition-transform">
                <span className="w-14 h-14 rounded-xl bg-cafe-accent/10 overflow-hidden shrink-0 flex items-center justify-center">
                  {c.fotos?.[0] ? <img src={c.fotos[0]} alt="" className="w-full h-full object-cover" /> : <CoffeeCupIcon size={22} className="text-cafe-accent/30" />}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-base font-display font-bold text-cafe-dark truncate">{c.nombre}</span>
                  <span className="text-xs text-cafe-accent/70 flex items-center gap-1"><PinIcon size={11} />{c.barrio}</span>
                </span>
                <span className="text-cafe-accent/40 text-lg" aria-hidden="true">›</span>
              </button>
            ))}
            {list.length === 0 && <p className="text-sm text-cafe-accent/70 text-center py-8">No coffee shops match that.</p>}
          </div>
        </>
      )}

      {step > 0 && <p className="text-sm text-cafe-accent -mt-2 mb-5 flex items-center gap-1.5"><PinIcon size={13} />{cafe.nombre}</p>}

      {step === 1 && (
        <div className="grid gap-4">
          <label><span className={label}>To</span><input className={field} value={receptor} onChange={(e) => setReceptor(e.target.value)} placeholder="Guest's name (optional)" autoFocus /></label>
          <label><span className={label}>From</span><input className={field} value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Your name (optional)" /></label>
        </div>
      )}

      {step === 2 && (
        <div className="grid gap-4">
          <label><span className={label}>Date</span><input type="date" className={field} value={fecha} onChange={(e) => setFecha(e.target.value)} /></label>
          <label><span className={label}>Time</span><input type="time" className={field} value={hora} onChange={(e) => setHora(e.target.value)} /></label>
        </div>
      )}

      {step > 0 && (
        <button type="submit" className="mt-6 w-full min-h-12 rounded-2xl bg-[#b8d04a] text-cafe-dark font-semibold active:scale-95 transition-transform">
          {step === 2 ? 'Create invitation' : 'Next'}
        </button>
      )}
    </form>
  )
}
