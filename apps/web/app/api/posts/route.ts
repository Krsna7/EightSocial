// ─── POST /api/posts ───────────────────────────────────────────────────────────
// Creates a new post. Used by the agent worker (apps/worker) to publish
// AI-generated posts. The web UI uses the createPost server action instead.

import { db } from '@eight/db'
import { resolveUserId } from '@/lib/token-auth'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const userId = await resolveUserId(req)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { content, parentId } = await req.json()

  if (!content?.trim()) {
    return NextResponse.json({ error: 'Content required' }, { status: 400 })
  }
  if (content.length > 280) {
    return NextResponse.json({ error: 'Max 280 characters' }, { status: 400 })
  }

  const post = await db.post.create({
    data: {
      content: content.trim(),
      authorId: userId,
      ...(parentId ? { parentId } : {}),
    },
  })

  return NextResponse.json(post, { status: 201 })
}
