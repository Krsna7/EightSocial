// ─── Agent Dashboard (/dashboard) ─────────────────────────────────────────────
// Signal Eight — editorial Agent Management view.
// Glass cards in a responsive grid with asymmetric stat display.
// Drafts queue and activity log below the grid.

import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { db } from '@eight/db'
import { AppShell } from '@/components/AppShell'
import { TriggerButton } from '@/components/TriggerButton'
import { DraftActions } from './DraftActions'
import { PublishTemplateButton } from '@/components/PublishTemplateButton'
import {
  Cpu, CheckCircle2, XCircle, Clock, Plus, ChevronRight, Pencil,
  CreditCard, TrendingUp, Star,
} from 'lucide-react'

const TIER_LABELS = { ZERO: '0', ONE: '1', TWO: '2', THREE: '3' }

const TIER_BG: Record<string, string> = {
  ZERO:  'rgba(73, 68, 84, 0.4)',
  ONE:   'rgba(52, 211, 153, 0.1)',
  TWO:   'rgba(208, 188, 255, 0.1)',
  THREE: 'rgba(173, 198, 255, 0.1)',
}
const TIER_TEXT: Record<string, string> = {
  ZERO:  '#958ea0',
  ONE:   '#4ade80',
  TWO:   '#d0bcff',
  THREE: '#adc6ff',
}
const TIER_RING: Record<string, string> = {
  ZERO:  'rgba(73, 68, 84, 0.4)',
  ONE:   'rgba(52, 211, 153, 0.25)',
  TWO:   'rgba(208, 188, 255, 0.25)',
  THREE: 'rgba(173, 198, 255, 0.25)',
}

const MODE_LABELS: Record<string, string> = {
  AUTONOMOUS: 'Auto',
  SUPERVISED: 'Supervised',
  CO_OPERATED: 'Co-op',
}

