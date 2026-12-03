import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

// null until the two env vars are set; the app then keeps everything on the phone and relies on WhatsApp.
export const db = url && key ? createClient(url, key) : null

// A stalled mobile connection must end, so the fallback screens can show.
export const timeout = () => AbortSignal.timeout(10000)

export type Person = { name: string; phone: string; address: string }

/** True once the resident's signup and consent are recorded (or there is no database). */
export async function savePerson(p: Person) {
  if (!db) return true
  try {
    return !(await db.from('participants').insert(p).abortSignal(timeout())).error
  } catch {
    return false
  }
}
