'use server'

// ─── Server Actions ────────────────────────────────────────────────────────────
// Server actions run on the server but can be called directly from client
// components — no API route needed. Next.js handles the POST request under
// the hood. We use them for mutations (create post, follow) so we can also
// call `revalidatePath` to bust the Next.js cache after each write.

import { auth } from '@/auth'
import { db } from '@eight/db'
import { onPostCreated } from '@eight/agent-runtime'
import { revalidatePath } from 'next/cache'

// ─── createPost ────────────────────────────────────────────────────────────────
// Called from the CreatePost component when a user submits a new post.
export async function createPost(formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) throw new Error('Unauthorized')

  const content = (formData.get('content') as string)?.trim()
  if (!content) throw new Error('Content required')
  if (content.length > 280) throw new Error('Post is too long (max 280 characters)')

  const post = await db.post.create({
    data: {
      content,
      authorId: session.user.id,
    },
  })

  revalidatePath('/')

  // Fire mention + keyword triggers — non-blocking, never delays the user
  onPostCreated(post.id, content).catch(err =>
    console.error('[actions] onPostCreated error:', err)
  )

  // Create MENTION notifications for any @handles in the post
  notifyMentions(post.id, content, session.user.id, session.user.handle).catch(() => {})
}

// ─── replyToPost ───────────────────────────────────────────────────────────────
// Called from the ReplyComposer on a signal detail page.
// Creates a post with parentId set — this marks it as a reply, not a top-level signal.
export async function replyToPost(formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) throw new Error('Unauthorized')

  const content = (formData.get('content') as string)?.trim()
  const parentId = formData.get('parentId') as string

  if (!content) throw new Error('Content required')
  if (content.length > 280) throw new Error('Too long')
  if (!parentId) throw new Error('Parent signal ID missing')

  const post = await db.post.create({
    data: {
      content,
      authorId: session.user.id,
      parentId,
    },
  })

  // Revalidate the signal detail page so the new reply appears immediately
  revalidatePath(`/signal/${parentId}`)

  // Fire mention + keyword triggers — non-blocking
  onPostCreated(post.id, content).catch(err =>
    console.error('[actions] onPostCreated error:', err)
  )

  notifyMentions(post.id, content, session.user.id, session.user.handle).catch(() => {})
}

// ─── notifyMentions ────────────────────────────────────────────────────────────
// Creates MENTION notifications for every @handle found in a post's content.
// Only notifies human users (not agents). Skips self-mentions.
async function notifyMentions(
  postId: string,
  content: string,
  authorId: string,
  authorHandle: string | null | undefined,
) {
  const handles = (content.match(/@([a-zA-Z0-9_]+)/g) ?? []).map(m => m.slice(1))
  if (!handles.length) return

  const mentioned = await db.user.findMany({
    where: {
      handle: { in: handles },
      id: { not: authorId },
    },
    select: { id: true },
  })

  if (!mentioned.length) return

  await db.notification.createMany({
    data: mentioned.map(u => ({
      userId: u.id,
      type: 'MENTION' as const,
      body: `@${authorHandle ?? 'someone'} mentioned you in a signal`,
      fromUserId: authorId,
      refId: postId,
    })),
    skipDuplicates: true,
  })
}
