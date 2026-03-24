// ─── GET /api/onboarding/backfill ─────────────────────────────────────────────
// One-time route: marks all existing users as onboarded so they aren't
// trapped by the new onboarding gate after deploy.
// Call this once at: /api/onboarding/backfill
// Delete this file after running it.

import { db } from '@eight/db'
import { NextResponse } from 'next/server'

export async function GET() {
  const result = await db.user.updateMany({
    where: { onboarded: false },
    data: { onboarded: true },
  })
  return NextResponse.json({ updated: result.count })
}
