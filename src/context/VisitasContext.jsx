import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'

const KEY = 'samay_visitas'
const VisitasContext = createContext()

// ─── Anonymous mode ───────────────────────────────────────
function loadAnonymous() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? [] } catch { return [] }
}

function persistAnonymous(arr) {
  localStorage.setItem(KEY, JSON.stringify(arr))
}

// ─── Auth mode ─── lee de Supabase visitas ────────────────
async function loadFromSupabase(userId) {
  const { data, error } = await supabase
    .from('visitas')
    .select('cafe_id')
    .eq('user_id', userId)
  if (error) {
    console.error('visitas load error:', error)
    return []
  }
  return data.map((v) => v.cafe_id)
}

// One row per café per day (supabase/beans.sql). null while that table does not exist: then a café is one bean.
async function loadDrops(userId) {
  const { data, error } = await supabase.from('bean_drops').select('cafe_id, day').eq('user_id', userId)
  return error ? null : data
}

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date())

export function VisitasProvider({ children }) {
  const { user, cargando: authCargando } = useAuth()
  const [visitas, setVisitas] = useState([])
  // Set when a visit is added, so the scratch-to-collect moment can play once.
  const [fresh, setFresh] = useState(null)
  const [drops, setDrops] = useState(null)

  useEffect(() => {
    if (authCargando) return

    if (!user) {
      setDrops(null)
      setVisitas(loadAnonymous())
      return
    }

    let activo = true

    function refresh() {
      if (!activo) return
      loadFromSupabase(user.id).then((data) => {
        if (activo) setVisitas(data)
      })
      loadDrops(user.id).then((data) => { if (activo) setDrops(data) })
    }
    refresh()

    // Realtime: insert/delete en visitas del user → refresca state
    const channel = supabase
      .channel(`visitas-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'visitas',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setVisitas((prev) => prev.includes(payload.new.cafe_id) ? prev : [...prev, payload.new.cafe_id])
          } else if (payload.eventType === 'DELETE') {
            setVisitas((prev) => prev.filter((id) => id !== payload.old.cafe_id))
          }
        }
      )
      .subscribe()

    window.addEventListener('focus', refresh)
    window.addEventListener('online', refresh)

    return () => {
      activo = false
      supabase.removeChannel(channel)
      window.removeEventListener('focus', refresh)
      window.removeEventListener('online', refresh)
    }
  }, [user, authCargando])

  // Every visit is a bean. A visited café with no dated row still counts as one.
  const beansAt = (cafeId) => Math.max(1, drops?.filter((d) => d.cafe_id === cafeId).length ?? 0)
  const beans = visitas.reduce((sum, id) => sum + beansAt(id), 0)
  const canRepeat = !!user && drops !== null
  const hadToday = (cafeId) => !!drops?.some((d) => d.cafe_id === cafeId && d.day === today())

  // Back at a café already visited: one more bean, once a day.
  async function addBean(cafeId) {
    if (!canRepeat || !visitas.includes(cafeId) || hadToday(cafeId)) return
    const row = { cafe_id: cafeId, day: today() }
    setDrops((prev) => [...prev, row])
    const { error } = await supabase.from('bean_drops').insert({ user_id: user.id, cafe_id: cafeId })
    if (error && error.code !== '23505') {
      console.error('bean insert error:', error)
      setDrops((prev) => prev.filter((d) => d !== row))
    } else if (!error) setFresh({ cafeId, n: beans + 1, key: Date.now() })
  }

  async function toggleVisita(cafeId) {
    const yaVisitado = visitas.includes(cafeId)
    if (!yaVisitado) setFresh({ cafeId, n: beans + 1, key: Date.now() })

    if (!user) {
      // Anonymous → localStorage
      const next = yaVisitado ? visitas.filter((v) => v !== cafeId) : [...visitas, cafeId]
      setVisitas(next)
      persistAnonymous(next)
      return
    }

    // Auth → optimistic update + Supabase
    const next = yaVisitado ? visitas.filter((v) => v !== cafeId) : [...visitas, cafeId]
    setVisitas(next)

    if (yaVisitado) {
      const { error } = await supabase
        .from('visitas')
        .delete()
        .eq('user_id', user.id)
        .eq('cafe_id', cafeId)
      if (error) {
        console.error('visitas delete error:', error)
        setVisitas((prev) => [...prev, cafeId]) // rollback
      }
      setDrops(await loadDrops(user.id))
    } else {
      const { error } = await supabase
        .from('visitas')
        .insert({ user_id: user.id, cafe_id: cafeId })
      if (error) {
        console.error('visitas insert error:', error)
        setVisitas((prev) => prev.filter((id) => id !== cafeId)) // rollback
      }
      setDrops(await loadDrops(user.id))
    }
  }

  return (
    <VisitasContext.Provider value={{ visitas, toggleVisita, beans, beansAt, canRepeat, hadToday, addBean, fresh, clearFresh: () => setFresh(null) }}>
      {children}
    </VisitasContext.Provider>
  )
}

export function useVisitas() {
  return useContext(VisitasContext)
}
