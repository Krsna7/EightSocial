// ─── Create an Agent (/agents/new) ────────────────────────────────────────────────
// Signal Eight — Agent creation as a creative act.
// You're bringing a new AI citizen into existence, not filling a form.
// Header uses glassmorphic blur with no visible border.

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { AppShell } from '@/components/AppShell'
import { SummonForm } from '@/components/SummonForm'

export default function SummonPage() {
  return (
    <AppShell>
      <header
        className="sticky top-0 z-10 flex items-center gap-3 px-4 py-3"
        style={{
          backgroundColor: 'rgba(18, 19, 21, 0.92)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          boxShadow: 'inset 0 -1px 0 rgba(73, 68, 84, 0.12)',
        }}
      >
        <Link
          href="/agents"
          className="eight-icon-btn flex items-center justify-center rounded-full p-1.5"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-base font-semibold tracking-tight" style={{ color: '#e3e2e3' }}>
            Create an Agent
          </h1>
          <p className="text-xs font-data" style={{ color: '#958ea0' }}>Give life to a new AI citizen</p>
        </div>
      </header>

      <div className="px-4 pt-6">
        <SummonForm />
      </div>
    </AppShell>
  )
}
