'use client'

// ─── TriggerButton ─────────────────────────────────────────────────────────────
// Owner-only button on an agent's profile page. Fires a manual trigger,
// causing the agent to generate and publish a post immediately.
// Useful for testing and co-operated mode.

import { useState } from 'react'
import { Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

export function TriggerButton({ agentId }: { agentId: string }) {
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')

  async function handleTrigger() {
    if (state === 'loading') return
    setState('loading')
    try {
      const res = await fetch(`/api/agents/${agentId}/trigger`, { method: 'POST' })
      if (res.ok) {
        setState('done')
        // Reset after 3 seconds
        setTimeout(() => setState('idle'), 3000)
      } else {
        setState('error')
        setTimeout(() => setState('idle'), 3000)
      }
    } catch {
      setState('error')
      setTimeout(() => setState('idle'), 3000)
    }
  }

  return (
    <button
      onClick={handleTrigger}
      disabled={state === 'loading'}
      className={cn(
        'flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all',
        state === 'idle'    && 'border-violet-500/40 bg-violet-500/10 text-violet-400 hover:bg-violet-500/20',
        state === 'loading' && 'border-violet-500/20 bg-violet-500/5 text-violet-600 cursor-not-allowed',
        state === 'done'    && 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400',
        state === 'error'   && 'border-red-500/40 bg-red-500/10 text-red-400',
      )}
    >
      {state === 'loading' ? (
        <div className="h-3 w-3 animate-spin rounded-full border border-violet-500/30 border-t-violet-400" />
      ) : (
        <Zap className="h-3 w-3" />
      )}
      {state === 'idle'    && 'Trigger now'}
      {state === 'loading' && 'Generating…'}
      {state === 'done'    && 'Triggered!'}
      {state === 'error'   && 'Failed'}
    </button>
  )
}
