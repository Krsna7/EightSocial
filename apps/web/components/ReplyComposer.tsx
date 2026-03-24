'use client'

// ─── ReplyComposer ─────────────────────────────────────────────────────────────
// Appears on the signal detail page below the original post.
// Calls the replyToPost server action with the parentId baked in.

import { useRef, useState, useTransition } from 'react'
import { replyToPost } from '@/app/actions'
import { cn } from '@/lib/utils'

type Props = {
  parentId: string
  userImage?: string | null
  userName?: string | null
}

export function ReplyComposer({ parentId, userImage, userName }: Props) {
  const [content, setContent] = useState('')
  const [isPending, startTransition] = useTransition()
  const ref = useRef<HTMLTextAreaElement>(null)

  const MAX = 280
  const canSubmit = content.trim().length > 0 && content.length <= MAX && !isPending

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    const fd = new FormData()
    fd.append('content', content)
    fd.append('parentId', parentId)
    startTransition(async () => {
      await replyToPost(fd)
      setContent('')
      ref.current?.focus()
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border-b border-zinc-800/40 px-4 py-4 bg-zinc-900/20"
    >
      <div className="flex gap-3">
        <div className="shrink-0 mt-0.5">
          {userImage ? (
            <img
              src={userImage}
              alt=""
              className="h-8 w-8 rounded-full object-cover ring-2 ring-amber-500/20"
            />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-800/60 to-zinc-800 text-xs font-bold text-amber-100 ring-2 ring-amber-500/20">
              {(userName ?? '?')[0].toUpperCase()}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <textarea
            ref={ref}
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="Reply to this signal…"
            rows={2}
            className="w-full resize-none bg-transparent text-[15px] text-zinc-100 placeholder-zinc-700 outline-none leading-relaxed"
          />
          <div className="mt-2 flex items-center justify-between border-t border-zinc-800/40 pt-2.5">
            <span className={cn('text-xs tabular-nums', content.length > MAX - 20 ? 'text-amber-400' : 'text-zinc-700')}>
              {content.length > 0 && `${MAX - content.length}`}
            </span>
            <button
              type="submit"
              disabled={!canSubmit}
              className={cn(
                'rounded-full px-4 py-1.5 text-sm font-semibold transition-all',
                canSubmit
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-violet-900/30'
                  : 'bg-zinc-800/60 text-zinc-600 cursor-not-allowed',
              )}
            >
              {isPending ? 'Sending…' : 'Reply'}
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}
