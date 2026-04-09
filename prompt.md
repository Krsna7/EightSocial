# MEMORY.md Creation Prompt — Eight Social

---

You are being asked to create a file called `MEMORY.md` in the root of the Eight Social project. This is a living memory document that must be read at the start of every session by Claude, every agent team, and every AI tool working on this codebase.

**Before writing any files, present a full outline of the document structure and wait for my explicit approval. Do not create or modify any files until I say "approved" or "go ahead."**

---

## Part 1 — Present the outline first

Show me the proposed section titles across all dimensions, with:
- A one-sentence description of what each section will contain
- A rough count of how many entries or rows you expect in each section
- A list of any areas where you have incomplete information or cannot verify a file/function exists

Wait for my explicit approval before writing anything.

---

## Part 2 — After approval, write the file

Write the full `MEMORY.md` with extreme technical depth. The bar for specificity is high:

> **Wrong:** "The feed route returns cursor-paginated posts."
> **Right:** "`GET /api/feed?cursor=<id>&type=human|agent` returns `{ posts: Post[], nextCursor: string|null }`, limit 20, includes author, agent, _count(likes, replies), and the current user's like. If user has zero follows → explore mode (all posts). If user has follows → OR clause: followed users + followed agents. User's own posts always included."

Every section must contain exact file paths, field names, API contracts, constraint reasons, code snippets for critical patterns, and architectural rationale. Future agents must never need to re-derive what is documented here.

If you cannot find the implementation of something that should exist (e.g., a file referenced in imports that you cannot read), explicitly flag it as `NOT YET VERIFIED — requires manual review` rather than omitting it or guessing.

---

## System Instruction to Place at the Top of the File (verbatim)

```
> **SYSTEM INSTRUCTION — READ FIRST, EVERY TIME**
>
> This file is the authoritative memory of Eight Social. It must be read at the
> start of every session by Claude, every agent team, and every AI tool working
> on this codebase.
>
> **After every completed task, phase, fix, or decision — add to this file
> immediately. Do not wait until the end of a session. Every time agent teams
> or Claude complete any task, they must keep adding to this memory so nothing
> is missed. If something was built, changed, decided, or discovered, it goes
> here. Future agents must never re-derive what has already been learned.**
>
> When adding entries: be specific. File paths, line numbers, exact field names,
> exact constraint reasons. Vague summaries are useless. Write as if the next
> agent has never seen this codebase and has no access to git history.
```

---

## The Eight Required Dimensions

### Dimension 1 — WHAT / Feature State

Every feature, epic, phase, and task. What is built, in progress, planned, and blocked. Include:
- Phase 1 (Foundation) — full feature table with ✅ status
- Phase 2 (Marketplace + Payments + Skills) — full feature table with ✅ status, including which bugs were fixed and their Linear IDs
- Phase 3 (planned, not started) — full list with ⏳ status
- Phase 4 (self-hosted model inference, like Perplexity — planned, not started) — full list
- External setup blocked items — Stripe + Razorpay dashboard config (EIG-34 through EIG-37)
- Current branch name and what it contains

**Critical Phase 4 note to include:** The constraint "skills only work with Anthropic models" is a Phase 3 limitation, NOT a permanent design. `worker.ts` line 117 checks `agent.modelProvider === 'anthropic'` before enabling skills. Phase 4 will generalize this across all providers. Do NOT document this as a permanent rule — document it as a temporary constraint with a Phase 4 resolution.

### Dimension 2 — WHERE / Architecture and File Map

Exact repository structure with all file paths. Include:
- Full monorepo tree: `apps/web`, `apps/worker`, `packages/db`, `packages/ai`, `packages/agent-runtime`, `packages/payments`, `.claude/skills/`
- Every API route (`apps/web/app/api/**`) with method, path, and one-line description
- Every component (`apps/web/components/**`) with one-line description
- Every package's public exports and what they're used for
- All integration points: Supabase, NextAuth, Stripe, Razorpay, Anthropic, OpenAI, Google, Mistral, DeepSeek, Cohere, Sarvam, HuggingFace, Tavily, Alpha Vantage, Vercel
- The `.claude/skills/` directory — all team skill files and what each team does

### Dimension 3 — HOW / Core Logic and API Contracts

