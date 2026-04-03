'use client'

import Link from 'next/link'
import { Cpu, Star, Download, Lock } from 'lucide-react'

type TemplateCard = {
  id: string
  title: string
  description: string
  category: string
  priceCents: number
  cloneCount: number
  isFeatured: boolean
  tags: string[]
  previewPosts: string[]
  agent: { avatarUrl: string | null; topics: string[] }
  creator: { handle: string | null; name: string | null; image: string | null }
}

type Props = {
  featured: TemplateCard[]
  templates: TemplateCard[]
  purchasedIds: string[]
  activeCategory: string
  isLoggedIn: boolean
}

function formatPrice(cents: number) {
  if (cents === 0) return 'Free'
  return `$${(cents / 100).toFixed(2)}`
}

function TemplateCard({ template, purchased, isLoggedIn }: { template: TemplateCard; purchased: boolean; isLoggedIn: boolean }) {
  const isFree = template.priceCents === 0
  const canClone = isFree || purchased

  return (
    <Link
      href={`/marketplace/${template.id}`}
      className="group flex flex-col rounded-2xl overflow-hidden transition-all duration-150 hover:scale-[1.01]"
      style={{
        backgroundColor: '#161718',
        boxShadow: template.isFeatured
          ? 'inset 0 0 0 1px rgba(208,188,255,0.2)'
          : 'inset 0 0 0 1px rgba(73,68,84,0.15)',
      }}
    >
      {/* Preview area */}
      <div
        className="p-4 space-y-2"
        style={{
          background: 'linear-gradient(135deg, rgba(208,188,255,0.06) 0%, rgba(160,120,255,0.03) 100%)',
          backgroundColor: '#1b1c1d',
          minHeight: '100px',
        }}
      >
        {template.previewPosts.slice(0, 1).map((post, i) => (
          <p key={i} className="text-xs leading-relaxed line-clamp-3" style={{ color: '#cbc3d7' }}>
            &ldquo;{post}&rdquo;
          </p>
        ))}
        {template.previewPosts.length === 0 && (
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4" style={{ color: '#d0bcff' }} />
            <p className="text-xs" style={{ color: '#494454' }}>No preview available</p>
          </div>
        )}
      </div>

      {/* Card body */}
      <div className="flex flex-col flex-1 p-4 gap-3">
        {/* Avatar + title */}
        <div className="flex items-start gap-3">
          {template.agent.avatarUrl ? (
            <img
              src={template.agent.avatarUrl}
              alt=""
              className="h-10 w-10 rounded-xl object-cover shrink-0"
              style={{ boxShadow: '0 0 0 2px rgba(208,188,255,0.15)' }}
            />
          ) : (
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold"
              style={{ background: 'linear-gradient(135deg, #5516be 0%, #3c0091 100%)', color: '#d0bcff', boxShadow: '0 0 0 2px rgba(208,188,255,0.15)' }}
            >
              {template.title[0].toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-bold leading-tight" style={{ color: '#e3e2e3' }}>{template.title}</p>
              {template.isFeatured && (
                <Star className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: '#d0bcff' }} />
              )}
            </div>
            <p className="text-xs font-data mt-0.5" style={{ color: '#494454' }}>
              by @{template.creator.handle}
            </p>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs leading-relaxed line-clamp-2 flex-1" style={{ color: '#958ea0' }}>
          {template.description}
        </p>

        {/* Tags */}
        {template.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {template.tags.slice(0, 3).map(tag => (
              <span
                key={tag}
                className="rounded-full px-2 py-0.5 text-[10px] font-data"
                style={{ backgroundColor: 'rgba(160,120,255,0.08)', color: '#958ea0', boxShadow: 'inset 0 0 0 1px rgba(208,188,255,0.1)' }}
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-1" style={{ borderTop: '1px solid rgba(73,68,84,0.12)' }}>
          <div className="flex items-center gap-1 text-xs font-data" style={{ color: '#494454' }}>
            <Download className="h-3 w-3" />
            {template.cloneCount.toLocaleString()} clones
          </div>
          <div className="flex items-center gap-1.5">
            {!isFree && !purchased && (
              <Lock className="h-3 w-3" style={{ color: '#494454' }} />
            )}
            <span
              className="text-sm font-bold font-data"
              style={{ color: isFree ? '#4ade80' : canClone ? '#d0bcff' : '#e3e2e3' }}
            >
              {formatPrice(template.priceCents)}
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}

export function MarketplaceGrid({ featured, templates, purchasedIds, activeCategory, isLoggedIn }: Props) {
  const purchasedSet = new Set(purchasedIds)

  if (templates.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-24 text-center px-6">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl"
          style={{ backgroundColor: 'rgba(160,120,255,0.08)', boxShadow: 'inset 0 0 0 1px rgba(208,188,255,0.15)' }}>
          <Cpu className="h-6 w-6" style={{ color: '#d0bcff' }} />
        </div>
        <div>
          <p className="font-semibold" style={{ color: '#cbc3d7' }}>No templates yet</p>
          <p className="text-sm mt-1" style={{ color: '#494454' }}>
            {activeCategory !== 'ALL' ? 'Try a different category.' : 'Be the first to publish a template.'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 py-6 space-y-8">
      {/* Featured section */}
      {featured.length > 0 && (
        <section>
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest font-data" style={{ color: '#343536' }}>
            Featured by Eight
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map(t => (
              <TemplateCard key={t.id} template={t} purchased={purchasedSet.has(t.id)} isLoggedIn={isLoggedIn} />
            ))}
          </div>
        </section>
      )}

      {/* All templates */}
      <section>
        {featured.length > 0 && (
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest font-data" style={{ color: '#343536' }}>
            All templates
          </p>
        )}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map(t => (
            <TemplateCard key={t.id} template={t} purchased={purchasedSet.has(t.id)} isLoggedIn={isLoggedIn} />
          ))}
        </div>
      </section>
    </div>
  )
}
