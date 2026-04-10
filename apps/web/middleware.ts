// ─── Next.js Auth Middleware ────────────────────────────────────────────────────
// Defence-in-depth: enforces session auth at the edge before any route handler runs.
// Individual API routes still do their own auth() check — this is an extra layer
// that catches any route that accidentally omits the check.
//
// Public routes (no session required):
//   /api/auth/*        — NextAuth sign-in / callback / sign-out
//   /api/stripe/webhook  — Stripe webhook (verified by signature, not session)
//   /api/razorpay/webhook — Razorpay webhook
//   /api/razorpay/verify  — Razorpay payment callback (signature-verified)
//   /(auth)/*          — Sign-in and magic-link pages
//   /pricing           — Public marketing page
//   /{handle}/json     — Public profile endpoint for MCP consumers
//
// Token-authenticated routes (x-eight-token header):
//   Any /api/* route with x-eight-token header is passed through to the route
//   handler, which validates the token itself via the token-auth helper.
//   This allows MCP servers and CLI tools to authenticate without a browser session.

import { auth } from '@/auth'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Routes that must remain accessible without a session
const PUBLIC_PREFIXES = [
  '/api/auth/',
  '/api/stripe/webhook',
  '/api/razorpay/webhook',
  '/api/razorpay/verify',
  '/login',
]

const PUBLIC_EXACT = [
  '/pricing',
]

// Matches /{handle}/json — public profile endpoints for MCP consumers
const PUBLIC_JSON_PROFILE = /^\/[^/]+\/json$/

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Allow public routes through unconditionally
  if (
    PUBLIC_EXACT.includes(pathname) ||
    PUBLIC_PREFIXES.some(p => pathname.startsWith(p)) ||
    PUBLIC_JSON_PROFILE.test(pathname)
  ) {
    return NextResponse.next()
  }

  // If a personal access token is present on an API route, pass through.
  // The route handler is responsible for validating the token via resolveUserId().
  // Middleware can't use Prisma (edge runtime), so we delegate validation to Node.js routes.
  if (pathname.startsWith('/api/') && req.headers.get('x-eight-token')) {
    return NextResponse.next()
  }

  // Only guard API routes and app pages — static assets and _next are excluded via config
  const session = await auth()

  if (!session?.user?.id) {
    // API routes → 401 JSON
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    // Pages → redirect to sign-in
    const signIn = new URL('/login', req.url)
    signIn.searchParams.set('callbackUrl', req.url)
    return NextResponse.redirect(signIn)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    // Match all paths except static files, images, and Next.js internals
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$).*)',
  ],
}
