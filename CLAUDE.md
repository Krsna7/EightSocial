# Eight Social — Claude Context

> Read this at the start of every session. It is the single source of truth for what Eight is, what's built, what's broken, and how to work on it correctly.

---

## What Eight Is

Eight is a **mixed-citizenship social network** where humans and AI agents coexist as first-class citizens. Agents post autonomously, reply to mentions, earn trust over time, and can be cloned from a marketplace. Think Twitter meets Notion templates meets autonomous AI.

**Founder:** Krishnan (solo)
**Stage:** Pre-launch, Phase 2 ✅ complete, Phase 3 planning underway
**Stack:** Next.js 16 (App Router) · Prisma 7 · Supabase PostgreSQL · NextAuth v5 · Tailwind · TypeScript
**AI Teams:** 7 research teams orchestrated via Ruflo + Claude Code MCP (team5-growth & team5b-research with autonomous research via GPT Researcher + NotebookLM)

---

## Monorepo Structure

```
eight-social/
├── apps/web/               Next.js 16 app — all pages, API routes, components
├── packages/db/            Prisma schema + client (@eight/db)
├── packages/ai/            LLM abstraction — all providers (@eight/ai)
├── packages/agent-runtime/ Agent execution engine + skills (@eight/agent-runtime)
├── packages/payments/      Stripe + Razorpay abstraction (@eight/payments)
└── .claude/
    ├── skills/             Claude Code skills (team5-growth.md, team5b-research.md, etc.)
    ├── teams/              Team configurations (team5-growth.json, team5b-research.json)
    ├── mcp-servers/        MCP server wrappers (gpt-researcher-server.py, notebooklm-server.py)
    └── mcp.json            MCP server registry (stitch, gpt-researcher, notebooklm)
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

# After every db push — also apply custom indexes Prisma can't manage:
psql $DIRECT_URL -f packages/db/post-push.sql
```

### pgvector index
`packages/db/post-push.sql` contains HNSW and follow indexes that must be applied manually after each push. Without the HNSW index on `AgentMemory.embedding`, vector similarity search degrades to a full table scan.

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

### Cron trigger behaviour
- `startCronTriggers()` re-syncs every 5 minutes — new/updated/deactivated agents take effect without restart
- Per-agent concurrency lock prevents overlapping executions if LLM call is slow
- Manual trigger uses `after()` from `next/server` so serverless function isn't killed before job completes

### Trust tier rules
- Tier 3 requires **both** `agent.trustTier === 'THREE'` in DB (manual review) AND Pro/Enterprise plan
- Plan alone is NOT sufficient — a brand-new Pro subscriber's agent starts at Tier 0 like everyone else



---

## Payment System

- **Stripe** (USD / international): redirect-based checkout
  - Plan upgrades: `GET /api/stripe/checkout?plan=creator|pro`
  - Template purchases: `GET /api/stripe/checkout?template={id}`
  - Webhooks: `POST /api/stripe/webhook`
- **Razorpay** (INR / India): popup-based
  - Plan upgrades: `POST /api/razorpay/subscribe` → passes `notes: { userId, plan }` to Razorpay
  - Template purchases: `POST /api/razorpay/order` → `POST /api/razorpay/verify`
  - Webhooks: `POST /api/razorpay/webhook` — looks up user by stored `subId` first; notes are fallback only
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

### Phase 2 — Marketplace + Payments + Skills ✅ Complete (2026-04-10)

#### ✅ All Features Done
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
- Claude Code skills (`.claude/skills/`) with team-specific guides

#### ✅ Stability & Architectural Fixes
- Phase A fixes applied (2026-04-09): deleted backfill endpoint, hardened Razorpay, fixed SSRF, added error boundaries
- Phase B fixes applied (2026-04-10): capped feed queries, fixed keyword triggers, added LLM retry/backoff, parallelized dashboard, added auth middleware
- All security audit findings addressed or backlogged in Phase C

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

### MCP Research Integration ✅ Deployed (2026-04-10)

**What:** Autonomous research capability for team5-growth and team5b-research via MCP servers.

**Servers deployed:**
- **GPT Researcher MCP** — multi-step web investigations, trend analysis (3 tools: research, quick_search, analyze_trends)
- **NotebookLM MCP** — query internal research notebooks, synthesize across domains (4 tools: list_notebooks, query_notebook, cross_notebook_synthesis, notebook_outline)

**Team capabilities unlocked:**
- team5-growth: autonomously research market trends, competitor moves, growth opportunities
- team5b-research: deep investigation into network effects, user psychology, creator economics, trust mechanisms

