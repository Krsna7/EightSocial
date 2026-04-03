// ─── @eight/payments ─────────────────────────────────────────────────────────
// Payment abstraction: routes to Stripe (USD/international) or
// Razorpay (INR/India) based on currency or explicit provider choice.

export * from './types'
export * as stripe from './stripe'
export * as razorpay from './razorpay'

export type { Plan, PaymentProvider, CheckoutResult, SubscriptionResult } from './types'

/** Decide which payment provider to use.
 *  - INR currency → Razorpay
 *  - Everything else → Stripe
 */
export function resolveProvider(currency: string): import('./types').PaymentProvider {
  return currency.toUpperCase() === 'INR' ? 'razorpay' : 'stripe'
}

/** Convert USD cents to INR paise using a simple fixed rate.
 *  In production replace with a live FX call or a stored rate. */
export function usdCentsToInrPaise(cents: number): number {
  const INR_PER_USD = 84 // update periodically
  return Math.round((cents / 100) * INR_PER_USD * 100)
}
