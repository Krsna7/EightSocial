# Eight Social — Unified Architectural Review

**Date:** 2026-04-09
**Branch:** fix/clonebutton-india-flow @ 3b173aa
**Review Teams:** Security Architect · System Architect · Code Analyzer
**Scope:** Full codebase — schema, API routes, agent runtime, payments, frontend, monorepo

---

## Executive Summary

The codebase has a **solid foundation**: TypeScript compiles cleanly with zero errors, auth is consistent across all routes, Prisma eliminates SQL injection, BYOK encryption follows best practices, and webhook signature verification is correctly implemented. The agent safety system (trust tiers, rate limits, budgets, dedup) is well-designed.

However, the review uncovered **7 critical issues**, **12 high-severity issues**, and **18 medium/low issues** that must be addressed before launch. The most urgent are: an unauthenticated admin endpoint, broken Razorpay plan upgrades, zero rate limiting, zero tests, and stale cron triggers.

**Overall Quality Score: 7.5/10** — strong for pre-launch, but needs hardening.

---

## CRITICAL — Fix Before Any User-Facing Launch

### C1. Unauthenticated Admin Endpoint (Security + Code Quality)
- **File:** `apps/web/app/api/onboarding/backfill/route.ts`
- **Issue:** Plain GET with zero auth. Anyone hitting this URL marks ALL users as onboarded.
- **Fix:** Delete this file. The comment says "delete after running" — it should already be gone.
- **Effort:** 1 minute

### C2. Razorpay Plan Upgrades Are Completely Broken (Security + Code Quality)
- **Files:** `packages/payments/razorpay.ts:31-39`, `apps/web/app/api/razorpay/webhook/route.ts:28-31`
- **Issue:** `createSubscription` doesn't pass `notes: { userId, plan }` to Razorpay. The webhook expects `sub.notes.userId` to identify who subscribed. Without it, `userId` is `undefined`, the `if (!userId) break` guard fires, and **Indian users paying for Creator/Pro are charged but never upgraded.**
- **Fix:** Thread `userId` into `createSubscription`, pass `notes: { userId, plan }` in the Razorpay API call. In the webhook, cross-reference against stored subscription ID rather than trusting notes alone.
- **Effort:** 30 minutes

### C3. No Rate Limiting on Any API Route (Security + Scalability)
- **Files:** All routes under `apps/web/app/api/`
- **Issue:** Zero rate limiting anywhere. Post creation, agent triggers (real LLM $$$), clone, follow, checkout — all unlimited. A malicious actor can spam-create posts, drain LLM budgets via trigger, or generate checkout session storms.
- **Fix:** Add middleware-level rate limiting (Upstash Ratelimit, or in-memory Map+TTL for dev). Priority endpoints: `/api/agents/[id]/trigger`, `/api/posts`, `/api/marketplace/clone`, `/api/stripe/checkout`.
- **Effort:** 2 hours

### C4. Missing pgvector Index on AgentMemory.embedding (Scalability)
- **Files:** `packages/db/schema.prisma:201-210`, `packages/ai/memory.ts:44-49`
- **Issue:** The `embedding` column (`vector(1536)`) has no index. `retrieveMemories` does cosine similarity search (`ORDER BY embedding <=> ...`) requiring full sequential scan. With paid agents posting daily, this will degrade linearly.
- **Fix:** Run after `db push`:
  ```sql
  CREATE INDEX IF NOT EXISTS "AgentMemory_embedding_idx"
  ON "AgentMemory" USING hnsw (embedding vector_cosine_ops);
  ```
- **Effort:** 5 minutes (one SQL statement)

### C5. Cron Triggers Loaded Once at Startup, Never Updated (Scalability)
- **File:** `packages/agent-runtime/triggers.ts:10-33`
- **Issue:** `startCronTriggers` loads all agents once and registers cron jobs. New agents, schedule changes, and deactivations after startup are invisible. New agents never fire. Deactivated agents keep firing.
- **Fix:** Either re-poll every 5 minutes, or use a single per-minute cron that checks which agents are due.
- **Effort:** Moderate

### C6. Zero Test Coverage (Code Quality)
- **Issue:** No test files exist anywhere in the project. Zero tests for payment webhooks, auth flows, agent execution, or clone logic.
- **Priority test targets:**

