// ─── Payment abstraction types ────────────────────────────────────────────────

export type PaymentProvider = 'stripe' | 'razorpay'

export type Plan = 'CREATOR' | 'PRO'

export interface CheckoutResult {
  provider: PaymentProvider
  /** Stripe: redirect URL. Razorpay: null (uses popup). */
  url: string | null
  /** Razorpay only: order ID for the popup SDK. */
  orderId?: string
  /** Razorpay only: key ID (public) for the popup SDK. */
  keyId?: string
  /** Amount in smallest unit (paise / cents) */
  amount: number
  currency: string
}

export interface SubscriptionResult {
  provider: PaymentProvider
  subscriptionId: string
  /** Razorpay only: subscription ID to pass to the popup SDK. */
  rzpSubscriptionId?: string
  keyId?: string
}

export interface WebhookEvent {
  provider: PaymentProvider
  type: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any
}
