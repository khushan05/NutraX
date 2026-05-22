import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const host = request.headers.get('host')
  const protocol = process.env.NODE_ENV === 'development' ? 'http' : 'https'
  const baseUrl = `${protocol}://${host}`
  console.log('DEBUG: BASE URL:', baseUrl)

  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  if (code) {
    const supabase = await createClient()
    const { data, error } = await 
      supabase.auth.exchangeCodeForSession(code)
    if (!error && data.user) {
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('user_id')
        .eq('user_id', data.user.id)
        .single()
      if (!profile) {
        return NextResponse.redirect(new URL('/onboarding/profile-setup', baseUrl))
      }
      return NextResponse.redirect(new URL('/home', baseUrl))
    }
  }
  return NextResponse.redirect(new URL('/sign-in', baseUrl))
}
