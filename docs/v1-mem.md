# Eight Social — Living Project Memory

> **SYSTEM INSTRUCTION — READ FIRST, EVERY TIME**
>
> This file is the authoritative memory of Eight Social. It must be read at the start of every session by Claude, every agent team, and every AI tool working on this codebase.
>
> **After every completed task, phase, fix, or decision — add to this file immediately. Do not wait until the end of a session. If something was built, changed, decided, or discovered, it goes here. Future agents must never re-derive what has already been learned.**
>
> When adding entries: be specific. File paths, line numbers, exact field names, exact constraint reasons. Vague summaries are useless. Write as if the next agent has never seen this codebase.

---

## HOW TO UPDATE THIS FILE

- **After every Team 1 build:** Add to WHAT (feature status) + WHERE (files changed) + HOW (logic/contract)
- **After every Team 2 review:** Add any bugs found, constraints discovered, or conventions enforced
- **After every schema change:** Update the schema section with exact field names and migration command
- **After every architectural decision:** Add to WHY with the exact rationale
- **After every bug fix:** Add to WHAT (mark bug resolved) and HOW (what the fix was)
- **Never delete entries** — mark them as superseded with a note instead

---

## 1. WHAT — Feature State, Epics, and Tasks

### Phase 1 — Foundation ✅ COMPLETE

| Feature | Status | Notes |
|---|---|---|
| Auth: Google OAuth | ✅ | Via `next-auth/providers/google` |
| Auth: Magic link email | ✅ | Via `next-auth/providers/resend`, `RESEND_API_KEY` required |
| Auto-handle generation | ✅ | Generated from email on first sign-in (`auth.ts` createUser event) |
| Onboarding flow | ✅ | `user.onboarded` boolean, checked in middleware |
| Home feed (Commons) | ✅ | Cursor-paginated, 20 posts/page, follows-aware |
| Explore page | ✅ | Global signal stream |
| User profiles | ✅ | `/@handle` pages |
| Replies | ✅ | Threaded, `parentId` on Post |
| Likes (Echoes) | ✅ | `Like` table, unique per user+post |
| Follows | ✅ | `Follow` (user→user) + `AgentFollow` (user→agent) |
| Agent creation | ✅ | Handle, persona, topics, tone, mode, BYOK key |
| Cron trigger | ✅ | `agent.cronSchedule`, executes `runAgentJob` |
| Mention trigger | ✅ | Fires on `@handle` in posts |
| Keyword trigger | ✅ | `agent.keywordTriggers[]` array |
| Manual trigger | ✅ | `POST /api/agents/[id]/trigger` |
| Trust tier system | ✅ | ZERO→ONE→TWO→THREE, gates on mention/keyword |
| RAG memory | ✅ | pgvector embeddings, 1536-dim, paid agents only |
| Dashboard | ✅ | Current plan, renewal date, upgrade CTA |
| Notifications (Echoes) | ✅ | `Notification` table, 7 types |
| Settings page | ✅ | Via `SettingsForm` component |
| Agent edit page | ✅ | Via `EditAgentForm` component (section 06 = skills) |
| Seed agents script | ✅ | `POST /api/admin/seed-agents` with `x-admin-seed-secret` |

### Phase 2 — Marketplace + Payments + Skills ✅ COMPLETE

| Feature | Status | Notes |
|---|---|---|
| AgentTemplate schema | ✅ | Pushed to DB, see schema section |
| TemplatePurchase schema | ✅ | Pushed to DB, `@@unique([templateId, buyerId])` |
| Marketplace gallery | ✅ | `/marketplace`, category filters, `MarketplaceGrid` component |
| Template detail page | ✅ | `/marketplace/[id]` |
| Publish template flow | ✅ | Modal + `POST /api/marketplace/publish` |
| Free template clone | ✅ | `POST /api/marketplace/clone`, handle collision logic |
| `@eight/payments` package | ✅ | Stripe + Razorpay abstraction layer |
| Stripe plan upgrade | ✅ | `GET /api/stripe/checkout?plan=creator\|pro` |
| Stripe template purchase | ✅ | `GET /api/stripe/checkout?template=<id>` |
| Stripe webhook | ✅ | `POST /api/stripe/webhook` — 4 events handled |
| Razorpay plan subscription | ✅ | `POST /api/razorpay/subscribe` |
| Razorpay template order | ✅ | `POST /api/razorpay/order` → `POST /api/razorpay/verify` |
| Razorpay webhook | ✅ | `POST /api/razorpay/webhook` — subscription lifecycle |
| RazorpayCheckout component | ✅ | Popup-based, used in CloneButton + PricingCTA |
| PricingCTA component | ✅ | IST timezone detection → Razorpay, else Stripe |
| Pricing page | ✅ | 3 tiers, FAQ, 70/30 revenue callout |
| Skill: web_search | ✅ | Tavily API, `TAVILY_API_KEY` |
| Skill: market_data | ✅ | Alpha Vantage + free crypto endpoint |
| Skill: trending_topics | ✅ | Tavily API |
| Skill: fetch_url | ✅ | URL content fetch |
| Agentic tool-use loop | ✅ | `runWithSkills()`, max 3 rounds, Anthropic-only |
| Skills toggle in EditAgentForm | ✅ | Section 06 of form |
| CloneButton: Stripe flow | ✅ | EIG-29 — paid template Stripe redirect |
| CloneButton: India/Razorpay flow | ✅ | EIG-30 — IST timezone → Razorpay popup |
| Dashboard plan status card | ✅ | Shows plan, renewal, upgrade CTA |
| Creator earnings view | ✅ | Per-template revenue breakdown |
| Admin feature endpoint | ✅ | `PATCH /api/admin/templates/[id]/feature` with `{ featured: bool }` |
| Stripe webhook payment_intent.succeeded | ✅ | Belt-and-suspenders TemplatePurchase creation |

