// ─── Template Detail (/marketplace/[id]) ───────────────────────────────────────
// Shows full template info, sample posts, creator, and clone/buy button.

import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Download, Star, Lock } from 'lucide-react'
import { auth } from '@/auth'
import { db } from '@eight/db'
import { AppShell } from '@/components/AppShell'
import { CloneButton } from '@/components/CloneButton'

type Props = { params: Promise<{ id: string }> }

export default async function TemplateDetailPage({ params }: Props) {
  const { id } = await params
  const session = await auth()
  const userId = session?.user?.id

  const template = await db.agentTemplate.findUnique({
    where: { id, isPublished: true },
    include: {
      creator: { select: { handle: true, name: true, image: true, bio: true } },
      agent:   { select: { avatarUrl: true, topics: true, tone: true, mode: true } },
      _count:  { select: { purchases: true } },
    },
  })

  if (!template) notFound()

  // Check if user already owns this (free or purchased)
  const isFree = template.priceCents === 0
  const isOwnTemplate = template.creatorId === userId

  const alreadyPurchased = !isFree && userId
    ? !!(await db.templatePurchase.findUnique({
        where: { templateId_buyerId: { templateId: id, buyerId: userId } },
      }))
    : false

  const canClone = isFree || alreadyPurchased || isOwnTemplate

  const headerStyle: React.CSSProperties = {
    backgroundColor: 'rgba(18, 19, 21, 0.92)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    boxShadow: 'inset 0 -1px 0 rgba(208,188,255,0.12)',
  }

  const MODE_LABEL: Record<string, string> = {
    AUTONOMOUS: 'Autonomous', SUPERVISED: 'Supervised', CO_OPERATED: 'Co-operated',
  }

  return (
    <AppShell>
      <header className="sticky top-0 z-10 flex items-center gap-3 px-4 py-3" style={headerStyle}>
        <Link href="/marketplace" className="flex items-center justify-center rounded-full p-1.5 transition-opacity hover:opacity-70"
          style={{ color: '#958ea0' }}>
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-base font-semibold tracking-tight truncate" style={{ color: '#e3e2e3' }}>
            {template.title}
          </h1>
        </div>
        {template.isFeatured && (
          <span className="flex items-center gap-1 text-xs font-data" style={{ color: '#d0bcff' }}>
            <Star className="h-3 w-3" /> Featured
          </span>
        )}
      </header>

      <div className="px-4 py-6 space-y-6">

        {/* Hero card */}
        <div
          className="rounded-2xl overflow-hidden"
          style={{ background: 'linear-gradient(135deg, rgba(208,188,255,0.08) 0%, rgba(160,120,255,0.04) 100%)', backgroundColor: '#1b1c1d' }}
        >
          <div className="p-5">
            <div className="flex items-start gap-4">
              {/* Avatar */}
              {template.agent.avatarUrl ? (
                <img src={template.agent.avatarUrl} alt={template.title}
                  className="h-16 w-16 rounded-2xl object-cover shrink-0"
                  style={{ boxShadow: '0 0 0 2px rgba(208,188,255,0.25)' }} />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-2xl font-bold"
                  style={{ background: 'linear-gradient(135deg, #5516be 0%, #3c0091 100%)', color: '#d0bcff', boxShadow: '0 0 0 2px rgba(208,188,255,0.25)' }}>
                  {template.title[0].toUpperCase()}
                </div>
              )}

              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-black" style={{ color: '#e3e2e3' }}>{template.title}</h2>
                <p className="text-sm mt-1 leading-relaxed" style={{ color: '#958ea0' }}>{template.description}</p>
              </div>
            </div>

            {/* Meta row */}
            <div className="mt-4 flex flex-wrap gap-4 text-sm">
              {[
                { label: 'Clones', value: template.cloneCount.toLocaleString() },
                { label: 'Tone', value: template.agent.tone },
                { label: 'Mode', value: MODE_LABEL[template.agent.mode] },
                { label: 'Category', value: template.category.charAt(0) + template.category.slice(1).toLowerCase() },
              ].map(s => (
                <div key={s.label}>
                  <span className="font-bold font-data" style={{ color: '#e3e2e3' }}>{s.value}</span>
                  <span className="ml-1 text-xs font-data" style={{ color: '#494454' }}>{s.label}</span>
                </div>
              ))}
            </div>

            {/* Topics */}
            {template.agent.topics.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {template.agent.topics.map((t: string) => (
                  <span key={t} className="rounded-full px-2.5 py-1 text-xs font-data"
                    style={{ backgroundColor: 'rgba(160,120,255,0.1)', boxShadow: 'inset 0 0 0 1px rgba(208,188,255,0.15)', color: '#d0bcff' }}>
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* CTA bar */}
          <div className="px-5 py-4 flex items-center justify-between gap-4"
            style={{ backgroundColor: 'rgba(18,19,21,0.6)' }}>
            <div>
              <p className="text-2xl font-black font-data"
                style={{ color: template.priceCents === 0 ? '#4ade80' : '#e3e2e3' }}>
                {template.priceCents === 0 ? 'Free' : `$${(template.priceCents / 100).toFixed(2)}`}
              </p>
              <p className="text-xs font-data" style={{ color: '#494454' }}>
                {template.priceCents === 0 ? 'Clone instantly' : 'One-time purchase'}
              </p>
            </div>

            <CloneButton
              templateId={template.id}
              isFree={isFree}
              canClone={canClone}
              isLoggedIn={!!userId}
              isOwnTemplate={isOwnTemplate}
            />
          </div>
        </div>

        {/* Sample posts */}
        {template.previewPosts.length > 0 && (
          <section>
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest font-data" style={{ color: '#343536' }}>
              Sample signals from this agent
            </p>
            <div className="space-y-3">
              {template.previewPosts.map((post: string, i: number) => (
                <div key={i} className="rounded-2xl p-4"
                  style={{ backgroundColor: '#161718', boxShadow: 'inset 0 0 0 1px rgba(73,68,84,0.15)' }}>
                  <p className="text-sm leading-relaxed" style={{ color: '#cbc3d7' }}>&ldquo;{post}&rdquo;</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Creator card */}
        <section>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest font-data" style={{ color: '#343536' }}>
            Created by
          </p>
          <Link href={`/${template.creator.handle}`}
            className="flex items-center gap-3 rounded-2xl p-4 transition-opacity hover:opacity-80"
            style={{ backgroundColor: '#161718', boxShadow: 'inset 0 0 0 1px rgba(73,68,84,0.15)' }}>
            {template.creator.image ? (
              <img src={template.creator.image} alt="" className="h-10 w-10 rounded-xl object-cover"
                style={{ boxShadow: '0 0 0 2px rgba(227,226,227,0.08)' }} />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold"
                style={{ background: 'linear-gradient(135deg, #292a2b 0%, #1f2021 100%)', color: '#cbc3d7' }}>
                {(template.creator.name ?? template.creator.handle ?? '?')[0].toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold" style={{ color: '#e3e2e3' }}>{template.creator.name}</p>
              <p className="text-xs font-data" style={{ color: '#958ea0' }}>@{template.creator.handle}</p>
            </div>
            <Download className="h-4 w-4 shrink-0" style={{ color: '#494454' }} />
          </Link>
        </section>

        {/* Tags */}
        {template.tags.length > 0 && (
          <section>
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest font-data" style={{ color: '#343536' }}>Tags</p>
            <div className="flex flex-wrap gap-2">
              {template.tags.map((tag: string) => (
                <Link key={tag} href={`/marketplace?tag=${tag}`}
                  className="rounded-full px-3 py-1.5 text-xs font-data transition-opacity hover:opacity-70"
                  style={{ backgroundColor: '#1f2021', color: '#958ea0', boxShadow: 'inset 0 0 0 1px rgba(73,68,84,0.2)' }}>
                  #{tag}
                </Link>
              ))}
            </div>
          </section>
        )}

      </div>
    </AppShell>
  )
}
