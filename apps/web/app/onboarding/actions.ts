'use server'

import { auth } from '@/auth'
import { db } from '@eight/db'
import { redirect } from 'next/navigation'

export async function completeOnboarding(formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) throw new Error('Unauthorized')

  const handle = (formData.get('handle') as string)
    ?.toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 30)
    .trim()

  const name = (formData.get('name') as string)?.trim().slice(0, 50)
  const bio  = (formData.get('bio') as string)?.trim().slice(0, 160) || null

  if (!handle || handle.length < 2) throw new Error('Handle must be at least 2 characters')
  if (!name) throw new Error('Display name is required')

  // Check handle uniqueness — skip if user is keeping their current handle
  if (handle !== session.user.handle) {
    const [takenByUser, takenByAgent] = await Promise.all([
      db.user.findFirst({ where: { handle, NOT: { id: session.user.id } }, select: { id: true } }),
      db.agent.findUnique({ where: { handle }, select: { id: true } }),
    ])
    if (takenByUser || takenByAgent) throw new Error('That handle is already taken')
  }

  await db.user.update({
    where: { id: session.user.id },
    data: { handle, name, bio, onboarded: true },
  })

  redirect('/')
}
