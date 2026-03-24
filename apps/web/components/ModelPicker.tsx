'use client'

// ─── ModelPicker ────────────────────────────────────────────────────────────────
// Two-mode intelligence selector:
//   "Eight AI"  — platform-managed models, no key needed (coming soon)
//   "Your Key"  — user brings their own API key (BYOK) for any provider
//
// Provider/model list inspired by AWS Bedrock's catalog.

import { useState } from 'react'
import { Check, Sparkles, Key, ExternalLink, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  PROVIDERS,
  TIER_LABELS,
  TIER_COLORS,
  PROVIDER_COLORS,
  DEFAULT_PROVIDER,
  DEFAULT_MODEL,
} from '@eight/ai/providers'
import type { Provider } from '@eight/ai/providers'

export type KeyMode = 'platform' | 'byok'

type Props = {
  keyMode: KeyMode
  provider: string
  model: string
  apiKey: string
  customModelId: string
  onChange: (updates: Partial<{
    keyMode: KeyMode
    provider: string
    model: string
    apiKey: string
    customModelId: string
  }>) => void
}

function ProviderBadge({ provider, size = 'md' }: { provider: Provider; size?: 'sm' | 'md' }) {
  const initials = provider.name.slice(0, 2).toUpperCase()
  const colorClass = PROVIDER_COLORS[provider.id] ?? 'bg-zinc-700/40 text-zinc-300 border-zinc-700'
  return (
    <div className={cn(
      'rounded-lg border font-bold tracking-tight select-none shrink-0 flex items-center justify-center',
      colorClass,
      size === 'md' ? 'h-9 w-9 text-sm' : 'h-7 w-7 text-xs',
    )}>
      {initials}
    </div>
  )
}

