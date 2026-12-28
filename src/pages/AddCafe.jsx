import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { compressImage } from '../lib/compressImage'
import { OCASION_LABELS } from '../lib/ocasiones'
import { ArrowLeftIcon, CameraIcon, PinIcon } from '../components/Icons'

const MAX_PHOTOS = 4
const TAGS = [...Object.values(OCASION_LABELS), 'Specialty coffee', 'Pastries', 'Terrace', 'Wi-Fi', 'Quiet']
const STEPS = ['Show us the place', 'Where is it?', 'Why do you love it?', 'Any tags?']
const field = 'w-full rounded-2xl bg-white border border-cafe-accent/25 px-4 min-h-12 text-base text-cafe-dark outline-none focus:border-cafe-dark'

// Four short steps to propose a café. Photos, name, place and a few words are required; tags are not.
export default function AddCafe() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [step, setStep] = useState(0)
  const [files, setFiles] = useState([])
  const [name, setName] = useState('')
  const [location, setLocation] = useState('')
  const [review, setReview] = useState('')
  const [tags, setTags] = useState([])
  const [state, setState] = useState('idle') // idle | sending | sent | error

  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files])
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews])

  const ready = [files.length > 0, name.trim().length >= 2 && location.trim().length >= 3, review.trim().length >= 3, true][step]

  async function send() {
    setState('sending')
    try {
      const folder = `${user.id}/${crypto.randomUUID()}`
      const photos = []
      for (const [i, file] of files.entries()) {
        const blob = await compressImage(file, { max: 1600, quality: 0.8 })
        const path = `${folder}/${i + 1}.jpg`
        const { error } = await supabase.storage.from('new-cafes').upload(path, blob, { contentType: 'image/jpeg' })
        if (error) throw error
        photos.push(path)
      }
      const { error } = await supabase.from('new_cafes').insert({ name: name.trim(), location: location.trim(), review: review.trim(), tags, photos })
      if (error) throw error
      setState('sent')
    } catch {
      setState('error')
    }
  }

  function next(e) {
    e.preventDefault()
    if (!ready || state === 'sending') return
    if (step < STEPS.length - 1) setStep(step + 1)
    else send()
  }

  if (!user || state === 'sent') {
    return (
      <div className="min-h-screen px-6 flex flex-col items-center justify-center text-center pb-24">
        <h1 className="text-2xl font-display font-bold text-cafe-dark">{state === 'sent' ? 'Thank you!' : 'Add a café'}</h1>
        <p className="text-sm text-cafe-accent mt-2 max-w-[18rem]">{state === 'sent' ? 'We will look at it before it appears in Sumay.' : 'Sign in first, so we know who found it.'}</p>
        <Link to={state === 'sent' ? '/' : '/login'} className="mt-5 flex items-center justify-center min-h-11 px-8 rounded-2xl bg-cafe-dark text-beige text-sm font-semibold">
          {state === 'sent' ? 'Back to Discover' : 'Sign in'}
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={next} className="min-h-screen px-5 pb-32" style={{ paddingTop: 'calc(16px + env(safe-area-inset-top))' }}>
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => (step ? setStep(step - 1) : navigate(-1))} aria-label="Back" className="w-11 h-11 rounded-full bg-[#faf4ec] text-cafe-dark flex items-center justify-center shadow-sm"><ArrowLeftIcon size={18} /></button>
        <div className="flex-1 flex gap-1.5" role="img" aria-label={`Step ${step + 1} of ${STEPS.length}`}>
          {STEPS.map((s, i) => <span key={s} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-cafe-dark' : 'bg-cafe-accent/20'}`} />)}
        </div>
      </div>
      <h1 className="text-2xl font-display font-bold text-cafe-dark mt-6 mb-4">{STEPS[step]}</h1>

      {step === 0 && (
        <>
          <label className="flex flex-col items-center justify-center gap-2 rounded-3xl border border-dashed border-cafe-accent/40 bg-[#faf4ec] py-8 text-cafe-accent cursor-pointer">
            <CameraIcon size={30} />
            <span className="text-sm font-semibold">{files.length ? 'Change photos' : 'Add photos'}</span>
            <span className="text-xs">Up to {MAX_PHOTOS}</span>
            <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { if (e.target.files.length) setFiles([...e.target.files].slice(0, MAX_PHOTOS)) }} />
          </label>
          <div className="grid grid-cols-4 gap-2 mt-3">
            {previews.map((src, i) => <img key={src} src={src} alt={`Photo ${i + 1}`} className="aspect-square w-full rounded-xl object-cover" />)}
          </div>
        </>
      )}
      {step === 1 && (
        <div className="grid gap-3">
          <input className={field} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="Name of the café" aria-label="Name of the café" autoFocus />
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-cafe-accent"><PinIcon size={16} /></span>
            <input className={`${field} pl-11`} value={location} onChange={(e) => setLocation(e.target.value)} maxLength={200} placeholder="Address or Google Maps link" aria-label="Location" />
          </div>
        </div>
      )}
      {step === 2 && (
        <textarea className={`${field} py-3`} rows={5} value={review} onChange={(e) => setReview(e.target.value)} maxLength={600} placeholder="The coffee, the room, the people..." aria-label="Your review" autoFocus />
      )}
      {step === 3 && (
        <div className="flex flex-wrap gap-2">
          {TAGS.map((t) => {
            const on = tags.includes(t)
            return <button key={t} type="button" aria-pressed={on} onClick={() => setTags(on ? tags.filter((x) => x !== t) : [...tags, t])}
              className={`min-h-11 px-4 rounded-full border text-sm ${on ? 'bg-cafe-dark text-beige border-cafe-dark' : 'bg-[#faf4ec] text-cafe-accent border-cafe-accent/30'}`}>{t}</button>
          })}
        </div>
      )}

      <button type="submit" disabled={!ready || state === 'sending'} className="mt-6 w-full min-h-12 rounded-2xl bg-[#b8d04a] text-cafe-dark font-semibold disabled:opacity-40">
        {step < STEPS.length - 1 ? 'Next' : state === 'sending' ? 'Sending...' : 'Send café'}
      </button>
      {state === 'error' && <p role="alert" className="text-sm text-red-700 mt-3">Couldn’t send it. Please try again.</p>}
    </form>
  )
}
