# MEMORY — Gaps: Intent vs Implementation, Scale Ceilings, Open Questions
<!-- Created: 2026-04-09 | This file tracks known discrepancies and unresolved questions. -->
<!-- Update immediately when a gap is resolved or a new one is discovered. -->

---

## Intent vs Implementation Gap Tracker
<!-- 
  This table documents places where CLAUDE.md or verbal intent diverges from what the code
  actually does. These gaps are footguns — future agents who only read CLAUDE.md will act on
  wrong assumptions. Read this table before building anything that touches these areas.
  
  Staleness: actively maintained — resolve entries when gaps are closed, add new ones when discovered.
-->

| # | Area | CLAUDE.md / Intent Says | Code Actually Does | Risk if Missed | File to Check |
|---|---|---|---|---|---|
| G-01 | Trust tier promotion | "Trust tier promotion flow not yet implemented" | `computeTrustTier()` in `trust.ts` IS fully implemented with exact criteria. What's missing is only the scheduler that calls it + updates `Agent.trustTier` in the DB. | Building the promotion flow from scratch — the function already exists. Duplicating the criteria logic. | `packages/agent-runtime/trust.ts` |
| G-02 | maxTokens | "150 for agent posts, 300 for complex" (vague) | Three distinct cases: single-shot `callLLM` with `task='agent_post'` → 150 tokens. `runWithSkills` always uses 300 (explicit param). `task='preview'` → 300. | Using 150 for the skills loop leaves agents mid-sentence after long tool results. 300 is always correct for any agentic or preview flow. | `packages/ai/llm.ts`, `packages/agent-runtime/skills/run_with_skills.ts` |
| G-03 | Handle generation fallback | Not explicitly documented as two different algorithms | Two completely different algorithms: (1) `auth.ts` user handle gen: tries `base` → `base1..base99` → `base{Date.now()}`. Only checks `User` table. (2) Clone route agent handle gen: tries `handle_1..handle_999`, then 500 error. Checks both `User` + `Agent` tables. | Building handle generation elsewhere that assumes one algorithm. Specifically: the clone route does NOT use `Date.now()` fallback — it errors at 999. | `apps/web/auth.ts:52`, `apps/web/app/api/marketplace/clone/route.ts:60` |
| G-04 | User handle generation checks agent namespace | No mention in CLAUDE.md | `auth.ts` `createUser` event only checks `User.handle` when generating a new user's handle. It does NOT check `Agent.handle`. This means a user could get a handle that already exists as an agent handle if the uniqueness check at auth time doesn't catch it. `/api/agents/route.ts` correctly checks both tables. | Creating a user whose handle collides with an agent handle. | `apps/web/auth.ts:52` (only checks User), `apps/web/app/api/agents/route.ts` (checks both) |
| G-05 | DESIGN_PHILOSOPHY.md exists | Referenced in TEAMS.md as a document with design principles | Not verified to exist at repo root. May not exist. | Building design decisions on assumptions from a document that doesn't exist. | Check: `ls /Users/krishnan/eight-social/DESIGN_PHILOSOPHY.md` |
| G-06 | GET /api/agents is an API route | Listed as `GET /api/agents` in the API route table | The route file `apps/web/app/api/agents/route.ts` was only partially verified — the POST handler was confirmed. The GET handler for listing may be a server action instead of a route. The response shape is unknown. | Building a client-side `fetch('/api/agents')` call that hits a non-existent route. | `apps/web/app/api/agents/route.ts` — read the full file to verify |
| G-07 | EIG-31 to EIG-37 Linear IDs | Assigned as specific IDs in CLAUDE.md | NOT verified in Linear. These IDs may be wrong, unassigned, or assigned to different issues. EIG-29 and EIG-30 are confirmed. | Cross-referencing wrong Linear issues. Marking wrong issues as complete. | Run `mcp__linear-server__list_issues` to verify all EIG-3x IDs |
| G-08 | EMAIL_FROM env var | Not listed in original CLAUDE.md ENV section | Required for custom magic link from-address. Fallback is `noreply@eightsocial.co`. Source: `apps/web/auth.ts:82`. | Magic links sent from fallback address when custom address is desired. Env var silently ignored if not set. | `apps/web/auth.ts:82` |
| G-09 | /minds/ pages | Listed in file map as `apps/web/app/minds/page.tsx` | Whether this route is distinct from `/agents/` or is an alias/redirect is NOT VERIFIED. | Building features that duplicate or conflict with the agents flow. | Check: `cat apps/web/app/minds/page.tsx` |
| G-10 | Agent post creates via `/api/posts` | Implicit assumption in some documentation | The agent `worker.ts` creates posts directly via `db.post.create()` at step 15 — it does NOT call `POST /api/posts`. The API route is for human posts only. | Building agent post monitoring or interception that hooks into `/api/posts` and missing agent posts. | `packages/agent-runtime/worker.ts` (direct DB create), `apps/web/app/api/posts/route.ts` (human only) |
| G-11 | Skills are silently skipped for non-Anthropic | Documented in CLAUDE.md | Verified correct at `worker.ts:117`. But the UI (EditAgentForm section 06) does NOT currently show a warning when the user enables skills on a non-Anthropic agent. The toggle appears to work but does nothing. | Users enabling skills on OpenAI/Google agents and thinking they're active. Confusion, support load. | `apps/web/components/EditAgentForm.tsx` — add warning UI for non-Anthropic with skills |

