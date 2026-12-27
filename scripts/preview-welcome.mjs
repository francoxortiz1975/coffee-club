// node scripts/preview-welcome.mjs [en|es]  →  writes welcome-preview.html to look at the email in a browser.
import { writeFileSync } from 'node:fs'
import { welcomeEmail } from '../api/_lib/welcomeEmail.js'
writeFileSync('welcome-preview.html', welcomeEmail(process.argv[2] || 'en').html)
console.log('welcome-preview.html written')
