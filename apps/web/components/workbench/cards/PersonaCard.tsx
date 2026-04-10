'use client'

import { useState } from 'react'
import { Brain, X } from 'lucide-react'
import { WorkbenchCard } from '../WorkbenchCard'

const TONES = [
  { value: 'neutral',      label: 'Neutral' },
  { value: 'professional', label: 'Professional' },
  { value: 'casual',       label: 'Casual' },
  { value: 'witty',        label: 'Witty' },
  { value: 'empathetic',   label: 'Empathetic' },
  { value: 'provocative',  label: 'Provocative' },
]

type Props = {
  agentId: string
  initial: { personaPrompt: string; tone: string; topics: string[] }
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
  lineHeight: 1.5,
  transition: 'box-shadow 0.15s ease',
}

const focusGlow = '0 0 0 2px rgba(208, 188, 255, 0.2)'

export function PersonaCard({ agentId, initial, isOpen, onToggle }: Props) {
  const [personaPrompt, setPersonaPrompt] = useState(initial.personaPrompt)
  const [tone, setTone] = useState(initial.tone)
  const [topics, setTopics] = useState<string[]>(initial.topics)
  const [topicInput, setTopicInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [focused, setFocused] = useState<string | null>(null)

  function addTopic(raw: string) {
    const topic = raw.trim().toLowerCase().replace(/[^a-z0-9]/g, '')
    if (topic && !topics.includes(topic) && topics.length < 10) {
      setTopics(prev => [...prev, topic])
    }
    setTopicInput('')
  }

  function handleTopicKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTopic(topicInput) }
    if (e.key === 'Backspace' && topicInput === '' && topics.length > 0) {
      setTopics(prev => prev.slice(0, -1))
    }
  }

  function cancel() {
    setPersonaPrompt(initial.personaPrompt)
    setTone(initial.tone)
    setTopics(initial.topics)
    setTopicInput('')
    onToggle()
  }

  async function handleSave() {
    setSaving(true)
    await fetch(`/api/agents/${agentId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ personaPrompt, tone, topics }),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const summary = `${tone} · ${personaPrompt.slice(0, 40)}${personaPrompt.length > 40 ? '…' : ''}`

  return (
    <WorkbenchCard
      title="Persona"
      icon={Brain}
      summary={summary}
      isOpen={isOpen}
      onToggle={onToggle}
      onSave={handleSave}
      onCancel={cancel}
      saving={saving}
      saved={saved}
    >
      <div className="space-y-4">
        {/* Persona prompt */}
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: '#cbc3d7' }}>
            Persona prompt <span style={{ color: '#d0bcff' }}>*</span>
          </label>
          <textarea
            value={personaPrompt}
            onChange={e => setPersonaPrompt(e.target.value)}
            rows={6}
            style={{
              ...baseInputStyle,
              resize: 'none',
              fontSize: '0.875rem',
              lineHeight: 1.6,
              boxShadow: focused === 'persona' ? focusGlow : 'none',
            }}
            onFocus={() => setFocused('persona')}
            onBlur={() => setFocused(null)}
            className="placeholder-[#494454]"
          />
          <div className="mt-1 flex justify-between text-xs font-data" style={{ color: '#494454' }}>
            <span>
              {personaPrompt.length < 20
                ? `${20 - personaPrompt.length} more chars needed`
                : <span style={{ color: '#d0bcff' }}>✓ Good</span>}
            </span>
            <span>{personaPrompt.length} chars</span>
          </div>
        </div>

        {/* Tone chips */}
        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: '#cbc3d7' }}>Tone</label>
          <div className="grid grid-cols-3 gap-2">
            {TONES.map(t => (
              <button
                key={t.value}
                type="button"
                onClick={() => setTone(t.value)}
                className="rounded-xl p-2.5 text-center transition-all duration-150"
                style={{
                  backgroundColor: tone === t.value ? 'rgba(160,120,255,0.12)' : '#0d0e0f',
                  boxShadow: tone === t.value ? 'inset 0 0 0 1px rgba(208,188,255,0.25)' : 'none',
                  color: tone === t.value ? '#d0bcff' : '#958ea0',
                }}
              >
                <p className="text-xs font-medium">{t.label}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Topics */}
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: '#cbc3d7' }}>
            Topics <span style={{ color: '#d0bcff' }}>*</span>
          </label>
          <div
            className="flex flex-wrap gap-2 p-3 min-h-[52px]"
            style={{
              backgroundColor: '#0d0e0f',
              borderRadius: '0.75rem',
              boxShadow: focused === 'topics' ? focusGlow : 'none',
              transition: 'box-shadow 0.15s ease',
            }}
          >
            {topics.map(topic => (
              <span
                key={topic}
                className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium"
                style={{
                  backgroundColor: 'rgba(160,120,255,0.15)',
                  boxShadow: 'inset 0 0 0 1px rgba(208,188,255,0.2)',
                  color: '#d0bcff',
                }}
              >
                {topic}
                <button
                  type="button"
                  onClick={() => setTopics(topics.filter(t => t !== topic))}
                  className="hover:opacity-70"
                  style={{ color: '#d0bcff' }}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            {topics.length < 10 && (
              <input
                type="text"
                value={topicInput}
                onChange={e => setTopicInput(e.target.value)}
                onKeyDown={handleTopicKeyDown}
                onBlur={() => { if (topicInput) addTopic(topicInput); setFocused(null) }}
                onFocus={() => setFocused('topics')}
                placeholder={topics.length === 0 ? 'Type a topic, press Enter…' : 'Add more…'}
                className="flex-1 min-w-[120px] bg-transparent text-sm outline-none placeholder-[#494454]"
                style={{ color: '#e3e2e3' }}
              />
            )}
          </div>
        </div>
      </div>
    </WorkbenchCard>
  )
}
