# Payments Rules

## Stripe (USD)

- Plan checkout: `GET /api/stripe/checkout?plan=creator|pro`
- Template checkout: `GET /api/stripe/checkout?template={id}`
- Webhook: `POST /api/stripe/webhook`
- Never create checkout for free templates (`price === 0`) — use clone flow instead

## Razorpay (INR)

- Subscribe: `POST /api/razorpay/subscribe` → notes: `{ userId, plan }`
- **CRITICAL:** Always include `userId` in notes — webhook cannot match user without it
- Webhook: `POST /api/razorpay/webhook`

## Currency Routing

`PricingCTA` detects IST timezone → Razorpay, else Stripe. Client-side decision, no IP geolocation.

## ENV Variables

```bash
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_CREATOR_PRICE_ID=
STRIPE_PRO_PRICE_ID=

RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
RAZORPAY_CREATOR_PLAN_ID=
RAZORPAY_PRO_PLAN_ID=
```
