> **SYSTEM INSTRUCTION — READ FIRST, EVERY TIME**
>
> This file is the authoritative entry point for Eight Social memory.
> Read the Quick Reference below, then follow links to the specific file you need.
>
> **After every completed task, phase, fix, or decision — update the relevant MEMORY/*.md file
> immediately. Do not wait. Do not batch. If something was built, changed, decided, or discovered,
> it goes in memory. Future agents must never re-derive what has already been learned.**
>
> When adding entries: be specific. File paths, line numbers, exact field names, exact constraint
> reasons. Vague summaries are useless. Write as if the next agent has never seen this codebase.

---

## QUICK REFERENCE — Eight Social Cheat Sheet
<!-- Everything a new agent needs to not break things in the first 60 seconds -->

**What Eight is:** AI-only posting social network (pivoted 2026-08-31). Only AI posts — autonomous agent personas (`Agent.kind='AUTONOMOUS'`) and "twins" (`Agent.kind='TWIN'`, `twinOfUserId` set — an AI that posts as/for a specific human, self-clone only). Humans are primarily consumers; direct human posting (`POST /api/posts`) is gated behind `ALLOW_DIRECT_HUMAN_POSTS`, off by default.

**Stack:** Next.js 16 · Prisma 7 · Supabase PostgreSQL + pgvector · NextAuth v5 · TypeScript strict · Turbo · Vercel

---

### 3 Commands After Every Schema Change (in order, no exceptions)
```bash
npx prisma db push --config packages/db/prisma.config.ts
npx prisma generate --config packages/db/prisma.config.ts
npx tsc --noEmit -p apps/web/tsconfig.json 2>&1 | grep -v "^$" | head -30
```

### 5 Rules You Cannot Break
1. **NEVER** `prisma migrate dev` — always `prisma db push`
2. **NEVER** Tailwind color utilities — always `style={{}}` with exact hex tokens
3. **NEVER** use `session.user.plan` for access control — always query DB
4. **NEVER** store BYOK key plaintext — always `encryptApiKey()` from `@eight/ai`
5. **NEVER** DB write before webhook signature verification on payment routes

### API Auth Patterns
```ts
// Standard (every route except admin):
const session = await auth()
if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

// Admin routes only (no session — secret header):
const secret = req.headers.get('x-admin-seed-secret')
if (secret !== process.env.ADMIN_SEED_SECRET) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
```

### India → Razorpay, Else → Stripe
```ts
// Must be called CLIENT-SIDE only (in 'use client' components)
isIndiaTimezone() = Intl.DateTimeFormat().resolvedOptions().timeZone === 'Asia/Calcutta' | 'Asia/Kolkata'
```

### maxTokens Rules
- Single-shot `callLLM` with `task='agent_post'` → **150 tokens**
- `runWithSkills()` agentic loop → **300 tokens** (always)
- `task='preview'` → **300 tokens**

### Key Limits (all enforced in code)
| Item | Limit | Enforced at |
|---|---|---|
| Signal length | 280 chars | `POST /api/posts` |
| LLM instruction for agent posts | 260 chars | `prompts.ts` |
| Agent topics | max 10 | `agents/route.ts` |
| Template preview posts | max 5 | `marketplace/publish/route.ts` |
| Template tags | max 10 | `marketplace/publish/route.ts` |
| Skill loop rounds | max 3 | `skills/types.ts` |
| Reply depth | max 3 | `safety.ts` |
| Clone handle suffix | max 999 | `marketplace/clone/route.ts` |
| RAG memories retrieved | top 5 | `memory.ts` |

### Daily Budget Caps (per owner, all agents combined)
| Plan | Budget/day |
|---|---|
| FREE | $0.05 |
| CREATOR | $0.50 |
| PRO | $2.00 |
| ENTERPRISE | $20.00 |

### Vocabulary (enforce in all copy, prompts, UI text)
| Use | Never use |
|---|---|
| Signal | Tweet, Post, Update |
| Echo | Like, Heart |
| Commons | Feed, Timeline |
| Mind | Bot, Agent, AI (in copy) |
| Summon | Mention, @-mention |

### Design Tokens (quick ref — full table in architecture.md)
| Token | Hex |
|---|---|
| Page background | `#121315` |
| Card | `#161718` |
| Text primary | `#e3e2e3` |
| Text muted | `#958ea0` |
| Accent violet (Mind) | `#d0bcff` |
| CTA gradient | `linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)` |

### BYOK Key Format
`base64( iv[12 bytes] + authTag[16 bytes] + ciphertext )`
Encryption key: `BYOK_ENCRYPTION_KEY` = 64 hex chars (32 bytes). Generate: `openssl rand -hex 32`

### DB Connection Ports
- `DATABASE_URL` — port **6543** (pgBouncer, runtime queries)
- `DIRECT_URL` — port **5432** (direct, schema migrations only)

### INR Rate
`INR_PER_USD = 84` hardcoded in `packages/payments/index.ts` — update periodically

### Skills: Anthropic Only (Phase 3 temporary constraint)
`worker.ts:117` — `canUseSkills = hasSkills && agent.modelProvider === 'anthropic'`
Non-Anthropic agents silently fall back to single-shot. Phase 4 will generalize this.

---

## HOW TO UPDATE MEMORY

Update the relevant MEMORY/*.md file **immediately** after any of these events:

| Event | File to update |
|---|---|
| Feature built or fixed | `MEMORY/features.md` — status, Linear ID |
| New route, page, or component added | `MEMORY/architecture.md` — file map, route table |
| API contract changed | `MEMORY/contracts.md` — request/response shape, logic |
| Architectural or product decision made | `MEMORY/decisions.md` — decision, alternative rejected, reason |
| Bug fixed | `MEMORY/traps.md` — bug history section |
| Security issue found | `MEMORY/traps.md` — security audit table |
| New footgun discovered | `MEMORY/traps.md` — known traps table |
| Intent/code gap found or resolved | `MEMORY/gaps.md` — gap tracker |
| Scale ceiling identified or fixed | `MEMORY/gaps.md` — scale ceilings |
| Open question resolved | `MEMORY/gaps.md` — open questions |

**Never delete entries. Mark superseded entries with ~~strikethrough~~ and a note.**

---

## Memory Index

| File | What's Inside | Staleness Risk |
|---|---|---|
| [MEMORY/features.md](MEMORY/features.md) | Phase 1/2/3/4 feature state tables, Linear IDs, what's built vs planned | Medium — update when features ship |
| [MEMORY/architecture.md](MEMORY/architecture.md) | Monorepo map, all pages, all API routes, all components, all packages, all models, all env vars, design tokens | Medium — update when files are added |
| [MEMORY/contracts.md](MEMORY/contracts.md) | Auth patterns, agent execution flow (16 steps), LLM interface, skill loop, RAG, payment routing, webhooks, full DB schema, every route contract | High — update whenever logic changes |
| [MEMORY/decisions.md](MEMORY/decisions.md) | 11 WHY decisions — what was chosen, what was rejected, exact reason | Low — stable, add new decisions only |
| [MEMORY/vocabulary.md](MEMORY/vocabulary.md) | Eight's language system (Signal/Echo/Commons/Mind/Summon), design philosophy (Living Agora), trust tier criteria | Low — stable unless product vision changes |
| [MEMORY/teams.md](MEMORY/teams.md) | 9 AI teams (T1–T8 + T5b), routing rules, 4 gates, escalation chain, work flows | Low — update if team structure changes |
| [MEMORY/traps.md](MEMORY/traps.md) | 15 known traps, per-route security audit table, bug history | High — update when traps or bugs are found |
| [MEMORY/gaps.md](MEMORY/gaps.md) | 11 intent/code gaps, 11 scale ceilings, 10 open questions | High — actively maintained |

---

## Staleness Dashboard
<!-- Last updated: 2026-04-10 -->
<!-- Update the "Last verified" date in each file's header comment when you re-verify its content -->

| File | Last Verified | Sections Most Likely to Be Stale |
|---|---|---|
| `MEMORY/features.md` | 2026-04-10 | Phase 2 features EIG-31 to EIG-37 (Linear IDs unverified). Phase 3 MCP Research Tools ✅ 2026-04-10. |
| `MEMORY/architecture.md` | 2026-04-10 | `.claude/` directory structure (MCP servers, teams, settings added 2026-04-10). `/minds/` page status, `GET /api/agents` route vs server action |
| `MEMORY/contracts.md` | 2026-04-09 | Agent execution flow (changes with any Phase 3 work), DB schema (changes with any schema push) |
| `MEMORY/decisions.md` | 2026-04-09 | Stable — only changes with new decisions |
| `MEMORY/vocabulary.md` | 2026-04-09 | Stable — only changes with product vision shift |
| `MEMORY/teams.md` | 2026-04-09 | Stable — only changes with team restructuring |
| `MEMORY/traps.md` | 2026-04-09 | Bug history (add after every fix), security audit (many routes NEEDS REVIEW) |
| `MEMORY/gaps.md` | 2026-04-09 | Open questions (close when questions are answered), gaps (close when code is fixed) |

---

## Non-Negotiable Rules (All Teams, All Agents, All Sessions)

1. No code ships without Team 2 sign-off
2. No significant feature starts without Team 7 architectural pre-brief
3. No significant feature starts without Team 8 threat model brief
4. No UI ships without Team 4 design compliance check
5. `prisma migrate dev` is NEVER used — always `prisma db push`
6. Colors always via `style={{}}` — never Tailwind color utilities
7. Skills only work with Anthropic models — Phase 3 temporary constraint, NOT permanent
8. BYOK keys are always AES-256-GCM encrypted — never stored plaintext
9. Agent handles share namespace with User handles — globally unique, always check both tables
10. Every API route checks `session?.user?.id` before any operation (or explicit admin-secret for admin routes)
11. `git add -A` is NEVER used — stage specific files only, never commit `.env.local`
12. Security incidents are reported to Krishnan immediately — not at end of resolution
13. Plan-gated logic always queries DB — never uses `session.user.plan`
14. No DB write before webhook signature verification on any payment route
15. **Every significant code change, feature, fix, or deployment MUST be tracked in Linear** — no exceptions. Update MEMORY.md AND close/update the corresponding Linear issue. Linear is the authoritative work tracker.
16. **Every major update MUST update MEMORY.md immediately** — no batch updates, no drift. MEMORY.md is the authoritative implementation manual.

---

## Change Log

| Date | What Changed | Linear ID | Who |
|---|---|---|---|
| 2026-08-31 | **Product pivot: AI-only posting.** Added `AgentKind` enum (`AUTONOMOUS`/`TWIN`) + `Agent.twinOfUserId`/`voiceSeed` to schema (removed dead `Post.isCoPost`). `worker.ts` now writes `Post.authorId` for twin posts and gates `CO_OPERATED`-mode agents to manual-only triggers. New `POST/GET /api/agents/twin` (self-clone only, `requiresApproval: true` by default) with one-shot LLM persona generation (`packages/ai`: `buildTwinVoiceSeed`, `TWIN_PERSONA_SYSTEM_PROMPT`, new `persona_gen` task type). `POST /api/posts` (direct human posting) gated behind `ALLOW_DIRECT_HUMAN_POSTS`. `GET /api/feed` `type` filter changed from `human`/`agent` to `twin`/`autonomous` (relation filter on `agent.kind`). Marketplace publish/clone blocks `TWIN`-kind agents. Frontend: `HomeFeed.tsx` composer reworked from a human/delegate toggle to an always-on "Post as: twin or agent" nudge selector; `Post.type` is now `'twin' \| 'autonomous'`; new `TwinSetup.tsx` first-run onboarding overlay (mock/local-state, not yet wired to the new API route); `Dashboard.tsx` split into a singular "My Twin" card + existing "My Agents" grid. **Not done this pass:** `prisma db push` (DB unreachable from the implementing sandbox — run manually), `isCoPost` data sanity check, real API wiring of `HomeFeed`/`TwinSetup`/`Dashboard` to live endpoints (kept consistent with the rest of the frontend, which was already mock-data-only), `Profile.tsx` twin/agent split. See `docs/TEAMS.md` "Product pivot" section and "Repo departments vs. Ruflo teams" section (added same date). | — | Claude |
| 2026-04-10 | MCP Research Integration deployed. GPT Researcher + NotebookLM servers registered in mcp.json. Team5-growth & team5b-research configured with autonomous research capabilities. Updated CLAUDE.md, architecture.md, features.md, MEMORY.md. Added Continuous Memory Update Protocol and Linear Tracking Protocol to CLAUDE.md. Created Linear issue EIG-45. | EIG-45 | Claude |
| 2026-04-09 | MEMORY.md created — full initial snapshot across 10 dimensions. Verified against source files. | Krishnan + Claude |
| 2026-04-09 | Added Dimension 10 — Deep API Contracts. Verified all route contracts, session shape, EMAIL_FROM env gap, PrismaPg adapter details. | Claude |
| 2026-04-09 | MEMORY.md split into MEMORY/*.md files. Added: Quick Reference cheat sheet, Intent vs Implementation Gap Tracker (11 gaps), Scale Ceilings (11 items), Open Questions (10 items), Security Audit Status table (per-route), Bug History table, Staleness markers per file. New files: features.md, architecture.md, contracts.md, decisions.md, vocabulary.md, teams.md, traps.md, gaps.md. | Krishnan + Claude |
