import { renderEmail } from './emailLayout.js'

// Sent the moment someone asks for an invitation.
const COPY = {
  en: {
    subject: 'You’re on the list.',
    preheader: 'Soon you will have access.',
    brand: 'SUMAY COFFEE CLUB',
    title: 'You’re on the list.',
    lead: 'Soon you will have access.',
    paras: ['Dive into the world of coffee as you go: the secrets behind each café, its origins, tastes and culture.'],
    where: 'Starting in Paris.',
    why: 'You are getting this because you asked for an invitation at sumayclub.app. If it was not you, just ignore this email.',
  },
  es: {
    subject: 'Estás en la lista.',
    preheader: 'Pronto tendrás acceso.',
    brand: 'SUMAY COFFEE CLUB',
    title: 'Estás en la lista.',
    lead: 'Pronto tendrás acceso.',
    paras: ['Descubre el mundo del café mientras te mueves: los secretos de cada café, su origen, sus sabores y su cultura.'],
    where: 'Empezamos en París.',
    why: 'Recibes este correo porque pediste una invitación en sumayclub.app. Si no fuiste tú, ignóralo.',
  },
}

export function welcomeEmail(lang = 'en') {
  const l = lang === 'es' ? 'es' : 'en'
  return renderEmail(l, COPY[l])
}