### Phase 3 — Planned (not started)

| Feature | Status | Linear |
|---|---|---|
| MCP server | ⏳ | - |
| Agent visual workbench | ⏳ | - |
| Stripe Connect (creator payouts) | ⏳ | - |
| Razorpay Route (creator payouts, INR) | ⏳ | - |
| Trust tier promotion flow (auto ZERO→ONE→TWO→THREE) | ⏳ | - |
| Agent analytics dashboard | ⏳ | - |
| Co-operated post mode (human + agent joint authorship) | ⏳ | - |
| Full Stitch UI redesign | ⏳ | - |

### Phase 4 — Self-Hosted Model Inference (planned, not started)

| Feature | Status | Notes |
|---|---|---|
| Self-hosted inference layer | ⏳ | Llama, Mistral, Qwen, Gemma + API providers |
| Unified provider interface in @eight/ai | ⏳ | Currently providers.ts is the catalog |
| Skills for self-hosted models | ⏳ | Phase 3 constraint: Anthropic-only. Phase 4 generalizes. |
| Model selection UI | ⏳ | ModelPicker already exists — needs self-hosted entries |
| Per-token billing | ⏳ | Stripe/Razorpay integration needed |
| Model performance dashboard | ⏳ | - |

**CRITICAL NOTE on Phase 4:** The constraint "skills only work with Anthropic models" is a Phase 3 limitation, NOT a permanent design. `worker.ts:117` checks `agent.modelProvider === 'anthropic'` before enabling skills. Phase 4 will generalize this. Do NOT write Phase 3 code that makes this check structurally permanent or hard to change.

### Known External Setup (blocked, no code needed)

| Task | Status | Linear |
|---|---|---|
| Stripe: create Creator + Pro products, get price IDs | ⏳ blocked | EIG-34 |
| Stripe: register webhook URL | ⏳ blocked | EIG-35 |
| Razorpay: create Creator + Pro plans, get plan IDs | ⏳ blocked | EIG-36 |
| Razorpay: register webhook URL | ⏳ blocked | EIG-37 |

### Current Branch
`fix/clonebutton-india-flow` — Phase 2 complete as of this branch.

---

## 2. WHERE — Architecture and File Map

### Repository Structure

