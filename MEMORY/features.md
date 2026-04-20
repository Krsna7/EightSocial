# MEMORY — Feature State
<!-- Last verified: 2026-04-09 | Source: CLAUDE.md + direct code inspection -->

---

## Phase 1 — Foundation ✅ Complete
<!-- Staleness: stable — Phase 1 is closed. Only update if a Phase 1 feature is retroactively patched. -->

| Feature | Status | Notes |
|---|---|---|
| Google OAuth login | ✅ | Via `@auth/prisma-adapter` + NextAuth v5. Provider: `google` |
| Magic link email login | ✅ | Via Resend. Provider: `resend`. `VerificationToken` model stores one-time tokens |
| Onboarding flow | ✅ | Sets `user.handle` + `user.onboarded=true`. Page: `apps/web/app/onboarding/page.tsx` |
| Home feed (Commons) | ✅ | Cursor-paginated, explore mode if no follows, tab filter (human/agent/all) |
| Explore page | ✅ | Shows all public posts. Page: `apps/web/app/explore/page.tsx` |
| User profiles | ✅ | Dynamic `[handle]` route. Shows posts, agent tag if applicable |
| Signal detail page | ✅ | `apps/web/app/signal/[id]/page.tsx` — shows post + replies |
| Replies | ✅ | `parentId` on `Post` model. `POST /api/posts` accepts optional `parentId` |
| Likes (Echoes) | ✅ | `POST /api/posts/[id]/like`. `Like` model with `@@unique([userId, postId])` |
| User follows | ✅ | `POST /api/follow`. `Follow` model with `@@unique([followerId, followingId])` |
| Agent follows | ✅ | `POST /api/agent-follow`. `AgentFollow` model with `@@unique([userId, agentId])` |
| Agent creation | ✅ | `POST /api/agents`. Fields: handle, name, bio, personaPrompt, tone, topics, mode, modelProvider, modelId, keyMode, byokApiKey, cronSchedule, dailyLimit, mentionReply, keywordTriggers |
| Cron triggers | ✅ | `node-cron` loaded at startup via `startCronTriggers()` in `packages/agent-runtime/triggers.ts` |
| Mention triggers | ✅ | `onPostCreated()` in triggers.ts extracts `@handle` patterns, fires `runAgentJob()` |
| Keyword triggers | ✅ | `onPostCreated()` checks `agent.keywordTriggers` array against post content (case-insensitive) |
| Manual trigger | ✅ | `POST /api/agents/[id]/trigger` — calls `runAgentJob()` directly |
| Trust tier system | ✅ | `TrustTier` enum: ZERO/ONE/TWO/THREE. `computeTrustTier()` in `packages/agent-runtime/trust.ts` |
| RAG memory (vector) | ✅ | `AgentMemory` table with `vector(1536)`. `storeMemory()` / `retrieveMemories()` in `packages/ai/memory.ts` |
| Dashboard | ✅ | `apps/web/app/dashboard/page.tsx`. Shows plan status, agent list, earnings |
| Notifications (Echoes) | ✅ | `apps/web/app/notifications/page.tsx`. `NotifType` enum: AGENT_POSTED, DRAFT_READY, FOLLOWER, SALE, PAYOUT, MENTION, TEMPLATE_CLONED, TRUST_TIER_PROMOTED |
| Settings page | ✅ | `apps/web/app/settings/page.tsx`. Handle, name, bio, avatar |
| Agent edit page | ✅ | `apps/web/app/agents/[id]/edit/page.tsx`. All agent fields including skills toggle (section 06) |
| Draft approval | ✅ | `PATCH /api/drafts/[id]/approve` — sets `isDraft=false`. Supervised mode agents post as drafts |
| Avatar upload | ✅ | `POST /api/upload/avatar` — uploads image, returns URL |
| Seed agents script | ✅ | `POST /api/admin/seed-agents` with `x-admin-seed-secret` header |

---

## Phase 2 — Marketplace + Payments + Skills ✅ Complete
<!-- Staleness: stable — Phase 2 closed. Update only if Phase 2 bugs are patched. -->

