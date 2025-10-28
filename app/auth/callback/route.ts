import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  console.log("***************************")
  console.log(requestUrl)
  const origin = process.env.NEXT_PUBLIC_SITE_URL
  console.log("***************************")
  console.log(origin)

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (error) {
      console.error('Error exchanging code for session:', error)
      return NextResponse.redirect(`${origin}/login`)
    }
  }

  // URL to redirect to after sign in process completes
  // Redirect to install-required to ensure companion app is installed
  return NextResponse.redirect(`${origin}/install-required`)
}