// The shared look of every Sumay email. Plain tables and inline styles, because mail apps ignore almost everything else.
// Same as the landing: warm grey paper, espresso ink, one heavy bar.

export const INK = '#2a1a10'
export const SOFT = '#6b4c3b'
export const PAPER = '#e3e3e0'
// The original logo (cream brush lettering, made for the espresso background) and the header photo, both in public/email.
// Mail apps need an absolute address, so they are served from the site itself.
export const LOGO = 'https://www.sumayclub.app/email/logo-original.png'
export const HERO = 'https://www.sumayclub.app/email/hero.jpg'
const FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif"

// copy: { subject, preheader, brand, title, lead, paras: [..], where, button?: { label, href }, why }
export function renderEmail(lang, copy) {
  const c = copy
  const paras = (c.paras || []).map((p, i) => `    <tr><td style="font-family:${FONT};font-size:16px;line-height:25px;color:${SOFT};padding-top:${i === 0 ? 28 : 12}px;">${p}</td></tr>`).join('\n')
  // Optional one-time code in a boxed line (the login email), with more lines after it.
  const code = c.code
    ? `    <tr><td style="padding-top:22px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td align="center" style="border:2px solid ${INK};padding:20px 12px;font-family:'Courier New',Courier,monospace;font-size:38px;line-height:44px;font-weight:700;letter-spacing:10px;color:${INK};">${c.code}</td></tr></table></td></tr>`
    : ''
  const after = (c.after || []).map((p) => `    <tr><td style="font-family:${FONT};font-size:16px;line-height:25px;color:${SOFT};padding-top:26px;">${p}</td></tr>`).join('\n')
  const button = c.button
    ? `    <tr><td style="padding-top:30px;"><table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td bgcolor="${INK}" style="background:${INK};border-radius:999px;"><a href="${c.button.href}" style="display:inline-block;padding:16px 32px;font-family:${FONT};font-size:16px;line-height:20px;font-weight:600;color:${PAPER};text-decoration:none;">${c.button.label}</a></td></tr></table></td></tr>`
    : ''
  const html = `<!doctype html>
<html lang="${lang}">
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
    <tr><td bgcolor="${INK}" align="left" style="background:${INK};padding:28px 30px 24px;"><a href="https://www.sumayclub.app" style="text-decoration:none;"><img src="${LOGO}" width="170" alt="${c.brand}" style="display:block;width:170px;height:auto;border:0;"></a></td></tr>
    <tr><td style="font-size:0;line-height:0;"><img src="${HERO}" width="480" alt="" style="display:block;width:100%;max-width:480px;height:auto;border:0;"></td></tr>
    <tr><td style="font-family:${FONT};font-size:40px;line-height:42px;font-weight:700;letter-spacing:-1.5px;color:${INK};padding-top:26px;">${c.title}</td></tr>
    <tr><td style="font-family:${FONT};font-size:22px;line-height:28px;font-weight:500;letter-spacing:-0.5px;color:${INK};padding-top:10px;">${c.lead}</td></tr>
${paras}
${code}
${after}
${button}
${c.where ? `    <tr><td style="font-family:${FONT};font-size:16px;line-height:25px;font-weight:600;color:${INK};padding-top:${c.button ? 30 : 14}px;">${c.where}</td></tr>` : ''}
    <tr><td style="padding-top:36px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td height="1" style="height:1px;line-height:1px;font-size:0;background:#c9c6bd;">&nbsp;</td></tr></table></td></tr>
    <tr><td style="font-family:${FONT};font-size:12px;line-height:18px;color:${SOFT};padding-top:16px;">${c.why}<br><a href="https://www.sumayclub.app" style="color:${INK};text-decoration:underline;">sumayclub.app</a></td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`
  const text = [c.brand, '', c.title, c.lead, '', ...(c.paras || []).map((p) => p.replace(/<[^>]+>/g, '')), ...(c.button ? ['', `${c.button.label}: ${c.button.href}`] : []), '', c.where, '', c.why, 'https://www.sumayclub.app', ''].join('\n')
  return { subject: c.subject, html, text }
}
