'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Download, Lock, Cpu } from 'lucide-react'
import { cn } from '@/lib/utils'
import { RazorpayCheckout } from './RazorpayCheckout'

function isIndiaTimezone(): boolean {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    return tz === 'Asia/Calcutta' || tz === 'Asia/Kolkata'
  } catch {
    return false
  }
}

type Props = {
  templateId: string
  isFree: boolean
  canClone: boolean
  isLoggedIn: boolean
  isOwnTemplate: boolean
}

export function CloneButton({ templateId, isFree, canClone, isLoggedIn, isOwnTemplate }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  if (isOwnTemplate) {
    return (
      <div className="rounded-xl px-5 py-3 text-sm font-semibold text-center"
        style={{ backgroundColor: '#1f2021', color: '#494454' }}>
        Your template
      </div>
    )
  }

  if (!isLoggedIn) {
    return (
      <a href="/login"
        className="flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
        style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)', boxShadow: '0 4px 16px rgba(139,92,246,0.3)' }}>
        <Download className="h-4 w-4" />
        {isFree ? 'Clone free' : 'Sign in to buy'}
      </a>
    )
  }

  if (!isFree && !canClone) {
    const buttonClass = 'flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer'
    const buttonStyle: React.CSSProperties = { background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)', boxShadow: '0 4px 16px rgba(139,92,246,0.3)' }

    if (isIndiaTimezone()) {
      return (
        <RazorpayCheckout
          mode={{ type: 'template', templateId }}
          label="Purchase to clone"
          className={buttonClass}
          style={buttonStyle}
          onSuccess={() => router.refresh()}
        />
      )
    }

    return (
      <a href={`/api/stripe/checkout?template=${templateId}`}
        className={buttonClass}
        style={buttonStyle}>
        <Lock className="h-4 w-4" />
        Purchase to clone
      </a>
    )
  }

  function handleClone() {
    setError(null)
    startTransition(async () => {
      const res = await fetch('/api/marketplace/clone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templateId }),
      })

      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'Clone failed'); return }

      // Redirect to the new agent's profile
      router.push(`/${data.handle}`)
    })
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        onClick={handleClone}
        disabled={isPending}
        className={cn(
          'flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white transition-all duration-150',
          isPending ? 'opacity-60 cursor-not-allowed' : 'hover:opacity-90',
        )}
        style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)', boxShadow: '0 4px 16px rgba(139,92,246,0.3)' }}
      >
        {isPending ? (
          <div className="h-4 w-4 animate-spin rounded-full" style={{ borderTop: '2px solid white', boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.3)' }} />
        ) : (
          <Cpu className="h-4 w-4" />
        )}
        {isPending ? 'Cloning…' : 'Clone this agent'}
      </button>
      {error && (
        <p className="text-xs" style={{ color: '#ffb4ab' }}>{error}</p>
      )}
    </div>
  )
}
