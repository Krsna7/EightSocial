// ─── /api/user/tokens ─────────────────────────────────────────────────────────
// Personal access token management. Session auth only — tokens cannot manage tokens.
//
// GET    → list all tokens for the current user (id, name, lastUsedAt, createdAt)
// POST   → create a new token → returns raw token ONCE, then only the hash is stored
// DELETE → revoke a token by id

import { auth } from '@/auth'
import { db } from '@eight/db'
import { createHash, randomBytes } from 'crypto'
import { NextRequest, NextResponse } from 'next/server'

// GET /api/user/tokens — list tokens
export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const tokens = await db.personalAccessToken.findMany({
    where: { userId: session.user.id },
    select: { id: true, name: true, lastUsedAt: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ tokens })
}

// POST /api/user/tokens — create a token
// Body: { name: string }
// Returns: { token: string (raw — show once), id, name, createdAt }
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const name = body?.name?.trim()
  if (!name) {
    return NextResponse.json({ error: 'Token name is required' }, { status: 400 })
  }
  if (name.length > 64) {
    return NextResponse.json({ error: 'Token name max 64 characters' }, { status: 400 })
  }

  // Limit per user to prevent abuse
  const count = await db.personalAccessToken.count({
    where: { userId: session.user.id },
  })
  if (count >= 20) {
    return NextResponse.json({ error: 'Maximum 20 tokens per account' }, { status: 400 })
  }

  // Generate a cryptographically secure token
  const rawToken = randomBytes(32).toString('hex') // 64 hex chars
  const tokenHash = createHash('sha256').update(rawToken).digest('hex')

  const record = await db.personalAccessToken.create({
    data: {
      userId: session.user.id,
      name,
      tokenHash,
    },
    select: { id: true, name: true, createdAt: true },
  })

  // Return raw token ONCE — it cannot be retrieved again
  return NextResponse.json({ token: rawToken, ...record }, { status: 201 })
}

// DELETE /api/user/tokens — revoke a token
// Body: { id: string }
export async function DELETE(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { id } = body ?? {}
  if (!id) {
    return NextResponse.json({ error: 'Token id is required' }, { status: 400 })
  }

  const token = await db.personalAccessToken.findUnique({
    where: { id },
    select: { userId: true },
  })

  if (!token) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  if (token.userId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await db.personalAccessToken.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
