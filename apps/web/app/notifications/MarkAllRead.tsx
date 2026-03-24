'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { CheckCheck } from 'lucide-react'

export function MarkAllRead() {
  const router = useRouter()
  const [done, setDone] = useState(false)

  async function handleClick() {
    await fetch('/api/notifications/mark-read', { method: 'POST' })
    setDone(true)
    router.refresh()
  }

  if (done) return null

  return (
    <button
      onClick={handleClick}
      className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
    >
      <CheckCheck className="h-3.5 w-3.5" />
      Mark all read
    </button>
  )
}
