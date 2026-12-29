// What we know about installing Sumay on this device.
export const isInstalled = () => window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true

const ua = () => window.navigator.userAgent
// iPadOS says it is a Mac; a touch screen gives it away
export const isIOS = () => /iPad|iPhone|iPod/.test(ua()) || (/Macintosh/.test(ua()) && window.navigator.maxTouchPoints > 1)
export const isPhone = () => isIOS() || /Android/.test(ua())
// Browsers inside other apps, which cannot add anything to the home screen
export const isInAppBrowser = () => /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|Snapchat|LinkedInApp|Twitter|Line\//.test(ua())

// Chrome announces that it can install only once, often before any screen is ready, so it is caught here.
let offer = null
const listeners = new Set()
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  offer = e
  listeners.forEach((f) => f())
})
export const installOffer = () => offer
export function onInstallOffer(f) {
  listeners.add(f)
  return () => listeners.delete(f)
}
// Returns true if the person accepted the browser's own install dialog.
export async function install() {
  if (!offer) return false
  const e = offer
  offer = null
  e.prompt()
  const { outcome } = await e.userChoice
  listeners.forEach((f) => f())
  return outcome === 'accepted'
}

const SKIP = 'sumay_install_skipped'
export const skippedInstall = () => { try { return localStorage.getItem(SKIP) === '1' } catch { return true } }
export const skipInstall = () => { try { localStorage.setItem(SKIP, '1') } catch { /* private mode */ } }
