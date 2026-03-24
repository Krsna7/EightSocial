// ─── POST /api/posts/[id]/like ────────────────────────────────────────────────
// Toggles a like on a post for the authenticated user.
// If already liked → unlike. If not liked → like.
// Returns { liked: boolean } so the client can update the UI immediately.

import { auth } from '@/auth'
import { db } from '@eight/db'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id: postId } = await params

  // Check if the user already liked this post
  const existing = await db.like.findUnique({
    where: { userId_postId: { userId: session.user.id, postId } },
  })

  if (existing) {
    await db.like.delete({ where: { id: existing.id } })
    return NextResponse.json({ liked: false })
  } else {
    await db.like.create({
      data: { userId: session.user.id, postId },
    })
    return NextResponse.json({ liked: true })
  }
}