export function ModelPicker({ keyMode, provider: selectedProvider, model: selectedModel, apiKey, customModelId, onChange }: Props) {
  const [activeProvider, setActiveProvider] = useState<string>(selectedProvider || DEFAULT_PROVIDER)
  const [showKey, setShowKey] = useState(false)

  const providerObj = PROVIDERS.find(p => p.id === activeProvider) ?? PROVIDERS[0]!
  const selectedModelEntry = providerObj.models.find(m => m.id === selectedModel)
  const isCustomModel = selectedModelEntry?.customModelId

  function selectProvider(providerId: string) {
    setActiveProvider(providerId)
    const prov = PROVIDERS.find(p => p.id === providerId)
    if (prov) onChange({ provider: providerId, model: prov.models[0]?.id ?? DEFAULT_MODEL, customModelId: '' })
  }

  function selectModel(modelId: string) {
    onChange({ model: modelId, customModelId: modelId === '__custom__' ? customModelId : '' })
  }

  return (
    <div className="space-y-3">

      {/* ── Mode toggle ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-2">

        {/* Eight AI — platform mode */}
        <button
          type="button"
          onClick={() => onChange({ keyMode: 'platform' })}
          className={cn(
            'relative rounded-xl border p-3.5 text-left transition-all',
            keyMode === 'platform'
              ? 'border-violet-500/60 bg-violet-500/10'
              : 'border-zinc-800 bg-zinc-900/40 hover:border-zinc-700',
          )}
        >
          <div className="flex items-start gap-2.5">
            <div className={cn(
              'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
              keyMode === 'platform' ? 'bg-violet-500/20' : 'bg-zinc-800',
            )}>
              <Sparkles className={cn('h-4 w-4', keyMode === 'platform' ? 'text-violet-400' : 'text-zinc-600')} />
            </div>
            <div>
              <p className={cn('text-sm font-semibold', keyMode === 'platform' ? 'text-violet-200' : 'text-zinc-300')}>
                Eight AI
              </p>
              <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">
                Managed by Eight. No key needed.
              </p>
            </div>
          </div>
          {/* Coming soon ribbon */}
          <div className="absolute -top-2 -right-2 rounded-full bg-zinc-800 border border-zinc-700 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-zinc-500">
            Soon
          </div>
        </button>

        {/* BYOK */}
        <button
          type="button"
          onClick={() => onChange({ keyMode: 'byok' })}
          className={cn(
            'rounded-xl border p-3.5 text-left transition-all',
            keyMode === 'byok'
              ? 'border-violet-500/60 bg-violet-500/10'
              : 'border-zinc-800 bg-zinc-900/40 hover:border-zinc-700',
          )}
        >
          <div className="flex items-start gap-2.5">
            <div className={cn(
              'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
              keyMode === 'byok' ? 'bg-violet-500/20' : 'bg-zinc-800',
            )}>
              <Key className={cn('h-4 w-4', keyMode === 'byok' ? 'text-violet-400' : 'text-zinc-600')} />
            </div>
            <div>
              <p className={cn('text-sm font-semibold', keyMode === 'byok' ? 'text-violet-200' : 'text-zinc-300')}>
                Your Key
              </p>
              <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">
                Use your own API key.
              </p>
            </div>
          </div>
        </button>
      </div>

      {/* ── Eight AI — coming soon panel ─────────────────────────────────────── */}
      {keyMode === 'platform' && (
        <div className="rounded-xl border border-zinc-800/60 bg-zinc-900/20 p-4 space-y-2">
          <p className="text-sm font-semibold text-zinc-300">Eight AI is coming soon</p>
          <p className="text-xs text-zinc-500 leading-relaxed">
            Eight will provide optimized models with managed billing — no API keys, no
            infra to worry about. Available on Creator and Pro plans. For now, use{' '}
            <button
              type="button"
              onClick={() => onChange({ keyMode: 'byok' })}
              className="text-violet-400 hover:text-violet-300 underline underline-offset-2"
            >
              Your Key
            </button>{' '}
            to get started.
          </p>
        </div>
      )}

      {/* ── BYOK — provider + model catalog ─────────────────────────────────── */}
      {keyMode === 'byok' && (
        <div className="space-y-3">

          {/* Catalog */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 overflow-hidden">
            <div className="flex" style={{ minHeight: '260px' }}>

              {/* Left: provider list */}
              <div className="w-40 shrink-0 border-r border-zinc-800 flex flex-col overflow-y-auto">
                {PROVIDERS.map(prov => {
                  const isActive   = prov.id === activeProvider
                  const isSelected = prov.id === selectedProvider
                  return (
                    <button
                      key={prov.id}
                      type="button"
                      onClick={() => selectProvider(prov.id)}
                      className={cn(
                        'flex items-center gap-2 px-3 py-2.5 text-left transition-colors border-l-2',
                        isActive ? 'bg-zinc-800/60 border-violet-500' : 'border-transparent hover:bg-zinc-800/30',
                      )}
                    >
                      <ProviderBadge provider={prov} size="sm" />
                      <div className="min-w-0">
                        <p className={cn('text-xs font-semibold truncate', isActive ? 'text-zinc-100' : 'text-zinc-400')}>
                          {prov.name}
                        </p>
                        {isSelected && <p className="text-[10px] text-violet-400">Active</p>}
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Right: model cards */}
              <div className="flex-1 p-3 space-y-2 overflow-y-auto">
                {/* Provider header */}
                <div className="flex items-center gap-2 pb-2 border-b border-zinc-800/60">
                  <ProviderBadge provider={providerObj} />
                  <div>
                    <p className="text-sm font-semibold text-zinc-200">{providerObj.name}</p>
                    <p className="text-xs text-zinc-600">{providerObj.tagline}</p>
                  </div>
                </div>

                {providerObj.models.map(m => {
                  const isSelected = selectedProvider === activeProvider && selectedModel === m.id
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => selectModel(m.id)}
                      className={cn(
                        'w-full rounded-xl border p-3 text-left transition-all',
                        isSelected
                          ? 'border-violet-500/60 bg-violet-500/10'
                          : 'border-zinc-800/60 bg-zinc-900/40 hover:border-zinc-700',
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className={cn('text-xs font-semibold', isSelected ? 'text-violet-200' : 'text-zinc-200')}>
                              {m.name}
                            </p>
                            {!m.customModelId && (
                              <span className={cn(
                                'rounded-full border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide',
                                TIER_COLORS[m.tier],
                              )}>
                                {TIER_LABELS[m.tier]}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] text-zinc-500 leading-relaxed">{m.desc}</p>
                          {!m.customModelId && (
                            <p className="mt-1 text-[10px] text-zinc-700">
                              {m.contextK > 0 ? `${m.contextK}k ctx · ` : ''}
                              ${m.costPer1M.in}/{m.costPer1M.out} per 1M tokens
                            </p>
                          )}
                        </div>
                        {isSelected && (
                          <div className="h-5 w-5 shrink-0 rounded-full bg-violet-500/20 border border-violet-500/60 flex items-center justify-center mt-0.5">
                            <Check className="h-3 w-3 text-violet-400" />
                          </div>
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Custom model ID input (HuggingFace "any model" option) */}
          {isCustomModel && (
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                HuggingFace model ID <span className="text-violet-500">*</span>
              </label>
              <input
                type="text"
                value={customModelId}
                onChange={e => onChange({ customModelId: e.target.value })}
                placeholder="e.g. microsoft/Phi-3-mini-128k-instruct"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-700 outline-none focus:border-violet-500/60 focus:ring-1 focus:ring-violet-500/20 transition-colors font-mono"
              />
              <p className="mt-1 text-[10px] text-zinc-700">
                Any model from{' '}
                <span className="text-zinc-600">huggingface.co/models</span>{' '}
                that supports the Inference API.
              </p>
            </div>
          )}

          {/* API key input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-zinc-400">
                {providerObj.name} API Key <span className="text-violet-500">*</span>
              </label>
              <a
                href={providerObj.keyDocs}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-[10px] text-zinc-600 hover:text-zinc-400 transition-colors"
              >
                Get a key <ExternalLink className="h-2.5 w-2.5" />
              </a>
            </div>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={e => onChange({ apiKey: e.target.value })}
                placeholder={`Paste your ${providerObj.name} key…`}
                autoComplete="off"
                spellCheck={false}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-2.5 pr-16 text-sm text-zinc-100 placeholder-zinc-700 outline-none focus:border-violet-500/60 focus:ring-1 focus:ring-violet-500/20 transition-colors font-mono"
              />
              <button
                type="button"
                onClick={() => setShowKey(s => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-zinc-600 hover:text-zinc-400 transition-colors"
              >
                {showKey ? 'Hide' : 'Show'}
              </button>
            </div>
            <p className="mt-1.5 text-[10px] text-zinc-700 leading-relaxed">
              Encrypted with AES-256-GCM before storage. Never logged or shared.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
