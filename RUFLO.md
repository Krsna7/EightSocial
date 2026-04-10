# Ruflo — How We Use It on Eight Social

> This is a practical reference based on actual usage on this project. It covers what works, what doesn't, and the exact commands we run every session.

---

## What Ruflo Is

Ruflo is an AI agent orchestration platform that runs on top of Claude Code. It lets you coordinate multiple Claude Code instances as specialized agents — a queen agent that directs the task, and worker agents that execute specific roles (Researcher, Frontend Coder, Backend Coder, etc.).

**Version in use:** ruflo v3.5.51 (`npx ruflo@latest`)
**Install:** No global install needed — `npx ruflo@latest <command>` works every time.

---

## The Two Core Mechanisms

Ruflo has two systems that work together:

### 1. `swarm start` — Registers agent slots
Creates a deployment plan with N agent slots and assigns them a strategy. Think of it as reserving seats on a plane. The agents are registered but idle.

### 2. `hive-mind spawn --claude` — Actually executes
This is what makes agents do real work. Without `--claude`, spawn creates idle worker processes that sit there doing nothing. **`--claude` is mandatory.**

---

## The Pattern We Always Use

```bash
# Step 1: Register agent slots
npx ruflo@latest swarm start \
  -o "<task description>" \
  -s <strategy> \
  --strategy specialized \
  --agents <N>

# Step 2: Spawn the queen to drive all agents (--claude is required)
npx ruflo@latest hive-mind spawn --claude -o "<full queen prompt>"
```

The queen prompt tells Claude: "You are coordinating N specialized agents. Here are their roles. Here is the task. Run them in this order."

---

## Session Setup (Required Every Session)

Before spawning anything in a new terminal session, initialize the hive:

```bash
npx ruflo@latest hive-mind init
```

If you skip this, spawn will fail with: `Error: Hive-mind not initialized. Run hive-mind/init first.`

---

## Team 1 — Product Engineering (6 agents)

Used to build features and fix bugs.

```bash
# 1. Create branch
git checkout -b feat/<short-name>  # or fix/<short-name>

# 2. Register 6 agent slots
npx ruflo@latest swarm start \
  -o "<TASK>" \
  -s development \
  --strategy specialized \
  --agents 6

# 3. Spawn the queen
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
   - NEVER use findUniqueOrThrow — use findUnique + explicit null check + 404 JSON response
   - API routes that make user actions in background: use `after()` from 'next/server' — not fire-and-forget

5. INTEGRATION CODER (runs after backend, if needed)
   - Payments: import { stripe } from '@eight/payments' or import { razorpay } from '@eight/payments'
   - Webhooks: always verify signatures before processing
   - Razorpay subscriptions: MUST pass notes: { userId, plan } to createSubscription — webhook depends on it
   - Razorpay webhook: look up user by subId stored in DB — do not trust notes.userId as primary source
   - Third-party APIs: always validate responses before DB writes

6. CODE REVIEWER (runs last)
   - Run: npx tsc --noEmit -p apps/web/tsconfig.json 2>&1 | grep -v '^$' | head -30
   - Zero TypeScript errors required — fix any found before declaring done
   - Verify auth guard on every new API route
   - Verify no Tailwind color utilities
   - Verify no findUniqueOrThrow in API routes
   - Verify trust tier 3 checks agent.trustTier === 'THREE' AND plan (not plan alone)

=== EIGHT SOCIAL CRITICAL CONVENTIONS ===
- Stack: Next.js 16 App Router, Prisma 7, Supabase PostgreSQL, NextAuth v5, TypeScript strict
- Monorepo packages: @eight/db, @eight/ai, @eight/agent-runtime, @eight/payments
- Vocabulary: Signal (not Tweet), Echo (not Like), Commons (not Feed), Mind (not Bot), Summon (not Mention)
- Never commit .env.local. Never git add -A.
- After ANY schema change: prisma db push → prisma generate → tsc --noEmit (all three, in order)
- After ANY schema change: also run `psql $DIRECT_URL -f packages/db/post-push.sql` for pgvector + follow indexes

=== YOUR TASK ===
<TASK>

=== DONE WHEN ===
1. All 6 agents have completed their role
2. tsc --noEmit passes with zero new errors
3. Auth guard on every new API route
4. No Tailwind color utilities in any new component
5. Summarize: what was built, which files changed, what Team 2 should test"
```