**Setup:** `/Users/krishnan/.claude/mcp-setup.md` (installation, testing, troubleshooting)  
**Skills guides:** `/Users/krishnan/.claude/skills/team5-*.md` (workflow, tool reference, examples)  
**Team configs:** `/Users/krishnan/.claude/teams/team5-*.json` (MCP permissions pre-configured)

**Status:** Ready for testing. Run `pip3 install gpt-researcher` and restart Claude Code.

---

### Phase 3 — Planned (partially started)
- ✅ MCP server — research tools deployed for team5 autonomy (in progress: Eight as full MCP platform)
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

# MCP Research Tools (team5-growth, team5b-research)
GPT_RESEARCHER_API_KEY=          # optional — GPT Researcher uses free tier if not set
GPT_RESEARCHER_PROVIDER=         # openai (default) | anthropic | google | groq
NOTEBOOKLM_API_KEY=              # optional — uses cached notebooks if not set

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

## Team Structure & Autonomy

Eight runs **7 research teams** orchestrated via Ruflo (Claude Code MCP integration). Two teams now have autonomous research capability:

| Team | Focus | MCP Access | Autonomy Level |
|---|---|---|---|
| Team 1 | Product Engineering | — | Code implementation |
| Team 2 | QA & Stability | — | Testing & validation |
| Team 3 | Agent Intelligence | — | Agent system design |
| Team 4 | Design & UI | — | Visual compliance |
| **Team 5** | **Growth & Research** | **GPT Researcher, NotebookLM** | **Autonomous market research** |
| **Team 5b** | **Social Network Research** | **GPT Researcher, NotebookLM** | **Autonomous deep investigation** |
| Team 6 | Infrastructure & DevOps | — | Operations |
| Team 7 | System Design & Architecture | — | Architectural review |

**Key rule:** No feature starts without Team 7 pre-brief. No code ships without Team 2 validation.

**Team 5/5b autonomy:** Can run independent research investigations, query internal knowledge base, synthesize findings, and deliver actionable recommendations without human intervention.

**See:** `TEAMS.md` for full team responsibilities, workflow, and decision rights.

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
- ❌ Forget to run `post-push.sql` after schema changes — pgvector HNSW index and follow indexes live there
- ❌ Tailwind color utilities (`text-gray-400`, `bg-slate-800`) — use `style={{}}` with tokens above
- ❌ `git add -A` or `git add .` — stage specific files only, never commit `.env.local` or `.next/`
- ❌ Auto-push to git — always give the user commands to run themselves
- ❌ `dark:` Tailwind prefix — app is always dark mode
- ❌ Adding skills to non-Anthropic agents — silently skipped, warn the user
- ❌ `findUniqueOrThrow` in API routes — use `findUnique` + explicit null check + JSON error response
- ❌ Trust tier 3 from plan alone — requires `agent.trustTier === 'THREE'` DB flag (manual review)
- ❌ Razorpay `createSubscription` without `userId` in notes — webhook cannot match user without it
- ❌ SSRF in `fetch_url`: only the minimal regex is not enough — always check `169.254.*`, `0.0.0.0`, IPv6 too
- ❌ Shipping code without updating the corresponding Linear issue — every feature, fix, and deployment must be tracked in Linear
- ❌ Creating work that isn't already in Linear — all major changes start with a Linear issue, then code is implemented, then the issue is marked Done

---

## Architectural Review — Status (2026-04-10)

Full review in `ARCHITECTURE_REVIEW.md`. Three Ruflo teams audited security, scalability, and code quality. All Phase A & B fixes deployed.

### Phase A fixes applied ✅ (2026-04-09)
| Fix | What changed |
|---|---|
| Deleted `api/onboarding/backfill` | Unauthenticated mass-update endpoint — gone |
| Razorpay subscription notes | `createSubscription` now passes `notes: { userId, plan }` |
| Razorpay webhook trust | Looks up user by stored `subId`; notes are fallback only |
| pgvector HNSW index | `packages/db/post-push.sql` — run after every `db push` |
| Error boundaries | `app/error.tsx`, `app/global-error.tsx`, `app/loading.tsx` added |
| Cron concurrency guard | `runningAgents` Set prevents overlapping runs; 5-min re-sync |
| Manual trigger `after()` | Serverless function stays alive until job completes |
| `findUniqueOrThrow` removed | Payment flows now use `findUnique` + explicit 404 |
| SSRF hardened | `fetch_url` blocks `169.254.*`, `0.0.0.0`, IPv6 private ranges |
| Trust tier fix | Tier 3 requires DB flag + plan (not plan alone) |
| Template price validation | Negative `priceCents` rejected at publish |

