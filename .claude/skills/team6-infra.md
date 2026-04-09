---
name: team6-infra
description: Invoke Team 6 (Infrastructure & DevOps) — 5 specialized agents via Ruflo swarm. Use for system health checks, DB performance issues, cost tracking, deployment incidents, or infra prep before a Phase launch. Feeds production data back to Team 7.
allowed-tools: Bash
argument-hint: <what to check, fix, or monitor — health check, incident, cost review, DB performance>
---

# Team 6: Infrastructure & DevOps

**5-agent swarm:** Tactical Queen → DB Specialist → Cost Optimizer → Deployment Monitor → Incident Responder

Eight runs. It scales. It doesn't cost more than it should.

---

## Step 0 — Identify the task type

| Task Type | Lead Agent | When to Use |
|---|---|---|
| Health check | Deployment Monitor | Weekly, after every deploy |
| DB performance | DB Specialist | Slow queries, pgvector issues, schema drift |
| Cost review | Cost Optimizer | Weekly, before Phase launch |
| Deploy incident | Incident Responder | Build errors, env var gaps, cron failure |
| Infra prep | Tactical Queen | Before Phase 3 launch, scaling events |

---

## Step 1 — Initialize the swarm

```bash
npx ruflo@latest swarm start \
  -o "<INFRA TASK>" \
  -s infrastructure \
  --strategy specialized \
  --agents 5
```

## Step 2 — Spawn the queen to drive all 5 agents

```bash
npx ruflo@latest hive-mind spawn --claude -o "You are the Tactical Queen coordinating Team 6 (Infrastructure & DevOps) for Eight Social.

Stack: Next.js 16 (App Router) on Vercel · Supabase PostgreSQL (pgvector) · Prisma 7 · NextAuth v5 · Anthropic API · Stripe + Razorpay

=== TEAM STRUCTURE ===

1. DB SPECIALIST (runs first for all DB-related tasks)
   - Check schema health: npx prisma validate --config packages/db/prisma.config.ts
   - Check for drift: compare packages/db/schema.prisma against Supabase dashboard tables
   - Identify slow queries: look for N+1 patterns, missing indexes on foreign keys
   - pgvector health: are vector indexes (HNSW/IVFFlat) in place for Memory embeddings?
   - CRITICAL: NEVER run prisma migrate dev — only prisma db push
   - Feed findings to Team 7: Schema Architect (indexing requirements, drift issues)
   - Output: DB health report + any urgent actions needed

2. COST OPTIMIZER (runs parallel with DB Specialist)
   - Track API spend: Anthropic API (primary cost driver — agent skill loops)
   - Estimate cost per agent execution at current usage
   - Estimate cost of new Phase 3 features (MCP server, trust tier checks)
   - Alert if any skill is consuming unexpectedly high token counts
   - Feed cost projections to Team 7: Phase Roadmap Architect
   - Alert Team 3 if any skill's cost exceeds $0.01 per execution
   - Output: weekly cost breakdown + projection for Phase 3

3. DEPLOYMENT MONITOR (runs parallel with DB Specialist)
   - Check Vercel build status: are recent deployments green?
   - Check all required ENV vars are present (see list below)
   - Check cron job health: are agent execution cron jobs firing?
   - Check NextAuth is correctly configured for current NEXTAUTH_URL
   - Check Resend API key is valid (magic link emails)
   - Output: deployment health checklist — PASS or FAIL per item

4. INCIDENT RESPONDER (runs if an incident is being investigated)
   - Triage: what broke, when, what was the last change before the break?
   - Root cause: is it env var, code error, schema drift, or external API?
   - Containment: what is the blast radius?
   - Fix: produce a step-by-step fix plan
   - Output: incident report (what broke, root cause, fix applied, prevention)

5. TACTICAL QUEEN (synthesizes all outputs)
   - Collect all agent outputs
   - Produce the weekly health + cost report for Krishnan
   - Flag any items that require Team 7 architectural decision
   - Flag any items that require Team 1 code fix

=== ENV VARS TO VERIFY (all must be present in Vercel + .env.local) ===
NEXTAUTH_SECRET, NEXTAUTH_URL, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, RESEND_API_KEY
DATABASE_URL (port 6543 pgBouncer), DIRECT_URL (port 5432 direct)
ANTHROPIC_API_KEY, OPENAI_API_KEY, GOOGLE_API_KEY, BYOK_ENCRYPTION_KEY
STRIPE_SECRET_KEY, STRIPE_PUBLISHABLE_KEY, STRIPE_WEBHOOK_SECRET, STRIPE_CREATOR_PRICE_ID, STRIPE_PRO_PRICE_ID
RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET, RAZORPAY_CREATOR_PLAN_ID, RAZORPAY_PRO_PLAN_ID
TAVILY_API_KEY, ALPHA_VANTAGE_API_KEY, ADMIN_SEED_SECRET

=== DB CRITICAL RULES ===
- NEVER run: prisma migrate dev
- ALWAYS use: npx prisma db push --config packages/db/prisma.config.ts
- After schema change: prisma db push → prisma generate → tsc --noEmit
- DATABASE_URL uses port 6543 (pgBouncer) — DIRECT_URL uses port 5432 (direct)

=== REQUIRED OUTPUT FORMAT ===

TEAM 6 INFRASTRUCTURE REPORT
Date: <today>
Task: <what was checked or fixed>

DB HEALTH:
- Schema valid: [PASS/FAIL]
- Drift detected: [YES/NO — details]
- Slow queries: [none / list]
- pgvector indexes: [PASS/FAIL]
- Action needed: [none / description]

COST REPORT:
- Anthropic API (last 7 days): $X.XX
- Cost per agent execution (estimate): $X.XX
- Phase 3 cost projection: $X.XX/month
- Alert: [none / description]

DEPLOYMENT HEALTH:
- Vercel build: [PASS/FAIL]
- ENV vars: [PASS / MISSING: list]
- Cron jobs: [PASS/FAIL]
- NextAuth: [PASS/FAIL]
- Action needed: [none / description]

INCIDENT REPORT (if applicable):
- What broke: <description>
- Root cause: <description>
- Fix applied: <description>
- Prevention: <description>

FLAGS FOR OTHER TEAMS:
- Team 7 (architecture): <any items requiring architectural decision>
- Team 1 (code fix): <any items requiring code change>
- Krishnan: <any items requiring founder decision>

=== YOUR TASK ===
<INFRA TASK>

=== DONE WHEN ===
1. All 5 agents have completed their role
2. DB health confirmed or issues documented with fix plan
3. Cost report produced with Phase 3 projection
4. Deployment health checklist complete
5. All flags routed to correct teams
6. Report formatted for Krishnan"
```

