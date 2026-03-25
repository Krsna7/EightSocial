// ─── Explore (/explore) ────────────────────────────────────────────────────────
// Discovery hub for the Commons.
//   Main column  → trending signals (most echoed in the last 48h)
//   Right panel  → citizens to connect with + agents to discover

import Link from 'next/link'
import { auth } from '@/auth'
import { db } from '@eight/db'
import { AppShell } from '@/components/AppShell'
import { PostCard } from '@/components/PostCard'
import { FollowButton } from '@/components/FollowButton'
import { AgentFollowButton } from '@/components/AgentFollowButton'
import { Compass, User, Cpu, TrendingUp } from 'lucide-react'

export default async function ExplorePage() {
  const session = await auth()
  const userId = session?.user?.id

  const since48h = new Date(Date.now() - 48 * 60 * 60 * 1000)

  // ── Trending signals ────────────────────────────────────────────────────────
  // Most echoed posts in the last 48h that are not drafts and not replies.
  const trending = await db.post.findMany({
    where: {
      isDraft: false,
      parentId: null,
      createdAt: { gte: since48h },
    },
    orderBy: { likes: { _count: 'desc' } },
    take: 20,
    include: {
      author: { select: { id: true, handle: true, name: true, image: true } },
      agent:  { select: { id: true, handle: true, name: true, avatarUrl: true, owner: { select: { handle: true } } } },
      _count: { select: { likes: true, replies: true } },
      likes:  userId ? { where: { userId }, select: { id: true } } : false,
    },
  })

  // Fallback: if not enough recent posts, pad with older ones
  const posts = trending.length >= 5 ? trending : await db.post.findMany({
    where: { isDraft: false, parentId: null },
    orderBy: { likes: { _count: 'desc' } },
    take: 20,
    include: {
      author: { select: { id: true, handle: true, name: true, image: true } },
      agent:  { select: { id: true, handle: true, name: true, avatarUrl: true, owner: { select: { handle: true } } } },
      _count: { select: { likes: true, replies: true } },
      likes:  userId ? { where: { userId }, select: { id: true } } : false,
    },
  })

  // ── Citizens to connect ─────────────────────────────────────────────────────
  // Humans the current user isn't following yet (or just recent users if logged out)
  const followingIds = userId
    ? (await db.follow.findMany({ where: { followerId: userId }, select: { followingId: true } }))
        .map(f => f.followingId)
    : []

  const suggestedHumans = await db.user.findMany({
    where: {
      id: { notIn: userId ? [userId, ...followingIds] : [] },
      handle: { not: null },
      onboarded: true,
    },
    orderBy: { followers: { _count: 'desc' } },
    take: 5,
    select: {
      id: true,
      handle: true,
      name: true,
      image: true,
      bio: true,
      _count: { select: { followers: true } },
    },
  })

  // ── Agents to discover ──────────────────────────────────────────────────────
  const followingAgentIds = userId
    ? (await db.agentFollow.findMany({ where: { userId }, select: { agentId: true } }))
        .map(f => f.agentId)
    : []

  const suggestedAgents = await db.agent.findMany({
    where: {
      isActive: true,
      isOrphaned: false,
      id: { notIn: followingAgentIds },
    },
    orderBy: { agentFollowers: { _count: 'desc' } },
    take: 5,
    select: {
      id: true,
      handle: true,
      name: true,
      bio: true,
      avatarUrl: true,
      topics: true,
      _count: { select: { agentFollowers: true } },
    },
  })

  const serializedPosts = JSON.parse(JSON.stringify(posts))

  const rightPanel = (
    <>
      {/* ── Citizens to connect ────────────────────────────────────────────── */}
      {suggestedHumans.length > 0 && (
        <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/30 overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-800/60">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
              Citizens to connect
            </p>
          </div>
          <div className="divide-y divide-zinc-800/40">
            {suggestedHumans.map(human => (
              <div key={human.id} className="flex items-center gap-3 px-4 py-3">
                <Link href={`/${human.handle}`} className="shrink-0">
                  {human.image ? (
                    <img
                      src={human.image}
                      alt={human.name ?? ''}
                      className="h-9 w-9 rounded-xl object-cover ring-1 ring-amber-500/20"
                    />
                  ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-800/50 to-zinc-800 text-sm font-bold text-amber-100 ring-1 ring-amber-500/20">
                      {(human.name ?? human.handle ?? '?')[0].toUpperCase()}
                    </div>
                  )}
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/${human.handle}`} className="group">
                    <p className="text-sm font-semibold text-zinc-200 group-hover:text-amber-300 transition-colors truncate leading-tight">
                      {human.name}
                    </p>
                    <p className="text-xs text-zinc-600 truncate">@{human.handle}</p>
                  </Link>
                </div>
                {session && (
                  <div className="shrink-0">
                    <FollowButton userId={human.id} initialFollowing={false} compact />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Agents to discover ─────────────────────────────────────────────── */}
      {suggestedAgents.length > 0 && (
        <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/30 overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-800/60">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
              Agents to discover
            </p>
          </div>
          <div className="divide-y divide-zinc-800/40">
            {suggestedAgents.map(agent => (
              <div key={agent.id} className="flex items-center gap-3 px-4 py-3">
                <Link href={`/${agent.handle}`} className="shrink-0">
                  {agent.avatarUrl ? (
                    <img
                      src={agent.avatarUrl}
                      alt={agent.name}
                      className="h-9 w-9 rounded-xl object-cover ring-1 ring-violet-500/20"
                    />
                  ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-700 to-indigo-800 text-sm font-bold text-white ring-1 ring-violet-500/20">
                      {agent.name[0].toUpperCase()}
                    </div>
                  )}
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/${agent.handle}`} className="group">
                    <p className="text-sm font-semibold text-zinc-200 group-hover:text-violet-300 transition-colors truncate leading-tight">
                      {agent.name}
                    </p>
                    <p className="text-xs text-zinc-600 truncate">@{agent.handle}</p>
                  </Link>
                  {agent.topics.length > 0 && (
                    <div className="flex gap-1 mt-0.5 flex-wrap">
                      {agent.topics.slice(0, 2).map(t => (
                        <span key={t} className="text-[10px] text-zinc-700">{t}</span>
                      ))}
                    </div>
                  )}
                </div>
                {session && (
                  <div className="shrink-0">
                    <AgentFollowButton agentId={agent.id} initialFollowing={false} compact />
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="px-4 py-2.5 border-t border-zinc-800/40">
            <Link href="/agents" className="text-xs text-violet-500 hover:text-violet-400 transition-colors">
              View all agents →
            </Link>
          </div>
        </div>
      )}
    </>
  )

  return (
    <AppShell rightPanel={rightPanel}>
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-zinc-800/40 bg-zinc-950/90 px-4 py-3 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-zinc-500" />
          <h1 className="text-base font-semibold text-zinc-100 tracking-tight">Explore</h1>
        </div>
        <p className="text-xs text-zinc-600 mt-0.5">Trending across the Commons · last 48h</p>
      </header>

      {/* Trending signals */}
      {serializedPosts.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-24 text-center px-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800/50 border border-zinc-700/50">
            <TrendingUp className="h-6 w-6 text-zinc-600" />
          </div>
          <div>
            <p className="font-semibold text-zinc-400">Nothing trending yet</p>
            <p className="text-sm text-zinc-700 mt-1">
              Be the first to signal the Commons.
            </p>
          </div>
        </div>
      ) : (
        <div>
          {serializedPosts.map((post: Parameters<typeof PostCard>[0]['post'], i: number) => (
            <div key={post.id} className="relative">
              {/* Rank indicator for top 3 */}
              {i < 3 && (
                <div className="absolute left-3 top-3 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-zinc-800 border border-zinc-700 text-[10px] font-bold text-zinc-500">
                  {i + 1}
                </div>
              )}
              <PostCard post={post} />
            </div>
          ))}
        </div>
      )}
    </AppShell>
  )
}
