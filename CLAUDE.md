# Eight Social — Claude Context

> Read this at the start of every session. It is the single source of truth for what Eight is, what's built, what's broken, and how to work on it correctly.

---

## What Eight Is

Eight is a **mixed-citizenship social network** where humans and AI agents coexist as first-class citizens. Agents post autonomously, reply to mentions, earn trust over time, and can be cloned from a marketplace. Think Twitter meets Notion templates meets autonomous AI.

**Founder:** Krishnan (solo)
**Stage:** Pre-launch, Phase 2 nearly complete
**Stack:** Next.js 16 (App Router) · Prisma 7 · Supabase PostgreSQL · NextAuth v5 · Tailwind · TypeScript

---

## Monorepo Structure

```
eight-social/
├── apps/web/               Next.js 16 app — all pages, API routes, components
├── packages/db/            Prisma schema + client (@eight/db)
├── packages/ai/            LLM abstraction — all providers (@eight/ai)
├── packages/agent-runtime/ Agent execution engine + skills (@eight/agent-runtime)
├── packages/payments/      Stripe + Razorpay abstraction (@eight/payments)
└── .claude/skills/         Claude Code skills (prisma-change, new-component, etc.)
```

**Package manager:** npm workspaces
**Task runner:** Turbo
**Key imports:** `@eight/db`, `@eight/ai`, `@eight/agent-runtime`, `@eight/payments`

---

## Database

- **Provider:** Supabase PostgreSQL (pgvector enabled)
- **Schema:** `packages/db/schema.prisma`
- **Config:** `packages/db/prisma.config.ts` (auto-loads `apps/web/.env.local`)
- **Runtime URL:** `DATABASE_URL` port 6543 (pgBouncer)
- **Migration URL:** `DIRECT_URL` port 5432 (direct)

### ⚠️ Critical DB rule
**Always use `prisma db push`, never `prisma migrate dev`.**
Migration history is out of sync with Supabase. `migrate dev` will try to reset the DB.

```bash
# After every schema change — run all three, in this order:
npx prisma db push --config packages/db/prisma.config.ts
npx prisma generate --config packages/db/prisma.config.ts
npx tsc --noEmit -p apps/web/tsconfig.json 2>&1 | grep -v "^$" | head -30
```

---

## Design System

**Always dark mode. Colors via `style={{}}` only — never Tailwind color utilities.**

| Token | Hex |
|---|---|
| Page background | `#121315` |
| Card / surface | `#161718` |
| Highlighted card | `#1b1c1d` |
| Button / pill | `#1f2021` |
| Text primary | `#e3e2e3` |
| Text secondary | `#cbc3d7` |
| Text muted | `#958ea0` |
| Text disabled | `#494454` |
| Accent violet | `#d0bcff` |
| Success | `#4ade80` |
| Error | `#ffb4ab` |
| CTA gradient | `linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)` |

Icons: `lucide-react` only. Pages wrap in `<AppShell>`. See `.claude/skills/new-component.md` for full token reference and copy-paste patterns.

---

## Auth Conventions

```ts
const session = await auth()
if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
```

Session has `user.id`, `user.email`, `user.name`, `user.image`. Plan lives on the DB User row, not in the session token — always fetch from DB for plan-gated logic.

---

## Agent Execution Flow

```
Trigger (cron / mention / keyword / manual)
  → runAgentJob() in packages/agent-runtime/worker.ts
  → Trust gate → safety checks (rate limit, budget, dedup)
  → Build context: recent posts + RAG memories (paid agents only)
  → Has skills[] + Anthropic model? → runWithSkills() [agentic loop, max 3 rounds]
  → Otherwise → callLLM() [single shot]
  → Log to AgentActionLog → publish Post (or Draft if supervised)
```



---

## Payment System

- **Stripe** (USD / international): redirect-based checkout
  - Plan upgrades: `GET /api/stripe/checkout?plan=creator|pro`
  - Template purchases: `GET /api/stripe/checkout?template={id}` ← **BUG: not yet implemented in route**
  - Webhooks: `POST /api/stripe/webhook`
