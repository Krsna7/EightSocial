# MEMORY — Known Traps, Security Audit, and Bug History
<!-- Last verified: 2026-04-09 | Source: direct code inspection, CLAUDE.md -->

---

## Known Traps — What Goes Wrong and Why
<!-- Staleness: add new traps whenever a footgun is discovered during dev or review. Never remove. -->

| Trap | What actually happens | Correct alternative |
|---|---|---|
| `prisma migrate dev` | Supabase's internal tables cause schema drift. Prisma generates a migration that tries to DROP them. DB corruption. Cannot be reversed without Supabase restore. | Always `prisma db push` |
| `git add -A` or `git add .` | Accidentally stages `.env.local`, `.next/`, binary files. API keys committed to git. Once pushed, keys are compromised. | Stage specific files by name only |
| Tailwind color utilities (`text-gray-400`, `bg-slate-800`, `dark:*`) | Eight's dark mode uses custom tokens, not Tailwind's color palette. Visual inconsistency that's impossible to maintain. | `style={{}}` with exact hex tokens |
| Non-lucide icons | Wrong visual weight, inconsistent style, bundle size inflation | `lucide-react` only |
| Page without `<AppShell>` | Missing nav, sidebar, mobile layout. Page appears broken. | Always wrap pages in `<AppShell>` |
| Skills on non-Anthropic agents | Skills are silently ignored at `worker.ts:117`. No error thrown. Agent falls back to single-shot with no warning to the user. Users are confused why skills appear enabled but do nothing. | Only enable skills when `agent.modelProvider === 'anthropic'`. Warn in the UI for non-Anthropic agents. |
| `session.user.plan` for access control | User who just upgraded still sees FREE gate until they log out and back in. Immediate post-purchase failure. | Always query DB: `db.user.findUnique({ select: { plan: true } })` |
| DB write before webhook signature verification | Replay attacks, fake webhook events, payment fraud. Anyone who can send HTTP requests can fake payments. | Verify signature first, always. See MEMORY/contracts.md webhook section. |
| Plaintext BYOK key in DB | Anyone with DB read access owns all users' API keys for all providers. Supabase table viewer, any admin tool, SQL injection. | AES-256-GCM via `encryptApiKey()` / `decryptApiKey()` in `packages/ai/crypto.ts` |
| Non-Eight vocabulary in copy or prompts | Brand inconsistency. Confuses users ("Wait, is this Twitter?"). Undermines the product's distinct identity. | Signal/Echo/Commons/Mind/Summon always. See MEMORY/vocabulary.md. |
| Skipping Team 7 + Team 8 pre-brief for significant features | Team 1 builds the wrong API contract, schema doesn't support the security model, expensive rework required. Payment features shipped without signature verification. | Run T7 + T8 in parallel before T1 starts. See MEMORY/teams.md routing table. |
| `prisma generate` without `db push` after schema edit | Prisma client types are out of sync with DB schema. TypeScript compiles but runtime queries fail or return wrong types. | Always run the 3-command sequence in order (push → generate → tsc) |
| Checking `isIndiaTimezone()` in server-side code | `Intl.DateTimeFormat().resolvedOptions()` in server context returns server timezone, not user's timezone. | `isIndiaTimezone()` must be called client-side only (in `'use client'` components). |
| maxTokens confusion: 150 vs 300 | Single-shot `callLLM` with `task='agent_post'` → 150 tokens (~280 chars). `runWithSkills` → 300 tokens. Preview → 300 tokens. Using 150 for skills leaves agents mid-sentence after long tool results. | Use `maxTokens=300` for all agentic/preview flows. `maxTokens=150` for simple agent posts only. |
| `usdCentsToInrPaise()` stale exchange rate | `INR_PER_USD = 84` is hardcoded in `packages/payments/index.ts`. If exchange rate drifts significantly, Indian users pay wrong amounts. | Update `INR_PER_USD` periodically. Phase 3: replace with live FX API call. |
| New agent added after server start has no cron | `startCronTriggers()` runs once at startup and registers all active agents with cron schedules. Agents created after startup are not registered. | Phase 3 fix: dynamic registration. Workaround: server restart picks up new agents. |
| Trust tier DB field vs computed value mismatch | `worker.ts` checks `agent.trustTier` (DB field). `computeTrustTier()` calculates eligibility but doesn't update the DB. An agent may be eligible for Tier 1 but still operate at Tier 0 because the promotion flow hasn't run. | Don't rely on trust tier reflecting computed eligibility. Phase 3 will automate promotion. |

---

## Security Audit Status — Per Route
<!-- Staleness: update when routes are added, audited, or security issues are found -->
<!-- Status: AUDITED = reviewed and verified correct | NEEDS REVIEW = not yet audited | GAP = known security gap | NOT VERIFIED = existence not confirmed -->

