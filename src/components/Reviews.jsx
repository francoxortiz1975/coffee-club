import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { PencilIcon } from './Icons'

const PAPERS = ['#fbefb4', '#e6efc0', '#f8ddc8']
const TILT = ['-rotate-1', 'rotate-1', '-rotate-[0.5deg]']

// Sticky notes people leave on a café. One per person. Hidden if the reviews table can't be read.
export default function Reviews({ cafeId }) {
  const { user } = useAuth()
  const [notes, setNotes] = useState(null)
  const [writing, setWriting] = useState(false)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let alive = true
    supabase.from('reviews').select('id, user_id, author, body').eq('cafe_id', cafeId).order('created_at', { ascending: false }).limit(30)
      .then(({ data, error: e }) => { if (alive) setNotes(e ? null : data) })
    return () => { alive = false }
  }, [cafeId, version])

  if (!notes) return null
  const mine = user ? notes.find((n) => n.user_id === user.id) : null

  async function save(e) {
    e.preventDefault()
    setBusy(true); setError('')
    const { error: err } = await supabase.from('reviews').upsert({ cafe_id: cafeId, user_id: user.id, body: text.trim() }, { onConflict: 'cafe_id,user_id' })
    setBusy(false)
    if (err) { setError('Couldn’t save your note. Please try again.'); return }
    setWriting(false); setVersion((v) => v + 1)
  }

  async function remove() {
    const { error: err } = await supabase.from('reviews').delete().eq('id', mine.id)
    if (err) { setError('Couldn’t delete it. Please try again.'); return }
    setVersion((v) => v + 1)
  }

  return (
    <section className="mb-6" aria-label="Notes">
      <h2 className="text-[11px] font-sans font-semibold tracking-[0.14em] text-cafe-accent mb-3">NOTES</h2>
      {notes.length === 0 && !writing && <p className="text-sm text-cafe-accent mb-3">No notes yet. Leave the first one.</p>}
      {notes.length > 0 && (
        <div className="grid grid-cols-2 gap-3 mb-3">
          {notes.map((n, i) => (
            <figure key={n.id} className={`p-3 shadow-md rounded-sm ${TILT[i % 3]}`} style={{ background: PAPERS[i % 3] }}>
              <blockquote className="text-sm leading-snug text-cafe-dark break-words">{n.body}</blockquote>
              <figcaption className="font-hand text-base text-cafe-accent mt-2">{n.author || 'A member'}</figcaption>
              {mine?.id === n.id && <button onClick={remove} className="min-h-11 -mb-3 text-xs underline text-cafe-accent">Delete</button>}
            </figure>
          ))}
        </div>
      )}
      {!user ? (
        <Link to="/login" className="flex items-center justify-center min-h-11 text-sm font-semibold text-cafe-accent underline underline-offset-4">Sign in to leave a note</Link>
      ) : writing ? (
        <form onSubmit={save}>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={280} autoFocus aria-label="Your note" placeholder="What should people know?"
            className="w-full rounded-sm p-3 text-base text-cafe-dark shadow-md outline-none" style={{ background: PAPERS[0] }} />
          <p className="text-xs text-cafe-accent mt-1">Everyone can read it, with your name. {text.length}/280</p>
          <div className="grid grid-cols-2 gap-2 mt-2">
            <button type="button" onClick={() => setWriting(false)} className="min-h-11 rounded-2xl border border-cafe-accent/30 text-sm font-semibold text-cafe-accent">Cancel</button>
            <button type="submit" disabled={busy || text.trim().length < 3} className="min-h-11 rounded-2xl bg-cafe-dark text-beige text-sm font-semibold disabled:opacity-50">{busy ? 'Saving...' : 'Post note'}</button>
          </div>
        </form>
      ) : (
        <button onClick={() => { setText(mine?.body ?? ''); setWriting(true) }} className="flex items-center justify-center gap-2 w-full min-h-11 rounded-2xl border border-dashed border-cafe-accent/40 text-sm font-semibold text-cafe-accent">
          <PencilIcon size={15} /> {mine ? 'Edit my note' : 'Write a note'}
        </button>
      )}
      {error && <p role="alert" className="text-xs text-red-700 mt-2">{error}</p>}
    </section>
  )
}
