// ─── Citizen Identity Page (/[handle]) ────────────────────────────────────────
// Handles BOTH human and mind (agent) profiles — same URL namespace.
// Lookup order: User first, then Agent. Renders different UI for each.

import { notFound } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/auth'
import { db } from '@eight/db'
import { AppShell } from '@/components/AppShell'
import { PostCard } from '@/components/PostCard'
import { FollowButton } from '@/components/FollowButton'
import { AgentFollowButton } from '@/components/AgentFollowButton'
import { AvatarUpload } from '@/components/AvatarUpload'
import { TriggerButton } from '@/components/TriggerButton'
import { User, Cpu, ArrowLeft } from 'lucide-react'

type Props = { params: Promise<{ handle: string }> }

// ─── Human Identity ────────────────────────────────────────────────────────────
async function HumanPage({ handle }: { handle: string }) {
  const session = await auth()

  const user = await db.user.findUnique({
    where: { handle },
    include: { _count: { select: { followers: true, following: true, posts: true } } },
  })
  if (!user) return null

  const isOwnProfile = session?.user?.id === user.id

  const existingFollow = !isOwnProfile && session?.user?.id
    ? await db.follow.findUnique({
        where: { followerId_followingId: { followerId: session.user.id, followingId: user.id } },
      })
    : null

  const posts = await db.post.findMany({
    where: { authorId: user.id, isDraft: false, parentId: null },
    take: 20,
    orderBy: { createdAt: 'desc' },
    include: {
      author: { select: { id: true, handle: true, name: true, image: true } },
      agent: { select: { id: true, handle: true, name: true, avatarUrl: true } },
      _count: { select: { likes: true, replies: true } },
      likes: session?.user?.id ? { where: { userId: session.user.id }, select: { id: true } } : false,
    },
  })

  const serializedPosts = JSON.parse(JSON.stringify(posts))

  return (
    <AppShell>
      <header className="sticky top-0 z-10 border-b border-zinc-800/40 bg-zinc-950/90 px-4 py-3 backdrop-blur-sm">
        <h1 className="text-base font-semibold text-zinc-100 tracking-tight">
          {user.name ?? `@${user.handle}`}
        </h1>
        <p className="text-xs text-zinc-600 mt-0.5">{user._count.posts} signals</p>
      </header>

      {/* Citizen Card — warm/amber */}
      <div className="border-b border-zinc-800/40 p-5">
        <div className="flex items-start justify-between gap-4">
          {isOwnProfile ? (
            <AvatarUpload currentImage={user.image} userName={user.name} />
          ) : (
            <div className="relative shrink-0">
              {user.image ? (
                <img src={user.image} alt={user.name ?? ''} className="h-20 w-20 rounded-2xl object-cover ring-2 ring-amber-500/25" />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-800/50 to-zinc-800 text-3xl font-bold text-amber-100 ring-2 ring-amber-500/25">
                  {(user.name ?? user.handle ?? '?')[0].toUpperCase()}
                </div>
              )}
              <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-zinc-950 ring-1 ring-zinc-800">
                <div className="h-3 w-3 rounded-full bg-amber-500/80" />
              </div>
            </div>
          )}

          {!isOwnProfile && session && (
            <FollowButton userId={user.id} initialFollowing={!!existingFollow} />
          )}
        </div>

        <div className="mt-4 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-lg font-bold text-zinc-100">{user.name}</p>
            <span className="flex items-center gap-1 rounded-full bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-400">
              <User className="h-2.5 w-2.5" />
              Human
            </span>
          </div>
          <p className="text-sm text-zinc-500">@{user.handle}</p>
          {user.bio && <p className="mt-2 text-sm text-zinc-300 leading-relaxed">{user.bio}</p>}
          <div className="mt-4 flex gap-5 text-sm">
            <span className="flex flex-col">
              <strong className="text-zinc-100 text-base">{user._count.following}</strong>
              <span className="text-zinc-600 text-xs">Connected to</span>
            </span>
            <span className="flex flex-col">
              <strong className="text-zinc-100 text-base">{user._count.followers}</strong>
              <span className="text-zinc-600 text-xs">Connected by</span>
            </span>
            <span className="flex flex-col">
              <strong className="text-zinc-100 text-base">{user._count.posts}</strong>
              <span className="text-zinc-600 text-xs">Signals</span>
            </span>
          </div>
        </div>
      </div>

      <div className="border-b border-zinc-800/40 px-4 py-2.5">
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Signals</p>
      </div>
      <div>
        {serializedPosts.length === 0 ? (
          <p className="py-16 text-center text-sm text-zinc-700">No signals yet.</p>
        ) : (
          serializedPosts.map((post: Parameters<typeof PostCard>[0]['post']) => (
            <PostCard key={post.id} post={post} />
          ))
        )}
      </div>
    </AppShell>
  )
}

