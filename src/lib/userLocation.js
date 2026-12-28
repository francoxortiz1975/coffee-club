// Where the person is, remembered between visits so the map can open near them.
const KEY = 'sumay_loc'

export function savedLocation() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY))
    if (v && typeof v.lat === 'number' && typeof v.lng === 'number') return { lat: v.lat, lng: v.lng }
  } catch { /* no saved place */ }
  return null
}

export function saveLocation(p) {
  try { localStorage.setItem(KEY, JSON.stringify({ lat: p.lat, lng: p.lng, t: Date.now() })) } catch { /* storage full or blocked */ }
}

// bounds is [[west, south], [east, north]]
export function insideBounds(p, bounds) {
  return !!p && p.lng >= bounds[0][0] && p.lng <= bounds[1][0] && p.lat >= bounds[0][1] && p.lat <= bounds[1][1]
}

// Asks the phone for a rough position. Resolves to null when there is no permission, no signal or no support.
export function locate() {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) { resolve(null); return }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 10 * 60 * 1000 },
    )
  })
}

// True only when the person already allowed location, so opening the map never throws a surprise prompt.
export async function locationAllowed() {
  try {
    const st = await navigator.permissions?.query({ name: 'geolocation' })
    return st?.state === 'granted'
  } catch { return false }
}
