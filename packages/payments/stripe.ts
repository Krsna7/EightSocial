// ─── Stripe helpers ───────────────────────────────────────────────────────────

import Stripe from 'stripe'
import type { Plan, CheckoutResult, SubscriptionResult } from './types'

const PLAN_PRICE: Record<Plan, string | undefined> = {
  CREATOR: process.env.STRIPE_CREATOR_PRICE_ID,
  PRO: process.env.STRIPE_PRO_PRICE_ID,
}

function client() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error('STRIPE_SECRET_KEY not set')
  return new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2025-02-24.acacia' })
}

/** Create or retrieve a Stripe customer for the user. */
export async function getOrCreateCustomer(userId: string, email: string, stripeId?: string | null): Promise<string> {
  const stripe = client()
  if (stripeId) return stripeId
  const customer = await stripe.customers.create({ email, metadata: { userId } })
  return customer.id
}

/** Start a Stripe Checkout Session for a subscription plan. */
export async function createSubscriptionCheckout(opts: {
  customerId: string
  plan: Plan
  successUrl: string
  cancelUrl: string
}): Promise<CheckoutResult> {
  const stripe = client()
  const priceId = PLAN_PRICE[opts.plan]
  if (!priceId) throw new Error(`Stripe price ID not configured for plan ${opts.plan}`)

  const session = await stripe.checkout.sessions.create({
    customer: opts.customerId,
    mode: 'subscription',
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: opts.successUrl,
    cancel_url: opts.cancelUrl,
    metadata: { plan: opts.plan },
  })

  return {
    provider: 'stripe',
    url: session.url!,
    amount: 0,
    currency: 'usd',
  }
}

/** Create a Stripe Checkout Session for a one-time template purchase. */
export async function createTemplateCheckout(opts: {
  customerId: string
  templateId: string
  templateTitle: string
  amountCents: number
  successUrl: string
  cancelUrl: string
}): Promise<CheckoutResult> {
  const stripe = client()

  const session = await stripe.checkout.sessions.create({
    customer: opts.customerId,
    mode: 'payment',
    line_items: [
      {
        price_data: {
          currency: 'usd',
          unit_amount: opts.amountCents,
          product_data: { name: opts.templateTitle },
        },
        quantity: 1,
      },
    ],
    success_url: opts.successUrl,
    cancel_url: opts.cancelUrl,
    metadata: { templateId: opts.templateId },
  })

  return {
    provider: 'stripe',
    url: session.url!,
    amount: opts.amountCents,
    currency: 'usd',
  }
}

/** Verify and parse a Stripe webhook. */
export function constructWebhookEvent(payload: string | Buffer, sig: string) {
  const stripe = client()
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!secret) throw new Error('STRIPE_WEBHOOK_SECRET not set')
  return stripe.webhooks.constructEvent(payload, sig, secret)
}
