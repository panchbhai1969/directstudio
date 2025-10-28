import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// API routes that need CORS headers for Chrome extension access
const corsEnabledRoutes = [
  '/api/upload-urls',
  // Add more routes here as needed
];

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Handle CORS for specified API routes
  if (corsEnabledRoutes.some(route => path.startsWith(route))) {
    // Handle preflight OPTIONS request
    if (request.method === 'OPTIONS') {
      return new NextResponse(null, {
        status: 200,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
          'Access-Control-Allow-Headers': 'clientID, md5, Content-Type',
          'Access-Control-Max-Age': '86400',
        },
      });
    }

    // For actual requests, continue processing but add CORS headers to response
    const response = NextResponse.next();
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Headers', 'clientID, md5, Content-Type');
    return response;
  }
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Skip auth check if coming from auth callback
  const isFromCallback = request.headers.get('referer')?.includes('/auth/callback');
  if (isFromCallback && path === '/editor') {
    return supabaseResponse;
  }

  // Skip auth for CORS-enabled API routes (e.g., Chrome extension access)
  if (corsEnabledRoutes.some(route => path.startsWith(route))) {
    return supabaseResponse;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Define the paths that require authentication
  const protectedPaths = ["/protected", "/dashboard", "/profile", "/mac-login", "/editor", "/install-required"];

  if (protectedPaths.some((protectedPath) => path.startsWith(protectedPath))) {
    if (!user) {
      const loginUrl = new URL("/login", request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files
     */
    '/((?!_next/static|_next/image|favicon.ico|auth/callback|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