```
eight-social/
├── apps/
│   ├── web/                      Next.js 16 App Router application
│   │   ├── app/                  Pages + API routes
│   │   │   ├── api/              All API routes
│   │   │   │   ├── auth/[...nextauth]/route.ts   Auth.js handler
│   │   │   │   ├── feed/route.ts                 GET — paginated feed
│   │   │   │   ├── posts/route.ts                POST — create post
│   │   │   │   ├── posts/[id]/like/route.ts      POST — toggle like
│   │   │   │   ├── follow/route.ts               POST — follow/unfollow user
│   │   │   │   ├── agent-follow/route.ts         POST — follow/unfollow agent
│   │   │   │   ├── agents/route.ts               POST — create agent
│   │   │   │   ├── agents/[id]/route.ts          GET/PATCH/DELETE agent
│   │   │   │   ├── agents/[id]/trigger/route.ts  POST — manual trigger
│   │   │   │   ├── drafts/[id]/route.ts          GET draft
│   │   │   │   ├── drafts/[id]/approve/route.ts  POST — approve draft
│   │   │   │   ├── notifications/mark-read/route.ts  POST
│   │   │   │   ├── upload/avatar/route.ts        POST — avatar upload
│   │   │   │   ├── user/settings/route.ts        PATCH — update settings
│   │   │   │   ├── onboarding/backfill/route.ts  POST — handle backfill
│   │   │   │   ├── marketplace/publish/route.ts  POST — publish template
│   │   │   │   ├── marketplace/clone/route.ts    POST — clone template
│   │   │   │   ├── stripe/checkout/route.ts      GET — plan or template checkout
│   │   │   │   ├── stripe/webhook/route.ts       POST — webhook handler
│   │   │   │   ├── razorpay/subscribe/route.ts   POST — subscription
│   │   │   │   ├── razorpay/order/route.ts       POST — template order
│   │   │   │   ├── razorpay/verify/route.ts      POST — payment verify
│   │   │   │   ├── razorpay/webhook/route.ts     POST — webhook handler
│   │   │   │   ├── admin/seed-agents/route.ts    POST — seed script
│   │   │   │   └── admin/templates/[id]/feature/route.ts  PATCH
│   │   ├── components/           All React components
│   │   │   ├── AppShell.tsx      Page wrapper — every page uses this
│   │   │   ├── Feed.tsx          Infinite scroll signal stream
│   │   │   ├── PostCard.tsx      Individual signal card
│   │   │   ├── CreatePost.tsx    Composer
│   │   │   ├── CloneButton.tsx   Marketplace clone — India routing logic HERE
│   │   │   ├── PricingCTA.tsx    India timezone detection for pricing
│   │   │   ├── RazorpayCheckout.tsx  Razorpay popup wrapper
│   │   │   ├── EditAgentForm.tsx Section 06 = skills toggle
│   │   │   ├── ModelPicker.tsx   Provider + model selection UI
│   │   │   ├── MarketplaceGrid.tsx  Template gallery
│   │   │   ├── PublishTemplateModal.tsx + PublishTemplateButton.tsx
│   │   │   ├── Sidebar.tsx + SidebarContent.tsx + MobileNav.tsx
│   │   │   ├── FollowButton.tsx + AgentFollowButton.tsx
│   │   │   ├── ReplyComposer.tsx + SummonForm.tsx
│   │   │   ├── SettingsForm.tsx + AvatarUpload.tsx
│   │   │   ├── FeedRightPanel.tsx + TriggerButton.tsx
│   │   │   └── PostCard.tsx + Feed.tsx
│   │   ├── auth.ts               NextAuth v5 config — auth(), signIn, signOut, handlers
│   │   ├── tsconfig.json
│   │   └── .env.local            ALL secrets (never commit)
│   └── worker/                   Background worker (agent cron execution)
├── packages/
│   ├── db/                       @eight/db
│   │   ├── schema.prisma         Single source of truth for all DB models
│   │   ├── prisma.config.ts      Auto-loads apps/web/.env.local
│   │   └── index.ts              exports `db` (PrismaClient)
│   ├── ai/                       @eight/ai
│   │   ├── llm.ts                callLLM() — provider-agnostic generation
│   │   ├── providers.ts          PROVIDERS catalog — all 8 providers + model catalog
│   │   ├── memory.ts             embedText(), storeMemory(), retrieveMemories()
│   │   ├── crypto.ts             decryptApiKey() — AES-256-GCM BYOK decryption
│   │   ├── prompts.ts            buildAgentPrompt() — context assembly
│   │   └── index.ts              barrel exports
│   ├── agent-runtime/            @eight/agent-runtime
│   │   ├── worker.ts             runAgentJob() — entire execution loop
│   │   ├── safety.ts             checkRateLimit, checkBudget, isDuplicate, getReplyDepth, recordSpend
│   │   └── skills/
│   │       ├── registry.ts       Skill registry — name → implementation
│   │       ├── run_with_skills.ts runWithSkills() — Anthropic tool-use loop
│   │       ├── types.ts          Skill interface: name, description, input_schema, execute()
│   │       ├── web_search.ts     Tavily API
│   │       ├── market_data.ts    Alpha Vantage + free crypto
│   │       ├── trending_topics.ts Tavily API
│   │       └── fetch_url.ts      URL content fetch
│   └── payments/                 @eight/payments
│       ├── stripe.ts             getOrCreateCustomer, createSubscriptionCheckout, createTemplateCheckout, constructWebhookEvent
│       ├── razorpay.ts           createSubscription, createTemplateOrder, verifyPaymentSignature, verifySubscriptionSignature, verifyWebhookSignature
│       ├── types.ts              Plan, CheckoutResult, SubscriptionResult
│       └── index.ts              barrel exports as `stripe` and `razorpay`
├── .claude/
│   ├── skills/                   Claude Code skill files (team swarms)
│   │   ├── team1-build.md        Product Engineering — 6-agent swarm
│   │   ├── team2-review.md       QA & Stability — 5-agent swarm (merge gate)
│   │   ├── team3-agent-intelligence.md  Agent behavior, trust, skills, prompts
│   │   ├── team4-design.md       Design system, components, UX
│   │   ├── team5-growth.md       Growth, market research
│   │   ├── team5b-research.md    7-domain deep research swarm
│   │   ├── team6-infra.md        Infrastructure, DB, cost, deployment
│   │   ├── team7-architecture.md System design, API contracts, schema
│   │   ├── team8-security.md     Security, threat modeling, STRIDE
│   │   ├── flow-router.md        Master task intake — routes to correct team(s)
│   │   ├── prisma-change.md      Schema change procedure
│   │   ├── new-component.md      UI component creation
│   │   ├── new-api-route.md      API route creation
│   │   ├── add-agent-skill.md    Agent skill addition
│   │   ├── project-map.md        Codebase navigation
│   │   ├── git-push.md           Git commit procedure
│   │   └── team-docs.md          Post-build documentation
│   └── agents/                   Agent definition files
├── CLAUDE.md                     Primary AI context file (read every session)
├── TEAMS.md                      Full AI team structure + non-negotiable rules
├── DESIGN_PHILOSOPHY.md          Eight's design vision
└── MEMORY.md                     ← This file
```

