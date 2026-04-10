// ─── GET /api/stripe/checkout ─────────────────────────────────────────────────
// Creates a Stripe Checkout Session for plan upgrades or template purchases.
// Query params:
//   ?plan=creator|pro          → subscription checkout
//   ?template=<templateId>     → one-time template purchase checkout
// Returns a redirect to the Stripe-hosted checkout URL.

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { db } from '@eight/db'
import { stripe } from '@eight/payments'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.redirect(new URL('/auth/signin', req.url))
  }

  const templateId = req.nextUrl.searchParams.get('template')

  // ── Template purchase flow ──────────────────────────────────────────────────
  if (templateId) {
    const template = await db.agentTemplate.findUnique({
      where: { id: templateId },
      select: { id: true, priceCents: true, title: true },
    })

    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 400 })
    }
    if (!template.priceCents || template.priceCents === 0) {
      return NextResponse.json({ error: 'Free templates use the clone flow' }, { status: 400 })
    }

    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, email: true, stripeId: true },
    })
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    const customerId = await stripe.getOrCreateCustomer(user.id, user.email, user.stripeId)

    if (!user.stripeId) {
      await db.user.update({ where: { id: user.id }, data: { stripeId: customerId } })
    }

    const origin = req.nextUrl.origin
    const result = await stripe.createTemplateCheckout({
      customerId,
      templateId: template.id,
      templateTitle: template.title,
      amountCents: template.priceCents,
      successUrl: `${origin}/marketplace?purchased=1`,
      cancelUrl:  `${origin}/marketplace/${template.id}`,
    })

    return NextResponse.redirect(result.url!)
  }

  // ── Subscription plan upgrade flow ─────────────────────────────────────────
  const plan = (req.nextUrl.searchParams.get('plan') ?? '').toUpperCase() as 'CREATOR' | 'PRO'
  if (!['CREATOR', 'PRO'].includes(plan)) {
    return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, email: true, stripeId: true },
  })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const customerId = await stripe.getOrCreateCustomer(user.id, user.email, user.stripeId)

  if (!user.stripeId) {
    await db.user.update({ where: { id: user.id }, data: { stripeId: customerId } })
  }

  const origin = req.nextUrl.origin
  const result = await stripe.createSubscriptionCheckout({
    customerId,
    plan,
    successUrl: `${origin}/dashboard?upgraded=1`,
    cancelUrl:  `${origin}/pricing`,
  })

  return NextResponse.redirect(result.url!)
}
