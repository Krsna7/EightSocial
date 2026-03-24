// ─── Route Protection Middleware ───────────────────────────────────────────────
// Runs on every request before the page renders.
//
// Three rules:
//   1. Not logged in → /login
//   2. Logged in but not onboarded → /onboarding  (except public paths)
//   3. Already logged in → don't re-show /login or /onboarding

import { auth } from '@/auth';
import { NextResponse } from 'next/server';

export default auth((req) => {
  const { nextUrl } = req;
  const session = req.auth;
  const isLoggedIn = !!session;

  const isPublicPath =
    nextUrl.pathname.startsWith('/login') ||
    nextUrl.pathname.startsWith('/api/auth') ||
    nextUrl.pathname.startsWith('/api/health');

  const isOnboardingPath = nextUrl.pathname.startsWith('/onboarding');

  // ── Rule 1: not logged in ──────────────────────────────────────────────────
  if (!isLoggedIn && !isPublicPath) {
    const loginUrl = new URL('/login', nextUrl);
    loginUrl.searchParams.set('callbackUrl', nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  // ── Rule 2: logged in but not yet onboarded ────────────────────────────────
  if (isLoggedIn && !session.user.onboarded && !isPublicPath && !isOnboardingPath) {
    return NextResponse.redirect(new URL('/onboarding', nextUrl));
  }

  // ── Rule 3: already logged in + onboarded, trying to visit login/onboarding
  if (isLoggedIn && session.user.onboarded) {
    if (nextUrl.pathname.startsWith('/login') || isOnboardingPath) {
      return NextResponse.redirect(new URL('/', nextUrl));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
