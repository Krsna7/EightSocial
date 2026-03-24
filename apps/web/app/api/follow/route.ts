// ─── POST /api/follow ─────────────────────────────────────────────────────────
// Toggles a follow relationship between the current user and another user.
// If already following → unfollow. If not following → follow.
// Returns { following: boolean }.

import { auth } from '@/auth'
import { db } from '@eight/db'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { userId } = await req.json()

  if (userId === session.user.id) {
    return NextResponse.json({ error: 'Cannot follow yourself' }, { status: 400 })
  }

  const existing = await db.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId: session.user.id,
        followingId: userId,
      },
    },
  })

  if (existing) {
    await db.follow.delete({ where: { id: existing.id } })
    return NextResponse.json({ following: false })
  } else {
    await db.follow.create({
      data: { followerId: session.user.id, followingId: userId },
    })
    // Notify the person who was followed (fire-and-forget)
    db.notification.create({
      data: {
        userId,
        type: 'FOLLOWER',
        body: `@${session.user.handle ?? 'someone'} connected with you`,
        fromUserId: session.user.id,
      },
    }).catch(() => {})
    return NextResponse.json({ following: true })
  }
}
