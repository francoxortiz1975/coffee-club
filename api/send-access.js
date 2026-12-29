import { createHash, timingSafeEqual } from 'node:crypto'
import { accessEmail } from './_lib/accessEmail.js'

// The owner's page to send the early-access email to the waitlist: open /api/send-access.
// GET shows the page; POST { password, action: 'list' | 'test' | 'send', to?, emails? } does the work.
// Nothing is ever sent on its own. Needs supabase/access.sql run once, and in Vercel's environment variables:
// ADMIN_SEND_SECRET (the password, 20+ characters), SUPABASE_SERVICE_ROLE_KEY and RESEND_API_KEY.

export const config = { maxDuration: 60 }

const FROM = 'Sumay Coffee Club <hola@sumayclub.app>'
const BATCH = 20          // per press, well inside the function's time and Resend's rate limit
const PAUSE = 600         // ms between sends
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const misses = new Map()  // ip → times of wrong passwords (best effort: each instance has its own)

const digest = (s) => createHash('sha256').update(String(s)).digest()
const langOf = (row) => (String(row.source || '').split(':')[1] === 'es' ? 'es' : 'en')

async function db(path, init = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  const r = await fetch(`${process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...init.headers },
  })
  if (!r.ok) throw new Error(`database ${r.status}: ${(await r.text()).slice(0, 200)}`)
  return r.status === 204 ? null : r.json()
}

async function waitlist() {
  const rows = await db('waitlist?select=email,source,access_sent_at&order=email&limit=2000')
  const seen = new Map()
  for (const row of rows) {
    const email = String(row.email || '').trim().toLowerCase()
    if (!EMAIL.test(email)) continue
    const before = seen.get(email)
    seen.set(email, { email, raw: row.email, lang: langOf(row), sent: row.access_sent_at || before?.sent || null })
  }
  return [...seen.values()]
}

async function send(to, lang, idempotencyKey) {
  const { subject, html, text } = accessEmail(lang)
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
    },
    body: JSON.stringify({ from: FROM, to: [to], subject, html, text }),
  })
  if (!r.ok) console.error('resend error', r.status, (await r.text()).slice(0, 200))
  return r.ok
}

// Addresses are put on the page with textContent only: anyone can type anything into the waitlist.
const PAGE = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Sumay · Acceso anticipado</title>
<style>body{font:16px system-ui,sans-serif;background:#f5f0e8;color:#2a1a10;max-width:460px;margin:0 auto;padding:24px 16px}h1{font-size:22px}
input[type=password],input[type=email]{width:100%;box-sizing:border-box;font-size:16px;padding:12px;border:1px solid #cdbda8;border-radius:12px;margin:6px 0}
button{width:100%;min-height:48px;border:0;border-radius:999px;background:#3d2b1f;color:#b8d04a;font-size:15px;font-weight:700;margin:6px 0}button:disabled{opacity:.5}
label{display:flex;gap:10px;align-items:center;min-height:44px;border-bottom:1px solid #e3d8c6;word-break:break-all}small{color:#6b4c3b}#msg{white-space:pre-line;font-weight:600}[hidden]{display:none}</style>
<h1>Correo de acceso anticipado</h1>
<form id="login"><input id="pw" type="password" placeholder="Contraseña" autocomplete="current-password" required><button>Ver la lista</button></form>
<p id="msg" role="status"></p>
<div id="main" hidden>
<input id="to" type="email" placeholder="Tu correo, para la prueba"><button id="test" type="button">Enviarme una prueba</button>
<p id="count"></p><div id="list"></div><button id="send" type="button">Enviar a los marcados</button>
</div>
<script>
const $ = (id) => document.getElementById(id)
const say = (t) => { $('msg').textContent = t }
async function call(body) {
  const r = await fetch(location.pathname, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: $('pw').value, ...body }) })
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(data.error || 'Error ' + r.status)
  return data
}
const checked = () => [...document.querySelectorAll('#list input:checked')].map((i) => i.value)
const label = () => { const n = checked().length; $('send').textContent = 'Enviar a los marcados (' + n + ')'; $('send').disabled = !n }
function draw(people) {
  const waiting = people.filter((p) => !p.sent)
  $('count').textContent = waiting.length + ' por enviar · ' + (people.length - waiting.length) + ' ya enviados'
  $('list').replaceChildren(...waiting.map((p) => {
    const row = document.createElement('label'), box = document.createElement('input'), lang = document.createElement('small')
    box.type = 'checkbox'; box.checked = true; box.value = p.email; box.onchange = label
    lang.textContent = p.lang
    row.append(box, document.createTextNode(p.email), lang)
    return row
  }))
  $('main').hidden = false
  label()
}
async function run(button, work) {
  button.disabled = true; say('Un momento…')
  try { await work() } catch (e) { say(e.message) } finally { button.disabled = false; if (button === $('send')) label() }
}
$('login').onsubmit = (e) => { e.preventDefault(); run(e.submitter, async () => { draw((await call({ action: 'list' })).people); say('') }) }
$('test').onclick = (e) => run(e.target, async () => { await call({ action: 'test', to: $('to').value }); say('Prueba enviada. Revisa tu correo.') })
$('send').onclick = (e) => {
  const emails = checked()
  if (!confirm('Se enviará el correo de acceso a ' + Math.min(emails.length, ${BATCH}) + ' personas. ¿Enviar?')) return
  run(e.target, async () => {
    const out = await call({ action: 'send', emails })
    draw((await call({ action: 'list' })).people)
    say('Enviados: ' + out.sent + (out.failed ? '. Fallaron: ' + out.failed : '') + (out.left ? '. Quedan ' + out.left + ' marcados: vuelve a pulsar Enviar.' : ''))
  })
}
</script></html>`

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Robots-Tag', 'noindex')
  if (req.method === 'GET') {
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; form-action 'none'")
    return res.status(200).send(PAGE)
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'No permitido' })

  const missing = ['ADMIN_SEND_SECRET', 'SUPABASE_SERVICE_ROLE_KEY', 'RESEND_API_KEY'].filter((k) => !process.env[k])
  if (missing.length) return res.status(503).json({ error: `Falta en Vercel (entorno ${process.env.VERCEL_ENV || 'local'}): ${missing.join(', ')}` })
  if (process.env.ADMIN_SEND_SECRET.length < 20) return res.status(503).json({ error: 'ADMIN_SEND_SECRET debe tener 20 caracteres o más' })

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown'
  const recent = (misses.get(ip) || []).filter((t) => Date.now() - t < 15 * 60 * 1000)
  if (recent.length >= 8) return res.status(429).json({ error: 'Demasiados intentos. Espera 15 minutos.' })
  let body
  try { body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {} } catch { return res.status(400).json({ error: 'Petición no válida' }) }
  if (!timingSafeEqual(digest(body.password), digest(process.env.ADMIN_SEND_SECRET))) {
    misses.set(ip, [...recent, Date.now()])
    return res.status(401).json({ error: 'Contraseña incorrecta' })
  }

  try {
    if (body.action === 'test') {
      const to = String(body.to || '').trim().toLowerCase()
      if (!EMAIL.test(to)) return res.status(400).json({ error: 'Escribe tu correo para la prueba' })
      return (await send(to, 'en')) ? res.status(200).json({ ok: true }) : res.status(502).json({ error: 'Resend no aceptó el envío' })
    }
    const people = await waitlist()
    if (body.action === 'list') return res.status(200).json({ people: people.map(({ email, lang, sent }) => ({ email, lang, sent })) })
    if (body.action !== 'send') return res.status(400).json({ error: 'Petición no válida' })

    // only people who are on the waitlist and have not had it yet, whatever the request asks for
    const wanted = new Set(Array.isArray(body.emails) ? body.emails : [])
    const targets = people.filter((p) => !p.sent && wanted.has(p.email))
    let sent = 0
    let failed = 0
    for (const person of targets.slice(0, BATCH)) {
      if (sent || failed) await new Promise((r) => setTimeout(r, PAUSE))
      const key = `access-${digest(person.email).toString('hex').slice(0, 40)}`
      if (!(await send(person.email, person.lang, key))) { failed += 1; continue }
      await db(`waitlist?email=eq.${encodeURIComponent(person.raw)}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ access_sent_at: new Date().toISOString() }) })
      sent += 1
    }
    return res.status(200).json({ sent, failed, left: Math.max(0, targets.length - BATCH) })
  } catch (e) {
    console.error('send-access failed', String(e).slice(0, 300))
    return res.status(502).json({ error: 'Falló la consulta a la base de datos. ¿Corriste supabase/access.sql?' })
  }
}