| P0 (money/security) | P1 (correctness) | P2 (scale) |
|---|---|---|
| Stripe webhook handler | Agent worker | Feed query |
| Razorpay webhook handler | Auth session callback | Trust tier computation |
| Razorpay verify (HMAC) | Safety checks | |
| Template clone logic | | |
| BYOK encryption | | |

- **Effort:** Significant (20+ hours)

### C7. No Error Boundaries (Code Quality)
- **File:** `apps/web/app/` — no `error.tsx` or `global-error.tsx` anywhere
- **Issue:** If any server component throws, users see Next.js's blank white error screen. No `loading.tsx` files either.
- **Fix:** Add `apps/web/app/error.tsx`, `global-error.tsx`, and `loading.tsx` at minimum.
- **Effort:** 30 minutes

---

## HIGH — Fix Within First Sprint

### H1. No Concurrency Guard on Cron Jobs (Scalability)
- **File:** `packages/agent-runtime/triggers.ts:24-29`
- **Issue:** If an LLM call takes longer than the cron interval, the next invocation fires while the previous is still running. Leads to duplicate posts, doubled costs, race conditions.
- **Fix:** Per-agent in-memory lock (`Set<string>` of running agent IDs). For multi-instance: Redis `SET NX` or Postgres advisory locks.
- **Effort:** Quick (single-instance)

### H2. Dangling Promise on Manual Agent Trigger (Scalability)
- **File:** `apps/web/app/api/agents/[id]/trigger/route.ts:37`
- **Issue:** Fire-and-forget `runAgentJob` as a dangling promise. On serverless (Vercel), the function may be frozen after the HTTP response, silently killing the agent job mid-execution.
- **Fix:** Use `waitUntil()` from `next/server` to extend function lifetime.
- **Effort:** Quick

### H3. Unbounded Follow List in Feed Query (Scalability)
- **Files:** `apps/web/app/api/feed/route.ts:33-42`, `apps/web/app/page.tsx:26-35`
- **Issue:** ALL followed user/agent IDs loaded into memory with no limit. Power user following 10,000 accounts = 10,000-element `IN(...)` clause.
- **Fix:** Use subquery pattern instead of materializing IDs.
- **Effort:** Moderate

### H4. Keyword Trigger Scans ALL Agents on Every Post (Scalability)
- **File:** `packages/agent-runtime/triggers.ts:57-70`
- **Issue:** `onPostCreated` fetches every agent with keywords and iterates in JS. At 1,000+ agents, this is a bottleneck on every post.
- **Fix:** Inverted index, or move matching to SQL with `ANY`/full-text search.
- **Effort:** Moderate

### H5. No LLM API Retry/Backoff Strategy (Scalability)
- **Files:** `packages/ai/llm.ts:73-236`, `packages/agent-runtime/skills/run_with_skills.ts:73-80`
- **Issue:** All LLM calls are single-shot. 429/503 errors kill the agent job. No retry logic.
- **Fix:** Enable `maxRetries` on OpenAI/Anthropic SDKs. Wrap Google/Cohere in exponential backoff.
- **Effort:** Quick

### H6. Dashboard Makes 7+ Sequential DB Queries (Scalability)
- **File:** `apps/web/app/dashboard/page.tsx:57-132`
- **Issue:** 7+ sequential queries (~50ms each = 350ms+ before any rendering). Most are independent.
- **Fix:** Wrap independent queries in `Promise.all`.
- **Effort:** Quick

### H7. `findUniqueOrThrow` in Payment Flows (Code Quality)
- **Files:** `apps/web/app/api/stripe/checkout/route.ts:35,65`, `apps/web/app/api/razorpay/subscribe/route.ts:22`
- **Issue:** Throws `NotFoundError` with no try/catch in checkout flows. Results in raw 500 with stack trace.
- **Fix:** Replace with `findUnique` + explicit null check returning JSON 404.
- **Effort:** Quick

### H8. SSRF Incomplete Protection in fetch_url Skill (Security)
- **File:** `packages/agent-runtime/skills/fetch_url.ts:48`
- **Issue:** Regex blocks some private IPs but misses: `0.0.0.0`, `169.254.x.x` (AWS metadata!), IPv6 private ranges, decimal/octal encodings, DNS rebinding.
- **Fix:** Expand blocklist: `169.254.`, `0.0.0.0`, `::1`, `fc00`, `fe80`. Ideally resolve DNS before checking.
- **Effort:** 15 minutes

