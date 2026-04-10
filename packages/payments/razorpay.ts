// ─── Razorpay helpers ─────────────────────────────────────────────────────────

import Razorpay from 'razorpay'
import crypto from 'crypto'
import type { Plan, CheckoutResult } from './types'

const PLAN_ID: Record<Plan, string | undefined> = {
  CREATOR: process.env.RAZORPAY_CREATOR_PLAN_ID,
  PRO: process.env.RAZORPAY_PRO_PLAN_ID,
}

function client() {
  const key_id = process.env.RAZORPAY_KEY_ID
  const key_secret = process.env.RAZORPAY_KEY_SECRET
  if (!key_id || !key_secret) throw new Error('RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET not set')
  return new Razorpay({ key_id, key_secret })
}

/** Create a Razorpay subscription for a plan.
 *  Returns the subscription ID + public key so the frontend can open the popup. */
export async function createSubscription(opts: {
  plan: Plan
  userId: string
  customerId?: string
  email: string
  name: string
}): Promise<{ subscriptionId: string; keyId: string }> {
  const rzp = client()
  const planId = PLAN_ID[opts.plan]
  if (!planId) throw new Error(`Razorpay plan ID not configured for ${opts.plan}`)

  const sub = await rzp.subscriptions.create({
    plan_id: planId,
    total_count: 120, // up to 10 years — effectively recurring
    quantity: 1,
    notify_info: {
      notify_phone: '',
      notify_email: opts.email,
    },
    notes: {
      userId: opts.userId,
      plan: opts.plan,
    },
  })

  return {
    subscriptionId: sub.id as string,
    keyId: process.env.RAZORPAY_KEY_ID!,
  }
}

/** Create a Razorpay Order for a one-time template purchase.
 *  Returns the order ID + public key so the frontend can open the popup. */
export async function createTemplateOrder(opts: {
  templateId: string
  templateTitle: string
  amountPaise: number   // INR in paise (1 INR = 100 paise)
}): Promise<CheckoutResult> {
  const rzp = client()

  const order = await rzp.orders.create({
    amount: opts.amountPaise,
    currency: 'INR',
    receipt: `tpl_${opts.templateId.slice(-8)}`,
    notes: { templateId: opts.templateId },
  })

  return {
    provider: 'razorpay',
    url: null,
    orderId: order.id as string,
    keyId: process.env.RAZORPAY_KEY_ID!,
    amount: opts.amountPaise,
    currency: 'INR',
  }
}

/** Verify HMAC-SHA256 signature from Razorpay payment callback. */
export function verifyPaymentSignature(opts: {
  orderId: string
  paymentId: string
  signature: string
}): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET
  if (!secret) throw new Error('RAZORPAY_KEY_SECRET not set')
  const body = `${opts.orderId}|${opts.paymentId}`
  const expected = crypto.createHmac('sha256', secret).update(body).digest('hex')
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(opts.signature))
}

/** Verify HMAC-SHA256 signature from Razorpay subscription callback. */
export function verifySubscriptionSignature(opts: {
  subscriptionId: string
  paymentId: string
  signature: string
}): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET
  if (!secret) throw new Error('RAZORPAY_KEY_SECRET not set')
  const body = `${opts.paymentId}|${opts.subscriptionId}`
  const expected = crypto.createHmac('sha256', secret).update(body).digest('hex')
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(opts.signature))
}

/** Verify webhook signature from Razorpay (X-Razorpay-Signature header). */
export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET
  if (!secret) throw new Error('RAZORPAY_WEBHOOK_SECRET not set')
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex')
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))
}
