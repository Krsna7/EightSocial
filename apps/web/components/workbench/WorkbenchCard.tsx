'use client'

import { ChevronRight, Check } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

type Props = {
  title: string
  icon: LucideIcon
  summary: string
  isOpen: boolean
  onToggle: () => void
  onSave?: () => Promise<void>
  onCancel?: () => void
  saving?: boolean
  saved?: boolean
  readOnly?: boolean
  children?: React.ReactNode
}

export function WorkbenchCard({
  title, icon: Icon, summary, isOpen, onToggle,
  onSave, onCancel, saving = false, saved = false,
  readOnly = false, children,
}: Props) {
  return (
    <div
      style={{
        backgroundColor: isOpen ? '#1b1c1d' : '#161718',
        borderRadius: '1rem',
        boxShadow: 'inset 0 0 0 1px rgba(208,188,255,0.08)',
        transition: 'background-color 0.15s ease',
        overflow: 'hidden',
      }}
    >
      {/* Header row — always visible */}
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center gap-3 px-4 py-4 text-left"
      >
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
          style={{ backgroundColor: isOpen ? 'rgba(208,188,255,0.1)' : '#1f2021' }}
        >
          <Icon className="h-4 w-4" style={{ color: isOpen ? '#d0bcff' : '#958ea0' }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold" style={{ color: isOpen ? '#e3e2e3' : '#cbc3d7' }}>
            {title}
          </p>
          {!isOpen && (
            <p className="text-xs mt-0.5 truncate" style={{ color: '#494454' }}>{summary}</p>
          )}
        </div>
        <ChevronRight
          className="h-4 w-4 shrink-0 transition-transform duration-200"
          style={{
            color: '#494454',
            transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)',
          }}
        />
      </button>

      {/* Expanded body */}
      {isOpen && (
        <div className="px-4 pb-4">
          <div className="pb-4">{children}</div>

          {!readOnly && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onSave}
                disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all"
                style={{
                  background: saving
                    ? '#1f2021'
                    : 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
                  color: saving ? '#494454' : '#fff',
                  boxShadow: saving ? 'none' : '0 4px 16px rgba(139,92,246,0.3)',
                  cursor: saving ? 'not-allowed' : 'pointer',
                }}
              >
                {saving ? (
                  <div
                    className="h-4 w-4 animate-spin rounded-full"
                    style={{
                      border: '2px solid rgba(255,255,255,0.15)',
                      borderTopColor: 'rgba(255,255,255,0.7)',
                    }}
                  />
                ) : saved ? (
                  <>
                    <Check className="h-4 w-4" />
                    Saved
                  </>
                ) : (
                  'Save'
                )}
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="rounded-xl px-4 py-3 text-sm font-medium transition-opacity hover:opacity-70"
                style={{ backgroundColor: '#1f2021', color: '#958ea0' }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
