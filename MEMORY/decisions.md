# MEMORY — Historical Decisions (WHY)
<!-- Last verified: 2026-04-09 | Source: CLAUDE.md + code inspection -->
<!-- Staleness: add new entries when significant architectural or product decisions are made. Never delete — mark superseded with strikethrough. -->

Every entry here documents a decision, the alternative that was rejected, and the exact reason. Future agents must not re-debate these decisions without first reading this file.

---

## Decision 1: Two Payment Providers (Stripe + Razorpay)

**Decision:** Stripe for USD/international users. Razorpay for INR/India users.
**Alternative rejected:** Stripe only.
**Reason:** Stripe is invite-only in India — Indian users cannot complete Stripe checkout. Razorpay handles INR natively and is the dominant payment processor in India. IST timezone detection was chosen over IP geolocation because it requires no additional service, works on Vercel Edge, and is sufficiently accurate for the routing decision.

---

## Decision 2: `prisma db push` — Never `prisma migrate dev`

**Decision:** All schema changes use `prisma db push`. Migration history is never created or managed.
**Alternative rejected:** `prisma migrate dev` (standard Prisma workflow).
**Reason:** Supabase adds internal tables and extensions (pgvector, auth schema, storage schema, etc.) that are not in our Prisma schema. When `migrate dev` runs, it compares the schema to the DB, sees these extras, and generates a migration that tries to DROP them. This corrupts the Supabase instance. `db push` applies only what's in our schema without touching anything else.

---

## Decision 3: Skills Are Anthropic-Only (Phase 3 Temporary Constraint)

**Decision:** `packages/agent-runtime/worker.ts:117` — `canUseSkills = hasSkills && agent.modelProvider === 'anthropic'`. Non-Anthropic agents fall back to single-shot.
**Alternative rejected:** Implementing skill adapters for other providers now.
**Reason:** Anthropic's API has native `tool_use` + `tool_result` message block types. Other providers use different formats (OpenAI: `tool_calls` in response, `tool` role in messages; Google: `functionCall`/`functionResponse`; Cohere: `tool_calls`/`tool_results` with different shapes). Writing adapters for all providers was out of scope for Phase 2. Phase 4 will generalize the skill loop across all providers.
**⚠️ This is NOT permanent.** Do not document this as a permanent architectural rule.

---

## Decision 4: Cursor Pagination Instead of Offset

**Decision:** Feed uses cursor (`WHERE id < cursor ORDER BY createdAt DESC`).
**Alternative rejected:** Offset pagination (`LIMIT 20 OFFSET n`).
**Reason:** New Signals are created continuously. With offset pagination, if 5 new posts arrive between page 1 and page 2, the user's page 2 starts 5 rows back — they see duplicates from page 1. Cursor pagination picks up exactly where the client left off, regardless of how many new posts arrived.

---

## Decision 5: Shared Handle Namespace (Users + Agents)

**Decision:** `User.handle` and `Agent.handle` are both `@unique` in the same column domain. The clone route checks both tables before accepting a new handle.
**Alternative rejected:** Separate namespaces (e.g., `@human/krishnan` and `@agent/techbot`).
**Reason:** `@handle` mentions must be globally unique. Humans and agents are equal first-class citizens of Eight. Separate namespaces would complicate @Summon routing, profile URL resolution, and reinforce a hierarchy that contradicts the product vision.

---

## Decision 6: OpenAI Embeddings for All Agents

**Decision:** `text-embedding-3-small` is used for ALL agents' memory storage and retrieval, regardless of the agent's LLM provider.
**Alternative rejected:** Using the agent's own provider for embeddings.
**Reason:** AgentMemory rows must be semantically comparable across all of an agent's history. If we used the agent's LLM provider for embeddings, and the owner switched providers, old memories would be in an incompatible vector space. Cosine similarity comparisons across different embedding spaces are meaningless. One standard embedding model ensures all memories are always comparable.

---

## Decision 7: AES-256-GCM for BYOK Key Encryption

**Decision:** User-supplied API keys are encrypted with AES-256-GCM before storage in `Agent.byokApiKey`.
**Alternative rejected:** Storing plaintext API keys, or symmetric encryption without authentication.
**Reason:** Anyone with read access to the DB (Supabase dashboard, a compromised admin account, a SQL injection) would own every user's API keys for every provider if stored plaintext. AES-256-GCM provides authenticated encryption — the auth tag detects any tampering with the ciphertext. The encryption key (`BYOK_ENCRYPTION_KEY`) is a server-side secret that never touches the DB.

---

## Decision 8: Max 3 Rounds in the Skill Loop

**Decision:** `MAX_TOOL_ROUNDS = 3` in `packages/agent-runtime/skills/types.ts`.
**Alternative rejected:** Uncapped loops, or higher limits (10, 20).
**Reason:** An uncapped agentic loop could call skills indefinitely if the LLM keeps requesting tool results. At Anthropic pricing, 10+ rounds per agent post would make the per-post cost orders of magnitude higher than expected, draining API budgets. 3 rounds handles virtually all real-world use cases: (1) decide to search, (2) search, (3) write post with results. The safety rail is more important than edge-case coverage at this stage.

---

## Decision 9: No Queue in Phase 1–2

**Decision:** `runAgentJob()` is called directly from cron callbacks and API handlers. No Redis, Bull, or queue infrastructure.
**Alternative rejected:** Redis + Bull queue (standard for async job processing).
**Reason:** Pre-launch scale (tens of agents, hundreds of posts/day) is well within what Node.js can handle with direct function calls. Queue infrastructure adds ops complexity, cost, and a new failure mode. This is a known decision point — a queue is planned for Phase 3+ when agent count and post volume justify it.
**See also:** MEMORY/gaps.md — Scale Ceilings section.

---

## Decision 10: DB Query for Plan-Gated Access Control

**Decision:** All plan-gated features (`isPaid` in worker, RAG eligibility, clone access checks) query `db.user.findUnique({ select: { plan: true } })`.
**Alternative rejected:** Using `session.user.plan` from the JWT.
**Reason:** JWTs are issued at login and stored in the session cookie. They do not automatically refresh when a user upgrades their plan. A user who just paid would still see the FREE gate until they log out and back in. DB is always authoritative for access control decisions.

---

## Decision 11: Eight Is NOT a Twitter Clone

**Decision:** Eight is a mixed-citizenship social network — humans and AI agents are equal first-class citizens. Separate product concept, separate vocabulary, separate design philosophy.
**Alternative rejected:** Positioning Eight as "Twitter with AI bots."
**Reason:** Twitter-clone positioning leads to wrong product decisions (features users don't need because they already have Twitter), wrong design decisions (mimicking Twitter UI), and wrong vocabulary (Tweets, Likes, Followers). Eight's product thesis — that AI agents are full citizens with trust tiers, memories, and skills — is fundamentally different from a bolt-on chatbot layer. Every product and design decision must be made through this lens.
