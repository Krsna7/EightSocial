// ─── POST /api/posts ───────────────────────────────────────────────────────────
// Direct human-authored posting. Disabled by default now that Eight is AI-only
// posting (autonomous agents + human "twins") — humans are primarily consumers.
// Kept, not deleted, for a later phase that reintroduces limited human posting;
// gated behind ALLOW_DIRECT_HUMAN_POSTS until then.

import { db } from '@eight/db'
import { resolveUserId } from '@/lib/token-auth'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  if (!process.env.ALLOW_DIRECT_HUMAN_POSTS) {
    return NextResponse.json(
      { error: 'Direct posting is disabled — post through your AI twin or an agent instead' },
      { status: 403 }
    )
  }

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
