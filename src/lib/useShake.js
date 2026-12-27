import { useEffect, useRef, useState } from 'react'

// "Shake your phone". Android and desktop browsers deliver motion right away; iPhone asks for permission,
// and only accepts the question from a tap, so the screen calls enable() from its button.
const supported = () => typeof window !== 'undefined' && 'DeviceMotionEvent' in window && (navigator.maxTouchPoints > 0 || 'ontouchstart' in window)

export function useShake(onShake) {
  const [allowed, setAllowed] = useState(() => supported() && typeof window.DeviceMotionEvent.requestPermission !== 'function')
  const cb = useRef(onShake)
  useEffect(() => { cb.current = onShake })

  useEffect(() => {
    if (!allowed) return
    let last = null
    let lastAt = 0
    const onMotion = (e) => {
      const a = e.accelerationIncludingGravity
      if (!a) return
      const cur = { x: a.x || 0, y: a.y || 0, z: a.z || 0 }
      const now = Date.now()
      if (last) {
        const jolt = Math.abs(cur.x - last.x) + Math.abs(cur.y - last.y) + Math.abs(cur.z - last.z)
        if (jolt > 28 && now - lastAt > 1200) { lastAt = now; navigator.vibrate?.(25); cb.current() }
      }
      last = cur
    }
    window.addEventListener('devicemotion', onMotion)
    return () => window.removeEventListener('devicemotion', onMotion)
  }, [allowed])

  async function enable() {
    if (allowed || !supported()) return
    try {
      if ((await window.DeviceMotionEvent.requestPermission()) === 'granted') setAllowed(true)
    } catch { /* the person said no, or the browser has no such question */ }
  }

  return { canShake: supported(), allowed, enable }
}