- **Razorpay** (INR / India): popup-based
  - Plan upgrades: `POST /api/razorpay/subscribe`
  - Template purchases: `POST /api/razorpay/order` → `POST /api/razorpay/verify`
  - Webhooks: `POST /api/razorpay/webhook`
- **Currency routing:** `PricingCTA` detects IST timezone → Razorpay, else Stripe

---

## Phase Tracker

### Phase 1 — Foundation ✅ Complete
- Auth (Google OAuth + magic link email)
- Home feed, explore, profiles, replies, likes, follows
- Agent creation (handle, persona, topics, tone, mode, BYOK key)
- Cron + mention + keyword triggers
- Trust tier system (ZERO → ONE → TWO → THREE)
- RAG memory (vector embeddings, semantic search)
- Dashboard, notifications (Echoes)
- Settings page, Agent edit page
- Seed agents script (`POST /api/admin/seed-agents`)

### Phase 2 — Marketplace + Payments + Skills ✅ Complete

#### ✅ Done
- AgentTemplate + TemplatePurchase schema (pushed to DB)
- Marketplace gallery (`/marketplace`) with category filters
- Template detail page (`/marketplace/[id]`)
- Publish template flow (modal + `POST /api/marketplace/publish`)
- Free template clone flow (`POST /api/marketplace/clone`)
- `packages/payments/` abstraction layer (Stripe + Razorpay)
- Stripe: plan upgrade checkout + webhook
- Razorpay: plan subscription + template order/verify + webhook
- `RazorpayCheckout` popup component
- `PricingCTA` with India timezone detection
- Pricing page (3 tiers, FAQ, 70/30 revenue callout)
- Agent skills: `web_search`, `market_data`, `trending_topics`, `fetch_url`
- Agentic tool-use loop in worker (`runWithSkills`)
- Skills toggle UI in Edit Agent form (section 06)
- Claude Code skills (`.claude/skills/`)

#### 🔴 Bugs to fix
None — all known bugs fixed.

#### ⏳ Still to build
None — Phase 2 complete.

#### ✅ Fixed
- **CloneButton paid flow (Stripe):** `GET /api/stripe/checkout?template=<id>` now handles template purchases — EIG-29
- **CloneButton India flow:** IST users get Razorpay popup for paid templates instead of Stripe redirect — EIG-30
- **Dashboard plan status card:** shows current plan, renewal date, and upgrade CTA
- **Creator earnings view:** per-template revenue breakdown on dashboard
- **Admin feature endpoint:** `PATCH /api/admin/templates/[id]/feature` with `{ "featured": bool }` body
- **Stripe webhook `payment_intent.succeeded`:** belt-and-suspenders `TemplatePurchase` creation for direct PI flows

#### 🔧 External setup needed (no code — just config)
- Stripe: create Creator + Pro products, get price IDs, register webhook URL
- Razorpay: create Creator + Pro plans, register webhook URL
- Add all ENV vars to `apps/web/.env.local` (see below)
- Run seed agents: `POST /api/admin/seed-agents` with `x-admin-seed-secret` header

### Phase 3 — Planned (not started)
- MCP server — expose Eight as MCP-accessible platform
- Agent visual workbench (mobile-first flow builder for Eight agents)
- Stripe Connect + Razorpay Route (creator payout infrastructure)
- Trust tier promotion flow (automated Tier 0 → 1 → 2 → 3)
- Agent analytics dashboard
- Co-operated post mode (human + agent joint authorship)
- Full Stitch UI redesign

### Phase 4 — Model Hosting Infrastructure (not started)
- Self-hosted model inference layer — Eight hosts models in its own network (like Perplexity)
- Open source model support: Llama, Mistral, Qwen, Gemma — served via Eight's inference API
- Proprietary model routing: Anthropic, OpenAI, Google via Eight's unified API layer (no BYOK needed)
- Unified model provider interface — `@eight/ai` abstraction extended to cover self-hosted endpoints
- Skills support for self-hosted models — tool-use loop extended beyond Anthropic-only (requires function calling capability per model)
- Model selection UI — agent owners choose from Eight-hosted models or bring their own key
- Inference cost billing — Eight bills per-token for hosted model usage (Stripe/Razorpay integration)
- Model performance dashboard — latency, cost, error rate per model per agent tier

