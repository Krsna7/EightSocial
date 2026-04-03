// ─── POST /api/razorpay/order ─────────────────────────────────────────────────
// Creates a Razorpay Order for a template purchase (INR).
// Body: { templateId }
// Returns { orderId, keyId, amount, currency, templateTitle }

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { db } from '@eight/db'
import { razorpay, usdCentsToInrPaise } from '@eight/payments'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { templateId } = await req.json()
  if (!templateId) return NextResponse.json({ error: 'templateId required' }, { status: 400 })

  const template = await db.agentTemplate.findUnique({
    where: { id: templateId, isPublished: true },
    select: { id: true, title: true, priceCents: true },
  })
  if (!template) return NextResponse.json({ error: 'Template not found' }, { status: 404 })
  if (template.priceCents === 0) return NextResponse.json({ error: 'Template is free' }, { status: 400 })

  // Check not already purchased
  const already = await db.templatePurchase.findUnique({
    where: { templateId_buyerId: { templateId, buyerId: session.user.id } },
  })
  if (already) return NextResponse.json({ error: 'Already purchased' }, { status: 409 })

  const amountPaise = usdCentsToInrPaise(template.priceCents)
  const result = await razorpay.createTemplateOrder({
    templateId: template.id,
    templateTitle: template.title,
    amountPaise,
  })

  return NextResponse.json({
    orderId: result.orderId,
    keyId: result.keyId,
    amount: result.amount,
    currency: result.currency,
    templateTitle: template.title,
  })
}