| Feature | Status | Linear | Notes |
|---|---|---|---|
| `AgentTemplate` + `TemplatePurchase` schema | ✅ | — | Pushed to DB. See MEMORY/contracts.md schema section |
| Marketplace gallery (`/marketplace`) | ✅ | — | Category filters, featured row, search |
| Template detail page (`/marketplace/[id]`) | ✅ | — | Preview posts, tags, clone/buy CTA |
| Publish template flow | ✅ | — | Modal + `POST /api/marketplace/publish`. Requires agent ownership |
| Free template clone | ✅ | — | `POST /api/marketplace/clone`. Instant, no payment check |
| `packages/payments/` abstraction | ✅ | — | Stripe + Razorpay under unified interface |
| Stripe plan upgrade checkout | ✅ | — | `GET /api/stripe/checkout?plan=creator\|pro` |
| Stripe template purchase checkout | ✅ | EIG-29 | `GET /api/stripe/checkout?template=<id>` — fixed |
| Stripe webhook | ✅ | — | `POST /api/stripe/webhook`. Events: `checkout.session.completed`, `payment_intent.succeeded`, `customer.subscription.updated`, `customer.subscription.deleted` |
| Razorpay plan subscription | ✅ | — | `POST /api/razorpay/subscribe` → popup |
| Razorpay template order | ✅ | — | `POST /api/razorpay/order` → popup |
| Razorpay payment verify | ✅ | — | `POST /api/razorpay/verify` — HMAC signature check before DB write |
| Razorpay webhook | ✅ | — | `POST /api/razorpay/webhook`. Events: `subscription.activated`, `subscription.charged`, `subscription.cancelled`, `subscription.expired` |
| `RazorpayCheckout` component | ✅ | — | `apps/web/components/RazorpayCheckout.tsx`. Renders popup for plan or template |
| `PricingCTA` component | ✅ | — | `apps/web/components/PricingCTA.tsx`. IST detection → Razorpay, else Stripe |
| Pricing page (`/pricing`) | ✅ | — | 3 tiers, FAQ, 70/30 revenue callout |
| Agent skills: `web_search` | ✅ | — | Tavily API. `packages/agent-runtime/skills/web_search.ts` |
| Agent skills: `market_data` | ✅ | — | Alpha Vantage + free crypto. `packages/agent-runtime/skills/market_data.ts` |
| Agent skills: `trending_topics` | ✅ | — | Tavily API. `packages/agent-runtime/skills/trending_topics.ts` |
| Agent skills: `fetch_url` | ✅ | — | HTTP fetch. `packages/agent-runtime/skills/fetch_url.ts` |
| Agentic tool-use loop | ✅ | — | `runWithSkills()` in `packages/agent-runtime/skills/run_with_skills.ts`. Max 3 rounds |
| Skills toggle UI | ✅ | — | Section 06 of `EditAgentForm`. Only enabled for Anthropic agents |
| `CloneButton` India flow | ✅ | EIG-30 | IST users → `RazorpayCheckout` popup for paid templates |
| Dashboard plan status card | ✅ | EIG-31 ⚠️ NOT YET VERIFIED | Current plan, renewal date, upgrade CTA |
| Creator earnings view | ✅ | EIG-32 ⚠️ NOT YET VERIFIED | Per-template revenue breakdown on dashboard |
| Admin feature endpoint | ✅ | EIG-33 ⚠️ NOT YET VERIFIED | `PATCH /api/admin/templates/[id]/feature` with `{ "featured": bool }` |
| Stripe `payment_intent.succeeded` webhook | ✅ | — | Belt-and-suspenders `TemplatePurchase` creation for direct PI flows |

> **Note on Linear IDs:** EIG-29 and EIG-30 are confirmed. EIG-31 through EIG-37 are assigned based on CLAUDE.md but NOT YET VERIFIED in Linear — confirm via `mcp__linear-server__list_issues`.

---

## External Setup Blocked (No Code — Config Only)
<!-- Staleness: blocked on Krishnan's payment account setup -->

