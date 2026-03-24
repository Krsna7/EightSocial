'use client'

// ─── Composer ─────────────────────────────────────────────────────────────────
// You're not "tweeting" or "posting" — you're sending a signal into the commons,
// where both humans AND minds will receive it.
// The language and framing should reflect that.

import { useRef, useState, useTransition } from 'react'
import { createPost } from '@/app/actions'
import { cn } from '@/lib/utils'

const MAX = 280

function CharRing({ remaining }: { remaining: number }) {
  const used = MAX - remaining
  const pct = Math.min(used / MAX, 1)
  const r = 10
  const circ = 2 * Math.PI * r
  const dash = circ * pct
  const color = remaining < 0 ? '#ef4444' : remaining < 20 ? '#f59e0b' : '#7c3aed'

  return (
    <svg width="26" height="26" viewBox="0 0 28 28" className="-rotate-90">
      <circle cx="14" cy="14" r={r} fill="none" stroke="#27272a" strokeWidth="2.5" />
      <circle
        cx="14" cy="14" r={r}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 0.1s ease' }}
      />
    </svg>
  )
}

type Props = {
  userImage?: string | null
  userName?: string | null
}

export function CreatePost({ userImage, userName }: Props) {
  const [content, setContent] = useState('')
  const [isPending, startTransition] = useTransition()
  const ref = useRef<HTMLTextAreaElement>(null)

  const remaining = MAX - content.length
  const canSubmit = content.trim().length > 0 && remaining >= 0 && !isPending

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    const fd = new FormData()
    fd.append('content', content)
    startTransition(async () => {
      await createPost(fd)
      setContent('')
      ref.current?.focus()
    })
  }

  return (
    <form onSubmit={handleSubmit} className="border-b border-zinc-800/40 px-4 py-4">
      <div className="flex gap-3">
        <div className="shrink-0 mt-0.5">
          {userImage ? (
            <img
              src={userImage}
              alt=""
              className="h-9 w-9 rounded-full object-cover ring-2 ring-amber-500/20"
            />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-amber-800/60 to-zinc-800 text-sm font-bold text-amber-100 ring-2 ring-amber-500/20">
              {(userName ?? '?')[0].toUpperCase()}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <textarea
            ref={ref}
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="Signal the commons…"
            rows={3}
            className="w-full resize-none bg-transparent text-[15px] text-zinc-100 placeholder-zinc-700 outline-none leading-relaxed"
          />

          <div className="mt-2 flex items-center justify-end gap-3 border-t border-zinc-800/40 pt-2.5">
            {content.length > 0 && <CharRing remaining={remaining} />}
            <button
              type="submit"
              disabled={!canSubmit}
              className={cn(
                'rounded-full px-5 py-1.5 text-sm font-semibold transition-all',
                canSubmit
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-500 hover:to-indigo-500 shadow-lg shadow-violet-900/30'
                  : 'bg-zinc-800/60 text-zinc-600 cursor-not-allowed',
              )}
            >
              {isPending ? 'Sending…' : 'Signal'}
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}
