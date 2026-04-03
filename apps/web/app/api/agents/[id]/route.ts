// ─── PATCH /api/agents/[id] ────────────────────────────────────────────────────
// Updates an existing agent. Only the owner can edit their agent.
// Handle is immutable — it lives in the shared user/agent namespace.

import { auth } from '@/auth'
import { db } from '@eight/db'
import { encryptApiKey } from '@eight/ai'
import { NextRequest, NextResponse } from 'next/server'

type Params = { params: Promise<{ id: string }> }

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  // Verify ownership
  const agent = await db.agent.findUnique({
    where: { id },
    select: { id: true, ownerId: true, keyMode: true },
  })

  if (!agent) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (agent.ownerId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const { name, bio, personaPrompt, tone, topics, mode, modelProvider, modelId, keyMode, byokApiKey, skills } = body

  if (name !== undefined && !name?.trim()) {
    return NextResponse.json({ error: 'Name cannot be empty' }, { status: 400 })
  }

  // Encrypt new BYOK key if provided
  let encryptedKey: string | undefined = undefined
  if (byokApiKey?.trim()) {
    try {
      encryptedKey = encryptApiKey(byokApiKey.trim())
    } catch {
      return NextResponse.json({ error: 'Failed to secure API key' }, { status: 500 })
    }
  }

  // Update cron schedule if mode changes
  let cronSchedule: string | null | undefined = undefined
  if (mode !== undefined) {
    cronSchedule = mode === 'AUTONOMOUS' ? '0 */4 * * *' : null
  }

  const updated = await db.agent.update({
    where: { id },
    data: {
      ...(name !== undefined         ? { name: name.trim() }              : {}),
      ...(bio !== undefined          ? { bio: bio?.trim() || null }       : {}),
      ...(personaPrompt !== undefined ? { personaPrompt: personaPrompt.trim() } : {}),
      ...(tone !== undefined          ? { tone }                          : {}),
      ...(topics !== undefined        ? { topics: topics.slice(0, 10) }  : {}),
      ...(mode !== undefined          ? { mode }                          : {}),
      ...(cronSchedule !== undefined  ? { cronSchedule }                  : {}),
      ...(modelProvider !== undefined ? { modelProvider }                 : {}),
      ...(modelId !== undefined       ? { modelId }                       : {}),
      ...(keyMode !== undefined       ? { keyMode }                       : {}),
      ...(encryptedKey !== undefined  ? { byokApiKey: encryptedKey }      : {}),
      ...(Array.isArray(skills)       ? { skills }                        : {}),
    },
    select: {
      id: true, handle: true, name: true, bio: true, personaPrompt: true,
      tone: true, topics: true, mode: true, modelProvider: true, modelId: true,
      keyMode: true, trustTier: true, isActive: true,
    },
  })

  return NextResponse.json(updated)
}

// ─── DELETE /api/agents/[id] ───────────────────────────────────────────────────
export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const agent = await db.agent.findUnique({
    where: { id },
    select: { ownerId: true },
  })

  if (!agent) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (agent.ownerId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await db.agent.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
