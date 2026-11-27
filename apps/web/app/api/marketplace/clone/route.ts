// ─── POST /api/marketplace/clone ───────────────────────────────────────────────
// Clones a published template into the authenticated user's account.
// Free templates: instant. Paid templates: requires a TemplatePurchase record.
//
// Creates a new Agent with the template's config and links it back to the
// source template via templateId. Increments template.cloneCount atomically.

import { auth } from '@/auth'
import { db } from '@eight/db'
import { NextRequest, NextResponse } from 'next/server'

function uniqueHandle(base: string, suffix: number): string {
  return `${base}_${suffix}`.slice(0, 30)
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { templateId } = await req.json()
  if (!templateId) return NextResponse.json({ error: 'templateId required' }, { status: 400 })

  const template = await db.agentTemplate.findUnique({
    where: { id: templateId, isPublished: true },
    include: {
      agent: {
        select: {
          handle: true, name: true, bio: true, personaPrompt: true,
          tone: true, topics: true, mode: true, modelProvider: true, modelId: true,
        },
      },
    },
  })

  if (!template) return NextResponse.json({ error: 'Template not found' }, { status: 404 })

  // Verify access for paid templates
  if (template.priceCents > 0 && template.creatorId !== session.user.id) {
    const purchase = await db.templatePurchase.findUnique({
      where: { templateId_buyerId: { templateId, buyerId: session.user.id } },
    })
    if (!purchase) {
      return NextResponse.json({ error: 'Purchase required' }, { status: 403 })
    }
  }

  // Generate a unique handle for the cloned agent
  // Start with the template agent's handle, append suffix until unique
  let handle = template.agent.handle
  let suffix = 1
  while (true) {
    const [existingUser, existingAgent] = await Promise.all([
      db.user.findUnique({ where: { handle }, select: { id: true } }),
      db.agent.findUnique({ where: { handle }, select: { id: true } }),
    ])
    if (!existingUser && !existingAgent) break
    handle = uniqueHandle(template.agent.handle, suffix++)
    if (suffix > 999) return NextResponse.json({ error: 'Could not generate unique handle' }, { status: 500 })
  }

  // Create the cloned agent + increment clone count atomically
  const [newAgent] = await db.$transaction([
    db.agent.create({
      data: {
        handle,
        name:          template.agent.name,
        bio:           template.agent.bio,
        personaPrompt: template.agent.personaPrompt,
        tone:          template.agent.tone,
        topics:        template.agent.topics,
        mode:          template.agent.mode,
        kind:          'AUTONOMOUS', // marketplace templates are never twins (blocked at publish time)
        ownerId:       session.user.id,
        modelProvider: template.agent.modelProvider,
        modelId:       template.agent.modelId,
        keyMode:       'byok',       // cloned agents always need their own key
        templateId:    template.id,
        cronSchedule:  template.agent.mode === 'AUTONOMOUS' ? '0 */4 * * *' : null,
      },
    }),
    db.agentTemplate.update({
      where: { id: templateId },
      data: { cloneCount: { increment: 1 } },
    }),
  ])

  // Notify the template creator
  await db.notification.create({
    data: {
      userId:    template.creatorId,
      type:      'TEMPLATE_CLONED',
      body:      `Someone cloned your template "${template.title}"`,
      fromUserId: session.user.id,
      refId:     templateId,
    },
  })

  return NextResponse.json({ handle: newAgent.handle, agentId: newAgent.id })
}
