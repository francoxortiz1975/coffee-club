import { useEffect, useRef, useState } from 'react'

const OURS = ['sumayclub.app', 'www.sumayclub.app']

// The username in a Sumay profile link, or null for any other QR.
function profileIn(text) {
  try {
    const url = new URL(text)
    if (url.host !== window.location.host && !OURS.includes(url.host)) return null
    return url.pathname.match(/^\/u\/([^/]+)\/?$/)?.[1] ?? null
  } catch { return null }
}

// The camera, reading a friend's QR. The image never leaves the phone. jsQR is loaded only when this opens.
export default function QrScanner({ onFound, onClose }) {
  const video = useRef(null)
  const found = useRef(onFound)
  const [message, setMessage] = useState('Point at your friend’s QR code')

  useEffect(() => { found.current = onFound })

  useEffect(() => {
    let alive = true
    let stream
    let timer
    const canvas = document.createElement('canvas')
    async function start() {
      try {
        const [{ default: jsQR }, media] = await Promise.all([
          import('jsqr'),
          navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }),
        ])
        if (!alive) { media.getTracks().forEach((t) => t.stop()); return }
        stream = media
        video.current.srcObject = media
        await video.current.play()
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        // each look uses another size: round dots are read better on a smaller picture
        const SIZES = [0.5, 0.75, 1, 0.4]
        let look = 0
        const read = () => {
          if (!alive) return
          const { videoWidth: w, videoHeight: h } = video.current
          if (w) {
            const k = SIZES[look++ % SIZES.length]
            canvas.width = Math.round(w * k)
            canvas.height = Math.round(h * k)
            ctx.drawImage(video.current, 0, 0, canvas.width, canvas.height)
            const code = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height)
            if (code?.data) {
              const username = profileIn(code.data)
              if (username) { found.current(decodeURIComponent(username)); return }
              setMessage('That is not a Sumay profile code')
            }
          }
          timer = setTimeout(read, 150)
        }
        read()
      } catch {
        if (alive) setMessage('The camera is not available. Allow it in your browser, or scan the code with your phone’s camera app.')
      }
    }
    start()
    return () => {
      alive = false
      clearTimeout(timer)
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  return (
    <div role="dialog" aria-modal="true" aria-label="Scan a QR code" className="fixed inset-0 z-[60] bg-[#160d07] text-[#f5f0e8] flex flex-col items-center justify-center px-6">
      <div className="relative w-full max-w-xs aspect-square rounded-3xl overflow-hidden bg-black">
        <video ref={video} muted playsInline className="w-full h-full object-cover" />
        <span className="absolute inset-8 rounded-2xl border-2 border-[#b8d04a] pointer-events-none" />
      </div>
      <p role="status" className="mt-5 text-sm text-center max-w-xs">{message}</p>
      <button onClick={onClose} className="mt-6 min-h-12 px-10 rounded-full bg-[#b8d04a] text-[#1f1409] text-base font-bold active:scale-95 transition-transform">Close</button>
    </div>
  )
}