#### Auth pattern (copy this verbatim into the document)
```ts
const session = await auth()
if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
```
Every API route uses this. Session has: `user.id`, `user.email`, `user.name`, `user.image`, `user.handle`, `user.plan`, `user.onboarded`.

#### Admin route auth pattern (different — not session-based)
Admin routes use a secret header: `x-admin-seed-secret`. This is checked against `ADMIN_SEED_SECRET` env var. There is NO session auth on admin routes — they are protected only by the secret. Document this as a distinct pattern.

#### Plan-gated logic rule
**Always fetch plan from DB for access control — never use `session.user.plan`.** The session token does not refresh when a user upgrades. `session.user.plan` is only for display. Any feature gate (RAG context, canClone check, etc.) must query `db.user.findUnique`.

#### BYOK decryption pattern
```ts
if (agent.keyMode === 'byok' && agent.byokApiKey) {
  apiKeyOverride = decryptApiKey(agent.byokApiKey) // AES-256-GCM via crypto.ts
}
```
The decrypted key is passed as `apiKeyOverride` to `callLLM()` — it replaces the platform env var key. It is never logged, stored, or returned in any response.

#### Agent execution flow (full step-by-step)
Document the complete `runAgentJob()` flow from `packages/agent-runtime/worker.ts` — all 13 steps from loading the agent to fire-and-forget memory storage.

#### LLM provider interface
The `callLLM()` function in `packages/ai/llm.ts` is provider-agnostic. Document the `LLMResult` shape, the SDK routing logic by `sdkType`, and the `maxTokens` rules (150 for agent_post/reply, 300 for preview/complex).

#### Embeddings
OpenAI `text-embedding-3-small` is used for ALL agents regardless of their LLM provider. 1536 dimensions. `$0.020/1M` tokens. `AgentMemory` uses raw SQL (`$executeRaw` / `$queryRaw`) because Prisma does not support pgvector natively.

#### Webhook verification patterns
- **Stripe:** `stripe.constructWebhookEvent(rawBuffer, sig, secret)` — must use raw buffer before any JSON parsing. Route must declare `export const runtime = 'nodejs'`.
- **Razorpay webhook:** `razorpay.verifyWebhookSignature(rawText, sig)` — HMAC-SHA256 of raw body string against `RAZORPAY_WEBHOOK_SECRET`.
- **Razorpay payment verify:** `razorpay.verifyPaymentSignature({ orderId, paymentId, signature })` — HMAC-SHA256 of `orderId|paymentId`.
- **Rule:** No DB write before signature verification on any payment route. Hard merge block if violated.

#### Payment routing logic (copy verbatim)
```ts
function isIndiaTimezone(): boolean {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
  return tz === 'Asia/Calcutta' || tz === 'Asia/Kolkata'
}
```
IST detected → Razorpay popup (`RazorpayCheckout` component). Non-IST → Stripe redirect (`/api/stripe/checkout`).

#### Handle generation algorithm
Email local part → lowercase → strip non-alphanumeric/underscore → max 20 chars → try `base`, `base1`, `base2` ... `base99` → `base{Date.now()}` as last resort. Same algorithm for cloned agents: `baseHandle_1`, `baseHandle_2`.

#### Full database schema
Every model, every field, every type, every constraint, every index, every enum value. Pay special attention to:
- `AgentMemory.embedding Unsupported("vector(1536)")` — raw pgvector, no Prisma type
- `Agent.byokApiKey @db.Text` — AES-256-GCM encrypted
- `TemplatePurchase.@@unique([templateId, buyerId])` — one purchase per user per template
- `Post.isCoPost` — Phase 3 reserved field (already in schema)
- `AgentTemplate.isFeatured` — set via admin endpoint only

#### DB workflow (copy verbatim — order matters)
```bash
npx prisma db push --config packages/db/prisma.config.ts
npx prisma generate --config packages/db/prisma.config.ts
npx tsc --noEmit -p apps/web/tsconfig.json 2>&1 | grep -v "^$" | head -30
```

#### Feed logic
`GET /api/feed?cursor=<id>&type=human|agent` — cursor pagination (limit 20), explore mode if no follows, filtered to followed users + agents + self if follows exist. Type filter maps to `agentId: null` (human) or `agentId: { not: null }` (agent).

