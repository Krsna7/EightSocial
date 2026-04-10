// ─── POST /api/razorpay/subscribe ─────────────────────────────────────────────
// Creates a Razorpay Subscription for Indian users upgrading their plan.
// Body: { plan: 'CREATOR' | 'PRO' }
// Returns { subscriptionId, keyId } for the client popup SDK.

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { db } from '@eight/db'
import { razorpay } from '@eight/payments'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { plan } = await req.json()
  if (!['CREATOR', 'PRO'].includes(plan)) {
    return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, email: true, name: true, razorpayId: true },
  })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const result = await razorpay.createSubscription({
    plan,
    userId: user.id,
    customerId: user.razorpayId ?? undefined,
    email: user.email,
    name: user.name ?? user.email,
  })

  // Store the pending subscription ID so we can match the webhook
  await db.user.update({
    where: { id: user.id },
    data: { subId: result.subscriptionId, subProvider: 'razorpay' },
  })

  return NextResponse.json({
    subscriptionId: result.subscriptionId,
    keyId: result.keyId,
    plan,
  })
}
