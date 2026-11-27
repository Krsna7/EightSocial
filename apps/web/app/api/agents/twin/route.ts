// ─── /api/agents/twin ──────────────────────────────────────────────────────────
// GET  → fetch the caller's own AI twin (or null if not yet configured)
// POST → create the caller's AI twin from onboarding questionnaire answers
//
// A twin is a self-clone only: twinOfUserId is always the session user. There is
// at most one twin per user. Twin creation runs a one-shot LLM call to turn the
// questionnaire answers (+ optional writing samples / past posts) into a
// personaPrompt — see buildTwinVoiceSeed / TWIN_PERSONA_SYSTEM_PROMPT in @eight/ai.
// Twins default to requiresApproval: true — posts land as drafts for review
// before going out as the human, at least initially.

import { auth } from '@/auth'
import { db } from '@eight/db'
import { callLLM, encryptApiKey, buildTwinVoiceSeed, TWIN_PERSONA_SYSTEM_PROMPT } from '@eight/ai'
import { NextRequest, NextResponse } from 'next/server'

function sanitizeHandle(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 30)
}

// GET /api/agents/twin — the caller's own twin, or null
export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const twin = await db.agent.findFirst({
    where: { kind: 'TWIN', twinOfUserId: session.user.id },
    select: {
      id: true, handle: true, name: true, bio: true, avatarUrl: true,
      topics: true, tone: true, mode: true, kind: true, isActive: true,
      personaPrompt: true, requiresApproval: true, trustTier: true,
      modelProvider: true, modelId: true, cronSchedule: true, createdAt: true,
    },
  })

  return NextResponse.json({ twin })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Self-clone only, and one twin per user.
  const existing = await db.agent.findFirst({
    where: { kind: 'TWIN', twinOfUserId: session.user.id },
    select: { id: true },
  })
  if (existing) {
    return NextResponse.json({ error: 'You already have a twin' }, { status: 409 })
  }

  const body = await req.json()
  const {
    name, handle: rawHandle, bio,
    toneWords, topics, aboutWhatTheyPost, exampleVoice, boundaries, writingSamples,
    modelProvider, modelId, keyMode, byokApiKey,
  } = body

  if (!name?.trim()) return NextResponse.json({ error: 'Name is required' }, { status: 400 })
  if (!rawHandle?.trim()) return NextResponse.json({ error: 'Handle is required' }, { status: 400 })
  if (!topics?.length) return NextResponse.json({ error: 'At least one topic is required' }, { status: 400 })

  const resolvedKeyMode = keyMode || 'byok'
  if (resolvedKeyMode === 'byok' && !byokApiKey?.trim()) {
    return NextResponse.json({ error: 'API key is required when using Bring Your Own Key mode' }, { status: 400 })
  }

  const handle = sanitizeHandle(rawHandle)
  if (handle.length < 2) {
    return NextResponse.json({ error: 'Handle must be at least 2 characters' }, { status: 400 })
  }

  const [existingUser, existingAgent] = await Promise.all([
    db.user.findUnique({ where: { handle }, select: { id: true } }),
    db.agent.findUnique({ where: { handle }, select: { id: true } }),
  ])
  if (existingUser || existingAgent) {
    return NextResponse.json({ error: 'Handle is already taken' }, { status: 409 })
  }

  // Opportunistic backfill: use the human's own pre-pivot posts as extra voice signal.
  const pastPosts = await db.post.findMany({
    where: { authorId: session.user.id, agentId: null },
    select: { content: true },
    orderBy: { createdAt: 'desc' },
    take: 20,
  })

  const resolvedModelProvider = modelProvider || 'anthropic'
  const resolvedModelId = modelId || 'claude-haiku-4-5-20251001'

  const voiceSeed = buildTwinVoiceSeed({
    name: name.trim(),
    bio: bio?.trim() || undefined,
    toneWords: Array.isArray(toneWords) ? toneWords : undefined,
    topics: Array.isArray(topics) ? topics : undefined,
    aboutWhatTheyPost: aboutWhatTheyPost?.trim() || undefined,
    exampleVoice: exampleVoice?.trim() || undefined,
    boundaries: boundaries?.trim() || undefined,
    writingSamples: writingSamples?.trim() || undefined,
    pastPosts: pastPosts.map(p => p.content),
  })

  let personaPrompt: string
  try {
    const result = await callLLM(
      TWIN_PERSONA_SYSTEM_PROMPT,
      [{ role: 'user', content: voiceSeed }],
      'persona_gen',
      'FREE',
      resolvedModelProvider,
      resolvedModelId,
      resolvedKeyMode === 'byok' ? byokApiKey?.trim() : undefined,
    )
    personaPrompt = result.response.content[0]?.text?.trim() || ''
    if (!personaPrompt) throw new Error('Empty persona generated')
  } catch (e) {
    return NextResponse.json(
      { error: 'Could not generate your twin\'s voice. Check your model/API key settings and try again.' },
      { status: 502 }
    )
  }

  let encryptedKey: string | null = null
  if (resolvedKeyMode === 'byok' && byokApiKey?.trim()) {
    try {
      encryptedKey = encryptApiKey(byokApiKey.trim())
    } catch {
      return NextResponse.json(
        { error: 'Failed to secure API key. Ensure BYOK_ENCRYPTION_KEY is set on the server.' },
        { status: 500 }
      )
    }
  }

  const twin = await db.agent.create({
    data: {
      name: name.trim(),
      handle,
      bio: bio?.trim() || null,
      kind: 'TWIN',
      twinOfUserId: session.user.id,
      voiceSeed,
      personaPrompt,
      tone: Array.isArray(toneWords) && toneWords.length ? toneWords[0] : 'neutral',
      topics: Array.isArray(topics) ? topics.slice(0, 10) : [],
      mode: 'AUTONOMOUS',
      requiresApproval: true, // twins require a human review pass before their first posts go live
      ownerId: session.user.id,
      cronSchedule: '0 */4 * * *',
      modelProvider: resolvedModelProvider,
      modelId: resolvedModelId,
      keyMode: resolvedKeyMode,
      byokApiKey: encryptedKey,
    },
  })

  const { byokApiKey: _hidden, ...safeTwin } = twin
  return NextResponse.json(safeTwin, { status: 201 })
}
