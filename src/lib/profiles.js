import { supabase } from './supabase'

// Finding someone is always by their exact @username (never a list, never "contains"). The database function
// `find_profile` answers with the name and photo always, and with beans and favourites only when the person is public
// or is your coffee friend. Until that function exists, the same exact lookup runs on the table (basic fields only).
export async function findProfile(username) {
  const u = (username || '').trim().replace(/^@/, '')
  if (u.length < 2) return null
  const { data, error } = await supabase.rpc('find_profile', { p_username: u })
  if (!error) return data?.[0] || null
  const { data: rows } = await supabase
    .from('profiles')
    .select('id, username, nombre, foto_url')
    .ilike('username', u.replace(/[\\%_]/g, (c) => `\\${c}`))
    .limit(1)
  return rows?.[0] ? { ...rows[0], visible: false } : null
}

export const PER_CUP = 10
