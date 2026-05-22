import { createClient } from "./supabase/client"

export type WaitlistStatus = 'not_joined' | 'joining' | 'joined' | 'error'

export async function checkWaitlistStatus(userId: string): Promise<WaitlistStatus> {
  const supabase = createClient()
  try {
    const { data, error } = await supabase
      .from('waitlist_users')
      .select('id')
      .eq('user_id', userId)
      .maybeSingle()

    if (error) throw error
    return data ? 'joined' : 'not_joined'
  } catch (err) {
    console.error('Waitlist check error:', err)
    return 'error'
  }
}

export async function joinWaitlist(userId: string, email: string, source: string = 'app'): Promise<boolean> {
  const supabase = createClient()
  try {
    const { error } = await supabase
      .from('waitlist_users')
      .insert({
        user_id: userId,
        email: email,
        source: source,
        status: 'joined'
      })

    if (error) {
      if (error.code === '23505') return true // Already joined
      throw error
    }
    return true
  } catch (err) {
    console.error('Waitlist join error:', err)
    return false
  }
}
