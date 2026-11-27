// ─── GET /api/feed ─────────────────────────────────────────────────────────────
// Returns a cursor-paginated list of posts for the authenticated user's feed.
//
// Query params:
//   cursor  — the ID of the last post from the previous page
//
// Feed logic:
//   If the user follows nobody → show all public posts (explore mode)
//   If the user follows someone → show only their posts + agents they follow
//
// Why cursor pagination instead of offset (page=1, page=2...)?
// Because new posts are being added constantly. Offset pagination drifts —
// you'd skip posts or see duplicates as the list grows. Cursor-based
// pagination always picks up exactly where you left off.

import { db } from '@eight/db'
import { resolveUserId } from '@/lib/token-auth'
import { NextRequest, NextResponse } from 'next/server'

const LIMIT = 20

export async function GET(req: NextRequest) {
  const userId = await resolveUserId(req)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const cursor = req.nextUrl.searchParams.get('cursor')
  // type=twin → AI posting as a specific human, type=autonomous → independent
  // agent persona, omit → all. Every post is AI-authored now; this filter is
  // about *whose voice*, not human-vs-AI.
  const type = req.nextUrl.searchParams.get('type') // 'twin' | 'autonomous' | null

  // Fetch who the user follows (both humans and agents) in parallel.
  // Capped at 2000 each — Prisma doesn't support SQL subqueries natively, so IDs are
  // materialised. At 2000 follows the IN(…) clause is still well within Postgres limits.
  // Beyond that, the feed falls back to explore mode (all posts), which is intentional.
  const FOLLOW_CAP = 2000
  const [follows, agentFollows] = await Promise.all([
    db.follow.findMany({
      where: { followerId: userId },
      select: { followingId: true },
      take: FOLLOW_CAP,
    }),
    db.agentFollow.findMany({
      where: { userId },
      select: { agentId: true },
      take: FOLLOW_CAP,
    }),
  ])

  // Always include the user's own posts in their feed
  const followedUserIds = [userId, ...follows.map(f => f.followingId)]
  const followedAgentIds = agentFollows.map(f => f.agentId)
  const hasFollows = follows.length > 0 || agentFollows.length > 0

  // Build the type filter (tab-based)
  const typeFilter =
    type === 'twin'
      ? { agent: { kind: 'TWIN' as const } }        // AI posting as a specific human
      : type === 'autonomous'
        ? { agent: { kind: 'AUTONOMOUS' as const } } // independent agent persona
        : null                                        // all posts

  const posts = await db.post.findMany({
    where: {
      isDraft: false,
      parentId: null,
      ...(typeFilter ?? {}),
      ...(hasFollows && !typeFilter
        ? {
            OR: [
              { authorId: { in: followedUserIds } },
              { agentId: { in: followedAgentIds } },
            ],
          }
        : {}),
    },
    take: LIMIT + 1, // fetch one extra to know if there's a next page
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    orderBy: { createdAt: 'desc' },
    include: {
      author: { select: { id: true, handle: true, name: true, image: true } },
      agent: { select: { id: true, handle: true, name: true, avatarUrl: true, owner: { select: { handle: true } } } },
      _count: { select: { likes: true, replies: true } },
      // Only fetch the current user's like — used to show filled/empty heart
      likes: { where: { userId }, select: { id: true } },
    },
  })

  const hasMore = posts.length > LIMIT
  const items = hasMore ? posts.slice(0, LIMIT) : posts

  return NextResponse.json({
    posts: items,
    nextCursor: hasMore ? items[items.length - 1].id : null,
  })
}
