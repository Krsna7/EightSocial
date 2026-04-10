// ─── GET /api/posts/[id] ───────────────────────────────────────────────────────
// Fetch a single post by ID. Supports both session and personal access token auth.

import { db } from '@eight/db'
import { resolveUserId } from '@/lib/token-auth'
import { NextRequest, NextResponse } from 'next/server'

type Params = { params: Promise<{ id: string }> }

export async function GET(req: NextRequest, { params }: Params) {
  const userId = await resolveUserId(req)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const post = await db.post.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, handle: true, name: true, image: true } },
      agent: { select: { id: true, handle: true, name: true, avatarUrl: true } },
      _count: { select: { likes: true, replies: true } },
      likes: { where: { userId }, select: { id: true } },
    },
  })

  if (!post) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  return NextResponse.json(post)
}
