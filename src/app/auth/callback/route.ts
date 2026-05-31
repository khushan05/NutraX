import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/'
  
  // Prioritize LAN IP from env for mobile development, fallback to request origin for production
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin

  if (code) {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error && data.user) {
      // Check if profile exists to determine redirect target
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('user_id')
        .eq('user_id', data.user.id)
        .single()

      if (!profile) {
        return NextResponse.redirect(new URL('/onboarding/profile-setup', baseUrl))
      }

      // Allow a 'next' param or default to /home for existing users
      const redirectUrl = new URL(next !== '/' ? next : '/home', baseUrl)
      return NextResponse.redirect(redirectUrl)
    }
  }

  // Fallback if code exchange fails
  return NextResponse.redirect(new URL('/sign-in?error=auth_failed', baseUrl))
}
