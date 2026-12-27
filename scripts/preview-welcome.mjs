// node scripts/preview-welcome.mjs [welcome|access] [en|es]  →  writes email-preview.html to look at the email in a browser.
import { writeFileSync } from 'node:fs'
import { welcomeEmail } from '../api/_lib/welcomeEmail.js'
import { accessEmail } from '../api/_lib/accessEmail.js'
const which = process.argv[2] === 'access' ? accessEmail : welcomeEmail
writeFileSync('email-preview.html', which(process.argv[3] || 'en').html)
console.log('email-preview.html written')
