import { useEffect, useState } from 'react'
import { supabase } from './supabase'

// How many beans (visits) each coffee friend has, by user id. It asks the database function `bean_counts`, which returns
// only the numbers (never which cafés). If the function is not there yet, the answer is empty and the screen shows a dash.
export function useFriendBeans(ids) {
  const key = ids.join(',')
  const [counts, setCounts] = useState({})
  useEffect(() => {
    if (!key) return undefined
    let alive = true
    supabase.rpc('bean_counts', { ids: key.split(',') }).then(({ data, error }) => {
      if (!alive || error || !data) return
      const next = {}
      for (const id of key.split(',')) next[id] = 0   // friends with no visits are not returned
      for (const r of data) next[r.user_id] = Number(r.beans) || 0
      setCounts(next)
    })
    return () => { alive = false }
  }, [key])
  return key ? counts : {}
}
