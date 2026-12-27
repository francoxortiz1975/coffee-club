import { renderEmail } from './emailLayout.js'

// Sent when someone on the waitlist gets in: early access to the app, with the link to try it.
// /members is the door page: one Enter button that opens the app (there is no access code yet).
export const ACCESS_LINK = 'https://www.sumayclub.app/members'

const COPY = {
  en: {
    subject: 'Your early access to Sumay is open.',
    preheader: 'Try the app: discover, invite, collect.',
    brand: 'SUMAY COFFEE CLUB',
    title: 'You’re in.',
    lead: 'Your early access to the app is open.',
    paras: [
      'Discover a café, send a friend an invitation, and collect a bean for every visit. Ten beans make a cup.',
      'Tip: open the link on your phone and add it to your Home Screen, and it works like an app.',
    ],
    button: { label: 'Try the app', href: ACCESS_LINK },
    where: 'Starting in Paris.',
    why: 'You are getting this because you asked for an invitation at sumayclub.app. If it was not you, just ignore this email.',
  },
  es: {
    subject: 'Tu acceso anticipado a Sumay está abierto.',
    preheader: 'Prueba la app: descubre, invita, colecciona.',
    brand: 'SUMAY COFFEE CLUB',
    title: 'Ya estás dentro.',
    lead: 'Tu acceso anticipado a la app está abierto.',
    paras: [
      'Descubre un café, invita a un amigo y colecciona un grano por cada visita. Diez granos hacen una taza.',
      'Consejo: abre el enlace en tu teléfono y añádelo a la pantalla de inicio: funciona como una app.',
    ],
    button: { label: 'Probar la app', href: ACCESS_LINK },
    where: 'Empezamos en París.',
    why: 'Recibes este correo porque pediste una invitación en sumayclub.app. Si no fuiste tú, ignóralo.',
  },
}

export function accessEmail(lang = 'en') {
  const l = lang === 'es' ? 'es' : 'en'
  return renderEmail(l, COPY[l])
}