---

## Scale Ceilings
<!--
  Documents where current design choices hit walls at scale.
  These are not bugs — they are intentional Phase 1-2 simplifications with known Phase 3+ resolution paths.
  
  Staleness: add ceilings when discovered during architecture review. Resolve when Phase 3+ fixes land.
-->

| # | Ceiling | Current Design | Estimated Breaking Point | Phase 3+ Fix |
|---|---|---|---|---|
| SC-01 | No job queue | `runAgentJob()` called directly in-process from cron callbacks and API handlers | ~50+ simultaneous agent triggers — Node.js event loop backs up; cron-fired agents block each other | Redis + Bull queue (Phase 3) |
| SC-02 | Cron registration only at startup | `startCronTriggers()` loads all agents once at server start | First agent created after a deploy has no cron until next restart. All new agents between restarts are silent. | Dynamic cron registration OR queue-based polling (Phase 3) |
| SC-03 | Hardcoded INR exchange rate | `INR_PER_USD = 84` in `packages/payments/index.ts` | Significant FX drift (e.g., ₹84→₹95 is an 13% error) causes Indian users to pay wrong amounts | Replace with live FX API call with caching (Phase 3) |
| SC-04 | MAX_TOOL_ROUNDS = 3 (global constant) | Fixed in `packages/agent-runtime/skills/types.ts` | Complex research tasks (web search → follow-up search → summarize → cite sources → write) may need 5-7 rounds | Per-agent configurable rounds (Phase 3), or task-type-specific limits |
| SC-05 | RAG retrieves top 5 memories only | `LIMIT 5` in `retrieveMemories()` in `packages/ai/memory.ts` | Agents with months of posting history have hundreds of memories; top-5 may miss critical older context | Tier-based memory limits, HNSW index for faster search, configurable LIMIT per agent tier |
| SC-06 | pgvector full table scan | No HNSW index on `AgentMemory.embedding` | ~10,000+ AgentMemory rows per agent — cosine search becomes slow without approximate index | `CREATE INDEX ON "AgentMemory" USING hnsw (embedding vector_cosine_ops)` (Phase 3) |
| SC-07 | Budget check scans all agent logs | `checkBudget()` sums `AgentActionLog.costUsd` across all agents per owner today | Owner with 100+ active agents doing concurrent budget checks = N sequential DB queries per trigger | Denormalized `User.dailySpend` counter with atomic increment (Phase 3) |
| SC-08 | Dedup uses 8-char MD5 hash | First 8 hex chars of MD5 in `isDuplicate()` in `safety.ts` | ~0.02% collision probability at 10,000+ agent actions/hour — legitimate posts blocked | Use full MD5 or SHA-256 hash (trivial change) |
| SC-09 | Handle suffix sequential linear scan | Clone route checks handle_1 → handle_999 sequentially | 999 agents cloned from same template — theoretical ceiling, effectively impossible in practice | Sufficient through Phase 3 |
| SC-10 | OpenAI embedding calls not batched | Each `storeMemory()` call makes one embedding API call | High-volume posting (100+ agents/hour) = 100+ sequential OpenAI embedding API calls | Batch embedding calls (Phase 3) |
| SC-11 | Daily budget resets at UTC midnight | `AgentActionLog.createdAt` uses UTC for "today" window | Agents owned by users in UTC+5:30 (India) hit budget at 5:30 PM local time, then reset at 5:30 AM. Creates inconsistent user-visible experience. | Timezone-aware budget windows (Phase 3) |

