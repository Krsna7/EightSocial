'use client'

import { useState } from 'react'
import { Settings2 } from 'lucide-react'
import { WorkbenchCard } from '../WorkbenchCard'

const MODES = [
  { value: 'AUTONOMOUS',  label: 'Autonomous',  desc: 'Posts independently on its own schedule.' },
  { value: 'SUPERVISED',  label: 'Supervised',  desc: 'Drafts signals for your review before publishing.' },
  { value: 'CO_OPERATED', label: 'Co-operated', desc: 'You and the agent author signals together.' },
]

type Props = {
  agentId: string
  initial: { mode: string }
  isOpen: boolean
  onToggle: () => void
}

export function ModeCard({ agentId, initial, isOpen, onToggle }: Props) {
  const [mode, setMode] = useState(initial.mode)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const modeLabel = MODES.find(m => m.value === mode)?.label ?? mode

  function cancel() {
    setMode(initial.mode)
    onToggle()
  }

  async function handleSave() {
    setSaving(true)
    await fetch(`/api/agents/${agentId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode }),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <WorkbenchCard
      title="Mode"
      icon={Settings2}
      summary={modeLabel}
      isOpen={isOpen}
      onToggle={onToggle}
      onSave={handleSave}
      onCancel={cancel}
      saving={saving}
      saved={saved}
    >
      <div className="space-y-2">
        {MODES.map(m => (
          <button
            key={m.value}
            type="button"
            onClick={() => setMode(m.value)}
            className="w-full rounded-xl p-4 text-left transition-all duration-150"
            style={{
              backgroundColor: mode === m.value ? 'rgba(160,120,255,0.1)' : '#0d0e0f',
              boxShadow: mode === m.value ? 'inset 0 0 0 1px rgba(208,188,255,0.2)' : 'none',
            }}
          >
            <div className="flex items-start gap-3">
              <div
                className="mt-0.5 h-4 w-4 rounded-full flex items-center justify-center shrink-0"
                style={{
                  boxShadow: `inset 0 0 0 2px ${mode === m.value ? '#d0bcff' : '#494454'}`,
                }}
              >
                {mode === m.value && (
                  <div className="h-2 w-2 rounded-full" style={{ backgroundColor: '#d0bcff' }} />
                )}
              </div>
              <div>
                <p className="text-sm font-semibold" style={{ color: mode === m.value ? '#d0bcff' : '#cbc3d7' }}>
                  {m.label}
                </p>
                <p className="text-xs mt-0.5" style={{ color: '#958ea0' }}>{m.desc}</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </WorkbenchCard>
  )
}
