import { createHash } from 'node:crypto'
import { welcomeEmail } from './_lib/welcomeEmail.js'

// POST /api/welcome { email, lang }  →  sends the "You're on the list" email through Resend.
// Needs RESEND_API_KEY in the Vercel project's environment variables. Nothing from the request goes into the
// email except the recipient and the language, so it cannot be used to send anything else.

const FROM = 'Sumay Coffee Club <hola@sumayclub.app>'
const ALLOWED_HOST = /(^|\.)sumayclub\.app$|^localhost$|\.vercel\.app$/
const hits = new Map()   // ip → recent timestamps (best effort: each serverless instance has its own)

function allowedOrigin(req) {
  try {
    const o = req.headers.origin || req.headers.referer
    return !!o && ALLOWED_HOST.test(new URL(o).hostname)
  } catch { return false }
}

function throttled(ip) {
  const now = Date.now()
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > 5
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false })
  if (!allowedOrigin(req)) return res.status(403).json({ ok: false })
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown'
  if (throttled(ip)) return res.status(429).json({ ok: false })

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
  const email = String(body.email || '').trim().toLowerCase()
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ ok: false })
  if (!process.env.RESEND_API_KEY) return res.status(503).json({ ok: false })

  const { subject, html, text } = welcomeEmail(body.lang === 'es' ? 'es' : 'en')
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        // The same address within 24 hours never gets a second email, even if the form is sent twice.
        'Idempotency-Key': `welcome-${createHash('sha256').update(email).digest('hex').slice(0, 40)}`,
      },
      body: JSON.stringify({ from: FROM, to: [email], subject, html, text }),
    })
    if (!r.ok) console.error('resend error', r.status, (await r.text()).slice(0, 200))
    return res.status(r.ok ? 200 : 502).json({ ok: r.ok })
  } catch (e) {
    console.error('resend fetch failed', String(e).slice(0, 200))
    return res.status(502).json({ ok: false })
  }
}
