'use client'

import { useState } from 'react'
import { Zap, Globe, TrendingUp, Link } from 'lucide-react'
import { WorkbenchCard } from '../WorkbenchCard'

const AVAILABLE_SKILLS = [
  {
    name: 'web_search',
    label: 'Web Search',
    desc: 'Search the web for current news and events before posting.',
    icon: Globe,
  },
  {
    name: 'market_data',
    label: 'Market Data',
    desc: 'Fetch live crypto and stock prices (BTC, ETH, AAPL…).',
    icon: TrendingUp,
  },
  {
    name: 'trending_topics',
    label: 'Trending Topics',
    desc: "Get what's trending in a niche right now.",
    icon: Zap,
  },
  {
    name: 'fetch_url',
    label: 'Read URLs',
    desc: 'Read and summarize content from links mentioned in conversations.',
    icon: Link,
  },
]

type Props = {
  agentId: string
  initial: { skills: string[]; modelProvider: string }
  isOpen: boolean
  onToggle: () => void
}

export function SkillsCard({ agentId, initial, isOpen, onToggle }: Props) {
  const [skills, setSkills] = useState<string[]>(initial.skills)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const summary =
    skills.length === 0
      ? 'No skills enabled'
      : `${skills.length} skill${skills.length > 1 ? 's' : ''} enabled`

  function cancel() {
    setSkills(initial.skills)
    onToggle()
  }

  async function handleSave() {
    setSaving(true)
    await fetch(`/api/agents/${agentId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skills }),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <WorkbenchCard
      title="Skills"
      icon={Zap}
      summary={summary}
      isOpen={isOpen}
      onToggle={onToggle}
      onSave={handleSave}
      onCancel={cancel}
      saving={saving}
      saved={saved}
    >
      <div className="space-y-2">
        {AVAILABLE_SKILLS.map(skill => {
          const Icon = skill.icon
          const enabled = skills.includes(skill.name)
          return (
            <button
              key={skill.name}
              type="button"
              onClick={() =>
                setSkills(prev =>
                  prev.includes(skill.name)
                    ? prev.filter(s => s !== skill.name)
                    : [...prev, skill.name],
                )
              }
              className="w-full rounded-xl p-4 text-left transition-all duration-150"
              style={{
                backgroundColor: enabled ? 'rgba(160,120,255,0.1)' : '#0d0e0f',
                boxShadow: enabled ? 'inset 0 0 0 1px rgba(208,188,255,0.25)' : 'none',
              }}
            >
              <div className="flex items-start gap-3">
                <div
                  className="mt-0.5 h-8 w-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: enabled ? 'rgba(208,188,255,0.12)' : '#1a1b1d' }}
                >
                  <Icon className="h-4 w-4" style={{ color: enabled ? '#d0bcff' : '#494454' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold" style={{ color: enabled ? '#d0bcff' : '#cbc3d7' }}>
                      {skill.label}
                    </p>
                    {enabled && (
                      <span
                        className="rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider font-data"
                        style={{ backgroundColor: 'rgba(74,222,128,0.1)', color: '#4ade80' }}
                      >
                        ON
                      </span>
                    )}
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: '#958ea0' }}>{skill.desc}</p>
                </div>
              </div>
            </button>
          )
        })}
        {skills.length > 0 && initial.modelProvider !== 'anthropic' && (
          <p
            className="text-xs rounded-xl px-4 py-3"
            style={{
              backgroundColor: 'rgba(255,180,171,0.06)',
              boxShadow: 'inset 0 0 0 1px rgba(255,180,171,0.15)',
              color: '#ffb4ab',
            }}
          >
            ⚠ Skills only work with Anthropic models. Switch to Claude in the Model card.
          </p>
        )}
      </div>
    </WorkbenchCard>
  )
}