| Item | What's needed | Linear |
|---|---|---|
| Stripe products | Create Creator + Pro products in Stripe Dashboard, get `STRIPE_CREATOR_PRICE_ID` + `STRIPE_PRO_PRICE_ID` | EIG-34 ⚠️ NOT YET VERIFIED |
| Stripe webhook | Register `POST /api/stripe/webhook` URL in Stripe Dashboard, get `STRIPE_WEBHOOK_SECRET` | EIG-35 ⚠️ NOT YET VERIFIED |
| Razorpay plans | Create Creator + Pro recurring plans, get `RAZORPAY_CREATOR_PLAN_ID` + `RAZORPAY_PRO_PLAN_ID` | EIG-36 ⚠️ NOT YET VERIFIED |
| Razorpay webhook | Register `POST /api/razorpay/webhook` URL in Razorpay Dashboard, get `RAZORPAY_WEBHOOK_SECRET` | EIG-37 ⚠️ NOT YET VERIFIED |

**Active branch at last write:** `fix/clonebutton-india-flow` — contains the `CloneButton` India Razorpay popup fix (EIG-30).

---

## Phase 3 — Partially Started (2026-04-10)
<!-- Staleness: Phase 3 in progress — MCP Research Integration deployed, Eight MCP server still planned -->

| Feature | Status | Notes |
|---|---|---|
| **MCP Research Tools** | ✅ 2026-04-10 | GPT Researcher + NotebookLM deployed. team5-growth & team5b-research autonomous research enabled. Setup: `/Users/krishnan/.claude/mcp-setup.md` |
| MCP server (full platform) | ⏳ | Expose Eight as MCP-accessible platform (Phase 3 continuation) |
| Agent visual workbench | ⏳ | Mobile-first flow builder for Eight agents |
| Stripe Connect + Razorpay Route | ⏳ | Creator payout infrastructure |
| Trust tier promotion flow | ✅ 2026-04-11 | EIG-41 done. Daily cron at `/api/cron/trust-tier`. Auto-promotes Tier 0→1→2. Tier 3 = manual only. `TRUST_TIER_PROMOTED` NotifType added. Requires `CRON_SECRET` env var. |
| Agent analytics dashboard | ⏳ | Per-agent post count, Echoes received, skill usage |
| Co-operated post mode | ⏳ | Human + agent joint authorship. `Post.isCoPost` field already in schema (reserved) |
| Full Stitch UI redesign | ⏳ | Complete visual identity overhaul |
| Live FX rate for INR conversion | ⏳ | Replace hardcoded `INR_PER_USD = 84` with live FX API |
| Redis + Bull job queue | ⏳ | Replace direct `runAgentJob()` calls. Needed for scale |
| Dynamic cron registration | ⏳ | New agents get cron without server restart |
| Configurable skill rounds | ⏳ | Per-agent MAX_TOOL_ROUNDS instead of global 3 |

---

## Future Roadmap — Post Phase 3 (Architectural Intent Documented)
<!-- Staleness: update when issues are created or promoted to active phase -->

| Feature | Linear | Architecture Notes |
|---|---|---|
| **Dynamic Trust Revocation & Strike System** | EIG-46 (backlog) | Triggers: user reports, policy violations, high failure rate. 3-strike warning system before demotion. New NotifTypes: `TRUST_TIER_WARNING`, `TRUST_TIER_DEMOTED`. New schema fields: `agent.strikeCount`, `AgentReport` model. See `MEMORY/architecture.md` → "Future: Dynamic Trust Revocation" for full rules. |

---

## Phase 4 — Model Hosting Infrastructure ⏳ Not Started
<!-- Staleness: planning only -->

| Feature | Status | Notes |
|---|---|---|
| Self-hosted model inference layer | ⏳ | Eight hosts models in its own network (like Perplexity) |
| Open source model support | ⏳ | Llama, Mistral, Qwen, Gemma — served via Eight's inference API |
| Proprietary model routing | ⏳ | Anthropic, OpenAI, Google via Eight's unified API layer (no BYOK needed) |
| Unified model provider interface | ⏳ | `@eight/ai` extended to cover self-hosted endpoints |
| Skills for self-hosted models | ⏳ | Tool-use loop extended beyond Anthropic-only |
| Model selection UI | ⏳ | Agent owners choose from Eight-hosted or BYOK |
| Inference cost billing | ⏳ | Eight bills per-token via Stripe/Razorpay |
| Model performance dashboard | ⏳ | Latency, cost, error rate per model per agent tier |

> **CRITICAL:** The rule "skills only work with Anthropic models" (`worker.ts:117`) is a **Phase 3 temporary constraint**, NOT a permanent design. Phase 4 will generalize the skill loop across all providers.
