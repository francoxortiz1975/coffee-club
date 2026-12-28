import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import qrcode from 'qrcode-generator'
import { beanSVG } from '../lib/beanArt'

// loose beans around the corners of the card: [seed, tilt, position]
const BEANS = [
  [3, -35, '-top-4 -left-3 w-14'], [8, 40, '-top-1 left-8 w-8'],
  [5, 25, '-top-3 -right-2 w-10'], [11, -60, '-bottom-4 -right-3 w-14'],
  [2, 70, '-bottom-1 right-9 w-8'], [7, -15, '-bottom-3 -left-2 w-10'],
]

const INK = '#3d2b1f'

// The code drawn our way: round dots, soft corner squares and a bean in the middle. The strongest error
// correction ('H') is what lets the bean cover the centre and the code still be read.
function roundQR(text) {
  const qr = qrcode(0, 'H')
  qr.addData(text)
  qr.make()
  const n = qr.getModuleCount()
  const eyes = [[0, 0], [n - 7, 0], [0, n - 7]]
  const inEye = (x, y) => eyes.some(([ex, ey]) => x >= ex && x < ex + 7 && y >= ey && y < ey + 7)
  const hole = n * 0.13   // radius left clear for the bean
  let dots = ''
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!qr.isDark(y, x) || inEye(x, y) || Math.hypot(x + 0.5 - n / 2, y + 0.5 - n / 2) < hole) continue
      dots += `<circle cx="${x + 0.5}" cy="${y + 0.5}" r=".47"/>`
    }
  }
  const corners = eyes.map(([x, y]) =>
    `<rect x="${x + 0.5}" y="${y + 0.5}" width="6" height="6" rx="2" fill="none" stroke="${INK}" stroke-width="1"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="1"/>`).join('')
  const size = hole * 1.9
  const bean = beanSVG(4, -30).replace('<svg ', `<svg x="${n / 2 - size / 2}" y="${n / 2 - size / 2}" width="${size}" height="${size}" `)
  return `<svg viewBox="0 0 ${n} ${n}" fill="${INK}">${dots}${corners}${bean}</svg>`
}

// Your profile as a QR code (any phone camera opens it) and as a link to send.
export default function ShareProfile({ username, signedIn, onClose }) {
  const url = `${window.location.origin}/u/${username}`
  const [copied, setCopied] = useState(false)
  const svg = useMemo(() => ({ __html: roundQR(url) }), [url])

  const beans = useMemo(() => BEANS.map(([seed, deg]) => ({ __html: beanSVG(seed, deg) })), [])

  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: 'My Sumay profile', url })
      else { await navigator.clipboard.writeText(url); setCopied(true) }
    } catch { /* closed the share sheet, or no clipboard */ }
  }

  return (
    <div className="fixed inset-0 z-[55] bg-black/55 backdrop-blur-sm flex items-center justify-center p-6" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Share your profile" className="relative bg-[#faf4ec] rounded-3xl p-6 w-full max-w-xs shadow-xl text-center" onClick={(e) => e.stopPropagation()}>
        {BEANS.map(([seed, , at], i) => (
          <span key={seed} aria-hidden="true" className={`absolute aspect-square pointer-events-none [&_svg]:w-full [&_svg]:h-full [&_svg]:overflow-visible ${at}`} dangerouslySetInnerHTML={beans[i]} />
        ))}
        {signedIn ? (
          <>
            <h3 className="text-lg font-display font-bold text-cafe-dark">Add me on Sumay</h3>
            <p className="text-sm text-cafe-accent mt-0.5">@{username}</p>
            <div className="mt-4 mx-auto w-52 bg-white rounded-2xl p-4 [&_svg]:w-full [&_svg]:h-auto [&_svg]:block" role="img" aria-label="QR code of your profile link" dangerouslySetInnerHTML={svg} />
            <p className="text-xs text-cafe-accent mt-3">Your friend points their camera at it.</p>
            <button onClick={share} className="mt-4 w-full min-h-12 rounded-full bg-cafe-dark text-[#b8d04a] text-sm font-bold active:scale-95 transition-transform">
              {copied ? 'Link copied' : 'Share link'}
            </button>
          </>
        ) : (
          <>
            <h3 className="text-lg font-display font-bold text-cafe-dark">Sign in to share your profile</h3>
            <p className="text-sm text-cafe-accent mt-2">Your link and QR code come with your account.</p>
            <Link to="/login" className="mt-4 flex min-h-12 items-center justify-center rounded-full bg-cafe-dark text-[#b8d04a] text-sm font-bold">Sign in</Link>
          </>
        )}
        <button onClick={onClose} className="mt-2 w-full min-h-11 text-sm font-semibold text-cafe-accent">Close</button>
      </div>
    </div>
  )
}
