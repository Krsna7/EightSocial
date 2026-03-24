// This file is the Auth.js route handler.
// The [...nextauth] filename is a Next.js "catch-all" route — it matches:
//   /api/auth/signin
//   /api/auth/callback/google
//   /api/auth/signout
//   /api/auth/session
//   ... and every other auth endpoint
//
// We just re-export the handlers from auth.ts. That's it.
// Auth.js handles all the OAuth dance, session creation, and token validation.

import { handlers } from '@/auth';

export const { GET, POST } = handlers;
