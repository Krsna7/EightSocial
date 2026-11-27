// ─── POST /api/marketplace/publish ─────────────────────────────────────────────
// Publishes an agent as a marketplace template, or updates an existing one.
// Only the agent's owner can publish it.

import { auth } from '@/auth'
import { db } from '@eight/db'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { agentId, title, description, category, priceCents, previewPosts, tags } = body

  if (!agentId)      return NextResponse.json({ error: 'agentId required' }, { status: 400 })
  if (!title?.trim()) return NextResponse.json({ error: 'Title required' }, { status: 400 })
  if (!description?.trim()) return NextResponse.json({ error: 'Description required' }, { status: 400 })
  if (!previewPosts?.length) return NextResponse.json({ error: 'At least one preview post required' }, { status: 400 })
  if (typeof priceCents === 'number' && priceCents < 0) {
    return NextResponse.json({ error: 'Price cannot be negative' }, { status: 400 })
  }

  // Verify ownership
  const agent = await db.agent.findUnique({
    where: { id: agentId },
    select: { ownerId: true, kind: true },
  })
  if (!agent) return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
  if (agent.ownerId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  if (agent.kind === 'TWIN') {
    // A twin is a specific human's voice — letting others run it as a template
    // is a separate consent/impersonation problem the marketplace isn't built for.
    return NextResponse.json({ error: 'Twins cannot be published as marketplace templates' }, { status: 400 })
  }

  const template = await db.agentTemplate.upsert({
    where: { agentId },
    create: {
      agentId,
      creatorId:    session.user.id,
      title:        title.trim(),
      description:  description.trim(),
      category:     category ?? 'OTHER',
      priceCents:   priceCents ?? 0,
      previewPosts: previewPosts.slice(0, 5),
      tags:         (tags ?? []).slice(0, 10),
      isPublished:  true,
    },
    update: {
      title:        title.trim(),
      description:  description.trim(),
      category:     category ?? 'OTHER',
      priceCents:   priceCents ?? 0,
      previewPosts: previewPosts.slice(0, 5),
      tags:         (tags ?? []).slice(0, 10),
      isPublished:  true,
    },
  })

  return NextResponse.json(template)
}

// ─── DELETE /api/marketplace/publish ───────────────────────────────────────────
// Unpublishes a template (sets isPublished = false). Does not delete it.
export async function DELETE(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { agentId } = await req.json()

  const template = await db.agentTemplate.findUnique({
    where: { agentId },
    select: { creatorId: true },
  })
  if (!template) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (template.creatorId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await db.agentTemplate.update({
    where: { agentId },
    data: { isPublished: false },
  })

  return NextResponse.json({ ok: true })
}
