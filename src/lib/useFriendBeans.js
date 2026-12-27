import { useEffect, useState } from 'react'
import { supabase } from './supabase'

// How many beans (visits) each coffee friend has, by user id. Needs a database rule that lets friends read each other's
// visits; until then the answer is empty and the screen shows a dash instead of a number.
export function useFriendBeans(ids) {
  const key = ids.join(',')
  const [counts, setCounts] = useState({})
  useEffect(() => {
    if (!key) return undefined
    let alive = true
    supabase.from('visitas').select('user_id').in('user_id', key.split(',')).then(({ data, error }) => {
      if (!alive || error || !data) return
      const next = {}
      for (const id of key.split(',')) next[id] = 0
      for (const r of data) next[r.user_id] = (next[r.user_id] || 0) + 1
      // A friend that shows zero while the rule is missing looks the same as a friend with no visits: only trust the
      // answer when at least one row came back for somebody.
      if (data.length) setCounts(next)
    })
    return () => { alive = false }
  }, [key])
  return key ? counts : {}
}
