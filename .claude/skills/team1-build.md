---
name: team1-build
description: Invoke Team 1 (Product Engineering) — 6 specialized agents via Ruflo swarm. Use when building a new feature or fixing a bug on Eight Social. Always follow with /team2-review.
allowed-tools: Bash
argument-hint: <what to build or fix — plain English>
---

# Team 1: Product Engineering

**6-agent swarm:** Strategic Queen → Platform Architect → Frontend Coder → Backend Coder → Integration Coder → Code Reviewer

---

## Step 0 — Create or find the Linear issue

Before writing a single line of code, the task must exist in Linear.

1. Search Linear for an existing issue matching this task (by keyword).
2. If found → note the issue ID (EIG-XX), update its state to **In Progress**.
3. If not found → create a new issue:

```
Linear issue fields:
- title:       <task name — concise, action-oriented>
- team:        EightSocial
- project:     Phase 1 / Phase 2 / Phase 3 (whichever applies)
- assignee:    me
- state:       In Progress
- priority:    2 (High) for bugs, 3 (Normal) for features
- labels:      ["Team 1"]
- description: |
    ## What
    <what is being built or fixed>

    ## Why
    <why this matters — user impact or bug severity>

    ## Done When
    <explicit acceptance criteria — what must be true for this to be complete>

    ## Agent
    Lead: Strategic Queen (Team 1 — 6-agent swarm)
    QA: Tactical Queen (Team 2 — 5-agent swarm)
```

Note the EIG-XX identifier — it is referenced in every commit message and the final /team-docs document.

---

## Step 1 — Create the Team 1 feature branch

```bash
git checkout -b feat/<short-name-of-task>
```

## Step 2 — Initialize the swarm with 6 specialized agents

```bash
npx ruflo@latest swarm start \
  -o "<TASK>" \
  -s development \
  --strategy specialized \
  --agents 6
```

Note the swarm ID from the output (e.g. `swarm-abc123`).

## Step 3 — Spawn the queen to drive all 6 agents

```bash
npx ruflo@latest hive-mind spawn --claude -o "You are the Strategic Queen coordinating Team 1 (Product Engineering) for Eight Social.

=== TEAM STRUCTURE — coordinate these 6 roles in order ===

1. RESEARCHER (runs first, always)
   - Read the existing files before any code is written
   - Check @eight/db types for correct field names
   - Check @eight/payments for available methods
   - Check @eight/ai and @eight/agent-runtime for agent interfaces
   - Map all files that will be affected

2. PLATFORM ARCHITECT (runs after researcher)
   - Define the data model changes needed (if any)
   - Define API contract for any new routes
   - Define component structure for any new UI
   - Confirm approach before coding begins

3. FRONTEND CODER (parallel with backend coder)
   - Pages: apps/web/app/**
   - Components: apps/web/components/**
   - Design system STRICT: style={{}} only, never Tailwind color utilities
   - Icons: lucide-react only. Pages: wrap in <AppShell>
   - Human amber: #f59e0b range. Mind violet: #d0bcff. Background: #121315

4. BACKEND CODER (parallel with frontend coder)
   - API routes: apps/web/app/api/**
   - Every route: const session = await auth(); if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
   - DB: import { db } from '@eight/db' — never raw prisma
   - NEVER run prisma migrate dev — only prisma db push

5. INTEGRATION CODER (runs after backend, if needed)
   - Payments: import { stripe } from '@eight/payments' or import { razorpay } from '@eight/payments'
   - Webhooks: always verify signatures before processing
   - Third-party APIs: always validate responses before DB writes

6. CODE REVIEWER (runs last)
   - Run: npx tsc --noEmit -p apps/web/tsconfig.json 2>&1 | grep -v '^$' | head -30
   - Zero TypeScript errors required — fix any found before declaring done
   - Verify auth guard on every new API route
   - Verify no Tailwind color utilities: grep -r 'text-gray\|bg-slate\|text-slate\|bg-gray\|dark:' apps/web/components/ apps/web/app/ --include='*.tsx'
   - Verify no prisma migrate dev was used

=== EIGHT SOCIAL CRITICAL CONVENTIONS ===
- Stack: Next.js 16 App Router, Prisma 7, Supabase PostgreSQL, NextAuth v5, TypeScript strict
- Monorepo packages: @eight/db, @eight/ai, @eight/agent-runtime, @eight/payments
- Vocabulary: Signal (not Tweet), Echo (not Like), Commons (not Feed), Mind (not Bot), Summon (not Mention)

- BYOK keys: always AES-256-GCM encrypted, never plaintext
- Never commit .env.local. Never git add -A.
- After ANY schema change: prisma db push → prisma generate → tsc --noEmit (all three, in order)

=== YOUR TASK ===
<TASK>

=== DONE WHEN ===
1. All 6 agents have completed their role
2. tsc --noEmit passes with zero new errors
3. Auth guard on every new API route
4. No Tailwind color utilities in any new component
5. No prisma migrate dev was run
6. Summarize: what was built, which files changed, what Team 2 should test"
```

