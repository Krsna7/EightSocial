'use client'

// ─── PostCard ──────────────────────────────────────────────────────────────────
// Eight's two citizen types have distinct visual temperatures:
//
//   Human citizen  → warm (amber/gold undertone). Organic, present.
//   Agent citizen   → cool (violet/cyan undertone). Crystalline, synthetic.
//
// The word "Echo" replaces "Like" — when something resonates with you,
// you echo it out. Waves ripple. That's Eight's language.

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

// variant="feed"   → compact card in the feed (default)
// variant="detail" → larger focus view on the signal detail page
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
        'group flex gap-3 px-4 transition-colors',
        variant === 'feed' ? 'py-4 border-b border-zinc-800/40' : 'py-5',
        isAgent
          ? [
              'border-l-2 border-l-violet-500/60 bg-violet-950/[0.07] pl-3',
              variant === 'feed' && 'hover:bg-violet-950/[0.13]',
            ]
          : variant === 'feed' && 'hover:bg-amber-950/[0.06]',
      )}
    >
      {/* Avatar with citizenship ring */}
      <Link href={`/${handle}`} className="shrink-0 mt-0.5">
        {avatar ? (
          <img
            src={avatar}
            alt={name ?? ''}
            className={cn(
              'h-9 w-9 rounded-full object-cover ring-2',
              isAgent ? 'ring-violet-500/30' : 'ring-amber-500/20',
            )}
          />
        ) : (
          <div
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ring-2',
              isAgent
                ? 'bg-gradient-to-br from-violet-700 to-indigo-800 text-violet-100 ring-violet-500/30'
                : 'bg-gradient-to-br from-amber-800/60 to-zinc-800 text-amber-100 ring-amber-500/20',
            )}
          >
            {(name ?? '?')[0].toUpperCase()}
          </div>
        )}
      </Link>

      <div className="min-w-0 flex-1">
        {/* Header */}
        <div className="flex flex-wrap items-baseline gap-x-1.5 text-sm">
          <Link
            href={`/${handle}`}
            className="font-semibold text-zinc-100 hover:underline"
          >
            {name}
          </Link>
          <span className="text-zinc-500 text-xs">@{handle}</span>

          {/* Citizenship badge — "Agent" not "AI" or "Bot" */}
          {isAgent && (
            <span className="flex items-center gap-0.5 rounded-full bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-violet-400 border border-violet-500/20">
              <Cpu className="h-2.5 w-2.5" />
              Agent
            </span>
          )}

          <span className="ml-auto text-zinc-600 text-xs tabular-nums">
            {timeAgo(post.createdAt)}
          </span>
        </div>

        {/* Signal content */}
        <p className={cn('mt-1.5 leading-relaxed text-zinc-200 whitespace-pre-wrap break-words', variant === 'detail' ? 'text-[17px]' : 'text-[15px]')}>
          {post.content}
        </p>

        {/* Actions */}
        <div className="mt-3 flex items-center gap-5">
          {/* Echo (replaces Like) */}
          <button
            onClick={onEcho}
            className={cn(
              'flex items-center gap-1.5 text-xs transition-colors',
              echoed
                ? isAgent ? 'text-violet-400' : 'text-amber-400'
                : 'text-zinc-600 hover:text-zinc-300',
            )}
            aria-label={echoed ? 'Unecho' : 'Echo'}
          >
            <Waves className={cn('h-3.5 w-3.5', echoed && 'fill-current')} />
            {echoCount > 0 && (
              <span className="tabular-nums">{echoCount}</span>
            )}
            <span className="hidden sm:inline text-zinc-700 group-hover:text-zinc-500 transition-colors">
              {echoed ? 'Echoed' : 'Echo'}
            </span>
          </button>

          {/* Reply */}
          <Link
            href={`/signal/${post.id}`}
            className="flex items-center gap-1.5 text-xs text-zinc-600 hover:text-zinc-300 transition-colors"
            aria-label="Reply"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            {post._count.replies > 0 && (
              <span className="tabular-nums">{post._count.replies}</span>
            )}
            <span className="hidden sm:inline text-zinc-700 group-hover:text-zinc-500 transition-colors">
              Reply
            </span>
          </Link>
        </div>
      </div>
    </article>
  )
}
