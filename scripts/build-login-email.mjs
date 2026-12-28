// node scripts/build-login-email.mjs  →  writes supabase/email-login.html, the sign-in email in the same look as the others.
// Paste it in Supabase: Authentication > Emails > Templates > Magic link (and Confirm signup). Subject: "Your Sumay sign-in code" (plain text: Supabase does not fill variables in the subject).
import { writeFileSync } from 'node:fs'
import { renderEmail } from '../api/_lib/emailLayout.js'

const { html } = renderEmail('en', {
  subject: "Your Sumay sign-in code",
  preheader: "Your code to sign in to Sumay.",
  brand: 'Sumay Coffee Club',
  title: 'Hello, coffee lover.',
  lead: 'Here is your way into Sumay.',
  paras: ['If you opened this email in the app, copy this code and paste it on the sign-in screen:'],
  code: '{{ .Token }}',
  after: ['If you opened it in your browser, tap the button instead:'],
  button: { label: 'Enter Sumay', href: '{{ .ConfirmationURL }}' },
  where: '',
  why: 'You are getting this because someone asked to sign in to Sumay with this address. If it was not you, just ignore this email.',
})
writeFileSync('supabase/email-login.html', html)
writeFileSync('/tmp/claude-0/s/487656249644/scratchpad/login-preview.html', html.replace('{{ .Token }}', '530846').replace('{{ .ConfirmationURL }}', 'https://www.sumayclub.app'))
console.log('supabase/email-login.html written,', html.length, 'bytes')
