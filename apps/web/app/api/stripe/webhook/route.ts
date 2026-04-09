// ─── POST /api/stripe/webhook ─────────────────────────────────────────────────
// Handles Stripe webhook events for subscription lifecycle + template purchases.

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@eight/db'
import { stripe } from '@eight/payments'
import type Stripe from 'stripe'

export const runtime = 'nodejs'

const PLAN_MAP: Record<string, 'CREATOR' | 'PRO'> = {
  creator: 'CREATOR',
  pro: 'PRO',
}

export async function POST(req: NextRequest) {
  const sig = req.headers.get('stripe-signature') ?? ''
  const raw = await req.arrayBuffer()
  const payload = Buffer.from(raw)

  let event: Stripe.Event
  try {
    event = stripe.constructWebhookEvent(payload, sig)
  } catch (err) {
    console.error('[stripe/webhook] signature verification failed', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const customerId = session.customer as string

        if (session.mode === 'subscription') {
          // Plan upgrade
          const planKey = (session.metadata?.plan ?? '').toLowerCase()
          const plan = PLAN_MAP[planKey]
          if (plan) {
            await db.user.updateMany({
              where: { stripeId: customerId },
              data: { plan, subProvider: 'stripe', subId: session.subscription as string },
            })
          }
        } else if (session.mode === 'payment') {
          // Template purchase
          const templateId = session.metadata?.templateId
          if (templateId) {
            const user = await db.user.findFirst({ where: { stripeId: customerId } })
            if (user) {
              const template = await db.agentTemplate.findUnique({
                where: { id: templateId },
                select: { priceCents: true },
              })
              await db.templatePurchase.upsert({
                where: { templateId_buyerId: { templateId, buyerId: user.id } },
                create: {
                  templateId,
                  buyerId: user.id,
                  amountCents: template?.priceCents ?? 0,
                  stripePiId: session.payment_intent as string,
                },
                update: {},
              })
            }
          }
        }
        break
      }

      case 'payment_intent.succeeded': {
        // Belt-and-suspenders: also handle direct payment intents that carry templateId metadata.
        // The primary path is checkout.session.completed (mode: payment), but direct PI flows
        // (e.g. custom integrations) hit this event instead.
        const pi = event.data.object as Stripe.PaymentIntent
        const templateId = pi.metadata?.templateId
        if (templateId) {
          const customerId = pi.customer as string | undefined
          if (customerId) {
            const user = await db.user.findFirst({ where: { stripeId: customerId } })
            if (user) {
              const template = await db.agentTemplate.findUnique({
                where: { id: templateId },
                select: { priceCents: true },
              })
              await db.templatePurchase.upsert({
                where: { templateId_buyerId: { templateId, buyerId: user.id } },
                create: {
                  templateId,
                  buyerId: user.id,
                  amountCents: template?.priceCents ?? 0,
                  stripePiId: pi.id,
                },
                update: {},
              })
            }
          }
        }
        break
      }

      case 'customer.subscription.updated': {
        const sub = event.data.object as Stripe.Subscription
        const customerId = sub.customer as string
        const status = sub.status
        const periodEnd = new Date((sub as any).current_period_end * 1000)

        if (status === 'active' || status === 'trialing') {
          await db.user.updateMany({
            where: { stripeId: customerId },
            data: { subId: sub.id, subPeriodEnd: periodEnd },
          })
        }
        break
      }

      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription
        const customerId = sub.customer as string
        await db.user.updateMany({
          where: { stripeId: customerId },
          data: { plan: 'FREE', subId: null, subProvider: null, subPeriodEnd: null },
        })
        break
      }
    }
  } catch (err) {
    console.error('[stripe/webhook] handler error', err)
    return NextResponse.json({ error: 'Handler error' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
