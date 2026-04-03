// ─── POST /api/stripe/checkout ────────────────────────────────────────────────
// Creates a Stripe Checkout Session for plan upgrades.
// Query param: ?plan=creator|pro
// Returns { url } — client should redirect to url.

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { db } from '@eight/db'
import { stripe } from '@eight/payments'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.redirect(new URL('/auth/signin', req.url))
  }

  const plan = (req.nextUrl.searchParams.get('plan') ?? '').toUpperCase() as 'CREATOR' | 'PRO'
  if (!['CREATOR', 'PRO'].includes(plan)) {
    return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })
  }

  const user = await db.user.findUniqueOrThrow({
    where: { id: session.user.id },
    select: { id: true, email: true, stripeId: true },
  })

  const customerId = await stripe.getOrCreateCustomer(user.id, user.email, user.stripeId)

  // Persist the Stripe customer ID if we just created it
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