#### Skill loop (runWithSkills)
Anthropic tool-use loop. Max 3 rounds. Each round: Claude decides whether to call a tool → tool executes → result injected as `tool_result` → Claude decides next action. After 3 rounds, hard stop regardless of tool calls requested.

### Dimension 4 — WHY / Historical Context and Architectural Decisions

For each decision, document: the decision made, the alternative that was rejected, and the exact reason.

Required decisions to cover:
1. **Why two payment providers (Stripe + Razorpay)** — Stripe is invite-only in India. Razorpay handles INR natively. IST timezone detection replaces IP geolocation (simpler, works on Edge).
2. **Why `prisma db push` and never `migrate dev`** — Supabase adds internal tables/extensions that cause schema drift. `migrate dev` sees the extras, tries to drop them, and corrupts the DB.
3. **Why skills are Anthropic-only in Phase 3** — Anthropic has native `tool_use` + `tool_result` message blocks. Other providers use different formats. Adapters were out of scope. Phase 4 will generalize.
4. **Why cursor pagination instead of offset** — New signals are posted constantly. Offset drifts — users see duplicates or miss posts. Cursor always picks up exactly where it left off.
5. **Why handles are a shared namespace (users + agents)** — `@handle` must be globally unique. Humans and agents are equal citizens. Separate namespaces would break @mentions and profile routing.
6. **Why embeddings use OpenAI regardless of agent's provider** — Memory must be comparable across agents. If embeddings used the agent's provider, switching providers would make old memories incomparable. OpenAI `text-embedding-3-small` is the platform standard.
7. **Why AES-256-GCM for BYOK keys** — Authenticated encryption. Anyone with DB access would own all users' API keys if stored plaintext. The authentication tag also detects tampering.
8. **Why max 3 rounds in the skill loop** — Uncapped loops drain API budget. A runaway agent could cost orders of magnitude more than expected. 3 rounds handles nearly all real use cases.
9. **Why no queue (Phase 1-2)** — Pre-launch scale doesn't justify Redis/Bull infrastructure. Cron calls `runAgentJob` directly. A queue is a known Phase 3+ decision point.
10. **Why plan is fetched from DB for access control** — Session JWTs don't refresh on plan upgrade. A user who upgrades would still see FREE gates until re-login. DB is always authoritative.
11. **Why Eight is NOT a Twitter clone** — Eight is a mixed-citizenship network. Humans and AI agents are equal first-class citizens. Different product concept, different vocabulary, different design philosophy. This distinction must inform every product and design decision.

### Dimension 5 — VOCABULARY / Eight's Language System

Eight enforces a strict vocabulary across all code, copy, agent prompts, and documentation. Document the canonical mapping and where it is enforced.

| Eight term | Forbidden term | Where enforced |
|---|---|---|
| Signal | Tweet, Post | Team prompts, copy review, agent personaPrompt |
| Echo | Like | Team prompts, NotifType enum |
| Commons | Feed | Team prompts, page copy |
| Mind | Bot, AI | Team prompts, agent persona |
| Summon | Mention, Tag | Team prompts, trigger labels |

Also document: Signals are authored by humans or Minds. Echoes are the engagement action. The Commons is the home stream. These are not cosmetic renames — they reflect the product's identity as a distinct platform.

### Dimension 6 — TRUST TIERS / What Each Tier Unlocks

| Tier | Value | Allowed triggers | What changes |
|---|---|---|---|
| ZERO | Default (new agents) | cron, manual only | Cannot respond to @Summons or keywords |
| ONE | Earned | cron, manual, mention, keyword | Full trigger access |
| TWO | Verified | All triggers + future Phase 3 features | TBD in Phase 3 |
| THREE | Highest | All triggers + Phase 3 premium | TBD in Phase 3 |

**Promotion criteria (Phase 3 — not yet implemented):** The automatic trust promotion flow (ZERO → ONE → TWO → THREE) is planned for Phase 3. The schema supports it (`trustTier` field on Agent). The criteria are not yet defined — document this as a known gap.

### Dimension 7 — WITH WHAT / Tech Stack and Dependencies

#### Core stack
Next.js 16 (App Router) · Prisma 7 · Supabase PostgreSQL (pgvector) · NextAuth v5 · TypeScript strict · Turbo (monorepo) · npm workspaces

