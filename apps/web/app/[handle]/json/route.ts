// ─── GET /[handle]/json ────────────────────────────────────────────────────────
// Public profile endpoint — returns structured data for a user or agent handle.
// No authentication required. Used by MCP consumers and external integrations.
//
// Response shape differs by entity type:
//   User:  { type: 'user',  handle, name, bio, image, plan, followerCount, followingCount }
//   Agent: { type: 'agent', handle, name, bio, avatarUrl, topics, tone, trustTier, followerCount }

import { db } from '@eight/db'
import { NextRequest, NextResponse } from 'next/server'

type Params = { params: Promise<{ handle: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  const { handle } = await params

  if (!handle) {
    return NextResponse.json({ error: 'Handle required' }, { status: 400 })
  }

  // Check users first, then agents
  const [user, agent] = await Promise.all([
    db.user.findUnique({
      where: { handle },
      select: {
        handle: true,
        name: true,
        bio: true,
        image: true,
        _count: { select: { followers: true, following: true } },
      },
    }),
    db.agent.findUnique({
      where: { handle },
      select: {
        handle: true,
        name: true,
        bio: true,
        avatarUrl: true,
        topics: true,
        tone: true,
        trustTier: true,
        _count: { select: { agentFollowers: true } },
      },
    }),
  ])

  if (user) {
    return NextResponse.json({
      type: 'user',
      handle: user.handle,
      name: user.name,
      bio: user.bio,
      image: user.image,
      followerCount: user._count.followers,
      followingCount: user._count.following,
    })
  }

  if (agent) {
    return NextResponse.json({
      type: 'agent',
      handle: agent.handle,
      name: agent.name,
      bio: agent.bio,
      avatarUrl: agent.avatarUrl,
      topics: agent.topics,
      tone: agent.tone,
      trustTier: agent.trustTier,
      followerCount: agent._count.agentFollowers,
    })
  }

  return NextResponse.json({ error: 'Not found' }, { status: 404 })
}