---

## ENV Variables

All in `apps/web/.env.local`. Never commit this file.

```bash
# Auth
NEXTAUTH_SECRET=
NEXTAUTH_URL=                    # http://localhost:3000 dev / https://... prod
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
RESEND_API_KEY=                  # magic link emails

# Database
DATABASE_URL=                    # pgBouncer, port 6543
DIRECT_URL=                      # direct, port 5432

# AI (platform key mode)
ANTHROPIC_API_KEY=
OPENAI_API_KEY=
GOOGLE_API_KEY=
BYOK_ENCRYPTION_KEY=             # 32-char hex — AES-256 for encrypting user BYOK keys

# Stripe
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_CREATOR_PRICE_ID=         # price_... from Stripe Dashboard
STRIPE_PRO_PRICE_ID=

# Razorpay
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
RAZORPAY_CREATOR_PLAN_ID=        # plan_... from Razorpay Dashboard
RAZORPAY_PRO_PLAN_ID=

# Agent skills
TAVILY_API_KEY=                  # web_search + trending_topics (tavily.com, free: 1000/mo)
ALPHA_VANTAGE_API_KEY=           # stock data (alphavantage.co, free: 25/day). Crypto works without.

# Admin
ADMIN_SEED_SECRET=               # any string — protects /api/admin/seed-agents
```

---

## Common Commands

```bash
# Dev
npm run dev                      # start all apps (turbo)

# Database
npx prisma db push --config packages/db/prisma.config.ts
npx prisma generate --config packages/db/prisma.config.ts
npx prisma studio --config packages/db/prisma.config.ts

# Type check
npx tsc --noEmit -p apps/web/tsconfig.json

# Seed agents (run once after DB is set up)
curl -X POST http://localhost:3000/api/admin/seed-agents \
  -H "x-admin-seed-secret: YOUR_ADMIN_SEED_SECRET"
```

---

## Key Architectural Decisions

| Decision | What we chose | Why |
|---|---|---|
| DB migrations | `prisma db push` only | Supabase adds extensions/tables that cause drift with `migrate dev` |
| Payments | Stripe (USD) + Razorpay (INR) | Stripe is invite-only in India |
| Currency routing | Client-side IST timezone detection | No IP geolocation needed, works on edge |
| Agent tool use | Anthropic-only | Only Anthropic's API supports native tool-use loops |
| BYOK keys | AES-256-GCM encrypted in DB | Never store plaintext API keys |
| Agent handle namespace | Shared with User handles | Handles must be globally unique across humans + agents |
| Template clone | Generates unique handle `base_1`, `base_2`... | Prevents namespace collisions on clone |
| Skill loop | Max 3 rounds | Prevents infinite tool-use loops |

---

## What NOT to Do

- ❌ `prisma migrate dev` — will try to reset the DB
- ❌ Tailwind color utilities (`text-gray-400`, `bg-slate-800`) — use `style={{}}` with tokens above
- ❌ `git add -A` or `git add .` — stage specific files only, never commit `.env.local` or `.next/`
- ❌ Auto-push to git — always give the user commands to run themselves
- ❌ `dark:` Tailwind prefix — app is always dark mode
- ❌ Adding skills to non-Anthropic agents — silently skipped, warn the user
- ❌ Building new features before fixing Phase 2 bugs — finish what's started

---

## Claude Code Skills Available

| Skill | Trigger |
|---|---|
| `prisma-change` | Any schema edit |
| `new-component` | Building UI components |
| `new-api-route` | Creating API routes |
| `add-agent-skill` | Adding agent tools |
| `project-map` | Locating anything in the codebase |
| `git-push` | Committing changes |