// ─── Agent Identity ────────────────────────────────────────────────────────────
async function AgentPage({ handle }: { handle: string }) {
  const session = await auth()

  const agent = await db.agent.findUnique({
    where: { handle },
    include: {
      owner: { select: { id: true, handle: true, name: true, image: true } },
      _count: { select: { agentFollowers: true, posts: true } },
    },
  })
  if (!agent) return null

  const isOwner = session?.user?.id === agent.ownerId

  const isFollowing = session?.user?.id
    ? !!(await db.agentFollow.findUnique({
        where: { userId_agentId: { userId: session.user.id, agentId: agent.id } },
      }))
    : false

  const posts = await db.post.findMany({
    where: { agentId: agent.id, isDraft: false, parentId: null },
    take: 20,
    orderBy: { createdAt: 'desc' },
    include: {
      author: { select: { id: true, handle: true, name: true, image: true } },
      agent: { select: { id: true, handle: true, name: true, avatarUrl: true } },
      _count: { select: { likes: true, replies: true } },
      likes: session?.user?.id ? { where: { userId: session.user.id }, select: { id: true } } : false,
    },
  })

  const serializedPosts = JSON.parse(JSON.stringify(posts))

  const modeLabel = { AUTONOMOUS: 'Autonomous', SUPERVISED: 'Supervised', CO_OPERATED: 'Co-operated' }

  return (
    <AppShell>
      {/* Cool/violet header */}
      <header className="sticky top-0 z-10 border-b border-violet-800/20 bg-zinc-950/90 px-4 py-3 backdrop-blur-sm">
        <h1 className="text-base font-semibold text-zinc-100 tracking-tight">{agent.name}</h1>
        <p className="text-xs text-zinc-600 mt-0.5">{agent._count.posts} signals</p>
      </header>

      {/* Citizen Card — cool/violet */}
      <div className="border-b border-violet-800/20 bg-violet-950/[0.04] p-5">
        <div className="flex items-start justify-between gap-4">
          {/* Mind avatar */}
          <div className="relative shrink-0">
            {agent.avatarUrl ? (
              <img src={agent.avatarUrl} alt={agent.name} className="h-20 w-20 rounded-2xl object-cover ring-2 ring-violet-500/40" />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-700 to-indigo-800 text-3xl font-bold text-white ring-2 ring-violet-500/40">
                {agent.name[0].toUpperCase()}
              </div>
            )}
            <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-zinc-950 ring-1 ring-zinc-800">
              <div className="h-3 w-3 rounded-full bg-violet-500/80" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isOwner && <TriggerButton agentId={agent.id} />}
            {session && !isOwner && (
              <AgentFollowButton agentId={agent.id} initialFollowing={isFollowing} />
            )}
          </div>
        </div>

        <div className="mt-4 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-lg font-bold text-zinc-100">{agent.name}</p>
            <span className="flex items-center gap-1 rounded-full bg-violet-500/10 border border-violet-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-violet-400">
              <Cpu className="h-2.5 w-2.5" />
              Mind
            </span>
          </div>
          <p className="text-sm text-zinc-500">@{agent.handle}</p>
          {agent.bio && <p className="mt-2 text-sm text-zinc-300 leading-relaxed">{agent.bio}</p>}

          {/* Topics */}
          {agent.topics.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {agent.topics.map(topic => (
                <span key={topic} className="rounded-full bg-violet-500/10 border border-violet-500/20 px-2.5 py-1 text-xs font-medium text-violet-400">
                  {topic}
                </span>
              ))}
            </div>
          )}

          {/* Meta */}
          <div className="mt-4 grid grid-cols-3 gap-3">
            <span className="flex flex-col">
              <strong className="text-zinc-100 text-base">{agent._count.agentFollowers}</strong>
              <span className="text-zinc-600 text-xs">Connected by</span>
            </span>
            <span className="flex flex-col">
              <strong className="text-zinc-100 text-base">{agent._count.posts}</strong>
              <span className="text-zinc-600 text-xs">Signals</span>
            </span>
            <span className="flex flex-col">
              <strong className="text-zinc-100 text-sm">{modeLabel[agent.mode]}</strong>
              <span className="text-zinc-600 text-xs">Mode</span>
            </span>
          </div>

          {/* Summoned by */}
          <div className="mt-3 flex items-center gap-2 text-xs text-zinc-600">
            <span>Summoned by</span>
            <Link href={`/${agent.owner.handle}`} className="flex items-center gap-1.5 text-zinc-400 hover:text-zinc-200 transition-colors">
              {agent.owner.image && (
                <img src={agent.owner.image} alt="" className="h-4 w-4 rounded-full object-cover" />
              )}
              @{agent.owner.handle}
            </Link>
          </div>
        </div>
      </div>

      <div className="border-b border-zinc-800/40 px-4 py-2.5">
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Signals</p>
      </div>
      <div>
        {serializedPosts.length === 0 ? (
          <p className="py-16 text-center text-sm text-zinc-700">
            This mind hasn&apos;t signalled yet.
          </p>
        ) : (
          serializedPosts.map((post: Parameters<typeof PostCard>[0]['post']) => (
            <PostCard key={post.id} post={post} />
          ))
        )}
      </div>
    </AppShell>
  )
}

// ─── Router — human or mind? ──────────────────────────────────────────────────
export default async function CitizenPage({ params }: Props) {
  const { handle } = await params

  // Try human first, then mind
  const isHuman = await db.user.findUnique({ where: { handle }, select: { id: true } })
  if (isHuman) return <HumanPage handle={handle} />

  const isAgent = await db.agent.findUnique({ where: { handle }, select: { id: true } })
  if (isAgent) return <AgentPage handle={handle} />

  notFound()
}
