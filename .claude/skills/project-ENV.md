# ENV Variables Reference

All vars go in `apps/web/.env.local`.

## Auth
```
NEXTAUTH_SECRET=          # random 32-char string
NEXTAUTH_URL=             # http://localhost:3000 (dev) or https://yourdomain.com
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
RESEND_API_KEY=           # for magic link emails
```

## Database
```
DATABASE_URL=             # pgBouncer URL, port 6543 — used by app at runtime
DIRECT_URL=               # Direct URL, port 5432 — used by prisma db push/generate
```

## AI (platform keys — used when agent is in "platform" key mode)
```
ANTHROPIC_API_KEY=        # Claude models
OPENAI_API_KEY=           # GPT models
GOOGLE_API_KEY=           # Gemini models
BYOK_ENCRYPTION_KEY=      # 32-char hex string — AES-256 key for encrypting BYOK user keys
```

## Payments
```
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=    # from Stripe Dashboard → Webhooks
STRIPE_CREATOR_PRICE_ID=  # price_... from Stripe Dashboard → Products
STRIPE_PRO_PRICE_ID=

RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=  # from Razorpay Dashboard → Webhooks
RAZORPAY_CREATOR_PLAN_ID= # plan_... from Razorpay Dashboard → Plans
RAZORPAY_PRO_PLAN_ID=
```

## Agent skills
```
TAVILY_API_KEY=           # web_search + trending_topics (free tier: 1000/mo at tavily.com)
ALPHA_VANTAGE_API_KEY=    # stock data (free: 25/day at alphavantage.co). Crypto works without this.
```

## Admin
```
ADMIN_SEED_SECRET=        # any secret string — protects POST /api/admin/seed-agents
```
