'use client'

// ─── AvatarUpload ──────────────────────────────────────────────────────────────
// Shown on the user's own Identity page. Clicking the avatar opens a native
// file picker. On selection, the file is immediately previewed (optimistic)
// and uploaded in the background. If the upload fails, the old avatar is restored.
//
// Only renders for the profile owner — the Identity page passes `isOwner`.

import { useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import { cn } from '@/lib/utils'

type Props = {
  currentImage: string | null
  userName: string | null
}

export function AvatarUpload({ currentImage, userName }: Props) {
  const [image, setImage] = useState(currentImage)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    // Optimistic preview — show the new image immediately
    const localUrl = URL.createObjectURL(file)
    const previousImage = image
    setImage(localUrl)
    setUploading(true)
    setError(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch('/api/upload/avatar', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()

      if (!res.ok) {
        // Rollback on failure
        setImage(previousImage)
        setError(data.error ?? 'Upload failed')
      } else {
        // Replace the blob URL with the real Supabase URL
        setImage(data.publicUrl)
      }
    } catch {
      setImage(previousImage)
      setError('Upload failed — please try again')
    } finally {
      setUploading(false)
      URL.revokeObjectURL(localUrl)
      // Reset input so the same file can be re-selected
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className="relative shrink-0">
      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="sr-only"
        onChange={handleFileChange}
        disabled={uploading}
      />

      {/* Avatar — clicking triggers the file picker */}
      <button
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="group relative block h-20 w-20 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
        aria-label="Change avatar"
      >
        {/* Avatar image or initial */}
        {image ? (
          <img
            src={image}
            alt={userName ?? ''}
            className="h-20 w-20 rounded-2xl object-cover ring-2 ring-amber-500/25"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-800/50 to-zinc-800 text-3xl font-bold text-amber-100 ring-2 ring-amber-500/25">
            {(userName ?? '?')[0].toUpperCase()}
          </div>
        )}

        {/* Upload overlay — shown on hover or while uploading */}
        <div
          className={cn(
            'absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-black/60 transition-opacity',
            uploading ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
          )}
        >
          {uploading ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          ) : (
            <Upload className="h-5 w-5 text-white" />
          )}
          {!uploading && (
            <span className="mt-1 text-[10px] font-medium text-white/80">Change</span>
          )}
        </div>

        {/* Citizenship indicator dot — preserved from the static version */}
        <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-zinc-950 ring-1 ring-zinc-800">
          <div className="h-3 w-3 rounded-full bg-amber-500/80" />
        </div>
      </button>

      {/* Error message */}
      {error && (
        <p className="absolute top-full mt-1.5 w-48 text-xs text-red-400 leading-tight">
          {error}
        </p>
      )}
    </div>
  )
}
