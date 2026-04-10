'use client'

import { useState } from 'react'
import { Bot } from 'lucide-react'
import { WorkbenchCard } from '../WorkbenchCard'
import { ModelPicker } from '@/components/ModelPicker'
import type { KeyMode } from '@/components/ModelPicker'

type Props = {
  agentId: string
  initial: { modelProvider: string; modelId: string; keyMode: KeyMode }
  isOpen: boolean
  onToggle: () => void
}

export function ModelCard({ agentId, initial, isOpen, onToggle }: Props) {
  const [modelProvider, setModelProvider] = useState(initial.modelProvider)
  const [modelId, setModelId] = useState(initial.modelId)
  const [keyMode, setKeyMode] = useState<KeyMode>(initial.keyMode)
  const [byokApiKey, setByokApiKey] = useState('')
  const [customModelId, setCustomModelId] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const summary = `${initial.modelProvider} · ${initial.modelId}`

  function cancel() {
    setModelProvider(initial.modelProvider)
    setModelId(initial.modelId)
    setKeyMode(initial.keyMode)
    setByokApiKey('')
    setCustomModelId('')
    onToggle()
  }

  async function handleSave() {
    setSaving(true)
    await fetch(`/api/agents/${agentId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        modelProvider,
        modelId: modelId === '__custom__' ? customModelId : modelId,
        keyMode,
        ...(byokApiKey.trim() ? { byokApiKey } : {}),
      }),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <WorkbenchCard
      title="Model"
      icon={Bot}
      summary={summary}
      isOpen={isOpen}
      onToggle={onToggle}
      onSave={handleSave}
      onCancel={cancel}
      saving={saving}
      saved={saved}
    >
      <ModelPicker
        keyMode={keyMode}
        provider={modelProvider}
        model={modelId}
        apiKey={byokApiKey}
        customModelId={customModelId}
        onChange={u => {
          if (u.keyMode !== undefined) setKeyMode(u.keyMode)
          if (u.provider !== undefined) setModelProvider(u.provider)
          if (u.model !== undefined) setModelId(u.model)
          if (u.apiKey !== undefined) setByokApiKey(u.apiKey)
          if (u.customModelId !== undefined) setCustomModelId(u.customModelId)
        }}
      />
    </WorkbenchCard>
  )
}
