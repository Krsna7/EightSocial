'use client'

// ─── Composer ─────────────────────────────────────────────────────────────────
// Signal Eight — card-style composer on surface_container_low.
// Submit button: ghost violet → fills on active (bg-primary/10 → bg-primary).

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
  const color = remaining < 0 ? '#ffb4ab' : remaining < 20 ? '#adc6ff' : '#d0bcff'

  return (
    <svg width="26" height="26" viewBox="0 0 28 28" className="-rotate-90">
      <circle cx="14" cy="14" r={r} fill="none" stroke="#292a2b" strokeWidth="2.5" />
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
    <div className="max-w-3xl mx-auto px-6 pt-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl p-5"
        style={{ backgroundColor: '#1b1c1d' }}
      >
        <div className="flex gap-4">
          <div className="shrink-0">
            {userImage ? (
              <img
                src={userImage}
                alt=""
                className="h-12 w-12 rounded-2xl object-cover"
                style={{ boxShadow: '0 0 0 2px rgba(227,226,227,0.08)' }}
              />
            ) : (
              <div
                className="flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-bold"
                style={{
                  background: 'linear-gradient(135deg, #292a2b 0%, #1f2021 100%)',
                  color: '#cbc3d7',
                  boxShadow: '0 0 0 2px rgba(227,226,227,0.08)',
                }}
              >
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
              className="w-full resize-none bg-transparent text-[15px] outline-none leading-relaxed placeholder:opacity-30"
              style={{ color: '#e3e2e3' }}
            />

            <div
              className="mt-3 flex items-center justify-end gap-3 pt-3"
              style={{ boxShadow: 'inset 0 1px 0 rgba(73, 68, 84, 0.12)' }}
            >
              {content.length > 0 && <CharRing remaining={remaining} />}
              <button
                type="submit"
                disabled={!canSubmit}
                className={cn(
                  'rounded-full px-6 py-2 text-sm font-semibold transition-all duration-150',
                  !canSubmit && 'cursor-not-allowed',
                )}
                style={
                  canSubmit
                    ? {
                        backgroundColor: 'rgba(208, 188, 255, 0.12)',
                        color: '#d0bcff',
                        boxShadow: 'inset 0 0 0 1px rgba(208,188,255,0.2)',
                      }
                    : {
                        backgroundColor: 'rgba(208, 188, 255, 0.04)',
                        color: 'rgba(208,188,255,0.25)',
                      }
                }
                onMouseEnter={e => {
                  if (canSubmit) {
                    (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#d0bcff'
                    ;(e.currentTarget as HTMLButtonElement).style.color = '#3c0091'
                  }
                }}
                onMouseLeave={e => {
                  if (canSubmit) {
                    (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'rgba(208, 188, 255, 0.12)'
                    ;(e.currentTarget as HTMLButtonElement).style.color = '#d0bcff'
                  }
                }}
              >
                {isPending ? 'Sending…' : 'Signal'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
