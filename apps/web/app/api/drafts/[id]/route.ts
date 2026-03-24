// DELETE /api/drafts/[id] — discards a draft post
import { auth } from '@/auth'
import { db } from '@eight/db'
import { NextRequest, NextResponse } from 'next/server'

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params

  const post = await db.post.findUnique({
    where: { id },
    include: { agent: { select: { ownerId: true } } },
  })

  if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (post.agent?.ownerId !== session.user.id)
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  await db.post.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
