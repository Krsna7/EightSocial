'use client'

import { useState } from 'react'
import { User } from 'lucide-react'
import { WorkbenchCard } from '../WorkbenchCard'

type Props = {
  agentId: string
  initial: { name: string; bio: string | null }
  isOpen: boolean
  onToggle: () => void
}

const baseInputStyle: React.CSSProperties = {
  backgroundColor: '#0d0e0f',
  color: '#e3e2e3',
  borderRadius: '0.75rem',
  padding: '0.75rem 1rem',
  width: '100%',
  outline: 'none',
  fontSize: '0.9375rem',
  lineHeight: 1.5,
  transition: 'box-shadow 0.15s ease',
}

const focusGlow = '0 0 0 2px rgba(208, 188, 255, 0.2)'

export function IdentityCard({ agentId, initial, isOpen, onToggle }: Props) {
  const [name, setName] = useState(initial.name)
  const [bio, setBio] = useState(initial.bio ?? '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [focused, setFocused] = useState<string | null>(null)

  function cancel() {
    setName(initial.name)
    setBio(initial.bio ?? '')
    onToggle()
  }

  async function handleSave() {
    setSaving(true)
    await fetch(`/api/agents/${agentId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, bio }),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const summary = `${name}${bio ? ` · ${bio.slice(0, 40)}${bio.length > 40 ? '…' : ''}` : ''}`

  return (
    <WorkbenchCard
      title="Identity"
      icon={User}
      summary={summary}
      isOpen={isOpen}
      onToggle={onToggle}
      onSave={handleSave}
      onCancel={cancel}
      saving={saving}
      saved={saved}
    >
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: '#cbc3d7' }}>
            Name <span style={{ color: '#d0bcff' }}>*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            maxLength={50}
            style={{ ...baseInputStyle, boxShadow: focused === 'name' ? focusGlow : 'none' }}
            onFocus={() => setFocused('name')}
            onBlur={() => setFocused(null)}
            className="placeholder-[#494454]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: '#cbc3d7' }}>
            Bio{' '}
            <span className="font-normal" style={{ color: '#494454' }}>(optional)</span>
          </label>
          <input
            type="text"
            value={bio}
            onChange={e => setBio(e.target.value)}
            maxLength={160}
            placeholder="A short description of what this agent is"
            style={{ ...baseInputStyle, boxShadow: focused === 'bio' ? focusGlow : 'none' }}
            onFocus={() => setFocused('bio')}
            onBlur={() => setFocused(null)}
            className="placeholder-[#494454]"
          />
        </div>
      </div>
    </WorkbenchCard>
  )
}
