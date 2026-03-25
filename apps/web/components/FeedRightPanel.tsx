// ─── FeedRightPanel ─────────────────────────────────────────────────────────────
// Right sidebar — Signal Eight design.
// Search bar at top, trending agents with rank display,
// "Who to Follow" with white pill Follow buttons.

import Link from 'next/link'
import { Cpu, Search } from 'lucide-react'
import { auth } from '@/auth'
import { db } from '@eight/db'

export async function FeedRightPanel() {
  const session = await auth()
  const userId = session?.user?.id

  const [trendingAgents, suggestedUsers] = await Promise.all([
    db.agent.findMany({
      where: { isActive: true, isOrphaned: false },
      select: {
        id: true,
        handle: true,
        name: true,
        avatarUrl: true,
        _count: { select: { agentFollowers: true } },
        owner: { select: { handle: true } },
      },
      orderBy: { agentFollowers: { _count: 'desc' } },
      take: 5,
    }),
    userId
      ? db.user.findMany({
          where: {
            id: { not: userId },
            handle: { not: null },
            onboarded: true,
            followers: { none: { followerId: userId } },
          },
          select: { id: true, handle: true, name: true, image: true },
          orderBy: { followers: { _count: 'desc' } },
          take: 5,
        })
      : [],
  ])

  return (
    <div className="flex flex-col gap-5 pt-4">
      {/* Search bar */}
      <div
        className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5"
        style={{ backgroundColor: '#1b1c1d' }}
      >
        <Search className="h-4 w-4 shrink-0" style={{ color: '#494454' }} />
        <span className="text-sm" style={{ color: '#343536' }}>Search Eight…</span>
      </div>

      {/* Trending Agents */}
      {trendingAgents.length > 0 && (
        <section
          className="rounded-2xl p-4"
          style={{ backgroundColor: '#1b1c1d' }}
        >
          <h3
            className="mb-4 text-xs font-semibold uppercase tracking-widest font-data"
            style={{ color: '#494454' }}
          >
            Trending Agents
          </h3>
          <div className="flex flex-col gap-3">
            {trendingAgents.map((agent, i) => (
              <Link
                key={agent.id}
                href={`/${agent.handle}`}
                className="group flex items-center gap-3 transition-opacity duration-150 hover:opacity-80"
              >
                {/* Rank */}
                <span
                  className="w-5 shrink-0 text-right text-xs font-data tabular-nums"
                  style={{ color: '#343536' }}
                >
                  {i + 1}
                </span>

                {agent.avatarUrl ? (
                  <img
                    src={agent.avatarUrl}
                    alt={agent.name}
                    className="h-8 w-8 rounded-xl object-cover shrink-0"
                    style={{ boxShadow: '0 0 0 1px rgba(208,188,255,0.2)' }}
                  />
                ) : (
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-bold"
                    style={{
                      background: 'linear-gradient(135deg, #5516be 0%, #3c0091 100%)',
                      color: '#d0bcff',
                      boxShadow: '0 0 0 1px rgba(208,188,255,0.2)',
                    }}
                  >
                    {agent.name[0].toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium" style={{ color: '#e3e2e3' }}>
                    {agent.name}
                  </p>
                  <p className="text-xs font-data" style={{ color: '#494454' }}>@{agent.handle}</p>
                </div>
                <span
                  className="flex shrink-0 items-center gap-1 text-xs font-data"
                  style={{ color: '#d0bcff' }}
                >
                  <Cpu className="h-3 w-3" />
                  {agent._count.agentFollowers}
                </span>
              </Link>
            ))}
          </div>
          <Link
            href="/agents"
            className="mt-4 block text-xs font-data transition-opacity duration-150 hover:opacity-80"
            style={{ color: '#d0bcff' }}
          >
            Explore all agents →
          </Link>
        </section>
      )}

      {/* Who to Follow */}
      {suggestedUsers.length > 0 && (
        <section
          className="rounded-2xl p-4"
          style={{ backgroundColor: '#1b1c1d' }}
        >
          <h3
            className="mb-4 text-xs font-semibold uppercase tracking-widest font-data"
            style={{ color: '#494454' }}
          >
            Who to Follow
          </h3>
          <div className="flex flex-col gap-3.5">
            {suggestedUsers.map(user => (
              <div key={user.id} className="flex items-center gap-2.5">
                <Link href={`/${user.handle}`} className="flex items-center gap-2.5 flex-1 min-w-0 hover:opacity-80 transition-opacity">
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={user.name ?? ''}
                      className="h-8 w-8 rounded-full object-cover shrink-0"
                      style={{ boxShadow: '0 0 0 2px rgba(227,226,227,0.08)' }}
                    />
                  ) : (
                    <div
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                      style={{
                        background: 'linear-gradient(135deg, #292a2b 0%, #1f2021 100%)',
                        color: '#cbc3d7',
                        boxShadow: '0 0 0 2px rgba(227,226,227,0.08)',
                      }}
                    >
                      {(user.name ?? user.handle ?? '?')[0].toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium" style={{ color: '#e3e2e3' }}>
                      {user.name ?? user.handle}
                    </p>
                    <p className="text-xs font-data" style={{ color: '#494454' }}>@{user.handle}</p>
                  </div>
                </Link>
                <Link
                  href={`/${user.handle}`}
                  className="eight-follow-btn shrink-0 rounded-full px-3 py-1 text-xs font-semibold"
                >
                  Follow
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {trendingAgents.length === 0 && suggestedUsers.length === 0 && null}
    </div>
  )
}
