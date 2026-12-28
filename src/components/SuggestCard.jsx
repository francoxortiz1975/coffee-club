import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { PencilIcon } from './Icons'

// End of the Discover shelves: add a café, or tell us anything else.
export default function SuggestCard() {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [state, setState] = useState('idle') // idle | sending | sent | error

  async function send(e) {
    e.preventDefault()
    if (text.trim().length < 3 || state === 'sending') return
    setState('sending')
    const { error } = await supabase.from('suggestions').insert({ message: text.trim() })
    if (error) { setState('error'); return }
    setText(''); setOpen(false); setState('sent')
  }

  return (
    <section className="mt-8 px-4">
      <div className="rounded-3xl bg-[#faf4ec] border border-dashed border-cafe-accent/35 p-5 text-center">
        <span className="inline-flex w-11 h-11 rounded-full bg-cafe-dark text-[#b8d04a] items-center justify-center"><PencilIcon size={20} /></span>
        <h2 className="text-base font-display font-bold text-cafe-dark mt-3">Missing a café?</h2>
        <p className="text-sm text-cafe-accent mt-1">Add one you love, or tell us what to improve.</p>
        <Link to="/add-cafe" className="mt-4 flex items-center justify-center min-h-11 rounded-2xl bg-cafe-dark text-beige text-sm font-semibold active:scale-95 transition-transform">Add a café</Link>
        {open ? (
          <form onSubmit={send} className="mt-3 text-left">
            <textarea value={text} onChange={(e) => { setText(e.target.value); setState('idle') }} rows={3} maxLength={1000} autoFocus aria-label="Your suggestion" placeholder="Your suggestion..."
              className="w-full rounded-2xl bg-white border border-cafe-accent/25 p-3 text-base text-cafe-dark outline-none focus:border-cafe-dark" />
            <button type="submit" disabled={text.trim().length < 3 || state === 'sending'} className="mt-2 w-full min-h-11 rounded-2xl bg-[#b8d04a] text-cafe-dark text-sm font-semibold disabled:opacity-50">
              {state === 'sending' ? 'Sending...' : 'Send'}
            </button>
          </form>
        ) : (
          <button onClick={() => { setOpen(true); setState('idle') }} className="mt-2 w-full min-h-11 text-sm font-semibold text-cafe-accent underline underline-offset-4">Send a suggestion</button>
        )}
        <p role="status" aria-live="polite" className="text-xs text-cafe-accent mt-2 empty:hidden">
          {state === 'sent' && 'Thank you, we got it.'}
          {state === 'error' && <>Couldn’t send it. You can write to <a className="underline" href="mailto:hola@sumayclub.app">hola@sumayclub.app</a>.</>}
        </p>
      </div>
    </section>
  )
}
