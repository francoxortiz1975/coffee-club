// The "You're on the list" email. Plain tables and inline styles, because mail apps ignore almost everything else.
// Same look as the landing: warm grey paper, espresso ink, one heavy bar.

const COPY = {
  en: {
    subject: 'You’re on the list.',
    preheader: 'Soon you will have access.',
    brand: 'SUMAY COFFEE CLUB',
    title: 'You’re on the list.',
    lead: 'Soon you will have access.',
    pitch: 'Dive into the world of coffee as you go: the secrets behind each café, its origins, tastes and culture.',
    where: 'Starting in Paris.',
    why: 'You are getting this because you asked for an invitation at sumayclub.app. If it was not you, just ignore this email.',
  },
  es: {
    subject: 'Estás en la lista.',
    preheader: 'Pronto tendrás acceso.',
    brand: 'SUMAY COFFEE CLUB',
    title: 'Estás en la lista.',
    lead: 'Pronto tendrás acceso.',
    pitch: 'Descubre el mundo del café mientras te mueves: los secretos de cada café, su origen, sus sabores y su cultura.',
    where: 'Empezamos en París.',
    why: 'Recibes este correo porque pediste una invitación en sumayclub.app. Si no fuiste tú, ignóralo.',
  },
}

const INK = '#2a1a10'
const SOFT = '#6b4c3b'
const PAPER = '#e3e3e0'
const FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif"

export function welcomeEmail(lang = 'en') {
  const c = COPY[lang === 'es' ? 'es' : 'en']
  const html = `<!doctype html>
<html lang="${lang === 'es' ? 'es' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<title>${c.subject}</title>
</head>
<body style="margin:0;padding:0;background:${PAPER};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${c.preheader}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:${PAPER};">
<tr><td align="center" style="padding:40px 20px 48px;">
  <table role="presentation" width="480" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:480px;">
    <tr><td style="font-family:${FONT};font-size:11px;line-height:14px;font-weight:700;letter-spacing:2px;color:${SOFT};padding-bottom:14px;">${c.brand}</td></tr>
    <tr><td height="7" style="height:7px;line-height:7px;font-size:0;background:${INK};">&nbsp;</td></tr>
    <tr><td style="font-family:${FONT};font-size:40px;line-height:42px;font-weight:700;letter-spacing:-1.5px;color:${INK};padding-top:26px;">${c.title}</td></tr>
    <tr><td style="font-family:${FONT};font-size:22px;line-height:28px;font-weight:500;letter-spacing:-0.5px;color:${INK};padding-top:10px;">${c.lead}</td></tr>
    <tr><td style="font-family:${FONT};font-size:16px;line-height:25px;color:${SOFT};padding-top:28px;">${c.pitch}</td></tr>
    <tr><td style="font-family:${FONT};font-size:16px;line-height:25px;font-weight:600;color:${INK};padding-top:14px;">${c.where}</td></tr>
    <tr><td style="padding-top:36px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td height="1" style="height:1px;line-height:1px;font-size:0;background:#c9c6bd;">&nbsp;</td></tr></table></td></tr>
    <tr><td style="font-family:${FONT};font-size:12px;line-height:18px;color:${SOFT};padding-top:16px;">${c.why}<br><a href="https://www.sumayclub.app" style="color:${INK};text-decoration:underline;">sumayclub.app</a></td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`
  const text = `${c.brand}\n\n${c.title}\n${c.lead}\n\n${c.pitch}\n${c.where}\n\n${c.why}\nhttps://www.sumayclub.app\n`
  return { subject: c.subject, html, text }
}
