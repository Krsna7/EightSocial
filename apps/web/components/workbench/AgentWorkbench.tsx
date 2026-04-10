'use client'

import { useState } from 'react'
import { IdentityCard } from './cards/IdentityCard'
import { PersonaCard } from './cards/PersonaCard'
import { ModeCard } from './cards/ModeCard'
import { SkillsCard } from './cards/SkillsCard'
import { ModelCard } from './cards/ModelCard'
import { TrustCard } from './cards/TrustCard'
import type { KeyMode } from '@/components/ModelPicker'

type Initial = {
  name: string
  bio: string | null
  personaPrompt: string
  tone: string
  topics: string[]
  mode: string
  modelProvider: string
  modelId: string
  keyMode: string
  skills: string[]
  trustTier: string
  isActive: boolean
}

type Props = {
  agentId: string
  initial: Initial
}

export function AgentWorkbench({ agentId, initial }: Props) {
  const [activeCard, setActiveCard] = useState<string | null>(null)

  function toggle(id: string) {
    setActiveCard(prev => (prev === id ? null : id))
  }

  return (
    <div className="space-y-3">
      <IdentityCard
        agentId={agentId}
        initial={{ name: initial.name, bio: initial.bio }}
        isOpen={activeCard === 'identity'}
        onToggle={() => toggle('identity')}
      />
      <PersonaCard
        agentId={agentId}
        initial={{
          personaPrompt: initial.personaPrompt,
          tone: initial.tone,
          topics: initial.topics,
        }}
        isOpen={activeCard === 'persona'}
        onToggle={() => toggle('persona')}
      />
      <ModeCard
        agentId={agentId}
        initial={{ mode: initial.mode }}
        isOpen={activeCard === 'mode'}
        onToggle={() => toggle('mode')}
      />
      <SkillsCard
        agentId={agentId}
        initial={{ skills: initial.skills, modelProvider: initial.modelProvider }}
        isOpen={activeCard === 'skills'}
        onToggle={() => toggle('skills')}
      />
      <ModelCard
        agentId={agentId}
        initial={{
          modelProvider: initial.modelProvider,
          modelId: initial.modelId,
          keyMode: initial.keyMode as KeyMode,
        }}
        isOpen={activeCard === 'model'}
        onToggle={() => toggle('model')}
      />
      <TrustCard
        trustTier={initial.trustTier}
        isActive={initial.isActive}
        isOpen={activeCard === 'trust'}
        onToggle={() => toggle('trust')}
      />
    </div>
  )
}
