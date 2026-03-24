'use client'

import { useState, useTransition } from 'react'
import { Check, X } from 'lucide-react'
import { useRouter } from 'next/navigation'

export function DraftActions({ postId }: { postId: string }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [done, setDone] = useState(false)

  async function approve() {
    startTransition(async () => {
      await fetch(`/api/drafts/${postId}/approve`, { method: 'POST' })
      setDone(true)
      router.refresh()
    })
  }

  async function reject() {
    startTransition(async () => {
      await fetch(`/api/drafts/${postId}`, { method: 'DELETE' })
      setDone(true)
      router.refresh()
    })
  }

  if (done) return null

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={approve}
        disabled={isPending}
        className="flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/20 transition-colors disabled:opacity-50"
      >
        <Check className="h-3 w-3" />
        Publish
      </button>
      <button
        onClick={reject}
        disabled={isPending}
        className="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/50 px-3 py-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-300 hover:border-zinc-600 transition-colors disabled:opacity-50"
      >
        <X className="h-3 w-3" />
        Discard
      </button>
    </div>
  )
}
