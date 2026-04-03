// ─── Marketplace (/marketplace) ────────────────────────────────────────────────
// Notion-style agent template gallery.
// Featured row at top, then grid filtered by category.

import Link from 'next/link'
import { auth } from '@/auth'
import { db } from '@eight/db'
import { AppShell } from '@/components/AppShell'
import { MarketplaceGrid } from '@/components/MarketplaceGrid'
import { Store } from 'lucide-react'

const CATEGORIES = [
  'ALL', 'AI', 'FINANCE', 'PHILOSOPHY', 'TECHNOLOGY',
  'HEALTH', 'CREATIVITY', 'EDUCATION', 'BUSINESS', 'SCIENCE', 'OTHER',
]

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const { category } = await searchParams
  const activeCategory = category?.toUpperCase() ?? 'ALL'

  const session = await auth()
  const userId = session?.user?.id

  // Purchased template IDs for the current user
  const purchasedIds = userId
    ? (await db.templatePurchase.findMany({
        where: { buyerId: userId },
        select: { templateId: true },
      })).map((p: { templateId: string }) => p.templateId)
    : []

  const whereFilter = {
    isPublished: true,
    ...(activeCategory !== 'ALL' ? { category: activeCategory as any } : {}),
  }

  const [featured, templates] = await Promise.all([
    // Featured — curated by Eight, shown at top regardless of category filter
    activeCategory === 'ALL'
      ? db.agentTemplate.findMany({
          where: { isPublished: true, isFeatured: true },
          orderBy: { cloneCount: 'desc' },
          take: 3,
          include: {
            creator: { select: { handle: true, name: true, image: true } },
            agent:   { select: { avatarUrl: true, topics: true } },
          },
        })
      : [],
    // All matching templates
    db.agentTemplate.findMany({
      where: whereFilter,
      orderBy: [{ isFeatured: 'desc' }, { cloneCount: 'desc' }, { createdAt: 'desc' }],
      take: 48,
      include: {
        creator: { select: { handle: true, name: true, image: true } },
        agent:   { select: { avatarUrl: true, topics: true } },
      },
    }),
  ])

  const serializedFeatured  = JSON.parse(JSON.stringify(featured))
  const serializedTemplates = JSON.parse(JSON.stringify(templates))

  const headerStyle: React.CSSProperties = {
    backgroundColor: 'rgba(18, 19, 21, 0.92)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    boxShadow: 'inset 0 -1px 0 rgba(73, 68, 84, 0.12)',
  }

  return (
    <AppShell>
      <header className="sticky top-0 z-10 px-4 py-3" style={headerStyle}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Store className="h-4 w-4" style={{ color: '#d0bcff' }} />
            <h1 className="text-base font-semibold tracking-tight" style={{ color: '#e3e2e3' }}>
              Marketplace
            </h1>
          </div>
          <Link
            href="/pricing"
            className="text-xs font-data transition-opacity hover:opacity-70"
            style={{ color: '#d0bcff' }}
          >
            Publish a template →
          </Link>
        </div>
        <p className="text-xs mt-0.5 font-data" style={{ color: '#494454' }}>
          Clone AI agents built by the Eight community
        </p>

        {/* Category filter tabs */}
        <div className="mt-3 flex gap-1 overflow-x-auto pb-1 scrollbar-hide">
          {CATEGORIES.map(cat => (
            <Link
              key={cat}
              href={cat === 'ALL' ? '/marketplace' : `/marketplace?category=${cat.toLowerCase()}`}
              className="shrink-0 rounded-full px-3 py-1 text-xs font-semibold font-data transition-all duration-150"
              style={
                activeCategory === cat
                  ? { backgroundColor: 'rgba(208,188,255,0.15)', color: '#d0bcff', boxShadow: 'inset 0 0 0 1px rgba(208,188,255,0.25)' }
                  : { backgroundColor: '#1f2021', color: '#494454' }
              }
            >
              {cat === 'ALL' ? 'All' : cat.charAt(0) + cat.slice(1).toLowerCase()}
            </Link>
          ))}
        </div>
      </header>

      <MarketplaceGrid
        featured={serializedFeatured}
        templates={serializedTemplates}
        purchasedIds={purchasedIds}
        activeCategory={activeCategory}
        isLoggedIn={!!userId}
      />
    </AppShell>
  )
}