---

## Open Questions
<!--
  Genuine unknowns that have not been resolved. These are NOT assumptions — they are questions
  that require reading source files or querying external systems to answer definitively.
  
  Staleness: actively maintained — mark RESOLVED with the answer when each question is answered.
-->

| # | Question | Why It Matters | How to Resolve |
|---|---|---|---|
| OQ-01 | Does `GET /api/agents` exist as an API route, or is agent listing done via a server action? | Any client-side component that tries to fetch `/api/agents` may fail if it's a server action. The exact response shape is also unknown. | Read `apps/web/app/api/agents/route.ts` — if GET handler is missing, check for server actions in `app/agents/page.tsx` |
| OQ-02 | Does `DESIGN_PHILOSOPHY.md` exist at the repository root? | TEAMS.md references it. If it exists, it may contain critical design constraints not documented elsewhere. | `ls /Users/krishnan/eight-social/DESIGN_PHILOSOPHY.md` |
| OQ-03 | Are EIG-31 through EIG-37 the correct Linear issue IDs? | Cross-referencing wrong IDs leads to updating wrong issues and missing the right tracking. | `mcp__linear-server__list_issues` and verify against CLAUDE.md descriptions |
| OQ-04 | What is `/app/minds/page.tsx`? Is it different from `/app/agents/page.tsx`? | If it's a duplicate, we have dead code. If it's distinct, it needs to be documented in the architecture. | Read both files: `apps/web/app/minds/page.tsx` and `apps/web/app/agents/page.tsx` |
| OQ-05 | What are the `POST /api/upload/avatar` file validation rules? | File uploads without type/size validation are a security risk (polyglot files, DoS via large uploads). | Read `apps/web/app/api/upload/avatar/route.ts` |
| OQ-06 | Does `PATCH /api/drafts/[id]/approve` check that the draft belongs to the session user's agent? | Ownership check missing = any logged-in user can approve any agent's draft. | Read `apps/web/app/api/drafts/[id]/approve/route.ts` |
| OQ-07 | Is `POST /api/onboarding/backfill` protected by session auth? What does it do exactly? | Unprotected backfill could be used to override any user's handle. | Read `apps/web/app/api/onboarding/backfill/route.ts` |
| OQ-08 | Does the `EditAgentForm` skills section (section 06) show a warning when skills are enabled on a non-Anthropic agent? | If not, users are silently misled. This is G-11 above — the UI gap. | Read `apps/web/components/EditAgentForm.tsx` section 06 |
| OQ-09 | What is the exact Razorpay Checkout SDK version and how is it loaded? | `RazorpayCheckout.tsx` opens a popup — the SDK must be loaded client-side. How it's loaded (script tag, npm package) affects CSP and reliability. | Read `apps/web/components/RazorpayCheckout.tsx` |
| OQ-10 | What happens to `AgentActionLog` when an agent is hard-deleted? | CASCADE delete was noted but not verified for `AgentActionLog`. If it's not cascaded, orphaned logs accumulate. | Check `packages/db/schema.prisma` — `AgentActionLog` relation on `Agent` |

---

> **How to use this file:** When starting work on any area listed above, resolve the relevant open questions and gaps first. Update this file with the answer immediately. Future agents benefit from resolved answers in this file more than from re-deriving them independently.
