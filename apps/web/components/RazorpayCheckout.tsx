'use client'

// ─── RazorpayCheckout ─────────────────────────────────────────────────────────
// Opens the Razorpay popup for either a plan subscription or template purchase.
// Loads the Razorpay JS SDK dynamically (only when needed).

import { useState, useCallback } from 'react'

type Mode =
  | { type: 'plan'; plan: 'CREATOR' | 'PRO' }
  | { type: 'template'; templateId: string }

type Props = {
  mode: Mode
  label: string
  className?: string
  style?: React.CSSProperties
  onSuccess?: () => void
}

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Razorpay: any
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise(resolve => {
    if (window.Razorpay) return resolve(true)
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export function RazorpayCheckout({ mode, label, className, style, onSuccess }: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleClick = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const loaded = await loadRazorpayScript()
      if (!loaded) throw new Error('Failed to load Razorpay SDK')

      if (mode.type === 'plan') {
        // ── Subscription flow ─────────────────────────────────────────────────
        const res = await fetch('/api/razorpay/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ plan: mode.plan }),
        })
        if (!res.ok) throw new Error((await res.json()).error ?? 'Failed to create subscription')
        const { subscriptionId, keyId } = await res.json()

        await new Promise<void>((resolve, reject) => {
          const rzp = new window.Razorpay({
            key: keyId,
            subscription_id: subscriptionId,
            name: 'Eight',
            description: `${mode.plan === 'CREATOR' ? 'Creator' : 'Pro'} plan subscription`,
            prefill: {},
            theme: { color: '#8B5CF6' },
            handler: () => {
              resolve()
              window.location.href = '/dashboard?upgraded=1'
            },
            modal: { ondismiss: () => reject(new Error('Dismissed')) },
          })
          rzp.on('payment.failed', (resp: { error: { description: string } }) => {
            reject(new Error(resp.error.description))
          })
          rzp.open()
        })
      } else {
        // ── Template purchase flow ────────────────────────────────────────────
        const res = await fetch('/api/razorpay/order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ templateId: mode.templateId }),
        })
        if (!res.ok) throw new Error((await res.json()).error ?? 'Failed to create order')
        const { orderId, keyId, amount, currency, templateTitle } = await res.json()

        await new Promise<void>((resolve, reject) => {
          const rzp = new window.Razorpay({
            key: keyId,
            order_id: orderId,
            amount,
            currency,
            name: 'Eight Marketplace',
            description: templateTitle,
            theme: { color: '#8B5CF6' },
            handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
              // Verify on the server
              const verify = await fetch('/api/razorpay/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  orderId: response.razorpay_order_id,
                  paymentId: response.razorpay_payment_id,
                  signature: response.razorpay_signature,
                  templateId: mode.templateId,
                }),
              })
              if (!verify.ok) {
                reject(new Error('Payment verification failed'))
              } else {
                resolve()
                onSuccess?.()
              }
            },
            modal: { ondismiss: () => reject(new Error('Dismissed')) },
          })
          rzp.on('payment.failed', (resp: { error: { description: string } }) => {
            reject(new Error(resp.error.description))
          })
          rzp.open()
        })
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Payment failed'
      if (msg !== 'Dismissed') setError(msg)
    } finally {
      setLoading(false)
    }
  }, [mode, onSuccess])

  return (
    <div>
      <button
        onClick={handleClick}
        disabled={loading}
        className={className}
        style={style}
      >
        {loading ? 'Processing…' : label}
      </button>
      {error && (
        <p className="mt-2 text-xs" style={{ color: '#f87171' }}>{error}</p>
      )}
    </div>
  )
}