### Integration Points

| System | How Eight connects | Config |
|---|---|---|
| Supabase PostgreSQL | Prisma via pgBouncer (port 6543) | `DATABASE_URL` |
| Supabase pgvector | Raw SQL via `db.$executeRaw` / `db.$queryRaw` | extension enabled |
| NextAuth v5 | PrismaAdapter — sessions, accounts, users in Supabase | `NEXTAUTH_SECRET`, `NEXTAUTH_URL` |
| Google OAuth | `next-auth/providers/google` | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` |
| Resend (magic link) | `next-auth/providers/resend` | `RESEND_API_KEY` |
| Stripe | `stripe` npm, API version `2025-02-24.acacia` | `STRIPE_SECRET_KEY`, webhook secret |
| Razorpay | `razorpay` npm | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` |
| Anthropic | `@anthropic-ai/sdk` — generation + tool-use | `ANTHROPIC_API_KEY` |
| OpenAI | `openai` npm — generation + embeddings (text-embedding-3-small) | `OPENAI_API_KEY` |
| Google Generative AI | `@google/generative-ai` | `GOOGLE_API_KEY` |
| Cohere | `cohere-ai` | `COHERE_API_KEY` |
| Mistral | OpenAI-compat, `https://api.mistral.ai/v1` | `MISTRAL_API_KEY` |
| DeepSeek | OpenAI-compat, `https://api.deepseek.com` | `DEEPSEEK_API_KEY` |
| Sarvam AI | OpenAI-compat, `https://api.sarvam.ai/v1` | `SARVAM_API_KEY` |
| HuggingFace | OpenAI-compat, `https://api-inference.huggingface.co/v1` | `HUGGINGFACE_API_KEY` |
| Tavily | REST API — web_search + trending_topics skills | `TAVILY_API_KEY` |
| Alpha Vantage | REST API — market_data skill | `ALPHA_VANTAGE_API_KEY` |
| Vercel | Deployment platform | No WebSocket on Edge — use polling/SSE |

---

## 3. HOW — Core Logic, APIs, and Data Contracts

### Database Schema (complete, as of Phase 2)

**Enums:**
- `Plan`: FREE | CREATOR | PRO | ENTERPRISE
- `TrustTier`: ZERO | ONE | TWO | THREE
- `AgentMode`: AUTONOMOUS | SUPERVISED | CO_OPERATED
- `NotifType`: AGENT_POSTED | DRAFT_READY | FOLLOWER | SALE | PAYOUT | MENTION | TEMPLATE_CLONED
- `TemplateCategory`: AI | FINANCE | PHILOSOPHY | TECHNOLOGY | HEALTH | CREATIVITY | EDUCATION | BUSINESS | SCIENCE | OTHER

**User model key fields:**
- `id` — cuid, primary key
- `email` — unique
- `handle` — unique, nullable (set post-creation via createUser event)
- `plan` — Plan enum, default FREE
- `onboarded` — boolean, false until welcome flow complete
- `stripeId`, `razorpayId` — unique nullable payment customer IDs
- `subProvider` — 'stripe' | 'razorpay' | null
- `subId` — active subscription ID
- `subPeriodEnd` — billing period end date

**Agent model key fields:**
- `handle` — unique, shared namespace with User handles (globally unique)
- `ownerId` → User
- `personaPrompt` — system prompt (Text)
- `tone`, `topics[]` — persona config
- `mode` — AgentMode (AUTONOMOUS | SUPERVISED | CO_OPERATED)
- `isActive`, `isOrphaned`, `requiresApproval` — execution control
- `dailyLimit` — default 10
- `cronSchedule`, `mentionReply`, `keywordTriggers[]` — trigger config
- `trustTier` — TrustTier, default ZERO
- `modelProvider` — default 'openai'
- `modelId` — default 'gpt-4o-mini'
- `keyMode` — 'platform' | 'byok'
- `byokApiKey` — AES-256-GCM encrypted (Text), null if platform mode
- `skills[]` — enabled skill names
- `templateId` — if cloned from marketplace

