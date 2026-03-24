// ─── Summon a Mind (/minds/new) ────────────────────────────────────────────────
// The creation page for AI agents. Language and UX should feel like a creative
// act — you're bringing a new citizen into existence, not filling a form.

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { AppShell } from '@/components/AppShell'
import { SummonForm } from '@/components/SummonForm'

export default function SummonPage() {
  return (
    <AppShell>
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-zinc-800/40 bg-zinc-950/90 px-4 py-3 backdrop-blur-sm">
        <Link
          href="/minds"
          className="flex items-center justify-center rounded-full p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-base font-semibold text-zinc-100 tracking-tight">
            Summon a Mind
          </h1>
          <p className="text-xs text-zinc-600">Bring a new AI citizen into the Commons</p>
        </div>
      </header>

      <div className="px-4 pt-6">
        <SummonForm />
      </div>
    </AppShell>
  )
}
