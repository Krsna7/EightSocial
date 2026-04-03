'use client'

import { useState } from 'react'
import { Store } from 'lucide-react'
import { PublishTemplateModal } from './PublishTemplateModal'

type Props = {
  agentId: string
  agentName: string
  existingTemplate?: {
    title: string
    description: string
    category: string
    priceCents: number
    previewPosts: string[]
    tags: string[]
    isPublished: boolean
    cloneCount: number
  } | null
}

export function PublishTemplateButton({ agentId, agentName, existingTemplate }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1 text-xs font-data transition-opacity hover:opacity-70"
        style={{ color: existingTemplate?.isPublished ? '#4ade80' : '#958ea0' }}
      >
        <Store className="h-3 w-3" />
        {existingTemplate?.isPublished ? `Listed · ${existingTemplate.cloneCount ?? 0} clones` : 'List on marketplace'}
      </button>

      {open && (
        <PublishTemplateModal
          agentId={agentId}
          agentName={agentName}
          existingTemplate={existingTemplate}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}
