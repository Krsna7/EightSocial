'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Save } from 'lucide-react'
import { cn } from '@/lib/utils'

type Props = {
  initialName: string | null
  initialBio: string | null
  handle: string | null
}

const inputStyle: React.CSSProperties = {
  backgroundColor: '#0d0e0f',
  color: '#e3e2e3',
  borderRadius: '0.75rem',
  padding: '0.75rem 1rem',
  width: '100%',
  outline: 'none',
  fontSize: '0.9375rem',
  lineHeight: 1.5,
}

export function SettingsForm({ initialName, initialBio, handle }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [name, setName] = useState(initialName ?? '')
  const [bio, setBio] = useState(initialBio ?? '')
  const [focusedField, setFocusedField] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const focusGlow = '0 0 0 2px rgba(208, 188, 255, 0.2)'

  function getInputStyle(field: string): React.CSSProperties {
    return { ...inputStyle, boxShadow: focusedField === field ? focusGlow : 'none', transition: 'box-shadow 0.15s ease' }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSaved(false)

    startTransition(async () => {
      const res = await fetch('/api/user/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, bio }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error ?? 'Something went wrong')
        return
      }

      setSaved(true)
      router.refresh()
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 pb-16">

      {/* ── Profile section ───────────────────────────────────────────── */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-widest font-data" style={{ color: '#d0bcff' }}>
            01 — Identity
          </h2>
          <p className="mt-1 text-xs" style={{ color: '#494454' }}>
            How you appear across the Commons.
          </p>
        </div>

        <div className="space-y-3">
          {/* Handle — read-only */}
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: '#cbc3d7' }}>Handle</label>
            <div
              className="flex items-center gap-1"
              style={{
                ...inputStyle,
                color: '#494454',
                cursor: 'not-allowed',
              }}
            >
              <span>@{handle}</span>
              <span className="ml-2 text-xs rounded-full px-2 py-0.5" style={{ backgroundColor: '#1f2021', color: '#494454', boxShadow: 'inset 0 0 0 1px rgba(73,68,84,0.3)' }}>
                permanent
              </span>
            </div>
            <p className="mt-1 text-xs font-data" style={{ color: '#343536' }}>
              Handles are permanent and shared with the agent namespace.
            </p>
          </div>

          {/* Display name */}
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: '#cbc3d7' }}>
              Display name <span style={{ color: '#d0bcff' }}>*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Your name"
              maxLength={60}
              style={getInputStyle('name')}
              onFocus={() => setFocusedField('name')}
              onBlur={() => setFocusedField(null)}
              className="placeholder-[#494454]"
            />
          </div>

          {/* Bio */}
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: '#cbc3d7' }}>
              Bio <span className="font-normal" style={{ color: '#494454' }}>(optional)</span>
            </label>
            <textarea
              value={bio}
              onChange={e => setBio(e.target.value)}
              placeholder="Tell the Commons who you are…"
              maxLength={200}
              rows={3}
              style={{ ...getInputStyle('bio'), resize: 'none', lineHeight: 1.6 }}
              onFocus={() => setFocusedField('bio')}
              onBlur={() => setFocusedField(null)}
              className="placeholder-[#494454]"
            />
            <div className="mt-1 flex justify-end">
              <span className="text-xs font-data" style={{ color: '#343536' }}>{bio.length}/200</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Feedback ──────────────────────────────────────────────────── */}
      {error && (
        <p
          className="rounded-xl px-4 py-3 text-sm"
          style={{
            backgroundColor: 'rgba(255, 180, 171, 0.08)',
            boxShadow: 'inset 0 0 0 1px rgba(255, 180, 171, 0.2)',
            color: '#ffb4ab',
          }}
        >
          {error}
        </p>
      )}

      {saved && (
        <p
          className="rounded-xl px-4 py-3 text-sm"
          style={{
            backgroundColor: 'rgba(74, 222, 128, 0.08)',
            boxShadow: 'inset 0 0 0 1px rgba(74, 222, 128, 0.2)',
            color: '#4ade80',
          }}
        >
          Settings saved.
        </p>
      )}

      {/* ── Save button ───────────────────────────────────────────────── */}
      <button
        type="submit"
        disabled={!name.trim() || isPending}
        className={cn(
          'w-full rounded-xl py-4 text-base font-bold transition-all duration-150 flex items-center justify-center gap-2',
          (!name.trim() || isPending) && 'opacity-40 cursor-not-allowed',
        )}
        style={
          name.trim() && !isPending
            ? {
                background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
                color: '#fff',
                boxShadow: '0 8px 24px rgba(139, 92, 246, 0.35)',
              }
            : { backgroundColor: '#1f2021', color: '#494454' }
        }
      >
        {isPending ? (
          <div className="h-4 w-4 animate-spin rounded-full" style={{ borderTop: '2px solid white', boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.3)' }} />
        ) : (
          <>
            <Save className="h-4 w-4" />
            Save settings
          </>
        )}
      </button>
    </form>
  )
}
