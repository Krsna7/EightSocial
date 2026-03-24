// ─── Auth.js v5 Configuration ─────────────────────────────────────────────────
// This is the single source of truth for all authentication in Eight.
// It exports four things used throughout the app:
//   handlers → the GET/POST route handler (used in app/api/auth/[...nextauth])
//   auth     → get the current session (used in server components + API routes)
//   signIn   → trigger a sign-in (used in server actions on the login page)
//   signOut  → sign the user out

import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';
import Resend from 'next-auth/providers/resend';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { db } from '@eight/db';
import type { DefaultSession } from 'next-auth';

// ─── Type augmentation ────────────────────────────────────────────────────────
// By default, Auth.js sessions only include name, email, image.
// We extend them to include `id`, `handle`, and `plan` so every page
// can access these without an extra database query.
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      handle: string | null;
      plan: string;
      onboarded: boolean;
    } & DefaultSession['user'];
  }
  interface User {
    handle?: string | null;
    plan?: string;
    onboarded?: boolean;
  }
}

// ─── Handle generator ─────────────────────────────────────────────────────────
// When a user signs in for the first time, we auto-generate a @handle from
// their email. Example: krishnan.suresh@gmail.com → @krishnan
// If taken, we try @krishnan1, @krishnan2, etc.
async function generateUniqueHandle(email: string): Promise<string> {
  const base = email
    .split('@')[0]           // take part before @
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '') // only letters, numbers, underscore
    .slice(0, 20)            // max 20 chars
    || 'user';               // fallback if email is all special chars

  let handle = base;
  let suffix = 1;

  // Keep trying until we find one that's not taken
  while (suffix < 100) {
    const existing = await db.user.findUnique({ where: { handle } });
    if (!existing) return handle;
    handle = `${base}${suffix}`;
    suffix++;
  }

  // Extreme fallback (practically impossible to reach)
  return `${base}${Date.now()}`;
}

// ─── Auth.js config ───────────────────────────────────────────────────────────
export const { handlers, auth, signIn, signOut } = NextAuth({
  // Use Prisma as the database adapter.
  // This means sessions, accounts, and users are stored in your Supabase DB,
  // not in a separate service. You own all the data.
  adapter: PrismaAdapter(db),

  providers: [
    // ── Google OAuth ──────────────────────────────────────────────────────────
    // "Continue with Google" — the fastest sign-in path.
    // Users click once, approve Google's consent screen, they're in.
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),

    // ── Magic link via Resend ─────────────────────────────────────────────────
    // Passwordless email sign-in. User enters email → gets a one-time link.
    // Only works when RESEND_API_KEY is set in .env.
    Resend({
      from: process.env.EMAIL_FROM ?? 'noreply@eightsocial.co',
    }),
  ],

  // ── Callbacks ─────────────────────────────────────────────────────────────
  callbacks: {
    // Add our custom fields to the session object.
    // Without this, session.user only has name, email, image.
    // `user` here is the full DB record — we pick what we need.
    session({ session, user }) {
      session.user.id        = user.id;
      session.user.handle    = user.handle ?? null;
      session.user.plan      = user.plan ?? 'FREE';
      session.user.onboarded = user.onboarded ?? false;
      return session;
    },
  },

  // ── Events ────────────────────────────────────────────────────────────────
  events: {
    // Fires once, the very first time a user signs in.
    // Auth.js has already created the User row at this point.
    // We use this hook to set the @handle — can't do it during creation
    // because the adapter doesn't know about our custom `handle` field.
    async createUser({ user }) {
      if (!user.email || !user.id) return;
      const handle = await generateUniqueHandle(user.email);
      await db.user.update({
        where: { id: user.id },
        data: { handle },
      });
    },
  },

  // ── Custom pages ──────────────────────────────────────────────────────────
  pages: {
    signIn: '/login', // redirect here instead of Auth.js default sign-in page
  },
});
