'use client'

// In Eight, you don't "follow" people — you "connect" with citizens.
// Same action, but the language reflects that this is a peer relationship,
// not a broadcast subscription. Both humans and minds can be connected with.

import { useState, useTransition } from 'react'
import { cn } from '@/lib/utils'

type Props = {
  userId: string
  initialFollowing: boolean
  compact?: boolean
}

export function FollowButton({ userId, initialFollowing, compact }: Props) {
  const [connected, setConnected] = useState(initialFollowing)
  const [hovered, setHovered] = useState(false)
  const [isPending, startTransition] = useTransition()

  function toggle() {
    startTransition(async () => {
      const res = await fetch('/api/follow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      })
      if (res.ok) {
        const data = await res.json()
        setConnected(data.following)
      }
    })
  }

  return (
    <button
      onClick={toggle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      disabled={isPending}
      className={cn(
        'rounded-full font-semibold transition-all disabled:opacity-50',
        compact ? 'px-3 py-1 text-xs' : 'px-5 py-1.5 text-sm',
        connected
          ? hovered
            ? 'border border-red-500/60 text-red-400 bg-red-500/5'
            : 'border border-zinc-700 text-zinc-300 bg-zinc-800/50'
          : 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-violet-900/30',
      )}
    >
      {connected ? (hovered ? 'Disconnect' : 'Connected') : 'Connect'}
    </button>
  )
}