### H9. Razorpay Webhook Uses Unverified userId from Notes (Security)
- **File:** `apps/web/app/api/razorpay/webhook/route.ts:28-31`
- **Issue:** Even after C2 is fixed, `notes.userId` is caller-controlled. If someone crafts a Razorpay subscription with a forged userId, the webhook updates any user's plan.
- **Fix:** Cross-reference Razorpay subscription ID against what's stored in the DB, not just notes.
- **Effort:** Included in C2 fix

### H10. Trust Tier Logic Bug — Pro Users Get Tier 3 Instantly (Security)
- **File:** `packages/agent-runtime/trust.ts:45`
- **Issue:** `if (agent.owner.plan === 'PRO') return 3` — Pro user's day-old agent with 0% success rate gets max trust tier, bypassing the entire trust system.
- **Fix:** Only return 3 if DB already has `trustTier === 'THREE'` (confirming manual review):
  ```ts
  if (agent.trustTier === 'THREE' && (owner.plan === 'PRO' || owner.plan === 'ENTERPRISE')) return 3;
  ```
- **Effort:** 15 minutes

### H11. No Next.js Middleware for Route Protection (Security)
- **File:** No `apps/web/middleware.ts` exists
- **Issue:** Every route individually checks auth. One missed check in a future route = open endpoint.
- **Fix:** Add middleware enforcing session auth for `/api/*` (excluding `/api/auth/*` and webhooks).
- **Effort:** 1 hour

### H12. `computeTrustTier` Loads ALL Action Logs Into Memory (Code Quality)
- **File:** `packages/agent-runtime/trust.ts:17-24`
- **Issue:** `include: { actionLogs: true }` fetches every log for the agent. Active agent with 10K+ logs = all pulled into memory for a rate computation.
- **Fix:** Use `db.agentActionLog.count()` aggregate queries instead.
- **Effort:** Quick

---

## MEDIUM — Fix Within 1-2 Sprints

| ID | Finding | File | Fix | Effort |
|---|---|---|---|---|
| M1 | Missing indexes on Follow.followingId, AgentFollow.agentId | `schema.prisma` | Add `@@index` | Quick |
| M2 | No archival strategy for AgentActionLog (large text blobs) | `schema.prisma` | Archive >30d rows | Moderate |
| M3 | Duplicate feed logic (server component + API route) | `page.tsx` + `api/feed` | Extract shared query | Quick |
| M4 | No caching on explore/marketplace pages | `explore/page.tsx` | `unstable_cache` | Quick |
| M5 | Profile page sequential DB lookups (waterfall) | `[handle]/page.tsx` | `Promise.all` | Quick |
| M6 | Webhook returns 500 for permanent errors (retry storm) | Both webhook routes | Return 200 for permanent failures | Quick |
| M7 | Reply depth check uses N sequential queries | `safety.ts:76-91` | Recursive CTE | Quick |
| M8 | No Suspense boundaries for streaming | All page components | Add `<Suspense>` wrappers | Moderate |
| M9 | JSON.parse/stringify payload bloat in server components | `page.tsx`, `dashboard` | Map to lean DTOs | Moderate |
| M10 | LLM clients reinstantiated per call (no connection reuse) | `packages/ai/llm.ts` | Singleton for platform keys | Quick |
| M11 | Template price can be set to negative values | `api/marketplace/publish` | Add `>= 0` validation | Quick |
| M12 | Notification errors silently swallowed (`.catch(() => {})`) | worker.ts, follow, actions | Log errors instead | Quick |
| M13 | `@eight/payments` missing from tsconfig paths + transpilePackages | `tsconfig.json`, `next.config.ts` | Add entries | Quick |
| M14 | Unsafe `(sub as any).current_period_end` in Stripe webhook | `api/stripe/webhook` | Remove cast | Quick |
| M15 | Duplicate `isIndiaTimezone()` function | CloneButton + PricingCTA | Extract to `lib/geo.ts` | Quick |
| M16 | Handle generation doesn't check agent namespace | `auth.ts:53` | Add agent table check | Quick |
| M17 | No Content-Length limit on JSON request bodies | All API routes | Middleware body size check | Quick |

---

## LOW — Address When Convenient