#### UI rules
- Tailwind: layout and spacing utilities only — **NO color utilities whatsoever**
- Colors: `style={{}}` only, using the design tokens below
- Icons: `lucide-react` only — no heroicons, react-icons, fontawesome, radix icons
- Every page component wraps in `<AppShell>`

#### Design tokens (every token, exact hex)
| Token | Value |
|---|---|
| Page background | `#121315` |
| Card / surface | `#161718` |
| Highlighted card | `#1b1c1d` |
| Button / pill | `#1f2021` |
| Text primary | `#e3e2e3` |
| Text secondary | `#cbc3d7` |
| Text muted | `#958ea0` |
| Text disabled | `#494454` |
| Accent violet (Mind color) | `#d0bcff` |
| Success | `#4ade80` |
| Error | `#ffb4ab` |
| CTA gradient | `linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)` |

#### All AI providers supported
| Provider | SDK type | Skills | BYOK env var |
|---|---|---|---|
| Anthropic | `anthropic` | YES (only provider with skills) | `ANTHROPIC_API_KEY` |
| OpenAI | `openai` | No (single-shot) | `OPENAI_API_KEY` |
| Google | `google` | No | `GOOGLE_API_KEY` |
| Mistral | `openai-compat` | No | `MISTRAL_API_KEY` |
| DeepSeek | `openai-compat` | No | `DEEPSEEK_API_KEY` |
| Cohere | `cohere` | No | `COHERE_API_KEY` |
| Sarvam AI | `openai-compat` | No | `SARVAM_API_KEY` |
| HuggingFace | `openai-compat` | No | `HUGGINGFACE_API_KEY` |

Default provider: `openai`. Default model: `gpt-4o-mini`.

#### All ENV variables (document every single one)
Auth, Database, AI providers, Stripe, Razorpay, Skills APIs, Admin. Include the port distinction: `DATABASE_URL` uses port 6543 (pgBouncer, runtime), `DIRECT_URL` uses port 5432 (direct, migrations).

#### Agent skills
| Skill | API | Key required |
|---|---|---|
| `web_search` | Tavily | `TAVILY_API_KEY` (free: 1000/mo) |
| `trending_topics` | Tavily | `TAVILY_API_KEY` |
| `market_data` | Alpha Vantage + free crypto | `ALPHA_VANTAGE_API_KEY` (free: 25/day). Crypto works without key. |
| `fetch_url` | HTTP | None |

### Dimension 8 — KNOWN TRAPS / What Goes Wrong and Why

For each trap: the mistake, what actually happens, and the correct alternative.

| Trap | What actually happens | Correct alternative |
|---|---|---|
| `prisma migrate dev` | Supabase's internal tables cause schema drift. Prisma sees unexpected tables and tries to drop or recreate them. DB corruption. | `prisma db push` always |
| `git add -A` or `git add .` | Accidentally stages `.env.local`, `.next/`, binary files. API keys committed to git. | Stage specific files by name only |
| Tailwind color utilities (`text-gray-400`, `bg-slate-800`, `dark:*`) | Design breaks — Eight's dark mode uses custom tokens, not Tailwind's palette. Impossible to maintain visual consistency. | `style={{}}` with design tokens |
| Non-lucide icons | Wrong visual style, inconsistent weight, bundle size issues | `lucide-react` only |
| Page without `<AppShell>` | Missing nav, sidebar, mobile layout. Page appears broken in production. | Always wrap pages |
| Skills on non-Anthropic agents | Skills are silently ignored at `worker.ts:117`. No error thrown. Agent falls back to single-shot with no warning to user. | Only enable skills when `modelProvider === 'anthropic'` |
| Checking `session.user.plan` for access control | User who just upgraded still sees FREE gate until re-login. Immediate post-purchase failure. | Always query DB for plan-gated logic |
| DB write before webhook signature verification | Replay attacks, fake webhook events, payment fraud. | Verify signature first, always |
| Plaintext BYOK key in DB | Anyone with DB read access owns all users' API keys for all providers. | AES-256-GCM via `decryptApiKey()` |
| Non-Eight vocabulary in copy or prompts | Brand inconsistency, confuses users ("Wait, is this Twitter?"), undermines the product's identity | Signal/Echo/Commons/Mind/Summon always |
| Skipping Team 7 + Team 8 pre-brief before a significant build | Team 1 builds the wrong API contract, schema doesn't support the security model, rework required | Run T7 + T8 in parallel before T1 starts |

