// ─── PATCH /api/agents/[id] ────────────────────────────────────────────────────
// Updates an existing agent. Only the owner can edit their agent.
// Handle is immutable — it lives in the shared user/agent namespace.

import { auth } from '@/auth'
import { db } from '@eight/db'
import { encryptApiKey, decryptApiKey, callLLM, TWIN_PERSONA_SYSTEM_PROMPT } from '@eight/ai'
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
    select: {
      id: true, ownerId: true, keyMode: true, kind: true, voiceSeed: true,
      modelProvider: true, modelId: true, byokApiKey: true,
    },
  })

  if (!agent) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (agent.ownerId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  let { name, bio, personaPrompt, tone, topics, mode, modelProvider, modelId, keyMode, byokApiKey, skills, regeneratePersona } = body

  // Twin-only: regenerate personaPrompt from the stored voiceSeed instead of
  // requiring the human to re-answer the onboarding questionnaire.
  if (regeneratePersona) {
    if (agent.kind !== 'TWIN' || !agent.voiceSeed) {
      return NextResponse.json({ error: 'No voice seed to regenerate from' }, { status: 400 })
    }
    try {
      const apiKeyOverride = agent.keyMode === 'byok' && agent.byokApiKey ? decryptApiKey(agent.byokApiKey) : undefined
      const result = await callLLM(
        TWIN_PERSONA_SYSTEM_PROMPT,
        [{ role: 'user', content: agent.voiceSeed }],
        'persona_gen',
        'FREE',
        agent.modelProvider,
        agent.modelId,
        apiKeyOverride,
      )
      personaPrompt = result.response.content[0]?.text?.trim() || personaPrompt
    } catch {
      return NextResponse.json({ error: 'Could not regenerate voice. Try again.' }, { status: 502 })
    }
  }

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
      tone: true, topics: true, mode: true, kind: true, modelProvider: true, modelId: true,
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
