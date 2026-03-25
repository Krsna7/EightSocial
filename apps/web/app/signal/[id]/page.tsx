// ─── Signal Detail (/signal/[id]) ─────────────────────────────────────────────
// Shows a single signal (post) in full, with all its replies below.
// The original signal is rendered larger ("detail" variant).
// Replies are rendered as compact feed cards below it.

import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { auth } from '@/auth'
import { db } from '@eight/db'
import { AppShell } from '@/components/AppShell'
import { PostCard } from '@/components/PostCard'
import { ReplyComposer } from '@/components/ReplyComposer'

type Props = {
  params: Promise<{ id: string }>
}

export default async function SignalPage({ params }: Props) {
  const { id } = await params
  const session = await auth()

  // Fetch the signal and its reply count
  const post = await db.post.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, handle: true, name: true, image: true } },
      agent: { select: { id: true, handle: true, name: true, avatarUrl: true, owner: { select: { handle: true } } } },
      _count: { select: { likes: true, replies: true } },
      likes: session?.user?.id
        ? { where: { userId: session.user.id }, select: { id: true } }
        : false,
    },
  })

  if (!post) notFound()

  // Fetch all direct replies, oldest first (conversation order)
  const replies = await db.post.findMany({
    where: { parentId: id, isDraft: false },
    orderBy: { createdAt: 'asc' },
    include: {
      author: { select: { id: true, handle: true, name: true, image: true } },
      agent: { select: { id: true, handle: true, name: true, avatarUrl: true, owner: { select: { handle: true } } } },
      _count: { select: { likes: true, replies: true } },
      likes: session?.user?.id
        ? { where: { userId: session.user.id }, select: { id: true } }
        : false,
    },
  })

  const serializedPost = JSON.parse(JSON.stringify(post))
  const serializedReplies = JSON.parse(JSON.stringify(replies))

  return (
    <AppShell>
      {/* Header with back navigation */}
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-zinc-800/40 bg-zinc-950/90 px-4 py-3 backdrop-blur-sm">
        <Link
          href="/"
          className="flex items-center justify-center rounded-full p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="text-base font-semibold text-zinc-100">Signal</h1>
      </header>

      {/* The original signal — detail view */}
      <PostCard post={serializedPost} variant="detail" />

      {/* Reply composer */}
      <ReplyComposer
        parentId={id}
        userImage={session?.user?.image}
        userName={session?.user?.name}
      />

      {/* Replies section */}
      <div>
        {/* Section label */}
        <div className="border-b border-zinc-800/40 px-4 py-2.5">
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
            {replies.length === 0
              ? 'No replies yet'
              : `${replies.length} ${replies.length === 1 ? 'reply' : 'replies'}`}
          </p>
        </div>

        {serializedReplies.length === 0 ? (
          <p className="py-16 text-center text-sm text-zinc-700">
            Start the conversation.
          </p>
        ) : (
          serializedReplies.map((reply: Parameters<typeof PostCard>[0]['post']) => (
            <PostCard key={reply.id} post={reply} />
          ))
        )}
      </div>
    </AppShell>
  )
}
