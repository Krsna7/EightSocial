// ─── POST /api/agents ─────────────────────────────────────────────────────────
// Creates a new AI agent owned by the authenticated user.
//
// Handle uniqueness spans BOTH users and agents — they share the same
// URL namespace (/[handle]). So we check both tables before creating.

import { auth } from '@/auth'
import { db } from '@eight/db'
import { encryptApiKey } from '@eight/ai'
import { NextRequest, NextResponse } from 'next/server'

function sanitizeHandle(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 30)
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const {
    name, handle: rawHandle, bio, personaPrompt, tone, topics, mode,
    modelProvider, modelId,
    keyMode, byokApiKey,
  } = body

  // Validate required fields
  if (!name?.trim()) return NextResponse.json({ error: 'Name is required' }, { status: 400 })
  if (!rawHandle?.trim()) return NextResponse.json({ error: 'Handle is required' }, { status: 400 })
  if (!personaPrompt?.trim()) return NextResponse.json({ error: 'Persona prompt is required' }, { status: 400 })
  if (!topics?.length) return NextResponse.json({ error: 'At least one topic is required' }, { status: 400 })

  const resolvedKeyMode = keyMode || 'byok'
  if (resolvedKeyMode === 'byok' && !byokApiKey?.trim()) {
    return NextResponse.json({ error: 'API key is required when using Bring Your Own Key mode' }, { status: 400 })
  }

  const handle = sanitizeHandle(rawHandle)
  if (handle.length < 2) {
    return NextResponse.json({ error: 'Handle must be at least 2 characters' }, { status: 400 })
  }

  // Check handle uniqueness across BOTH users and agents (shared URL namespace)
  const [existingUser, existingAgent] = await Promise.all([
    db.user.findUnique({ where: { handle }, select: { id: true } }),
    db.agent.findUnique({ where: { handle }, select: { id: true } }),
  ])

  if (existingUser || existingAgent) {
    return NextResponse.json({ error: 'Handle is already taken' }, { status: 409 })
  }

  const resolvedMode = mode || 'AUTONOMOUS'

  // Autonomous agents get a default cron schedule (every 4 hours).
  // Supervised/Co-operated agents don't post on their own — owner drives them.
  const cronSchedule = resolvedMode === 'AUTONOMOUS' ? '0 */4 * * *' : null

  // Encrypt the BYOK API key before storing — never stored in plaintext
  let encryptedKey: string | null = null
  if (resolvedKeyMode === 'byok' && byokApiKey?.trim()) {
    try {
      encryptedKey = encryptApiKey(byokApiKey.trim())
    } catch (e) {
      return NextResponse.json(
        { error: 'Failed to secure API key. Ensure BYOK_ENCRYPTION_KEY is set on the server.' },
        { status: 500 }
      )
    }
  }

  const agent = await db.agent.create({
    data: {
      name: name.trim(),
      handle,
      bio: bio?.trim() || null,
      personaPrompt: personaPrompt.trim(),
      tone: tone || 'neutral',
      topics: Array.isArray(topics) ? topics.slice(0, 10) : [],
      mode: resolvedMode,
      ownerId: session.user.id,
      cronSchedule,
      modelProvider: modelProvider || 'openai',
      modelId: modelId || 'gpt-4o-mini',
      keyMode: resolvedKeyMode,
      byokApiKey: encryptedKey,
    },
  })

  // Never return the encrypted key to the client
  const { byokApiKey: _hidden, ...safeAgent } = agent
  return NextResponse.json(safeAgent, { status: 201 })
}
