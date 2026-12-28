import { readAnswers } from './answers'

// Where each neighbourhood of the welcome questions is, as the arrondissements written on our cafés.
const HOODS = {
  'Le Marais': [3, 4], Belleville: [19, 20, 11], 'Saint-Germain': [6], Montmartre: [18],
  'Canal Saint-Martin': [10], Bastille: [11, 12], 'Latin Quarter': [5], Oberkampf: [11],
}
const MOOD_SHELF = { work: 'work', date: 'romantic', friends: 'group' }

// The curated rows on Discover > Browse. Each has an id so "See all" can open it.
// The welcome answers only change the order: nothing is hidden.
export function buildShelves({ cafes, favoritos = [], friendCafeIds = [], answers = readAnswers() }) {
  const near = new Set((answers?.hood ?? []).flatMap((h) => HOODS[h] ?? []).map((n) => `Paris ${n}`))
  const shelves = [
    { id: 'near', title: 'Near you', cafes: [...cafes].sort((a, b) => near.has(b.barrio) - near.has(a.barrio)) },
    { id: 'friends', title: 'Visited by your coffee friends', cafes: cafes.filter((c) => friendCafeIds.includes(c.id)) },
    { id: 'favorites', title: 'Saved coffees', cafes: cafes.filter((c) => favoritos.includes(c.id)) },
    { id: 'romantic', title: 'Something romantic', cafes: cafes.filter((c) => c.ocasiones.includes('couple')) },
    { id: 'work', title: 'Good for working', cafes: cafes.filter((c) => c.ocasiones.includes('work')) },
    { id: 'group', title: 'Good with friends', cafes: cafes.filter((c) => c.ocasiones.includes('friends')) },
    { id: 'sightseeing', title: 'For sightseeing', cafes: cafes.filter((c) => c.ocasiones.includes('tourist')) },
  ]
  const liked = (answers?.mood ?? []).map((m) => MOOD_SHELF[m]).filter(Boolean)
  if (!liked.length) return shelves
  // "Near you" stays on top, then the moods they picked, then the rest as before
  const rank = (s) => (s.id === 'near' ? 0 : liked.includes(s.id) ? 1 : 2)
  return shelves.sort((a, b) => rank(a) - rank(b))
}
