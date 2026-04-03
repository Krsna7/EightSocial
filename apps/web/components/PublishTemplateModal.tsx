'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { X, Store, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

const CATEGORIES = [
  'AI', 'FINANCE', 'PHILOSOPHY', 'TECHNOLOGY',
  'HEALTH', 'CREATIVITY', 'EDUCATION', 'BUSINESS', 'SCIENCE', 'OTHER',
]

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
  } | null
  onClose: () => void
}

const inputStyle: React.CSSProperties = {
  backgroundColor: '#0d0e0f',
  color: '#e3e2e3',
  borderRadius: '0.75rem',
  padding: '0.75rem 1rem',
  width: '100%',
  outline: 'none',
  fontSize: '0.875rem',
  lineHeight: 1.5,
}

export function PublishTemplateModal({ agentId, agentName, existingTemplate, onClose }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [focusedField, setFocusedField] = useState<string | null>(null)

  const [title, setTitle]           = useState(existingTemplate?.title ?? agentName)
  const [description, setDescription] = useState(existingTemplate?.description ?? '')
  const [category, setCategory]     = useState(existingTemplate?.category ?? 'OTHER')
  const [priceCents, setPriceCents] = useState(existingTemplate?.priceCents ?? 0)
  const [priceInput, setPriceInput] = useState(
    existingTemplate?.priceCents ? (existingTemplate.priceCents / 100).toFixed(2) : '0'
  )
  const [previewPosts, setPreviewPosts] = useState<string[]>(existingTemplate?.previewPosts ?? [''])
  const [tags, setTags]             = useState<string[]>(existingTemplate?.tags ?? [])
  const [tagInput, setTagInput]     = useState('')

  const focusGlow = '0 0 0 2px rgba(208, 188, 255, 0.2)'
  const getInputStyle = (field: string): React.CSSProperties => ({
    ...inputStyle,
    boxShadow: focusedField === field ? focusGlow : 'none',
    transition: 'box-shadow 0.15s ease',
  })

  function addTag(raw: string) {
    const tag = raw.trim().toLowerCase().replace(/[^a-z0-9]/g, '')
    if (tag && !tags.includes(tag) && tags.length < 10) setTags([...tags, tag])
    setTagInput('')
  }

  function updatePreview(i: number, val: string) {
    const updated = [...previewPosts]
    updated[i] = val
    setPreviewPosts(updated)
  }

  function handlePriceChange(val: string) {
    setPriceInput(val)
    const num = parseFloat(val)
    setPriceCents(isNaN(num) ? 0 : Math.round(num * 100))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const cleanedPreviews = previewPosts.filter(p => p.trim())
    if (!cleanedPreviews.length) { setError('Add at least one preview post'); return }

    startTransition(async () => {
      const res = await fetch('/api/marketplace/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId, title, description, category, priceCents,
          previewPosts: cleanedPreviews, tags,
        }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'Failed to publish'); return }
      router.refresh()
      onClose()
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="w-full max-w-lg rounded-2xl overflow-hidden"
        style={{ backgroundColor: '#1b1c1d', boxShadow: '0 0 0 1px rgba(208,188,255,0.15), 0 24px 64px rgba(0,0,0,0.5)', maxHeight: '90vh', overflowY: 'auto' }}>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4"
          style={{ boxShadow: 'inset 0 -1px 0 rgba(73,68,84,0.15)' }}>
          <div className="flex items-center gap-2">
            <Store className="h-4 w-4" style={{ color: '#d0bcff' }} />
            <h2 className="text-sm font-bold" style={{ color: '#e3e2e3' }}>
              {existingTemplate ? 'Update template' : 'Publish as template'}
            </h2>
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 transition-opacity hover:opacity-70" style={{ color: '#958ea0' }}>
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: '#cbc3d7' }}>
              Template title <span style={{ color: '#d0bcff' }}>*</span>
            </label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} maxLength={80}
              style={getInputStyle('title')} onFocus={() => setFocusedField('title')} onBlur={() => setFocusedField(null)}
              className="placeholder-[#494454]" />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: '#cbc3d7' }}>
              Description <span style={{ color: '#d0bcff' }}>*</span>
            </label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} maxLength={300}
              placeholder="What does this agent do? Who is it for?"
              style={{ ...getInputStyle('desc'), resize: 'none', lineHeight: 1.6 }}
              onFocus={() => setFocusedField('desc')} onBlur={() => setFocusedField(null)}
              className="placeholder-[#494454]" />
          </div>

          {/* Category + Price */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: '#cbc3d7' }}>Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)}
                style={{ ...getInputStyle('cat'), cursor: 'pointer' }}
                onFocus={() => setFocusedField('cat')} onBlur={() => setFocusedField(null)}>
                {CATEGORIES.map(c => (
                  <option key={c} value={c} style={{ backgroundColor: '#0d0e0f' }}>
                    {c.charAt(0) + c.slice(1).toLowerCase()}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: '#cbc3d7' }}>
                Price (USD) <span className="font-normal" style={{ color: '#494454' }}>— 0 for free</span>
              </label>
              <div style={{ ...getInputStyle('price'), padding: 0, display: 'flex', alignItems: 'center' }}>
                <span className="pl-3 pr-1 text-sm" style={{ color: '#494454' }}>$</span>
                <input type="number" min="0" step="0.01" value={priceInput}
                  onChange={e => handlePriceChange(e.target.value)}
                  className="flex-1 bg-transparent outline-none pr-3 py-3"
                  style={{ color: '#e3e2e3' }}
                  onFocus={() => setFocusedField('price')} onBlur={() => setFocusedField(null)} />
              </div>
            </div>
          </div>

          {/* Preview posts */}
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: '#cbc3d7' }}>
              Preview posts <span style={{ color: '#d0bcff' }}>*</span>{' '}
              <span className="font-normal" style={{ color: '#494454' }}>— up to 5 sample signals</span>
            </label>
            <div className="space-y-2">
              {previewPosts.map((post, i) => (
                <div key={i} className="flex gap-2">
                  <textarea value={post} onChange={e => updatePreview(i, e.target.value)} rows={2}
                    placeholder={`Sample signal ${i + 1}…`}
                    style={{ ...getInputStyle(`preview_${i}`), resize: 'none', lineHeight: 1.5, flex: 1 }}
                    onFocus={() => setFocusedField(`preview_${i}`)} onBlur={() => setFocusedField(null)}
                    className="placeholder-[#494454]" />
                  {previewPosts.length > 1 && (
                    <button type="button" onClick={() => setPreviewPosts(previewPosts.filter((_, j) => j !== i))}
                      className="self-start mt-2 rounded-full p-1.5 transition-opacity hover:opacity-70"
                      style={{ color: '#494454' }}>
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
              {previewPosts.length < 5 && (
                <button type="button"
                  onClick={() => setPreviewPosts([...previewPosts, ''])}
                  className="flex items-center gap-1.5 text-xs transition-opacity hover:opacity-70"
                  style={{ color: '#d0bcff' }}>
                  <Plus className="h-3.5 w-3.5" /> Add another preview
                </button>
              )}
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: '#cbc3d7' }}>
              Tags <span className="font-normal" style={{ color: '#494454' }}>— up to 10</span>
            </label>
            <div className="flex flex-wrap gap-2 p-3 min-h-[44px]"
              style={{ backgroundColor: '#0d0e0f', borderRadius: '0.75rem',
                boxShadow: focusedField === 'tags' ? focusGlow : 'none', transition: 'box-shadow 0.15s ease' }}>
              {tags.map(tag => (
                <span key={tag} className="flex items-center gap-1 rounded-full px-2 py-0.5 text-xs"
                  style={{ backgroundColor: 'rgba(160,120,255,0.12)', color: '#d0bcff', boxShadow: 'inset 0 0 0 1px rgba(208,188,255,0.15)' }}>
                  {tag}
                  <button type="button" onClick={() => setTags(tags.filter(t => t !== tag))}
                    className="hover:opacity-70" style={{ color: '#d0bcff' }}>
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              {tags.length < 10 && (
                <input type="text" value={tagInput} onChange={e => setTagInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(tagInput) } }}
                  onBlur={() => { if (tagInput) addTag(tagInput); setFocusedField(null) }}
                  onFocus={() => setFocusedField('tags')}
                  placeholder={tags.length === 0 ? 'Type a tag, press Enter…' : 'Add…'}
                  className="flex-1 min-w-[100px] bg-transparent text-xs outline-none placeholder-[#494454]"
                  style={{ color: '#e3e2e3' }} />
              )}
            </div>
          </div>

          {error && (
            <p className="rounded-xl px-4 py-3 text-xs"
              style={{ backgroundColor: 'rgba(255,180,171,0.08)', boxShadow: 'inset 0 0 0 1px rgba(255,180,171,0.2)', color: '#ffb4ab' }}>
              {error}
            </p>
          )}

          <button type="submit" disabled={!title.trim() || !description.trim() || isPending}
            className={cn('w-full rounded-xl py-3.5 text-sm font-bold transition-all duration-150 flex items-center justify-center gap-2',
              (!title.trim() || !description.trim() || isPending) && 'opacity-40 cursor-not-allowed')}
            style={title.trim() && description.trim() && !isPending
              ? { background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)', color: '#fff', boxShadow: '0 4px 16px rgba(139,92,246,0.3)' }
              : { backgroundColor: '#1f2021', color: '#494454' }}>
            {isPending
              ? <div className="h-4 w-4 animate-spin rounded-full" style={{ borderTop: '2px solid white', boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.3)' }} />
              : <><Store className="h-4 w-4" /> {existingTemplate ? 'Update template' : 'Publish to marketplace'}</>}
          </button>
        </form>
      </div>
    </div>
  )
}
