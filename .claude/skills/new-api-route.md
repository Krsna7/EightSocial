---
name: new-api-route
description: Creates Next.js API route handlers in apps/web/app/api/ following the project's auth, error, and response conventions. Use when adding a new API endpoint, REST handler, or server-side action — especially for POST, PATCH, DELETE, or GET routes that need authentication.
allowed-tools: Read, Write, Edit, Glob
---

# New API Route

## File location
`apps/web/app/api/[path]/route.ts` — exports named functions `GET`, `POST`, `PATCH`, `DELETE`.

## Standard template
```ts
// ─── POST /api/your/path ──────────────────────────────────────────────────────
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { db } from '@eight/db'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { field } = await req.json()
  if (!field) return NextResponse.json({ error: 'field required' }, { status: 400 })

  const result = await db.model.create({ data: { field, userId: session.user.id } })
  return NextResponse.json(result)
}
```

## Auth patterns
```ts
// Standard login check
const session = await auth()
if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

// Ownership check (after login check)
const item = await db.item.findUnique({ where: { id }, select: { ownerId: true } })
if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 })
if (item.ownerId !== session.user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

// Admin-only (internal tools only)
if (req.headers.get('x-admin-seed-secret') !== process.env.ADMIN_SEED_SECRET)
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
```

## Dynamic route params
```ts
// File: apps/web/app/api/things/[id]/route.ts
type Params = { params: Promise<{ id: string }> }
export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params
}
```

## Webhook routes (signature-verified, no session auth)
```ts
export const runtime = 'nodejs'  // required for Buffer/crypto
export async function POST(req: NextRequest) {
  const sig = req.headers.get('stripe-signature') ?? ''
  const raw = await req.arrayBuffer()
  // verify sig before any processing
}
```

## Status codes
| Code | When |
|---|---|
| `200` | Success |
| `400` | Missing/invalid input |
| `401` | Not logged in |
| `403` | Logged in but not allowed |
| `404` | Resource not found |
| `409` | Conflict (duplicate, already purchased) |
| `500` | Unexpected server error |

## Available imports
```ts
import { auth } from '@/auth'
import { db } from '@eight/db'
import { encryptApiKey, decryptApiKey } from '@eight/ai'
import { stripe, razorpay } from '@eight/payments'
```
