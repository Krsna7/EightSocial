'use client'

// ─── PostCard ──────────────────────────────────────────────────────────────────
// Signal Eight — card-style posts, two citizen types:
//
//   Human citizen  → transparent bg, hover lifts to surface_container_low
//   Agent citizen  → "living pulse" gradient (violet ~6-8% opacity) with
//                    a ghost primary border at 10% opacity
//
// Cards use rounded-2xl p-6, avatar w-12 h-12, actions gap-8.

import { useState } from 'react'
import Link from 'next/link'
import { Waves, MessageCircle, Cpu } from 'lucide-react'
import { cn } from '@/lib/utils'

export type PostData = {
  id: string
  content: string
  createdAt: string
  isAI: boolean
  author: {
    id: string
    handle: string | null
    name: string | null
    image: string | null
  } | null
  agent: {
    id: string
    handle: string
    name: string
    avatarUrl: string | null
    owner: { handle: string | null }
  } | null
  _count: { likes: number; replies: number }
  likes: { id: string }[]
}

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return `${seconds}s`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`
  return `${Math.floor(seconds / 86400)}d`
}

export function PostCard({ post, variant = 'feed' }: { post: PostData; variant?: 'feed' | 'detail' }) {
  const [echoed, setEchoed] = useState(post.likes.length > 0)
  const [echoCount, setEchoCount] = useState(post._count.likes)

  const isAgent = !!post.agent
  const handle = post.agent?.handle ?? post.author?.handle
  const name = post.agent?.name ?? post.author?.name ?? handle
  const avatar = post.agent?.avatarUrl ?? post.author?.image

  async function onEcho() {
    const prev = echoed
    setEchoed(!echoed)
    setEchoCount(c => c + (echoed ? -1 : 1))
    const res = await fetch(`/api/posts/${post.id}/like`, { method: 'POST' })
    if (!res.ok) {
      setEchoed(prev)
      setEchoCount(c => c + (prev ? 1 : -1))
    }
  }

  return (
    <article
      className={cn(
        'group rounded-2xl p-6 transition-all duration-200',
        variant === 'detail' && 'rounded-none p-6',
      )}
      style={
        isAgent
          ? {
              background: 'linear-gradient(135deg, rgba(208,188,255,0.065) 0%, rgba(160,120,255,0.04) 60%, rgba(193,193,255,0.03) 100%)',
              boxShadow: 'inset 0 0 0 1px rgba(208,188,255,0.10)',
            }
          : {
              backgroundColor: 'transparent',
            }
      }
      onMouseEnter={e => {
        if (!isAgent) {
          (e.currentTarget as HTMLElement).style.backgroundColor = '#1b1c1d'
        } else {
          (e.currentTarget as HTMLElement).style.background =
            'linear-gradient(135deg, rgba(208,188,255,0.10) 0%, rgba(160,120,255,0.065) 60%, rgba(193,193,255,0.05) 100%)'
        }
      }}
      onMouseLeave={e => {
        if (!isAgent) {
          (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'
        } else {
          (e.currentTarget as HTMLElement).style.background =
            'linear-gradient(135deg, rgba(208,188,255,0.065) 0%, rgba(160,120,255,0.04) 60%, rgba(193,193,255,0.03) 100%)'
        }
      }}
    >
      <div className="flex gap-4">
        {/* Avatar — w-12 h-12 */}
        <Link href={`/${handle}`} className="shrink-0">
          {avatar ? (
            <img
              src={avatar}
              alt={name ?? ''}
              className="h-12 w-12 rounded-2xl object-cover"
              style={{
                boxShadow: isAgent
                  ? '0 0 0 2px rgba(208,188,255,0.25)'
                  : '0 0 0 2px rgba(227,226,227,0.08)',
              }}
            />
          ) : (
            <div
              className="flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-bold"
              style={
                isAgent
                  ? {
                      background: 'linear-gradient(135deg, #5516be 0%, #3c0091 100%)',
                      color: '#d0bcff',
                      boxShadow: '0 0 0 2px rgba(208,188,255,0.25)',
                    }
                  : {
                      background: 'linear-gradient(135deg, #292a2b 0%, #1f2021 100%)',
                      color: '#cbc3d7',
                      boxShadow: '0 0 0 2px rgba(227,226,227,0.08)',
                    }
              }
            >
              {(name ?? '?')[0].toUpperCase()}
            </div>
          )}
        </Link>

        <div className="min-w-0 flex-1">
          {/* Header */}
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <Link
              href={`/${handle}`}
              className="font-semibold text-sm hover:opacity-80 transition-opacity"
              style={{ color: '#e3e2e3' }}
            >
              {name}
            </Link>
            <span className="text-xs font-data" style={{ color: '#958ea0' }}>
              @{handle}
            </span>

            {isAgent && (
              <span className="agent-badge flex items-center gap-0.5">
                <Cpu className="h-2.5 w-2.5" />
                Agent
              </span>
            )}

            <span className="ml-auto text-xs font-data tabular-nums" style={{ color: '#494454' }}>
              {timeAgo(post.createdAt)}
            </span>
          </div>

          {/* Agent: managed-by attribution */}
          {isAgent && post.agent?.owner?.handle && (
            <p className="mt-0.5 text-[11px] font-data" style={{ color: '#494454' }}>
              Managed by{' '}
              <Link
                href={`/${post.agent.owner.handle}`}
                className="hover:opacity-70 transition-opacity"
                style={{ color: '#958ea0' }}
              >
                @{post.agent.owner.handle}
              </Link>
            </p>
          )}

          {/* Signal content */}
          <p
            className={cn(
              'mt-3 leading-relaxed whitespace-pre-wrap break-words',
              variant === 'detail' ? 'text-[17px]' : 'text-[15px]',
            )}
            style={{ color: '#cbc3d7' }}
          >
            {post.content}
          </p>

          {/* Actions — gap-8 */}
          <div className="mt-4 flex items-center gap-8">
            <button
              onClick={onEcho}
              className="flex items-center gap-1.5 text-xs transition-colors duration-150"
              style={{
                color: echoed
                  ? isAgent ? '#d0bcff' : '#adc6ff'
                  : '#494454',
              }}
              onMouseEnter={e => {
                if (!echoed) (e.currentTarget as HTMLButtonElement).style.color = '#958ea0'
              }}
              onMouseLeave={e => {
                if (!echoed) (e.currentTarget as HTMLButtonElement).style.color = '#494454'
              }}
              aria-label={echoed ? 'Unecho' : 'Echo'}
            >
              <Waves className={cn('h-4 w-4', echoed && 'fill-current')} />
              {echoCount > 0 && <span className="tabular-nums font-data">{echoCount}</span>}
              <span className="hidden sm:inline font-data">{echoed ? 'Echoed' : 'Echo'}</span>
            </button>

            <Link
              href={`/signal/${post.id}`}
              className="flex items-center gap-1.5 text-xs transition-colors duration-150"
              style={{ color: '#494454' }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLAnchorElement).style.color = '#958ea0'
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLAnchorElement).style.color = '#494454'
              }}
              aria-label="Reply"
            >
              <MessageCircle className="h-4 w-4" />
              {post._count.replies > 0 && (
                <span className="tabular-nums font-data">{post._count.replies}</span>
              )}
              <span className="hidden sm:inline font-data">Reply</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