**Replace `<TASK>` in both the swarm start `-o` and at the bottom of the spawn prompt.**

---

## Team 2 — QA & Stability (5 agents)

Used to review everything Team 1 built. **Nothing merges without APPROVED.**

```bash
npx ruflo@latest swarm start \
  -o "QA review: <WHAT_TEAM1_BUILT>" \
  -s testing \
  --strategy specialized \
  --agents 5

npx ruflo@latest hive-mind spawn --claude -o "You are the Tactical Queen coordinating Team 2 (QA & Stability) for Eight Social.

Team 1 just completed: <WHAT_TEAM1_BUILT>

=== TEAM STRUCTURE — run all 5 agents, report each individually ===

1. TYPESCRIPT CHECKER (runs first, blocks everything if it fails)
   Command: npx tsc --noEmit -p apps/web/tsconfig.json 2>&1 | grep -v '^$' | head -30
   PASS: zero errors
   FAIL: any TypeScript error → list all errors, mark BLOCKED

2. INTEGRATION TESTER (runs parallel with Frontend Tester)
   - Does every new route have auth guard?
   - Stripe/Razorpay webhooks: is signature verified before any DB write?
   - Are DB queries using Prisma (never raw SQL)?

3. FRONTEND TESTER (runs parallel with Integration Tester)
   - No Tailwind color utilities in new/modified components
   - All pages wrapped in <AppShell>
   - Icons from lucide-react only
   - No console.log in component files

4. SECURITY AUDITOR (runs after Integration Tester)
   - No secrets in source code
   - Input validation on user-supplied values before DB write (prices >= 0, required fields present)
   - No error.stack or error.message exposed in API responses
   - No findUniqueOrThrow in API routes — use findUnique + explicit 404
   - Razorpay subscriptions must pass notes: { userId, plan }
   - fetch_url skill SSRF check must cover: localhost, 10.*, 192.168.*, 127.*, 169.254.*, 0.0.0.0, ::1, IPv6 private
   - Trust tier 3 must check agent.trustTier === 'THREE' DB flag, not just plan

5. TACTICAL QUEEN (synthesizes all 4 reports)
   Final MERGE VERDICT: APPROVED or BLOCKED

=== FINAL REPORT FORMAT ===
TEAM 2 QA REPORT
Feature: <what was reviewed>
Date: <today>

TypeScript Checker:   [PASS/FAIL]
Integration Tester:   [PASS/FAIL]
Frontend Tester:      [PASS/FAIL]
Security Auditor:     [PASS/FAIL]

MERGE VERDICT: [APPROVED / BLOCKED]

If BLOCKED: list each failure with file and line, state what Team 1 must fix."
```

---

## Full Workflow Per Feature/Bug

```
1. Linear: find or create the EIG-XX issue, set In Progress
2. git checkout -b feat/<name> or fix/<name>
3. Ruflo Team 1: swarm start (6 agents) + hive-mind spawn --claude
4. Paste Team 1 output back to Claude Code for review
5. Ruflo Team 2: swarm start (5 agents) + hive-mind spawn --claude
6. If APPROVED:
   - Linear: mark EIG-XX Done
   - /team-docs: create Linear functional design document
   - git add <specific files> && git commit -m "fix(EIG-XX): ..."
   - git checkout master && git merge <branch> && git push origin master
7. If BLOCKED:
   - Re-run Team 1 on the specific failures
   - Re-run Team 2 before merging
```

---

## What Ruflo Actually Runs

When you run `hive-mind spawn --claude -o "..."`, Ruflo:
1. Launches a new Claude Code instance
2. Injects the `-o` content as the initial prompt
3. Loads CLAUDE.md conventions automatically (via `guidance compile`)
4. That instance runs all 6 (or 5) agent roles sequentially/in-parallel as described in the queen prompt
5. Reports back when done