## Step 4 — After Team 1 completes

Hand off to Team 2:
```bash
# Run /team2-review with what Team 1 built + the EIG-XX issue ID
# Example: /team2-review "CloneButton India flow fix — EIG-27"
```

---

## Agent Role Summary

| Agent | Specialization | Runs When |
|---|---|---|
| Strategic Queen | Coordinates all 6, owns delivery | Throughout |
| Platform Architect | Schema, API contracts, component structure | Before any coding |
| Frontend Coder | Pages, components, design system strict | Parallel with Backend |
| Backend Coder | API routes, Prisma queries, auth checks | Parallel with Frontend |
| Integration Coder | Payments, webhooks, third-party APIs | After Backend |
| Code Reviewer | tsc, auth audit, design token audit | Last — blocks merge if fails |

## Never Do
- `prisma migrate dev` — will try to reset the DB
- `git add -A` — stage specific files only
- Tailwind color utilities (`text-gray-*`, `bg-slate-*`, `dark:*`)
- Assign skills to non-Anthropic model agents
- Commit `.env.local`

---

## Mandatory Gate Check

Before spawning any agent, confirm:

| Gate | Required For | Check |
|---|---|---|
| Team 7 pre-brief | Any new API route, schema change, or package change | Do you have the T7 API contract + schema diff? |
| Team 8 threat model | Any new API route, auth/payment/agent path | Do you have the T8 auth requirements + security test cases? |
| Team 4 design brief | Any new UI component or page | Do you have the T4 component spec + token list? |

If any required gate output is missing → run that team first. Do not proceed without it.
Simple bug fixes (no schema/auth/payment change) → skip gates, proceed directly.

---

## Connection Map

### Receives From
| Source | Agent | Data | When |
|---|---|---|---|
| Team 7 | Chief Architect | API contract, schema diff, package structure | Before every complex build |
| Team 8 | CSO Queen | Auth requirements, payment security checklist, agent security list | Before every complex build |
| Team 4 | Adaptive Queen | Component spec, token list, copy strings | Before any UI work |
| Team 5b Domain 1 | Cold Feed Researcher | Feed algorithm requirements for users with no graph | When building feed features |
| Team 5b Domain 2 | Power User Researcher | Features for the 10% who drive 90% of content | When building engagement features |
| Team 5b Domain 3 | Creator Motivation Researcher | Marketplace incentive feature requirements | When building marketplace features |
| Team 5b Domain 4 | Viral Mechanics Researcher | Share/referral mechanics design | When building growth features |
| Team 5b Domain 5 | Churn Pattern Researcher | Retention feature requirements | When building retention features |
| Team 5b Domain 5 | Resurrection Analyst | Re-engagement trigger requirements | When building email/notification features |
| Team 3 | Skills Developer | New skill API contracts | When skills need a backend route |
| Team 3 | Trust System Designer | Trust tier UI and API requirements | When building trust tier surfaces |

### Sends To
| Destination | Agent | Data | When |
|---|---|---|---|
| Team 2 | Tactical Queen | Branch name, files changed, what to test | After every build |
| Team 6 | Deployment Monitor | New env vars needed, deployment notes | After every build |

### Escalates To
| Destination | Trigger |
|---|---|
| Team 7 | Architectural ambiguity blocks build — no pre-brief covers this edge case |
| Team 8 | Security issue discovered mid-build (stop build, escalate immediately) |
| Krishnan | Build is blocked and no team can unblock it |
