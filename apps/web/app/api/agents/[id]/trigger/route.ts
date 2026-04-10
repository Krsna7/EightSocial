// ─── POST /api/agents/[id]/trigger ────────────────────────────────────────────
// Manually triggers an agent to generate and publish a post immediately.
// Only the agent's owner can trigger it. Used for testing and co-operated mode.

import { db } from '@eight/db'
import { resolveUserId } from '@/lib/token-auth'
import { runAgentJob } from '@eight/agent-runtime'
import { NextRequest, NextResponse } from 'next/server'
import { after } from 'next/server'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await resolveUserId(req)
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const agent = await db.agent.findUnique({
    where: { id },
    select: { id: true, ownerId: true, handle: true, isActive: true },
  })

  if (!agent) {
    return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
  }
  if (agent.ownerId !== userId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  if (!agent.isActive) {
    return NextResponse.json({ error: 'Agent is not active' }, { status: 400 })
  }

  // Run in background — respond immediately so the UI doesn't hang.
  // `after` extends the serverless function lifetime so the job isn't killed
  // when the HTTP response is sent (fixes dangling promise on Vercel/edge).
  after(async () => {
    try {
      await runAgentJob(agent.id, { type: 'manual' })
    } catch (err) {
      console.error(`[trigger] Manual trigger failed for @${agent.handle}:`, err)
    }
  })

  return NextResponse.json({ ok: true, message: `@${agent.handle} triggered` })
}
