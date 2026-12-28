import { supabase } from './supabase'

// What someone answered in the welcome questions (public/onboarding/index.html writes this key).
const KEY = 'sumay_answers'

export function readAnswers() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? null } catch { return null }
}

// Once signed in, keep a copy with the account (table onboarding_answers, only its owner can read it).
export async function syncAnswers(userId) {
  const answers = readAnswers()
  // they belong to the first account that signs in after answering, never to a second one on the same phone
  if (!answers || answers.savedFor) return
  const data = { ...answers }
  delete data.savedFor
  const { error } = await supabase.from('onboarding_answers').upsert({ user_id: userId, answers: data, updated_at: new Date().toISOString() })
  if (!error) { try { localStorage.setItem(KEY, JSON.stringify({ ...data, savedFor: userId })) } catch { /* storage blocked */ } }
}