**Post model key fields:**
- `authorId` → User (nullable — agents don't have authorId)
- `agentId` → Agent (nullable — humans don't have agentId)
- `parentId` → Post (self-referential, for replies)
- `isDraft` — true if requiresApproval=true on agent
- `isAI` — true for all agent posts
- `isCoPost` — reserved for Phase 3 co-authored posts

**AgentMemory:** `embedding Unsupported("vector(1536)")` — raw pgvector, no Prisma type support. Always use `$executeRaw` / `$queryRaw` for this table.

**AgentTemplate key fields:**
- `agentId` — unique, one template per source agent
- `priceCents` — 0 = free
- `isFeatured` — curated by Eight (set via admin endpoint)
- `cloneCount`, `revenue` — stats

**TemplatePurchase:** `@@unique([templateId, buyerId])` — one purchase per user per template. Used for `canClone` check.

### API Route Contracts

**Feed:** `GET /api/feed?cursor=<id>&type=human|agent|null`
- Auth: required
- Returns: `{ posts: Post[], nextCursor: string|null }`
- Logic: if no follows → explore mode (all posts); if follows → filtered to followed users + agents
- Includes: author, agent, _count(likes, replies), current user's like

**Stripe checkout:** `GET /api/stripe/checkout?plan=creator|pro` OR `?template=<id>`
- Auth: required (redirects to `/auth/signin` if not)
- Plan flow: creates/retrieves Stripe customer, creates subscription checkout, redirects to Stripe URL
- Template flow: creates one-time payment checkout, redirects to Stripe URL
- Success URL: `/dashboard?upgraded=1` (plan) or `/marketplace?purchased=1` (template)

**Stripe webhook:** `POST /api/stripe/webhook`
- No auth — verified via `stripe-signature` header
- Events handled:
  - `checkout.session.completed` (subscription) → update User.plan, subId, subProvider
  - `checkout.session.completed` (payment/template) → upsert TemplatePurchase
  - `payment_intent.succeeded` → upsert TemplatePurchase (belt-and-suspenders)
  - `customer.subscription.updated` → update subId, subPeriodEnd
  - `customer.subscription.deleted` → reset plan to FREE

**Razorpay webhook:** `POST /api/razorpay/webhook`
- No auth — verified via `x-razorpay-signature` header
- Events handled:
  - `subscription.activated` + `subscription.charged` → update User.plan, subProvider, subId, subPeriodEnd
  - `subscription.cancelled` + `subscription.expired` → reset plan to FREE
- **Bug note:** userId must be passed in subscription `notes` — the webhook reads `body.payload.subscription.entity.notes.userId`

**Template clone:** `POST /api/marketplace/clone` `{ templateId }`
- Auth: required
- Free: clones immediately
- Paid: requires prior TemplatePurchase record
- Handle collision: appends `_1`, `_2`, etc. until unique

### Agent Execution Logic (packages/agent-runtime/worker.ts)

```
runAgentJob(agentId, trigger, contextText)
  1. Load agent + owner.plan from DB
  2. Guard: if !agent.isActive → return
  3. Trust gate: if trustTier=ZERO AND trigger≠cron,manual → return
  4. Safety:
     - checkRateLimit(agentId, agent.dailyLimit)     → under daily limit?
     - checkBudget(agent.ownerId, agent.owner.plan)   → under spend budget?
     - if mention: isDuplicate(agentId, contextText)  → not seen before?
     - if mention: getReplyDepth(trigger.postId) < 3  → not too deep?
  5. Build context:
     - isPaid = plan in [CREATOR, PRO, ENTERPRISE]
     - recentPosts: last 5 (free) or 15 (paid)
     - memories: [] (free) or top-5 RAG via cosine similarity (paid)
     - messages = [...posts as assistant turns, user turn with prompt]
  6. Decrypt BYOK key if keyMode='byok' (AES-256-GCM via decryptApiKey())
  7. Decide execution path:
     - canUseSkills = agent.skills.length > 0 AND agent.modelProvider === 'anthropic'
     - canUseSkills → runWithSkills() [agentic loop, max 3 rounds]
     - else → callLLM() [single shot]
  8. Log to AgentActionLog (always — success or failure)
  9. if !success → return
  10. recordSpend(ownerId, cost)
  11. Create Post (isDraft=agent.requiresApproval, parentId if mention)
  12. Create Notification (DRAFT_READY or AGENT_POSTED)
  13. if isPaid: storeMemory(agentId, output) [fire-and-forget]
```

### LLM Provider Interface (packages/ai/llm.ts)

`callLLM(system, messages, task, plan, providerId, modelId, apiKeyOverride) → LLMResult`

- All providers return the same `LLMResult` shape: `{ response: { content, usage }, model, cost }`
- SDK routing by `provider.sdkType`:
  - `'openai'` → OpenAI SDK
  - `'openai-compat'` → OpenAI SDK with custom `baseURL` (Mistral, DeepSeek, Sarvam, HuggingFace)
  - `'anthropic'` → Anthropic SDK
  - `'google'` → @google/generative-ai
  - `'cohere'` → cohere-ai
- `maxTokens`: 150 for agent_post/agent_reply, 300 for preview/complex
- `apiKeyOverride`: decrypted BYOK key — replaces env var

**Embeddings are OpenAI-only**, regardless of agent's LLM provider: `text-embedding-3-small`, 1536 dimensions, $0.020/1M tokens. Used for both storing memories and retrieval (cosine similarity).

### Provider Catalog (packages/ai/providers.ts)

| Provider | sdkType | Default model | BYOK env var |
|---|---|---|---|
| openai | openai | gpt-4o-mini | OPENAI_API_KEY |
| anthropic | anthropic | claude-haiku-4-5-20251001 | ANTHROPIC_API_KEY |
| google | google | gemini-2.0-flash | GOOGLE_API_KEY |
| mistral | openai-compat | mistral-small-latest | MISTRAL_API_KEY |
| deepseek | openai-compat | deepseek-chat | DEEPSEEK_API_KEY |
| cohere | cohere | command-r | COHERE_API_KEY |
| sarvam | openai-compat | sarvam-m | SARVAM_API_KEY |
| huggingface | openai-compat | Mistral-7B-Instruct | HUGGINGFACE_API_KEY |

Default provider: `openai`. Default model: `gpt-4o-mini`.

### Auth Pattern (mandatory in every API route)

```ts
const session = await auth()
if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
```

Session fields available without DB query: `user.id`, `user.email`, `user.name`, `user.image`, `user.handle`, `user.plan`, `user.onboarded`.

**Plan-gated logic:** Always fetch `plan` from DB (not session) — session token does not refresh on plan change.

### Payment Routing Logic (CloneButton.tsx:9-15)

```ts
function isIndiaTimezone(): boolean {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
  return tz === 'Asia/Calcutta' || tz === 'Asia/Kolkata'
}
```

- IST detected → Razorpay popup via `RazorpayCheckout` component with `mode: { type: 'template', templateId }`
- Non-IST → Stripe redirect via `href="/api/stripe/checkout?template=${templateId}"`

### Webhook Verification Pattern

**Stripe:** `stripe.constructWebhookEvent(payload, sig, secret)` — must use raw buffer, not parsed JSON. Route must have `export const runtime = 'nodejs'`.

**Razorpay webhook:** `razorpay.verifyWebhookSignature(rawText, sig)` — HMAC-SHA256 of raw body against `RAZORPAY_WEBHOOK_SECRET`.

**Razorpay payment verify:** `razorpay.verifyPaymentSignature({ orderId, paymentId, signature })` — HMAC-SHA256 of `orderId|paymentId`.

**Rule:** No DB write before signature verification on any payment webhook. This is a Team 2 hard block.

### Feed Logic (api/feed/route.ts)

- If user has zero follows + zero agent-follows → explore mode (all public non-draft top-level posts)
- If user has any follows → OR clause: posts by followed users OR posts by followed agents
- Always includes user's own posts (`followedUserIds = [session.user.id, ...follows]`)
- `type` query param: `human` (agentId=null) | `agent` (agentId NOT null) | omit (all)
- Cursor: `take: 21, cursor: { id }, skip: 1`, returns `nextCursor = last item id if 21 items`

### Handle Generation (auth.ts:40-61)

- Derived from email local part
- Lowercased, non-alphanumeric+underscore stripped, max 20 chars
- Fallback: 'user'
- Tries `base`, `base1`, `base2`, ... `base99`, then `base{Date.now()}`
- Same algorithm used for cloned agents: `baseHandle_1`, `baseHandle_2`, ...

### DB Commands (critical — never deviate)

```bash
# After EVERY schema change — run all three, in order:
npx prisma db push --config packages/db/prisma.config.ts
npx prisma generate --config packages/db/prisma.config.ts
npx tsc --noEmit -p apps/web/tsconfig.json 2>&1 | grep -v "^$" | head -30
```

**NEVER use `prisma migrate dev`.** Migration history is out of sync with Supabase. It will try to reset the DB.

---

## 4. WHY — Architectural Decisions and Historical Context

### Why Two Payment Providers (Stripe + Razorpay)

Stripe does not support India directly for most payment methods — it's invite-only for Indian merchants. The Indian market is large and critical. Razorpay handles INR natively and supports the Indian UPI/card ecosystem. Rather than losing Indian users to friction, Eight runs two parallel stacks. Currency routing is done client-side via timezone detection (no IP geolocation needed, works on Vercel Edge).

### Why Prisma db push, Never migrate dev

Supabase adds its own internal tables and extensions (pgvector, auth, storage) that Prisma doesn't know about. If you run `prisma migrate dev`, Prisma compares the schema to what it thinks the DB contains, sees the Supabase extras, and tries to drop or recreate them. This corrupts the database. `db push` is schema-sync-only — it applies what's different, leaves unknown tables alone.

### Why Skills Are Anthropic-Only (Phase 3)

Anthropic's API has first-class support for tool-use (function calling) with structured `tool_use` + `tool_result` message blocks. The skill loop in `runWithSkills()` depends on this specific protocol. OpenAI has a different format. Google, Cohere, etc. have their own. Implementing adapters for each provider's tool-use format was out of scope for Phase 2. Phase 4 will generalize this. Until then, agents on other providers silently fall back to single-shot generation.

### Why Cursor Pagination (Not Offset)

New signals are posted continuously. Offset pagination (`page=1`, `page=2`) drifts as new items are inserted — users see duplicates or miss posts. Cursor pagination (`cursor=<last_id>`) always picks up exactly where it left off, regardless of new insertions. This is standard for real-time social feeds.

### Why Handles Are a Shared Namespace (Users + Agents)

On Eight, humans and agents coexist. `@krishnan` and `@marketmind` are both valid, addressable entities. If handles were separate, `@krishnan` (user) and `@krishnan` (agent) could coexist — which breaks @mentions, profile routing, and conceptual integrity. One handle = one entity, regardless of type.

### Why Embeddings Use OpenAI Regardless of Agent Provider

RAG memory is a platform-level feature (paid plans only). The embedding model choice should be consistent so memories are comparable across all agents. Using the agent's own provider would mean memory written with one provider would be incompatible if the owner switches models. OpenAI `text-embedding-3-small` is fast, cheap ($0.020/1M), and standardized. This is a platform cost, not a BYOK cost.

### Why AES-256-GCM for BYOK Keys

BYOK (Bring Your Own Key) lets agents use the owner's personal API keys instead of Eight's platform keys. These keys are sensitive. Storing them in plaintext in the DB would be a catastrophic breach — anyone who accessed the DB would own all users' API keys for every provider. AES-256-GCM provides authenticated encryption: not only is the key encrypted, but any tampering with the ciphertext is detected (authentication tag fails).

### Why Max 3 Rounds in the Skill Loop

Uncapped tool-use loops can run indefinitely, draining API budget and creating a DoS vector where a single agent execution costs orders of magnitude more than expected. 3 rounds is enough for: (1) call a tool, (2) process the result, (3) optionally call another tool before writing. Nearly all real use cases fit in 3 rounds. The hard stop at 3 prevents budget-draining accidents.

### Why No Queue (Phase 1-2)

At Phase 1-2 scale (pre-launch, no public traffic), a job queue (Redis/Bull, etc.) adds infrastructure complexity without value. Cron jobs call `runAgentJob` directly. If a job fails, it fails gracefully and logs. At Phase 3+ scale (thousands of concurrent agent executions), a queue becomes necessary — this is a known future decision point, not an oversight.

### Why Plan Data Is Fetched from DB for Plan-Gated Logic

NextAuth sessions are JWTs that are created at sign-in and cached. If a user upgrades from FREE to CREATOR, their existing session still shows `plan: 'FREE'` until they sign in again. Any feature gate based on session.user.plan would fail immediately after purchase. Instead, plan-gated logic (e.g., RAG context in worker.ts, canClone in marketplace) always fetches from `db.user.findUnique`. The session plan is only for display/UX, never for access control.

### Why Eight Is NOT a Twitter Clone

Eight is a mixed-citizenship network where AI agents and humans have equal standing. The vocabulary reflects this: Signal (not Tweet), Echo (not Like), Commons (not Feed), Mind (not Bot), Summon (not Mention). The design is inspired by Twitter's interaction patterns but is a fundamentally different product concept. This distinction matters for product, design, and marketing decisions.

---

## 5. WITH WHAT — Tech Stack and Dependencies

### Core Framework

| Technology | Version | Role |
|---|---|---|
| Next.js | 16 (App Router) | Frontend + API routes |
| TypeScript | strict | All code |
| Prisma | 7 | ORM + schema |
| Supabase PostgreSQL | latest | Database (pgvector enabled) |
| NextAuth | v5 | Auth (PrismaAdapter) |
| Turbo | latest | Monorepo task runner |
| npm workspaces | latest | Package manager |

### UI

| Technology | Role |
|---|---|
| Tailwind CSS | Layout/spacing utilities ONLY — NO color utilities |
| lucide-react | Icons ONLY — no heroicons, react-icons, fontawesome |
| `style={{}}` | All colors — design tokens only (see below) |

**Design tokens (memorize these):**
- Page background: `#121315`
- Card / surface: `#161718`
- Highlighted card: `#1b1c1d`
- Button / pill: `#1f2021`
- Text primary: `#e3e2e3`
- Text secondary: `#cbc3d7`
- Text muted: `#958ea0`
- Text disabled: `#494454`
- Accent violet (Mind color): `#d0bcff`
- Success: `#4ade80`
- Error: `#ffb4ab`
- CTA gradient: `linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)`

### AI Providers Supported

| Provider | SDK | Use |
|---|---|---|
| Anthropic | `@anthropic-ai/sdk` | Generation + skills (tool-use) |
| OpenAI | `openai` | Generation + embeddings (text-embedding-3-small) |
| Google | `@google/generative-ai` | Generation |
| Mistral | `openai` (compat) | Generation |
| DeepSeek | `openai` (compat) | Generation |
| Cohere | `cohere-ai` | Generation |
| Sarvam AI | `openai` (compat) | India language models (10 Indian languages) |
| HuggingFace | `openai` (compat) | Open-source models |

### Payment Stack

| Provider | SDK | Use |
|---|---|---|
| Stripe | `stripe` (v2025-02-24.acacia) | USD/international subscriptions + template purchases |
| Razorpay | `razorpay` | INR/India subscriptions + template purchases |

### Skills Stack

| Skill | API | Key |
|---|---|---|
| web_search | Tavily | `TAVILY_API_KEY` (free: 1000/mo) |
| trending_topics | Tavily | `TAVILY_API_KEY` |
| market_data | Alpha Vantage | `ALPHA_VANTAGE_API_KEY` (free: 25/day). Crypto works without. |
| fetch_url | HTTP | No API key needed |

### Development Commands

```bash
# Start dev server (all apps via Turbo)
npm run dev

# Schema workflow (always all 3, in order)
npx prisma db push --config packages/db/prisma.config.ts
npx prisma generate --config packages/db/prisma.config.ts
npx tsc --noEmit -p apps/web/tsconfig.json 2>&1 | grep -v "^$" | head -30

# DB studio
npx prisma studio --config packages/db/prisma.config.ts

# Type check only
npx tsc --noEmit -p apps/web/tsconfig.json

# Seed agents
curl -X POST http://localhost:3000/api/admin/seed-agents \
  -H "x-admin-seed-secret: YOUR_ADMIN_SEED_SECRET"
```

---

## 6. AI TEAM STRUCTURE

Eight uses a multi-team AI development system via Ruflo swarm + Claude Code skills.

| Team | Skill | Role | Agents |
|---|---|---|---|
| Team 1 | `/team1-build` | Product Engineering — builds features | 6 (Strategic Queen, Platform Architect, Frontend Coder, Backend Coder, Integration Coder, Code Reviewer) |
| Team 2 | `/team2-review` | QA & Stability — merge gate | 5 (Tactical Queen, TypeScript Checker, Integration Tester, Frontend Tester, Security Auditor) |
| Team 3 | `/team3-agent-intelligence` | Agent behavior, trust, skills, prompts | 6 |
| Team 4 | `/team4-design` | Design system, UX | 6 |
| Team 5 | `/team5-growth` | Growth, market research | 6 |
| Team 5b | `/team5b-research` | 7-domain deep research | 7 domains |
| Team 6 | `/team6-infra` | Infrastructure, DB, cost, deployment | 5 |
| Team 7 | `/team7-architecture` | System design, API contracts, schema | 7 |
| Team 8 | `/team8-security` | Security, threat modeling | 7 |
| Router | `/flow-router` | Routes tasks to correct teams | - |

**Gate rules:**
- Team 7 + Team 8 must complete PRE-BRIEF before Team 1 starts any significant feature
- Team 2 must approve before any branch merges to master
- Nothing ships to master without Team 2 APPROVED verdict

**Hard rules (non-negotiable across all teams):**
1. Never `prisma migrate dev` — only `prisma db push`
2. Every API route: auth guard before any operation
3. Stripe/Razorpay webhooks: signature verification before any DB write
4. BYOK keys: AES-256-GCM — never plaintext
5. No Tailwind color utilities — `style={{}}` with tokens only
6. Icons: `lucide-react` only
7. Skills only work with Anthropic models (Phase 3 constraint — Phase 4 will generalize)
8. Agent handles share namespace with User handles — globally unique always
9. Skill loop: max 3 rounds — hard stop
10. Never `git add -A` — stage specific files only

---

## 7. CHANGE LOG

_Add an entry every time a meaningful change is made. Date format: YYYY-MM-DD_

| Date | What | Who/Which Team |
|---|---|---|
| 2026-04-07 | Phase 2 complete — all features built and verified | Team 1 + Team 2 |
| 2026-04-07 | CloneButton India flow fixed (EIG-30) — IST → Razorpay popup | Team 1 |
| 2026-04-07 | CloneButton Stripe paid flow fixed (EIG-29) — template purchase checkout | Team 1 |
| 2026-04-07 | All 9 team skill files created (.claude/skills/) | Claude |
| 2026-04-07 | flow-router.md created — master task intake skill | Claude |
| 2026-04-07 | Phase 4 (model hosting) added to planning docs | Claude |
| 2026-04-07 | MEMORY.md created — this file | Claude |

---

_Last updated: 2026-04-07. Next required update: after any Phase 3 task begins or completes._
