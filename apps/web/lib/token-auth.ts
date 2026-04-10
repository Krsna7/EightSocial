// ─── Token Auth Helper ─────────────────────────────────────────────────────────
// Resolves a userId from either a NextAuth session OR a personal access token.
// Use this in API routes that need to support both browser sessions and MCP clients.
//
// Usage:
//   const userId = await resolveUserId(req)
//   if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

import { createHash } from 'crypto'
import { db } from '@eight/db'
import { auth } from '@/auth'
import type { NextRequest } from 'next/server'

export async function resolveUserId(req: NextRequest): Promise<string | null> {
  // Try session-based auth first (browser clients)
  const session = await auth()
  if (session?.user?.id) return session.user.id

  // Fall back to personal access token (MCP / programmatic clients)
  const rawToken = req.headers.get('x-eight-token')
  if (!rawToken) return null

  const tokenHash = createHash('sha256').update(rawToken).digest('hex')

  const record = await db.personalAccessToken.findUnique({
    where: { tokenHash },
    select: { userId: true, id: true },
  })

  if (!record) return null

  // Fire-and-forget lastUsedAt update — don't block the request
  db.personalAccessToken
    .update({ where: { id: record.id }, data: { lastUsedAt: new Date() } })
    .catch(() => {})

  return record.userId
}
