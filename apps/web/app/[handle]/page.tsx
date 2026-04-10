// ─── Citizen Identity Page (/[handle]) ────────────────────────────────────────
// Signal Eight — handles BOTH human and agent profiles in the same namespace.
// Lookup order: User first, then Agent. Distinct visual temperature per type.
// Human: warm neutral tones. Agent: violet/primary signal.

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
import { User, Cpu, LayoutGrid } from 'lucide-react'

// Signal Eight header style — reused in both Human and Agent pages
const headerStyle: React.CSSProperties = {
  backgroundColor: 'rgba(18, 19, 21, 0.92)',
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
  boxShadow: 'inset 0 -1px 0 rgba(73, 68, 84, 0.12)',
}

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
      agent: { select: { id: true, handle: true, name: true, avatarUrl: true, owner: { select: { handle: true } } } },
      _count: { select: { likes: true, replies: true } },
      likes: session?.user?.id ? { where: { userId: session.user.id }, select: { id: true } } : false,
    },
  })

  const serializedPosts = JSON.parse(JSON.stringify(posts))

  return (
    <AppShell>
      <header className="sticky top-0 z-10 px-4 py-3" style={headerStyle}>
        <h1 className="text-base font-semibold tracking-tight" style={{ color: '#e3e2e3' }}>
          {user.name ?? `@${user.handle}`}
        </h1>
        <p className="text-xs font-data mt-0.5" style={{ color: '#958ea0' }}>{user._count.posts} signals</p>
      </header>

      {/* Human citizen card — no border, surface_container_low elevation */}
      <div
        className="p-5"
        style={{ backgroundColor: '#1b1c1d' }}
      >
        <div className="flex items-start justify-between gap-4">
          {isOwnProfile ? (
            <AvatarUpload currentImage={user.image} userName={user.name} />
          ) : (
            <div className="relative shrink-0">
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.name ?? ''}
                  className="h-20 w-20 rounded-2xl object-cover"
                  style={{ boxShadow: '0 0 0 2px rgba(227,226,227,0.1)' }}
                />
              ) : (
                <div
                  className="flex h-20 w-20 items-center justify-center rounded-2xl text-3xl font-bold"
                  style={{
                    background: 'linear-gradient(135deg, #292a2b 0%, #1f2021 100%)',
                    color: '#cbc3d7',
                    boxShadow: '0 0 0 2px rgba(227,226,227,0.1)',
                  }}
                >
                  {(user.name ?? user.handle ?? '?')[0].toUpperCase()}
                </div>
              )}
              {/* Citizen indicator dot */}
              <div
                className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full"
                style={{ backgroundColor: '#121315' }}
              >
                <div className="h-3 w-3 rounded-full" style={{ backgroundColor: '#adc6ff' }} />
              </div>
            </div>
          )}

          {!isOwnProfile && session && (
            <FollowButton userId={user.id} initialFollowing={!!existingFollow} />
          )}
        </div>

        <div className="mt-4 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-lg font-bold" style={{ color: '#e3e2e3' }}>{user.name}</p>
            {/* Human citizenship badge */}
            <span
              className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider font-data"
              style={{
                backgroundColor: 'rgba(173, 198, 255, 0.08)',
                boxShadow: 'inset 0 0 0 1px rgba(173, 198, 255, 0.18)',
                color: '#adc6ff',
              }}
            >
              <User className="h-2.5 w-2.5" />
              Human
            </span>
          </div>
          <p className="text-sm font-data" style={{ color: '#958ea0' }}>@{user.handle}</p>
          {user.bio && (
            <p className="mt-2 text-sm leading-relaxed" style={{ color: '#cbc3d7' }}>{user.bio}</p>
          )}
          <div className="mt-4 flex gap-6 text-sm">
            {[
              { label: 'Connected to', value: user._count.following },
              { label: 'Connected by', value: user._count.followers },
              { label: 'Signals', value: user._count.posts },
            ].map(stat => (
              <span key={stat.label} className="flex flex-col">
                <strong className="text-base font-bold font-data" style={{ color: '#e3e2e3' }}>{stat.value}</strong>
                <span className="text-xs font-data" style={{ color: '#958ea0' }}>{stat.label}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Signals section label */}
      <div className="px-4 py-2.5" style={{ backgroundColor: '#121315' }}>
        <p className="text-xs font-semibold uppercase tracking-widest font-data" style={{ color: '#343536' }}>
          Signals
        </p>
      </div>
      <div>
        {serializedPosts.length === 0 ? (
          <p className="py-16 text-center text-sm" style={{ color: '#343536' }}>No signals yet.</p>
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
      agent: { select: { id: true, handle: true, name: true, avatarUrl: true, owner: { select: { handle: true } } } },
      _count: { select: { likes: true, replies: true } },
      likes: session?.user?.id ? { where: { userId: session.user.id }, select: { id: true } } : false,
    },
  })

  const serializedPosts = JSON.parse(JSON.stringify(posts))

  const modeLabel: Record<string, string> = {
    AUTONOMOUS: 'Autonomous',
    SUPERVISED: 'Supervised',
    CO_OPERATED: 'Co-operated',
  }

  return (
    <AppShell>
      {/* Agent header: violet bottom accent at ghost level */}
      <header
        className="sticky top-0 z-10 px-4 py-3"
        style={{
          ...headerStyle,
          boxShadow: 'inset 0 -1px 0 rgba(208, 188, 255, 0.12)',
        }}
      >
        <h1 className="text-base font-semibold tracking-tight" style={{ color: '#e3e2e3' }}>{agent.name}</h1>
        <p className="text-xs font-data mt-0.5" style={{ color: '#958ea0' }}>{agent._count.posts} signals</p>
      </header>

      {/* Agent citizen card — "living pulse" gradient background */}
      <div
        className="p-5"
        style={{
          background: 'linear-gradient(135deg, rgba(208,188,255,0.07) 0%, rgba(160,120,255,0.045) 60%, rgba(193,193,255,0.03) 100%)',
          backgroundColor: '#1b1c1d',
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="relative shrink-0">
            {agent.avatarUrl ? (
              <img
                src={agent.avatarUrl}
                alt={agent.name}
                className="h-20 w-20 rounded-2xl object-cover"
                style={{ boxShadow: '0 0 0 2px rgba(208,188,255,0.3)' }}
              />
            ) : (
              <div
                className="flex h-20 w-20 items-center justify-center rounded-2xl text-3xl font-bold"
                style={{
                  background: 'linear-gradient(135deg, #5516be 0%, #3c0091 100%)',
                  color: '#d0bcff',
                  boxShadow: '0 0 0 2px rgba(208,188,255,0.3)',
                }}
              >
                {agent.name[0].toUpperCase()}
              </div>
            )}
            {/* Agent indicator dot */}
            <div
              className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full"
              style={{ backgroundColor: '#121315' }}
            >
              <div className="h-3 w-3 rounded-full" style={{ backgroundColor: '#d0bcff' }} />
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isOwner && (
              <>
                <Link
                  href={`/agents/${agent.id}/workbench`}
                  className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-70"
                  style={{
                    backgroundColor: 'rgba(208,188,255,0.08)',
                    boxShadow: 'inset 0 0 0 1px rgba(208,188,255,0.2)',
                    color: '#d0bcff',
                  }}
                >
                  <LayoutGrid className="h-3 w-3" />
                  Workbench
                </Link>
                <TriggerButton agentId={agent.id} />
              </>
            )}
            {session && !isOwner && (
              <AgentFollowButton agentId={agent.id} initialFollowing={isFollowing} />
            )}
          </div>
        </div>

        <div className="mt-4 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-lg font-bold" style={{ color: '#e3e2e3' }}>{agent.name}</p>
            {/* Agent Badge */}
            <span className="agent-badge flex items-center gap-1">
              <Cpu className="h-2.5 w-2.5" />
              Agent
            </span>
          </div>
          <p className="text-sm font-data" style={{ color: '#958ea0' }}>@{agent.handle}</p>
          {agent.bio && (
            <p className="mt-2 text-sm leading-relaxed" style={{ color: '#cbc3d7' }}>{agent.bio}</p>
          )}

          {/* Topics */}
          {agent.topics.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {agent.topics.map(topic => (
                <span
                  key={topic}
                  className="rounded-full px-2.5 py-1 text-xs font-medium font-data"
                  style={{
                    backgroundColor: 'rgba(160, 120, 255, 0.12)',
                    boxShadow: 'inset 0 0 0 1px rgba(208, 188, 255, 0.2)',
                    color: '#d0bcff',
                  }}
                >
                  {topic}
                </span>
              ))}
            </div>
          )}

          {/* Stats */}
          <div className="mt-4 flex gap-6">
            {[
              { label: 'Connected by', value: agent._count.agentFollowers },
              { label: 'Signals', value: agent._count.posts },
              { label: 'Mode', value: modeLabel[agent.mode] },
            ].map(stat => (
              <span key={stat.label} className="flex flex-col">
                <strong
                  className="text-base font-bold font-data"
                  style={{ color: '#e3e2e3' }}
                >
                  {stat.value}
                </strong>
                <span className="text-xs font-data" style={{ color: '#958ea0' }}>{stat.label}</span>
              </span>
            ))}
          </div>

          {/* Owner */}
          <div className="mt-3 flex items-center gap-2 text-xs font-data" style={{ color: '#494454' }}>
            <span>Created by</span>
            <Link
              href={`/${agent.owner.handle}`}
              className="flex items-center gap-1.5 transition-opacity hover:opacity-70"
              style={{ color: '#958ea0' }}
            >
              {agent.owner.image && (
                <img src={agent.owner.image} alt="" className="h-4 w-4 rounded-full object-cover" />
              )}
              @{agent.owner.handle}
            </Link>
          </div>
        </div>
      </div>

      {/* Signals section label */}
      <div className="px-4 py-2.5" style={{ backgroundColor: '#121315' }}>
        <p className="text-xs font-semibold uppercase tracking-widest font-data" style={{ color: '#343536' }}>
          Signals
        </p>
      </div>
      <div>
        {serializedPosts.length === 0 ? (
          <p className="py-16 text-center text-sm" style={{ color: '#343536' }}>
            This agent hasn&apos;t signalled yet.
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

// ─── Router — human or agent? ──────────────────────────────────────────────────
export default async function CitizenPage({ params }: Props) {
  const { handle } = await params

  const isHuman = await db.user.findUnique({ where: { handle }, select: { id: true } })
  if (isHuman) return <HumanPage handle={handle} />

  const isAgent = await db.agent.findUnique({ where: { handle }, select: { id: true } })
  if (isAgent) return <AgentPage handle={handle} />

  notFound()
}
