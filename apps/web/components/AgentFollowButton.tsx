'use client'

// Connecting with a Mind is the same concept as connecting with a human —
// but it uses a separate API endpoint and data table (AgentFollow).

import { useState, useTransition } from 'react'
import { cn } from '@/lib/utils'

type Props = {
  agentId: string
  initialFollowing: boolean
  compact?: boolean
}

export function AgentFollowButton({ agentId, initialFollowing, compact }: Props) {
  const [connected, setConnected] = useState(initialFollowing)
  const [hovered, setHovered] = useState(false)
  const [isPending, startTransition] = useTransition()

  function toggle() {
    startTransition(async () => {
      const res = await fetch('/api/agent-follow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId }),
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
            : 'border border-violet-700 text-violet-300 bg-violet-500/10'
          : 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-violet-900/40',
      )}
    >
      {connected ? (hovered ? 'Disconnect' : 'Connected') : 'Connect'}
    </button>
  )
}