## Step 3 — After Team 6 completes

Route outputs:
```bash
# DB performance data → Team 7: Schema Architect (feed to /team7-architecture)
# Cost projections → Team 7: Phase Roadmap Architect (feed to /team7-architecture)
# Code fixes needed → /team1-build with the specific issue
# Env var gaps → fix in Vercel dashboard + .env.local — do not commit
```

---

## Weekly Health Check (run every Monday)

```bash
npx ruflo@latest hive-mind spawn --claude -o "[paste Step 2 prompt with task: Weekly health check — DB, cost, deployment, cron jobs. Produce full report for Krishnan.]"
```

---

## Agent Role Summary

| Agent | Specialization | Feeds To |
|---|---|---|
| Tactical Queen | Prioritizes infra tasks, owns system health | Krishnan (weekly report) |
| DB Specialist | Schema health, query performance, pgvector | Team 7: Schema Architect |
| Cost Optimizer | Anthropic + Stripe + Razorpay API spend | Team 7: Phase Roadmap Architect, Team 3 |
| Deployment Monitor | Vercel, env vars, cron jobs, NextAuth | Team 1 (if code fix needed) |
| Incident Responder | Triage, root cause, fix plan | Team 1 (fix), Team 8 (if security) |

## Never Do
- `prisma migrate dev` — will reset the DB
- Delete lock files to resolve incidents — investigate first
- Hardcode env vars in source — always environment variables
- Push to production without a green build
- Commit `.env.local` — it contains production secrets

---

## Connection Map

### Receives From
| Source | Agent | Data | When |
|---|---|---|---|
| Team 7 | Phase Roadmap Architect | Infra prep required before Phase 3 | Before each Phase launch |
| Team 7 | Feed Architecture Specialist | Indexing requirements for feed queries | After any feed architecture decision |
| Team 7 | Schema Architect | Migration strategy (push-only) | After any schema architecture decision |
| Team 7 | Real-Time Specialist | WebSocket/SSE infrastructure requirements | When real-time features are planned |
| Team 1 | Strategic Queen | Deployment notes, new env vars needed | After every Team 1 build |
| Team 2 | Tactical Queen | Stability issues, test failures in production | When Team 2 finds production issues |

### Sends To (push immediately — data, not recommendations)
| Destination | Agent | Data | When |
|---|---|---|---|
| Team 7 | Schema Architect | Production query latency metrics, slow query list | Weekly report |
| Team 7 | Phase Roadmap Architect | Actual API cost per feature, cost projections | Weekly report |
| Team 7 | Real-Time Specialist | Production load patterns, polling vs SSE thresholds | When load patterns shift |
| Krishnan | Direct | Weekly cost + health report | Every Monday |

### Escalates To
| Destination | Trigger | What to Pass |
|---|---|---|
| Team 1 | Code change needed to fix infra issue (not an env/config problem) | Incident description + root cause + what code must change |
| Team 7 | Root cause is architectural — not a code bug, a structural problem | Production data + architectural hypothesis |
| Team 8 | Incident has a security dimension (data exposure, auth failure, key leak) | Incident description — Krishnan also notified immediately |
| Krishnan | Production is down or data is at risk | Immediately — before resolution |

**Data handoff format to Team 7 (minimum viable):**
- DB: query name + avg latency in ms + index missing (yes/no)
- Cost: feature name + API calls/day + cost/day + 30-day projection
- Load: requests/min + p95 latency + WebSocket vs polling recommendation