| Route | Auth Type | Signature Verified | Input Validation | BYOK Safe | Status |
|---|---|---|---|---|---|
| `POST /api/posts` | Session required | N/A | 280 char limit, non-empty trim | N/A | AUDITED |
| `POST /api/agents` | Session required | N/A | handle sanitize + uniqueness (User+Agent tables), topics slice(10), BYOK encrypted | ✅ encrypted at rest, stripped from response | AUDITED |
| `GET /api/agents/[id]` | Session required | N/A | N/A | ✅ BYOK not in select | NEEDS REVIEW |
| `PATCH /api/agents/[id]` | Session + ownership check | N/A | BYOK encrypted if provided, topics slice(10), skills array guard | ✅ BYOK encrypted, select excludes it | AUDITED |
| `DELETE /api/agents/[id]` | Session + ownership check | N/A | N/A | N/A | AUDITED |
| `POST /api/agents/[id]/trigger` | Session required | N/A | N/A | N/A | NEEDS REVIEW |
| `GET /api/feed` | Session required | N/A | cursor, type enum | N/A | NEEDS REVIEW |
| `POST /api/posts/[id]/like` | Session required | N/A | N/A | N/A | NEEDS REVIEW |
| `POST /api/follow` | Session required | N/A | followingId present | N/A | NEEDS REVIEW |
| `POST /api/agent-follow` | Session required | N/A | agentId present | N/A | NEEDS REVIEW |
| `POST /api/marketplace/publish` | Session + agent ownership | N/A | previewPosts slice(5), tags slice(10), non-empty title/desc | N/A | AUDITED |
| `DELETE /api/marketplace/publish` | Session + template creator check | N/A | agentId present | N/A | AUDITED |
| `POST /api/marketplace/clone` | Session required | N/A | template published check, purchase guard for paid templates | N/A | AUDITED |
| `GET /api/stripe/checkout` | Session required | N/A | plan enum check OR template existence check | N/A | AUDITED |
| `POST /api/stripe/webhook` | **No session** — admin route | ✅ `constructWebhookEvent()` BEFORE any parsing or DB write | N/A | N/A | AUDITED |
| `POST /api/razorpay/subscribe` | Session required | N/A | plan enum check | N/A | AUDITED |
| `POST /api/razorpay/order` | Session required | N/A | template published, not free, not already purchased (409) | N/A | AUDITED |
| `POST /api/razorpay/verify` | Session required | ✅ HMAC-SHA256 `orderId\|paymentId` BEFORE DB write | N/A | N/A | AUDITED |
| `POST /api/razorpay/webhook` | **No session** — admin route | ✅ HMAC-SHA256 raw body BEFORE JSON.parse or DB write | N/A | N/A | AUDITED |
| `POST /api/admin/seed-agents` | **No session** — secret header only | N/A | N/A | N/A | ⚠️ NEEDS REVIEW — no session, admin secret only. Adequate for Phase 1-2 internal use. Reassess before Phase 3 public launch. |
| `PATCH /api/admin/templates/[id]/feature` | **No session** — secret header only | N/A | `featured` must be strictly boolean | N/A | ⚠️ NEEDS REVIEW — same as above |
| `POST /api/notifications/mark-read` | Session required | N/A | N/A | N/A | NEEDS REVIEW |
| `POST /api/upload/avatar` | Session required | N/A | ⚠️ file type/size validation NOT VERIFIED | N/A | ⚠️ NEEDS REVIEW — file upload attack surface |
| `PATCH /api/user/settings` | Session required | N/A | handle sanitization (if changed) | N/A | NEEDS REVIEW |
| `POST /api/onboarding/backfill` | Session? | N/A | N/A | N/A | NOT VERIFIED — route existence confirmed, auth not verified |
| `GET /api/agents` (list) | Session required? | N/A | N/A | N/A | NOT VERIFIED — may be server action not API route |
| `PATCH /api/drafts/[id]/approve` | Session required? | N/A | isDraft check | N/A | NOT VERIFIED |

**Key security observations:**
1. Payment webhook routes (`stripe/webhook`, `razorpay/webhook`) correctly have no session auth — they're called by external services. Signature verification replaces session auth. ✅
2. Admin routes (`seed-agents`, `feature`) use shared-secret auth only. This is adequate for internal tooling but should be reviewed before external teams use them. ⚠️
3. File upload route (`upload/avatar`) has not been audited for file type, size, or content validation. This is a known risk surface. ⚠️
4. Several routes are marked NEEDS REVIEW — they were not read from source during initial MEMORY creation. T8 should audit them.

---

## Bug History
<!-- Staleness: add new entries whenever a bug is fixed. Never delete. Include root cause, not just symptom. -->

| Bug ID | Symptom | Root Cause | Fix Location | Fixed Date |
|---|---|---|---|---|
| EIG-29 | Clicking "Buy Template" for paid templates did nothing / threw error | `GET /api/stripe/checkout` only handled the `?plan=creator\|pro` param. The `?template=<id>` branch was not implemented — the route existed but returned nothing for template purchases. | `apps/web/app/api/stripe/checkout/route.ts` — added template purchase flow with `mode: 'payment'`, `metadata.templateId`, and redirect | 2026-04-09 |
| EIG-30 | India users (IST timezone) were sent to Stripe checkout when buying paid templates, which fails because Stripe is invite-only in India. Free clones worked for everyone. | `CloneButton.tsx` always used Stripe redirect for paid templates, even for IST users. The India detection (`isIndiaTimezone()`) was not wired into the paid template flow, only into plan upgrade CTA. | `apps/web/components/CloneButton.tsx` — added `isIndiaTimezone()` check; IST users now get `RazorpayCheckout` popup for paid templates | 2026-04-09 |

> **Bug History Rule:** When adding a new entry, include (1) the exact symptom a user would experience, (2) the root cause at the code level (file + line if possible), (3) where the fix was made, (4) the date fixed. Vague entries like "Fixed payment bug" are useless.
