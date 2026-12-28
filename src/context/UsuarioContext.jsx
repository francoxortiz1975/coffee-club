import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'
import { smallPhoto } from '../lib/smallPhoto'

const KEY = 'samay_usuario'
// Photos used to stay on the device. Now they live in the account (profiles.foto_url), so these keys are only
// read to move a photo up once. The old key without an owner was shown to every account: it is thrown away.
const fotoKey = (userId) => `samay_usuario_foto_${userId}`
try { localStorage.removeItem('samay_usuario_foto') } catch { /* storage blocked */ }
const UsuarioContext = createContext()

const SUFIJOS = [
  'Lover', 'King', 'Queen', 'Master', 'Fan', 'Addict',
  'Hunter', 'Guru', 'Bohemian', 'Wizard', 'Prof', 'Barista',
]
const CAFES = [
  'espresso', 'cappuccino', 'cortado', 'latte', 'mocha', 'americano',
  'macchiato', 'flatwhite', 'frappe', 'ristretto', 'affogato', 'turkish',
  'doppio', 'cuban', 'bombon',
]
const NOMBRES_DISPLAY = [
  'Anonymous Sipper', 'Curious Taster', 'Coffee Bohemian',
  'Coffee Seeker', 'Aroma Lover',
]

export const TIPOS_CAFE = [
  'Espresso', 'Doppio', 'Ristretto', 'Americano',
  'Cappuccino', 'Latte', 'Flat white', 'Macchiato', 'Cortado',
  'Mocha', 'Affogato', 'Frappe',
  'Turkish', 'Cuban', 'Bombón',
]

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function generarUsername() {
  const n = Math.floor(Math.random() * 90 + 10)
  return `${pick(CAFES)}${pick(SUFIJOS)}${n}`
}

const USUARIO_VACIO = {
  nombre: '',
  username: '',
  foto: '',
  cafeteriaFavoritaId: '',
  cafeFavorito: '',
  visibilidad: 'friends',   // who can see beans and favourites: 'friends' or 'public'
}

// ─── Anonymous mode (sin auth) ─── usa localStorage como antes ─────
function generarUsuarioInicial() {
  return {
    nombre: pick(NOMBRES_DISPLAY),
    username: generarUsername(),
    foto: '',
    cafeteriaFavoritaId: '',
    cafeFavorito: '',
  }
}

function loadAnonymous() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY))
    if (raw && typeof raw === 'object') {
      return { ...USUARIO_VACIO, ...raw }
    }
  } catch {}
  const inicial = generarUsuarioInicial()
  localStorage.setItem(KEY, JSON.stringify(inicial))
  return inicial
}

// A photo this account had saved only on this device goes to the account.
async function moveLocalPhoto(userId) {
  const local = localStorage.getItem(fotoKey(userId))
  if (!local) return ''
  try {
    const small = await smallPhoto(local)
    const { error } = await supabase.from('profiles').update({ foto_url: small }).eq('id', userId)
    if (error) return local
    localStorage.removeItem(fotoKey(userId))
    return small
  } catch { return local }
}

// ─── Auth mode ─── lee de Supabase profiles ───────────────────────
async function loadFromSupabase(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('username, nombre, cafe_favorito, cafeteria_favorita_id, foto_url')
    .eq('id', userId)
    .single()

  if (error) {
    console.error('profile load error:', error)
    return null
  }
  // Mapear snake_case → camelCase del UI
  const foto = data.foto_url || await moveLocalPhoto(userId)
  // Privacy lives in its own column; asked apart so the profile still loads before that column exists.
  const { data: vis } = await supabase.from('profiles').select('visibilidad').eq('id', userId).single()
  return {
    visibilidad: vis?.visibilidad === 'public' ? 'public' : 'friends',
    nombre: data.nombre || '',
    username: data.username || '',
    foto,
    cafeFavorito: data.cafe_favorito || '',
    cafeteriaFavoritaId: data.cafeteria_favorita_id || '',
  }
}

export function UsuarioProvider({ children }) {
  const { user, cargando: authCargando } = useAuth()
  const [usuario, setUsuario] = useState(USUARIO_VACIO)
  const [cargando, setCargando] = useState(true)

  // Sync con auth state + suscripción realtime cuando hay user logueado
  useEffect(() => {
    if (authCargando) return

    if (!user) {
      // Anonymous mode → localStorage
      setUsuario(loadAnonymous())
      setCargando(false)
      return
    }

    // Auth mode → leer de Supabase + suscribir a cambios
    setCargando(true)
    let activo = true

    function refresh() {
      if (!activo) return
      loadFromSupabase(user.id).then((perfil) => {
        if (activo && perfil) setUsuario(perfil)
        if (activo) setCargando(false)
      })
    }
    refresh()

    // Realtime: si el profile cambia en otra pestaña/device, refrescamos UI
    const channel = supabase
      .channel(`profile-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'profiles',
          filter: `id=eq.${user.id}`,
        },
        (payload) => {
          const fila = payload.new
          setUsuario((prev) => ({
            ...prev,
            nombre: fila.nombre ?? prev.nombre,
            username: fila.username ?? prev.username,
            foto: fila.foto_url || prev.foto,
            cafeFavorito: fila.cafe_favorito || '',
            cafeteriaFavoritaId: fila.cafeteria_favorita_id || '',
            visibilidad: fila.visibilidad === 'public' ? 'public' : fila.visibilidad === 'friends' ? 'friends' : prev.visibilidad,
          }))
        }
      )
      .subscribe()

    // Red de seguridad: refetch al volver al foco o reconectar
    window.addEventListener('focus', refresh)
    window.addEventListener('online', refresh)

    return () => {
      activo = false
      supabase.removeChannel(channel)
      window.removeEventListener('focus', refresh)
      window.removeEventListener('online', refresh)
    }
  }, [user, authCargando])

  async function actualizar(parcial) {
    const next = { ...usuario, ...parcial }
    const before = usuario
    setUsuario(next)

    if (user) {
      const updates = {}
      if ('nombre' in parcial) updates.nombre = parcial.nombre
      if ('username' in parcial) updates.username = parcial.username
      if ('cafeFavorito' in parcial) updates.cafe_favorito = parcial.cafeFavorito
      if ('cafeteriaFavoritaId' in parcial) updates.cafeteria_favorita_id = parcial.cafeteriaFavoritaId
      if ('foto' in parcial) updates.foto_url = parcial.foto || null
      if ('visibilidad' in parcial) {
        const { error } = await supabase.from('profiles').update({ visibilidad: parcial.visibilidad }).eq('id', user.id)
        if (error) console.error('privacy update error (is the visibilidad column created?):', error)
      }

      if (Object.keys(updates).length > 0) {
        updates.updated_at = new Date().toISOString()
        const { error } = await supabase
          .from('profiles')
          .update(updates)
          .eq('id', user.id)
        if (error) {
          console.error('profile update error:', error)
          // Nothing was saved in the account: show what is really there, and say why
          setUsuario(before)
          return error.code === '23505' ? 'That username is taken. Try another one.' : 'Could not save your profile. Please try again.'
        }
      }
    } else {
      // Anonymous → localStorage
      localStorage.setItem(KEY, JSON.stringify(next))
    }
  }

  return (
    <UsuarioContext.Provider value={{ usuario, actualizar, cargando }}>
      {children}
    </UsuarioContext.Provider>
  )
}

export function useUsuario() {
  return useContext(UsuarioContext)
}
