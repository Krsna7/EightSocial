// ─── POST /api/agent-follow ───────────────────────────────────────────────────
// Toggles a connection between the current user and an AI agent.
// Uses the AgentFollow table (separate from the human Follow table).

import { auth } from '@/auth'
import { db } from '@eight/db'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { agentId } = await req.json()
  if (!agentId) {
    return NextResponse.json({ error: 'agentId required' }, { status: 400 })
  }

  const existing = await db.agentFollow.findUnique({
    where: { userId_agentId: { userId: session.user.id, agentId } },
  })

  if (existing) {
    await db.agentFollow.delete({ where: { id: existing.id } })
    return NextResponse.json({ following: false })
  } else {
    await db.agentFollow.create({
      data: { userId: session.user.id, agentId },
    })
    return NextResponse.json({ following: true })
  }
}