The queen prompt is the entire intelligence. The swarm slots are just bookkeeping — the queen prompt defines what actually happens.

---

## Guidance System (CLAUDE.md → All Agents)

Ruflo compiles your CLAUDE.md into a policy bundle that is automatically loaded into every spawned agent:

```bash
# Run once after changing CLAUDE.md
npx ruflo@latest guidance compile

# Check what guidance is loaded
npx ruflo@latest guidance status

# Preview what guidance applies to a specific task
npx ruflo@latest guidance retrieve -t "Fix auth bug"
```

This means every Ruflo agent automatically knows Eight Social's conventions — DB rules, design tokens, auth pattern, payment imports — without you repeating them in every prompt.

---

## Slash Commands — What Doesn't Work

**The problem:** Ruflo intercepts all `/command` inputs in its own CLI before Claude Code can process them. So `/team1-build` fails with "Unknown skill" even if the file exists in `.claude/commands/`.

**The workaround:** Run the workflow steps manually in Claude Code (not the Ruflo terminal). Either:
- Tell Claude Code in natural language: "run team1-build for X"
- Or paste the commands directly from this doc

The skill files in `.claude/commands/` are documentation — they describe what to run, Claude reads them and executes.

---

## Common Errors and Fixes

| Error | Cause | Fix |
|---|---|---|
| `Hive-mind not initialized` | New terminal session | Run `npx ruflo@latest hive-mind init` first |
| Agents spawned but idle | `hive-mind spawn` without `--claude` | Always use `--claude` flag |
| `Unknown skill: team1-build` | Ruflo intercepts `/` commands | Run from Claude Code, not Ruflo terminal |
| TypeScript errors in output | Agent wrote wrong field name | Ruflo self-corrects — read the error, it will fix and retry |
| `BLOCKED` from Team 2 | Something Team 1 missed | Fix the listed failures, re-run Team 2 |

---

## Checking Status

```bash
# What agents are registered
npx ruflo@latest agent list

# Current swarm state
npx ruflo@latest swarm status

# Full system health
npx ruflo@latest status

# System diagnostics
npx ruflo@latest doctor
```

---

## What We Don't Use (Yet)

| Command | What It Does | Why Not Used |
|---|---|---|
| `ruflo autopilot` | Persistent swarm — keeps running until all tasks done | Haven't needed it; one-shot spawns work fine |
| `ruflo neural` | Pattern training, flash attention | Phase 3 territory |
| `ruflo security` | CVE detection, threat modeling | Team 2 Security Auditor handles this manually |
| `ruflo route` | Q-Learning task-to-agent routing | Our manual routing (team1/team2) is sufficient |
| `ruflo guidance ab-test` | Compare two CLAUDE.md versions | Not needed yet |

---

## Key Things Learned From Actual Usage

1. **`--claude` is not optional.** Without it, spawn registers idle workers that do nothing. Every single Team 1 and Team 2 spawn must include `--claude`.

2. **The queen prompt IS the system.** The 6 agent roles in Team 1 aren't separate processes — they're instructions to a single Claude instance acting as a queen that coordinates and synthesizes. Write the queen prompt carefully.

3. **Ruflo self-corrects on TypeScript errors.** When the Code Reviewer agent runs `tsc --noEmit` and finds errors, Ruflo's instance reads the error, identifies the wrong field/type, fixes it, and re-runs tsc. You'll see this in the output. Trust it.

4. **CLAUDE.md loads automatically** into every spawned agent. You don't need to repeat Eight Social's conventions in every queen prompt — just the task-specific context.

5. **One feature = one branch = one swarm session.** Don't run Team 1 on multiple features in the same swarm. Keep it scoped.

6. **Paste Ruflo output back to Claude Code.** After Ruflo finishes, paste the Team 1 summary into this Claude Code session. Claude verifies the work (reads the actual files), then runs Team 2.
