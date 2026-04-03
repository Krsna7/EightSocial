// ─── POST /api/razorpay/webhook ───────────────────────────────────────────────
// Handles Razorpay webhook events for subscription lifecycle.
// Add this URL in Razorpay Dashboard → Webhooks.
// Events: subscription.activated, subscription.charged, subscription.cancelled

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@eight/db'
import { razorpay } from '@eight/payments'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  const sig = req.headers.get('x-razorpay-signature') ?? ''
  const rawText = await req.text()

  const valid = razorpay.verifyWebhookSignature(rawText, sig)
  if (!valid) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const body = JSON.parse(rawText)
  const event = body.event as string

  try {
    switch (event) {
      case 'subscription.activated':
      case 'subscription.charged': {
        const sub = body.payload?.subscription?.entity
        const notes = sub?.notes ?? {}
        const userId = notes.userId as string | undefined
        if (!userId) break

        const planNote = (notes.plan ?? '') as string
        const plan = planNote.toUpperCase() === 'PRO' ? 'PRO' : 'CREATOR'
        const periodEnd = sub.current_end
          ? new Date(sub.current_end * 1000)
          : null

        await db.user.update({
          where: { id: userId },
          data: {
            plan,
            subProvider: 'razorpay',
            subId: sub.id,
            ...(periodEnd ? { subPeriodEnd: periodEnd } : {}),
          },
        })
        break
      }

      case 'subscription.cancelled':
      case 'subscription.expired': {
        const sub = body.payload?.subscription?.entity
        const notes = sub?.notes ?? {}
        const userId = notes.userId as string | undefined
        if (!userId) break

        await db.user.update({
          where: { id: userId },
          data: { plan: 'FREE', subId: null, subProvider: null, subPeriodEnd: null },
        })
        break
      }
    }
  } catch (err) {
    console.error('[razorpay/webhook] handler error', err)
    return NextResponse.json({ error: 'Handler error' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
