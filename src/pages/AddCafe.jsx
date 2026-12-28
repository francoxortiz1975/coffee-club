import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { compressImage } from '../lib/compressImage'
import { OCASION_LABELS } from '../lib/ocasiones'
import WizardHead from '../components/WizardHead'
import { CameraIcon, PinIcon } from '../components/Icons'

const MAX_PHOTOS = 4
const TAGS = [...Object.values(OCASION_LABELS), 'Specialty coffee', 'Pastries', 'Terrace', 'Wi-Fi', 'Quiet']
const STEPS = ['Show us the place', 'Where is it?', 'Why do you love it?', 'Any tags?']
const field = 'wz-field'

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
      <div className="wz items-center justify-center text-center">
        <h1 className="text-2xl font-display font-bold text-[#f6ecd8]">{state === 'sent' ? 'Thank you!' : 'Add a café'}</h1>
        <p className="text-sm text-[#f6ecd8]/70 mt-2 max-w-[18rem]">{state === 'sent' ? 'We will look at it before it appears in Sumay.' : 'Sign in first, so we know who found it.'}</p>
        <Link to={state === 'sent' ? '/' : '/login'} className="mt-6 flex items-center justify-center min-h-12 px-10 rounded-full bg-[#b8d04a] text-[#2a1a10] text-sm font-bold">
          {state === 'sent' ? 'Back to Discover' : 'Sign in'}
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={next} className="wz">
      <WizardHead step={step} total={STEPS.length} title={STEPS[step]} onBack={() => (step ? setStep(step - 1) : navigate(-1))} />

      {step === 0 && (
        <>
          <label className="wz-card !border-dashed flex flex-col items-center justify-center gap-2 py-10 text-[#f6ecd8] cursor-pointer">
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
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#f6ecd8]/60"><PinIcon size={16} /></span>
            <input className={`${field} pl-11`} value={location} onChange={(e) => setLocation(e.target.value)} maxLength={200} placeholder="Address or Google Maps link" aria-label="Location" />
          </div>
        </div>
      )}
      {step === 2 && (
        <textarea className={field} rows={5} value={review} onChange={(e) => setReview(e.target.value)} maxLength={600} placeholder="The coffee, the room, the people..." aria-label="Your review" autoFocus />
      )}
      {step === 3 && (
        <div className="flex flex-wrap gap-2">
          {TAGS.map((t) => {
            const on = tags.includes(t)
            return <button key={t} type="button" aria-pressed={on} onClick={() => setTags(on ? tags.filter((x) => x !== t) : [...tags, t])}
              className={`min-h-11 px-4 rounded-full border text-sm ${on ? 'bg-[#b8d04a] text-[#2a1a10] border-[#b8d04a]' : 'bg-white/5 text-[#f6ecd8] border-white/15'}`}>{t}</button>
          })}
        </div>
      )}

      <button type="submit" disabled={!ready || state === 'sending'} className="wz-cta">
        {step < STEPS.length - 1 ? 'Next' : state === 'sending' ? 'Sending...' : 'Send café'}
      </button>
      {state === 'error' && <p role="alert" className="text-sm text-[#ffb4a0] mt-3 text-center">Couldn’t send it. Please try again.</p>}
    </form>
  )
}