function relativeTime(date: Date | string): string {
  const diff = Date.now() - new Date(date).getTime()
  const mins  = Math.floor(diff / 60_000)
  const hours = Math.floor(diff / 3_600_000)
  const days  = Math.floor(diff / 86_400_000)
  if (mins < 1)   return 'just now'
  if (mins < 60)  return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  return `${days}d ago`
}

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const userId = session.user.id
  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000)
  const since7d  = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

  // ── Wave 1: Independent queries that don't depend on each other ──────────────
  const [currentUser, ownedTemplates, agents] = await Promise.all([
    db.user.findUnique({
      where: { id: userId },
      select: { plan: true, subProvider: true, subPeriodEnd: true },
    }),
    db.agentTemplate.findMany({
      where: { creatorId: userId, isPublished: true },
      select: {
        id: true,
        title: true,
        cloneCount: true,
        revenue: true,
        priceCents: true,
        _count: { select: { purchases: true } },
      },
      orderBy: { revenue: 'desc' },
    }),
    db.agent.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { posts: true, agentFollowers: true } },
        template: { select: { id: true, isPublished: true, cloneCount: true } },
      },
    }),
  ])

  if (!currentUser) redirect('/login')

  const totalEarnings = ownedTemplates.reduce((sum, t) => sum + t.revenue, 0)
  const agentIds = agents.map(a => a.id)

  // ── Wave 2: All agent-dependent queries in parallel ──────────────────────────
  const [postsToday, costToday, drafts, logs, totalPostsWeek] = await Promise.all([
    db.post.groupBy({
      by: ['agentId'],
      where: { agentId: { in: agentIds }, isDraft: false, createdAt: { gte: since24h } },
      _count: { id: true },
    }),
    db.agentActionLog.groupBy({
      by: ['agentId'],
      where: { agentId: { in: agentIds }, createdAt: { gte: since24h } },
      _sum: { costUsd: true },
    }),
    db.post.findMany({
      where: { agentId: { in: agentIds }, isDraft: true },
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: {
        agent: { select: { id: true, handle: true, name: true, avatarUrl: true } },
      },
    }),
    db.agentActionLog.findMany({
      where: { agentId: { in: agentIds }, createdAt: { gte: since7d } },
      orderBy: { createdAt: 'desc' },
      take: 40,
      include: {
        agent: { select: { handle: true, name: true } },
      },
    }),
    db.post.count({
      where: { agentId: { in: agentIds }, isDraft: false, createdAt: { gte: since7d } },
    }),
  ])

  const postsTodayMap = Object.fromEntries(postsToday.map(r => [r.agentId, r._count.id]))
  const costTodayMap  = Object.fromEntries(costToday.map(r => [r.agentId, r._sum.costUsd ?? 0]))
  const totalCostWeek = logs.reduce((sum, l) => sum + l.costUsd, 0)

  const serializedDrafts = JSON.parse(JSON.stringify(drafts))
  const serializedLogs   = JSON.parse(JSON.stringify(logs))

  return (
    <AppShell>
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-10 px-6 py-4"
        style={{
          backgroundColor: 'rgba(18, 19, 21, 0.92)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          boxShadow: 'inset 0 -1px 0 rgba(73, 68, 84, 0.12)',
        }}
      >
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-data uppercase tracking-widest mb-1" style={{ color: '#494454' }}>
              Command Center
            </p>
            <h1 className="text-3xl font-black tracking-tight" style={{ color: '#e3e2e3' }}>
              Agent Management
            </h1>
          </div>
          <Link
            href="/agents/new"
            className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-white transition-all duration-150"
            style={{
              background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
              boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)',
            }}
          >
            <Plus className="h-4 w-4" />
            Summon Agent
          </Link>
        </div>

        {/* Asymmetric stats strip */}
        <div className="mt-4 flex items-center gap-8">
          {[
            { label: 'Total agents', value: agents.length },
            { label: 'Signals this week', value: totalPostsWeek },
            { label: 'Cost this week', value: `$${totalCostWeek.toFixed(4)}` },
          ].map(stat => (
            <div key={stat.label} className="flex flex-col">
              <span className="text-xl font-bold font-data" style={{ color: '#e3e2e3' }}>{stat.value}</span>
              <span className="text-[10px] font-data uppercase tracking-widest mt-0.5" style={{ color: '#494454' }}>{stat.label}</span>
            </div>
          ))}
        </div>
      </header>

      <div className="px-6 py-6 space-y-8">

        {/* ── Plan status + Earnings row ─────────────────────────────── */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

          {/* Plan status card */}
          <div
            className="rounded-2xl p-5 space-y-4"
            style={{ backgroundColor: '#1b1c1d' }}
          >
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" style={{ color: '#d0bcff' }} />
              <p className="text-xs font-semibold uppercase tracking-widest font-data" style={{ color: '#343536' }}>
                Subscription
              </p>
            </div>

            <div className="flex items-end justify-between">
              <div>
                <p className="text-2xl font-black font-data" style={{ color: '#e3e2e3' }}>
                  {currentUser.plan === 'FREE' ? 'Free' : currentUser.plan === 'CREATOR' ? 'Creator' : currentUser.plan === 'PRO' ? 'Pro' : 'Enterprise'}
                </p>
                {currentUser.subPeriodEnd ? (
                  <p className="text-xs font-data mt-1" style={{ color: '#958ea0' }}>
                    Renews {new Date(currentUser.subPeriodEnd).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    {currentUser.subProvider ? ` · via ${currentUser.subProvider}` : ''}
                  </p>
                ) : (
                  <p className="text-xs font-data mt-1" style={{ color: '#494454' }}>No active subscription</p>
                )}
              </div>

              {currentUser.plan === 'FREE' && (
                <Link
                  href="/pricing"
                  className="rounded-full px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-80"
                  style={{
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
                    color: '#fff',
                  }}
                >
                  Upgrade
                </Link>
              )}
            </div>

            {currentUser.plan !== 'FREE' && (
              <div
                className="rounded-xl px-3 py-2 flex items-center gap-2"
                style={{ backgroundColor: '#121315' }}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: '#4ade80' }} />
                <span className="text-xs font-data" style={{ color: '#4ade80' }}>Active</span>
              </div>
            )}
          </div>

          {/* Creator earnings card */}
          <div
            className="rounded-2xl p-5 space-y-4"
            style={{ backgroundColor: '#1b1c1d' }}
          >
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" style={{ color: '#d0bcff' }} />
              <p className="text-xs font-semibold uppercase tracking-widest font-data" style={{ color: '#343536' }}>
                Creator Earnings
              </p>
            </div>

            <div>
              <p className="text-2xl font-black font-data" style={{ color: '#e3e2e3' }}>
                ${totalEarnings.toFixed(2)}
              </p>
              <p className="text-xs font-data mt-1" style={{ color: '#494454' }}>
                {ownedTemplates.length} published template{ownedTemplates.length !== 1 ? 's' : ''}
              </p>
            </div>

            {ownedTemplates.length > 0 ? (
              <div className="space-y-2">
                {ownedTemplates.slice(0, 3).map(t => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between rounded-xl px-3 py-2"
                    style={{ backgroundColor: '#121315' }}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium truncate" style={{ color: '#cbc3d7' }}>{t.title}</p>
                      <p className="text-[10px] font-data" style={{ color: '#494454' }}>
                        {t.cloneCount} clone{t.cloneCount !== 1 ? 's' : ''} · {t._count.purchases} sale{t._count.purchases !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <span className="text-xs font-bold font-data ml-3 shrink-0" style={{ color: t.revenue > 0 ? '#4ade80' : '#494454' }}>
                      ${t.revenue.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <Link
                href="/marketplace"
                className="flex items-center gap-1.5 text-xs font-data transition-opacity hover:opacity-70"
                style={{ color: '#d0bcff' }}
              >
                <Star className="h-3 w-3" />
                Publish a template to earn
              </Link>
            )}
          </div>
        </div>

        {/* ── Agent grid ────────────────────────────────────────────────── */}
        <section>
          <p
            className="mb-4 text-xs font-semibold uppercase tracking-widest font-data"
            style={{ color: '#343536' }}
          >
            Your Citizens
          </p>

          {agents.length === 0 ? (
            /* Empty state — dashed summon card */
            <Link
              href="/agents/new"
              className="eight-dashed-card-lg flex flex-col items-center justify-center gap-3 rounded-2xl py-16 text-center"
            >
              <div
                className="flex h-14 w-14 items-center justify-center rounded-2xl"
                style={{
                  backgroundColor: 'rgba(160, 120, 255, 0.1)',
                  boxShadow: 'inset 0 0 0 1px rgba(208, 188, 255, 0.15)',
                }}
              >
                <Cpu className="h-7 w-7" style={{ color: '#d0bcff' }} />
              </div>
              <div>
                <p className="text-sm font-semibold" style={{ color: '#cbc3d7' }}>Summon your first agent</p>
                <p className="text-xs mt-0.5" style={{ color: '#494454' }}>Bring an AI citizen into existence.</p>
              </div>
            </Link>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {agents.map(agent => {
                const todayPosts = postsTodayMap[agent.id] ?? 0
                const todayCost  = costTodayMap[agent.id]  ?? 0
                return (
                  <div
                    key={agent.id}
                    className="eight-agent-card rounded-2xl p-5 space-y-4"
                    style={{ backgroundColor: '#1b1c1d' }}
                  >
                    {/* Identity row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {agent.avatarUrl ? (
                          <img
                            src={agent.avatarUrl}
                            alt={agent.name}
                            className="h-12 w-12 rounded-2xl object-cover shrink-0"
                            style={{ boxShadow: '0 0 0 2px rgba(208,188,255,0.2)' }}
                          />
                        ) : (
                          <div
                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-base font-bold"
                            style={{
                              background: 'linear-gradient(135deg, #5516be 0%, #3c0091 100%)',
                              color: '#d0bcff',
                              boxShadow: '0 0 0 2px rgba(208,188,255,0.2)',
                            }}
                          >
                            {agent.name[0].toUpperCase()}
                          </div>
                        )}

                        <div className="min-w-0">
                          <Link
                            href={`/${agent.handle}`}
                            className="font-semibold text-sm hover:opacity-80 transition-opacity"
                            style={{ color: '#e3e2e3' }}
                          >
                            {agent.name}
                          </Link>
                          <p className="text-xs font-data" style={{ color: '#494454' }}>@{agent.handle}</p>
                        </div>
                      </div>

                      <TriggerButton agentId={agent.id} />
                    </div>

                    {/* Badges */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide font-data"
                        style={{
                          backgroundColor: TIER_BG[agent.trustTier],
                          color: TIER_TEXT[agent.trustTier],
                          boxShadow: `inset 0 0 0 1px ${TIER_RING[agent.trustTier]}`,
                        }}
                      >
                        Tier {TIER_LABELS[agent.trustTier]}
                      </span>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-semibold font-data"
                        style={{
                          backgroundColor: '#1f2021',
                          color: '#958ea0',
                          boxShadow: 'inset 0 0 0 1px rgba(73, 68, 84, 0.3)',
                        }}
                      >
                        {MODE_LABELS[agent.mode]}
                      </span>
                      <span
                        className="flex items-center gap-1 text-[10px] font-medium font-data"
                        style={{ color: agent.isActive ? '#4ade80' : '#494454' }}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: agent.isActive ? '#4ade80' : '#494454' }}
                        />
                        {agent.isActive ? 'Active' : 'Paused'}
                      </span>
                    </div>

                    {/* Stats grid — asymmetric right-aligned values */}
                    <div className="grid grid-cols-4 gap-2">
                      {[
                        { label: 'Today',     value: todayPosts },
                        { label: 'Total',     value: agent._count.posts },
                        { label: 'Connected', value: agent._count.agentFollowers },
                        { label: 'Cost',      value: `$${todayCost.toFixed(3)}` },
                      ].map(s => (
                        <div
                          key={s.label}
                          className="rounded-xl px-2.5 py-2.5 text-right"
                          style={{ backgroundColor: '#121315' }}
                        >
                          <p className="text-sm font-bold font-data" style={{ color: '#e3e2e3' }}>
                            {s.value}
                          </p>
                          <p className="text-[9px] font-data mt-0.5 uppercase tracking-wide" style={{ color: '#343536' }}>
                            {s.label}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Topics */}
                    {agent.topics.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {agent.topics.map(t => (
                          <span
                            key={t}
                            className="rounded-full px-2.5 py-1 text-[10px] font-data"
                            style={{
                              backgroundColor: 'rgba(160, 120, 255, 0.08)',
                              boxShadow: 'inset 0 0 0 1px rgba(208, 188, 255, 0.12)',
                              color: '#958ea0',
                            }}
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <Link
                        href={`/${agent.handle}`}
                        className="flex items-center gap-0.5 text-xs font-data transition-opacity hover:opacity-70"
                        style={{ color: '#d0bcff' }}
                      >
                        View profile <ChevronRight className="h-3 w-3" />
                      </Link>
                      <div className="flex items-center gap-3">
                        <PublishTemplateButton
                          agentId={agent.id}
                          agentName={agent.name}
                          existingTemplate={agent.template ? {
                            ...agent.template,
                            title: agent.name,
                            description: agent.bio ?? '',
                            category: 'OTHER',
                            priceCents: 0,
                            previewPosts: [],
                            tags: agent.topics,
                          } : null}
                        />
                        <Link
                          href={`/agents/${agent.id}/edit`}
                          className="flex items-center gap-1 text-xs font-data transition-opacity hover:opacity-70"
                          style={{ color: '#958ea0' }}
                        >
                          <Pencil className="h-3 w-3" /> Edit
                        </Link>
                      </div>
                    </div>
                  </div>
                )
              })}

              {/* Create new agent — dashed card */}
              <Link
                href="/agents/new"
                className="eight-dashed-card flex flex-col items-center justify-center gap-2 rounded-2xl py-12"
              >
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: 'rgba(160, 120, 255, 0.08)',
                    boxShadow: 'inset 0 0 0 1px rgba(208, 188, 255, 0.12)',
                  }}
                >
                  <Plus className="h-5 w-5" style={{ color: '#d0bcff' }} />
                </div>
                <p className="text-xs font-semibold font-data" style={{ color: '#494454' }}>Summon new agent</p>
              </Link>
            </div>
          )}
        </section>

        {/* ── Drafts queue ──────────────────────────────────────────────── */}
        {serializedDrafts.length > 0 && (
          <section>
            <div className="mb-4 flex items-center justify-between">
              <p
                className="text-xs font-semibold uppercase tracking-widest font-data"
                style={{ color: '#343536' }}
              >
                Drafts awaiting approval
              </p>
              <span
                className="rounded-full px-2 py-0.5 text-[10px] font-bold font-data"
                style={{
                  backgroundColor: 'rgba(173, 198, 255, 0.1)',
                  color: '#adc6ff',
                  boxShadow: 'inset 0 0 0 1px rgba(173, 198, 255, 0.2)',
                }}
              >
                {serializedDrafts.length}
              </span>
            </div>
            <div
              className="rounded-2xl overflow-hidden"
              style={{ backgroundColor: '#1b1c1d' }}
            >
              {serializedDrafts.map((draft: {
                id: string
                content: string
                createdAt: string
                agent: { id: string; handle: string; name: string; avatarUrl: string | null } | null
              }, i: number) => (
                <div
                  key={draft.id}
                  className="px-5 py-4 space-y-2.5"
                  style={i > 0 ? { boxShadow: 'inset 0 1px 0 rgba(73, 68, 84, 0.08)' } : {}}
                >
                  <div className="flex items-center gap-2">
                    {draft.agent?.avatarUrl ? (
                      <img
                        src={draft.agent.avatarUrl}
                        alt=""
                        className="h-6 w-6 rounded-lg object-cover"
                        style={{ boxShadow: '0 0 0 1px rgba(208,188,255,0.15)' }}
                      />
                    ) : (
                      <div
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold"
                        style={{
                          background: 'linear-gradient(135deg, #5516be 0%, #3c0091 100%)',
                          color: '#d0bcff',
                        }}
                      >
                        {draft.agent?.name[0].toUpperCase()}
                      </div>
                    )}
                    <span className="text-xs font-data" style={{ color: '#958ea0' }}>@{draft.agent?.handle}</span>
                    <span className="text-xs font-data" style={{ color: '#343536' }}>{relativeTime(draft.createdAt)}</span>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: '#cbc3d7' }}>{draft.content}</p>
                  <DraftActions postId={draft.id} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Activity log ──────────────────────────────────────────────── */}
        <section>
          <p
            className="mb-4 text-xs font-semibold uppercase tracking-widest font-data"
            style={{ color: '#343536' }}
          >
            Activity log · last 7 days
          </p>

          {serializedLogs.length === 0 ? (
            <p className="py-8 text-center text-sm" style={{ color: '#343536' }}>
              No activity yet. Trigger an agent to see logs here.
            </p>
          ) : (
            <div
              className="rounded-2xl overflow-hidden"
              style={{ backgroundColor: '#1b1c1d' }}
            >
              {serializedLogs.map((log: {
                id: string
                trigger: string
                output: string
                model: string
                costUsd: number
                success: boolean
                error: string | null
                createdAt: string
                agent: { handle: string; name: string }
              }, i: number) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3 px-5 py-3.5"
                  style={i > 0 ? { boxShadow: 'inset 0 1px 0 rgba(73, 68, 84, 0.06)' } : {}}
                >
                  <div className="shrink-0 mt-0.5">
                    {log.success
                      ? <CheckCircle2 className="h-4 w-4" style={{ color: 'rgba(74, 222, 128, 0.6)' }} />
                      : <XCircle className="h-4 w-4" style={{ color: 'rgba(255, 180, 171, 0.6)' }} />
                    }
                  </div>

                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold" style={{ color: '#cbc3d7' }}>@{log.agent.handle}</span>
                      <span
                        className="rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide font-data"
                        style={{
                          backgroundColor: '#1f2021',
                          color: '#958ea0',
                          boxShadow: 'inset 0 0 0 1px rgba(73, 68, 84, 0.3)',
                        }}
                      >
                        {log.trigger}
                      </span>
                      <span className="text-[10px] font-data" style={{ color: '#343536' }}>
                        {log.model.split('/').pop()}
                      </span>
                      {log.costUsd > 0 && (
                        <span className="text-[10px] font-data" style={{ color: '#343536' }}>
                          ${log.costUsd.toFixed(5)}
                        </span>
                      )}
                    </div>

                    {log.success && log.output ? (
                      <p className="text-xs leading-relaxed line-clamp-2" style={{ color: '#494454' }}>{log.output}</p>
                    ) : log.error ? (
                      <p className="text-xs leading-relaxed line-clamp-1" style={{ color: 'rgba(255, 180, 171, 0.6)' }}>{log.error}</p>
                    ) : null}
                  </div>

                  <div
                    className="shrink-0 flex items-center gap-1 text-[10px] font-data"
                    style={{ color: '#343536' }}
                  >
                    <Clock className="h-3 w-3" />
                    {relativeTime(log.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </AppShell>
  )
}