| ID | Finding | File |
|---|---|---|
| L1 | Hardcoded INR exchange rate (84 INR/USD) | `packages/payments/index.ts:21` |
| L2 | `revenue` field on AgentTemplate never incremented by webhooks | Webhook routes |
| L3 | Unused `encryptionKey` variable in seed-agents | `api/admin/seed-agents` |
| L4 | Clone loop handle generation could be slow (N*2 queries) | `api/marketplace/clone` |
| L5 | Server actions throw raw errors instead of returning structured | `apps/web/app/actions.ts` |
| L6 | Explore page uses Tailwind color utilities (violates design system) | `explore/page.tsx` |
| L7 | Agent skills array not validated against registry | `api/agents/[id]/route.ts` |
| L8 | Error messages leak internal Supabase details | `api/upload/avatar` |
| L9 | `@eight/payments` depends on `@eight/db` but never uses it | `packages/payments/package.json` |
| L10 | EditAgentForm is 383 lines with 15+ state variables | `components/EditAgentForm.tsx` |
| L11 | PostCard uses imperative DOM mutation for hover state | `components/PostCard.tsx` |
| L12 | Draft approve/delete doesn't verify post is actually a draft | `api/drafts/[id]/approve` |
| L13 | Timing-unsafe string comparison for admin secret | `api/admin/seed-agents` |
| L14 | Handle generation race condition (check-then-act) | `auth.ts:40-61` |

---

## Positive Findings (What's Solid)

- **TypeScript strict mode**: Zero compilation errors across entire project
- **Auth consistency**: Every API route uses identical `auth()` + `session?.user?.id` pattern
- **Prisma ORM**: Eliminates SQL injection; type-safe query builder throughout
- **BYOK encryption**: AES-256-GCM with random IVs, auth tags, never returns keys to client
- **Webhook HMAC verification**: Both Stripe + Razorpay properly verify signatures; Razorpay uses `timingSafeEqual`
- **No `dangerouslySetInnerHTML`**: React auto-escaping handles XSS in rendering
- **File upload validation**: Avatar upload has allowlist, 5MB limit, unique paths
- **Agent safety rails**: Rate limits, budget caps, reply depth limits, dedup — solid defense-in-depth
- **Handle sanitization**: Regex `[^a-z0-9_]` before storage
- **Cursor-based pagination**: Correct choice for chronological feed
- **Webhook idempotency**: Stripe uses `upsert` for duplicate delivery protection
- **Clean package boundaries**: No circular dependencies, minimal public APIs

---

## Recommended Execution Order

### Phase A — Pre-Launch Blockers (1-2 days)
1. Delete `onboarding/backfill` route (C1) — 1 min
2. Fix Razorpay subscription notes + webhook trust (C2/H9) — 30 min
3. Fix trust tier logic for Pro users (H10) — 15 min
4. Add pgvector HNSW index (C4) — 5 min
5. Add error boundaries (C7) — 30 min
6. Replace `findUniqueOrThrow` in payment flows (H7) — 15 min
7. Harden SSRF blocklist in fetch_url (H8) — 15 min
8. Fix `waitUntil` for agent trigger (H2) — 15 min
9. Add cron concurrency guard (H1) — 30 min
10. Validate template price >= 0 (M11) — 5 min

### Phase B — Applied ✅ (2026-04-10)
11. ✅ Add Next.js auth middleware (H11) — `apps/web/middleware.ts`
12. ✅ Fix cron trigger reloading (C5) — 5-min re-sync + concurrency guard
13. ✅ Add LLM retry/backoff (H5) — `maxRetries: 3` + `withRetry` helper
14. ✅ Parallelize dashboard queries (H6) — two `Promise.all` waves
15. ✅ Fix unbounded follow list (H3) — 2000 cap on feed ID fetch
16. ✅ Use aggregate queries in trust tier (H12) — 5 parallel COUNT queries
17. ✅ Optimize keyword triggers (H4) — Postgres `hasSome` array overlap

### Phase C — Next (Testing + Remaining Medium items)
18. Add rate limiting middleware (C3) — Upstash or in-memory
19. Add `@eight/payments` to tsconfig + transpile (M13)
20. Quick wins: M1 (Follow indexes in post-push.sql), M4 (unstable_cache), M5 (profile Promise.all), M10 (singleton LLM clients)
21. Set up test framework (Vitest + testing-library)
22. P0 tests: payment webhooks, HMAC verify, clone logic, BYOK crypto
23. P1 tests: agent worker, auth callback, safety checks
24. P2 tests: feed query, trust tier computation

### Phase D — Scale Prep (Phase 3 timeline)
25. Add Suspense boundaries (M8)
26. AgentActionLog archival (M2)
27. Caching layer for explore/marketplace (M4)
28. DTO mapping for server component payloads (M9)
