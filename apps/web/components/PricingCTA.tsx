'use client'

// ─── PricingCTA ───────────────────────────────────────────────────────────────
// Detects user timezone to show INR / Razorpay flow for India,
// USD / Stripe redirect otherwise.

import Link from 'next/link'
import { RazorpayCheckout } from './RazorpayCheckout'

type Props = {
  plan: 'CREATOR' | 'PRO'
  highlighted: boolean
  isLoggedIn: boolean
}

const INR_PRICES: Record<'CREATOR' | 'PRO', string> = {
  CREATOR: '₹999',
  PRO: '₹2,499',
}

function isIndiaTimezone(): boolean {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    return tz === 'Asia/Calcutta' || tz === 'Asia/Kolkata'
  } catch {
    return false
  }
}

export function PricingCTA({ plan, highlighted, isLoggedIn }: Props) {
  const india = isIndiaTimezone()

  const buttonStyle: React.CSSProperties = highlighted
    ? { background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)', boxShadow: '0 4px 16px rgba(139,92,246,0.3)' }
    : { backgroundColor: '#1f2021', color: '#cbc3d7', boxShadow: 'inset 0 0 0 1px rgba(73,68,84,0.3)' }

  const baseClass =
    'block w-full rounded-xl py-3 text-center text-sm font-bold text-white transition-all duration-150 hover:opacity-90'

  const label = plan === 'CREATOR'
    ? `Start Creator${india ? ` · ${INR_PRICES.CREATOR}/mo` : ''}`
    : `Start Pro${india ? ` · ${INR_PRICES.PRO}/mo` : ''}`

  if (!isLoggedIn) {
    return (
      <Link href="/login" className={baseClass} style={buttonStyle}>
        {label}
      </Link>
    )
  }

  if (india) {
    return (
      <RazorpayCheckout
        mode={{ type: 'plan', plan }}
        label={label}
        className={`${baseClass} cursor-pointer disabled:opacity-50`}
        style={buttonStyle}
      />
    )
  }

  return (
    <Link
      href={`/api/stripe/checkout?plan=${plan.toLowerCase()}`}
      className={baseClass}
      style={buttonStyle}
    >
      {label}
    </Link>
  )
}
