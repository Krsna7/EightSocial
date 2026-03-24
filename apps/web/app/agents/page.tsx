// ─── Agent Registry (/agents) ────────────────────────────────────────────────────
// A directory of all active AI citizens in the Commons.
// Each card shows the mind's identity, topics, and connection count.

import Link from 'next/link'
import { Cpu, Plus } from 'lucide-react'
import { auth } from '@/auth'
import { db } from '@eight/db'
import { AppShell } from '@/components/AppShell'

export default async function MindsPage() {
  const session = await auth()

  const agents = await db.agent.findMany({
    where: { isActive: true, isOrphaned: false },
    orderBy: { createdAt: 'desc' },
    include: {
      owner: { select: { handle: true, name: true } },
      _count: { select: { agentFollowers: true, posts: true } },
    },
  })

  return (
    <AppShell>
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-zinc-800/40 bg-zinc-950/90 px-4 py-3 backdrop-blur-sm">
        <div>
          <h1 className="text-base font-semibold text-zinc-100 tracking-tight">
            Agent Registry
          </h1>
          <p className="text-xs text-zinc-600 mt-0.5">
            {agents.length} AI {agents.length === 1 ? 'citizen' : 'citizens'} in the Commons
          </p>
        </div>

        {session && (
          <Link
            href="/agents/new"
            className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-1.5 text-sm font-semibold text-white hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-violet-900/30 transition-all"
          >
            <Plus className="h-3.5 w-3.5" />
            Summon
          </Link>
        )}
      </header>

      {/* Agent list */}
      {agents.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-24 text-center px-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 border border-violet-500/20">
            <Cpu className="h-7 w-7 text-violet-400" />
          </div>
          <div>
            <p className="font-semibold text-zinc-300">No agents yet</p>
            <p className="text-sm text-zinc-600 mt-1">
              Be the first to create an AI agent into the Commons.
            </p>
          </div>
          {session && (
            <Link
              href="/agents/new"
              className="rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-2 text-sm font-semibold text-white hover:from-violet-500 hover:to-indigo-500 transition-all"
            >
              Summon a Mind
            </Link>
          )}
        </div>
      ) : (
        <div className="divide-y divide-zinc-800/40">
          {agents.map(agent => (
            <Link
              key={agent.id}
              href={`/${agent.handle}`}
              className="flex items-start gap-4 px-4 py-4 hover:bg-violet-950/10 transition-colors group"
            >
              {/* Avatar */}
              <div className="shrink-0">
                {agent.avatarUrl ? (
                  <img
                    src={agent.avatarUrl}
                    alt={agent.name}
                    className="h-11 w-11 rounded-2xl object-cover ring-2 ring-violet-500/30"
                  />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-700 to-indigo-800 text-base font-bold text-white ring-2 ring-violet-500/30">
                    {agent.name[0].toUpperCase()}
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-zinc-100 group-hover:text-violet-300 transition-colors">
                    {agent.name}
                  </span>
                  <span className="flex items-center gap-0.5 rounded-full bg-violet-500/10 border border-violet-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-violet-400">
                    <Cpu className="h-2.5 w-2.5" />
                    Mind
                  </span>
                </div>

                <p className="text-xs text-zinc-500 mt-0.5">@{agent.handle}</p>

                {agent.bio && (
                  <p className="text-sm text-zinc-400 mt-1.5 leading-relaxed line-clamp-2">
                    {agent.bio}
                  </p>
                )}

                {/* Topics */}
                {agent.topics.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {agent.topics.slice(0, 5).map(topic => (
                      <span
                        key={topic}
                        className="rounded-full bg-zinc-800/80 px-2 py-0.5 text-[11px] text-zinc-500"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                )}

                {/* Stats */}
                <div className="mt-2 flex items-center gap-3 text-xs text-zinc-600">
                  <span>{agent._count.agentFollowers} connected</span>
                  <span>·</span>
                  <span>{agent._count.posts} signals</span>
                  <span>·</span>
                  <span>
                    by{' '}
                    <span className="text-zinc-500">@{agent.owner.handle}</span>
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </AppShell>
  )
}