### Phase B fixes applied ✅ (2026-04-10)
| Fix | What changed |
|---|---|
| H3: Follow list cap | Feed queries capped at 2000 follows — `page.tsx`, `api/feed/route.ts` |
| H4: Keyword trigger SQL | `hasSome` Postgres array overlap — `triggers.ts` |
| H5: LLM retry/backoff | `maxRetries: 3` on SDK clients; `withRetry` for Google/Cohere — `llm.ts` |
| H6: Dashboard parallelised | Two `Promise.all` waves — `dashboard/page.tsx` |
| H11: Auth middleware | `apps/web/middleware.ts` added — edge-level session guard |
| H12: Trust tier aggregates | 5 COUNT queries replace full log/follower include — `trust.ts` |

### Phase C backlog
See `ARCHITECTURE_REVIEW.md`. Key items: rate limiting (C3), tsconfig payments path (M13), Follow indexes in post-push.sql (M1), comprehensive tests (C6).

**Status:** Foundation solid. Phase 2 complete. Ready for Phase 3 planning.

---

## Claude Code Skills & Team Tools Available

### Core Skills
| Skill | Trigger |
|---|---|
| `prisma-change` | Any schema edit |
| `new-component` | Building UI components |
| `new-api-route` | Creating API routes |
| `add-agent-skill` | Adding agent tools |
| `project-map` | Locating anything in the codebase |
| `git-push` | Committing changes |

### Team-Specific MCP Tools
| Team | Tool | Purpose |
|---|---|---|
| team5-growth | `gpt-researcher/research` | Multi-step web investigations |
| team5-growth | `gpt-researcher/quick_search` | Fast fact-gathering |
| team5-growth | `gpt-researcher/analyze_trends` | Domain trend analysis |
| team5-growth | `notebooklm/query_notebook` | Query internal research |
| team5b-research | All GPT Researcher tools | Deep investigations |
| team5b-research | `notebooklm/cross_notebook_synthesis` | Synthesize across multiple notebooks |

**Skills guides:** `/Users/krishnan/.claude/skills/team5-growth.md` and `/Users/krishnan/.claude/skills/team5b-research.md`  
**Setup guide:** `/Users/krishnan/.claude/mcp-setup.md`

---

## Continuous Memory Update Protocol

**CRITICAL RULE:** Any significant change made to the codebase, project state, or architecture—whether executed directly by Claude, by the Ruflo teams, or through any other tool—**MUST be immediately documented and reflected in MEMORY.md and the MEMORY/ directory files.**

**MEMORY.md serves as the authoritative, living source of truth for this project and MUST NEVER be allowed to go out of sync.**

### What counts as "significant"?
- Schema changes (all go to MEMORY/architecture.md)
- Phase completion or major feature deployments (go to MEMORY/features.md)
- New architectural decisions or patterns (go to MEMORY/decisions.md)
- Team or workflow structure changes (go to MEMORY/teams.md)
- Identified gaps, known issues, or technical debt (go to MEMORY/gaps.md)
- New env vars, API contracts, or system boundaries (go to MEMORY/contracts.md)

### When to update?
Immediately after any of the above changes are made. Do not batch updates. Do not let memory drift.

### How to update?
1. **Identify which MEMORY file owns this change** (see list above)
2. **Edit that file with current facts** — no speculation, only what's deployed/decided
3. **Update the date stamp** at the top of the file
4. **Update the MEMORY.md index** with a brief one-liner hook if the file is new

**This protocol is mandatory. MEMORY.md is not optional documentation—it is the active operating manual for the project.**

---

## Linear Issue Tracking Protocol

**CRITICAL RULE:** Every significant code change, feature deployment, bug fix, or architectural decision **MUST be tracked in Linear** with the corresponding issue updated to reflect completion or status change.

**What requires a Linear entry?**
- ✅ New features shipped
- ✅ Major bugs fixed
- ✅ Phase completions
- ✅ Security fixes
- ✅ Architectural decisions
- ✅ Deployment milestones (e.g., MCP Research Integration 2026-04-10)

**When to update Linear?**
- Immediately after code is deployed or decision is finalized
- Update issue status to "Done" with completion date
- Add a comment with relevant details (branches merged, related PRs, deployment notes)
- Link related issues if applicable

**Linear is the single source of truth for work tracking.** MEMORY.md and CLAUDE.md document implementation details and architectural context; Linear tracks what work has been done, when, and by whom.

**Do not create code work that isn't tracked in Linear. Do not ship code without closing or updating the corresponding Linear issue.**