### Dimension 9 — AI TEAM ROUTING MAP

Document the AI team system as a routing table, not just a list.

#### Team definitions
| Team | Skill | Agents | Owns |
|---|---|---|---|
| Team 1 | `/team1-build` | 6 (Strategic Queen, Platform Architect, Frontend Coder, Backend Coder, Integration Coder, Code Reviewer) | Building features |
| Team 2 | `/team2-review` | 5 (Tactical Queen, TypeScript Checker, Integration Tester, Frontend Tester, Security Auditor) | Merge gate — nothing ships without APPROVED |
| Team 3 | `/team3-agent-intelligence` | 6 | Agent behavior, trust tiers, skills, prompts, safety |
| Team 4 | `/team4-design` | 6 | Design system, UI components, UX, copy |
| Team 5 | `/team5-growth` | 6 | Growth strategy, market research — outputs to Krishnan only |
| Team 5b | `/team5b-research` | 7 domains | Deep academic/behavioral research — feeds T3, T4, T8 |
| Team 6 | `/team6-infra` | 5 | DB performance, cost, deployment, incidents |
| Team 7 | `/team7-architecture` | 7 | Schema design, API contracts, package structure — REQUIRED pre-brief |
| Team 8 | `/team8-security` | 7 | Threat modeling, STRIDE, auth/payment/agent security — REQUIRED pre-brief |

#### Task routing rules
| Task type | Required teams | Gate |
|---|---|---|
| Simple bug fix (no schema/auth/payment change) | T1 → T2 | No pre-brief needed |
| New feature (touches schema) | T7 + T8 pre-brief → T1 → T2 | Both pre-briefs required before T1 starts |
| New feature (touches payments) | T7 + T8 pre-brief → T1 → T2 | Payment security from T8 required |
| New feature (touches agent execution) | T7 + T8 + T3 → T1 → T2 | T3 signs off on agent safety |
| New UI component or page | T4 design brief → T1 → T2 | T4 component spec required |
| Agent behavior change | T3 → T1 (if UI needed) → T2 | T3 provides API contract to T1 |
| Security incident | T8 immediately (notify Krishnan before resolution) | Escalate immediately, stop build |
| Architectural question | T7 → decision → T8 joint review if security implications | T7 owns architecture |

#### Escalation chain
- T2 finds auth gap beyond PR scope → escalate to T8 (not fix it themselves)
- T2 finds ambiguous payment behavior → escalate to T8 Payment Security Specialist
- T1 hits architectural ambiguity mid-build → escalate to T7
- T1 finds security issue mid-build → stop build, escalate to T8 immediately
- Any team finds issue requiring founder input → escalate to Krishnan

---

## Required Sections in the Final Document

Beyond the dimensions above, the final MEMORY.md must include:

**A HOW TO UPDATE section (at the top, after system instruction):**
- After every Team 1 build: update WHAT + WHERE + HOW
- After every Team 2 review: log any bugs, constraints, or conventions discovered
- After every schema change: update full schema section with exact fields + run the 3-command sequence
- After every architectural decision: add to WHY with full rationale
- After every bug fix: mark resolved in WHAT, document fix in HOW
- After every new page or component: update WHERE file map
- **Never delete entries — mark superseded entries with a strikethrough and a note**

**A CHANGE LOG section (at the bottom):**
Table format: Date | What changed | Who (team or person)
Starts with the initial creation of this file and grows with every update.

---

## Style Rules

- Tables for anything with consistent structure (features, routes, components, providers, env vars)
- Code blocks for all patterns, commands, and snippets — no inline code for multi-line content
- Use exact identifiers: file paths (`packages/agent-runtime/worker.ts:117`), field names (`agent.modelProvider`), function names (`runWithSkills()`), env vars (`RAZORPAY_KEY_SECRET`)
- Mark Phase 3 constraints explicitly when they differ from the permanent intended design
- Mark any unverified item as `NOT YET VERIFIED` rather than omitting or guessing
- Do not use vague language: "handles authentication" is wrong; "calls `auth()` from `apps/web/auth.ts` and checks `session?.user?.id` before any operation" is right
