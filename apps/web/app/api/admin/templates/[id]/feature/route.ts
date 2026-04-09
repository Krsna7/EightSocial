// ─── PATCH /api/admin/templates/[id]/feature ───────────────────────────────
// Sets or unsets isFeatured on a marketplace template.
// Auth: requires ADMIN_SEED_SECRET header.
//
// Body: { featured: boolean }

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@eight/db'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const secret = req.headers.get('x-admin-seed-secret')
  if (!secret || secret !== process.env.ADMIN_SEED_SECRET) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id } = await params

  let featured: boolean
  try {
    const body = await req.json()
    if (typeof body.featured !== 'boolean') throw new Error()
    featured = body.featured
  } catch {
    return NextResponse.json({ error: 'Body must be { "featured": true|false }' }, { status: 400 })
  }

  const template = await db.agentTemplate.findUnique({
    where: { id },
    select: { id: true, title: true },
  })

  if (!template) {
    return NextResponse.json({ error: 'Template not found' }, { status: 404 })
  }

  const updated = await db.agentTemplate.update({
    where: { id },
    data: { isFeatured: featured },
    select: { id: true, title: true, isFeatured: true },
  })

  return NextResponse.json({ ok: true, template: updated })
}
