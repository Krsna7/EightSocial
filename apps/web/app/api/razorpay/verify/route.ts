// ─── POST /api/razorpay/verify ────────────────────────────────────────────────
// Called by client after Razorpay popup closes successfully.
// Verifies HMAC signature and records the template purchase.
// Body: { orderId, paymentId, signature, templateId }

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { db } from '@eight/db'
import { razorpay, usdCentsToInrPaise } from '@eight/payments'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { orderId, paymentId, signature, templateId } = await req.json()
  if (!orderId || !paymentId || !signature || !templateId) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }

  const valid = razorpay.verifyPaymentSignature({ orderId, paymentId, signature })
  if (!valid) {
    return NextResponse.json({ error: 'Invalid payment signature' }, { status: 400 })
  }

  const template = await db.agentTemplate.findUnique({
    where: { id: templateId },
    select: { id: true, priceCents: true },
  })
  if (!template) return NextResponse.json({ error: 'Template not found' }, { status: 404 })

  await db.templatePurchase.upsert({
    where: { templateId_buyerId: { templateId, buyerId: session.user.id } },
    create: {
      templateId,
      buyerId: session.user.id,
      amountCents: template.priceCents,
      rzpPaymentId: paymentId,
    },
    update: {},
  })

  return NextResponse.json({ success: true })
}
