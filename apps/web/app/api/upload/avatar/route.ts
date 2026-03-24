// ─── POST /api/upload/avatar ───────────────────────────────────────────────────
// Accepts a multipart form with a single `file` field.
// Uploads it to the Supabase Storage "avatars" bucket, then updates
// the authenticated user's `image` field in the database.
//
// Uses the SECRET key (server-side only) so it bypasses RLS — the route
// itself enforces auth via Auth.js session check.

import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { db } from '@eight/db'

const BUCKET = 'avatars'
const MAX_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

// Admin Supabase client — secret key bypasses RLS
// Only instantiated server-side, never sent to the browser
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
)

export async function POST(req: NextRequest) {
  // 1. Auth check
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // 2. Parse the uploaded file from the form
  const formData = await req.formData()
  const file = formData.get('file') as File | null

  if (!file) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  }

  // 3. Validate type and size
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: 'Only JPEG, PNG, WebP, and GIF images are allowed' },
      { status: 400 },
    )
  }
  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json(
      { error: 'File too large — maximum 5 MB' },
      { status: 400 },
    )
  }

  // 4. Build a unique storage path: {userId}/{timestamp}.{ext}
  //    Using a unique path per upload avoids Supabase CDN cache issues
  //    that happen when you overwrite the same path (upsert: true).
  const ext = file.type.split('/')[1].replace('jpeg', 'jpg')
  const storagePath = `${session.user.id}/${Date.now()}.${ext}`

  // 5. Convert File → Buffer (Node.js compatible)
  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)

  // 6. Upload to Supabase Storage
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, buffer, {
      contentType: file.type,
      cacheControl: '3600',
      upsert: false,
    })

  if (error) {
    console.error('[avatar upload] Supabase error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // 7. Get the public URL (synchronous — no await)
  const { data: { publicUrl } } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(data.path)

  // 8. Update the user's image in the database
  await db.user.update({
    where: { id: session.user.id },
    data: { image: publicUrl },
  })

  return NextResponse.json({ publicUrl })
}
