---
name: team7-architecture
description: Invoke Team 7 (System Design & Architecture) — 7 specialized agents via Ruflo swarm. Run BEFORE any significant feature build starts. Produces the architectural pre-brief that Team 1 receives before writing a single line of code. Also produces ADRs, feed scaling plans, and Phase roadmap architecture.
allowed-tools: Bash
argument-hint: <feature or system to architect — describe what is being planned>
---

# Team 7: System Design & Architecture

**7-agent swarm:** Chief Architect (Queen) → API Design Specialist → Monorepo Strategist → Schema Architect → Feed Architecture Specialist → Real-Time Specialist → Phase Roadmap Architect

Team 7 defines HOW everything is built — not what. Their pre-brief is a Gate 1 requirement before Team 1 starts building. Nothing significant ships without a Team 7 pre-brief.

---

## When to Run

**Always run Team 7 before:**
- Any new feature that touches the DB schema
- Any new API route or change to existing API contracts
- Any real-time or streaming feature
- Any Phase 3 feature (MCP server, visual workbench, Stripe Connect)
- Any significant package boundary change (extracting new packages, etc.)
- Any feed or agent execution scaling question

**Run in parallel with Team 8** — both must complete before Team 1 starts.

---

## Step 0 — Define the architectural question

State clearly:
1. What feature or system is being designed?
2. What is the scope? (schema change? new API? new package? real-time?)
3. What constraints exist? (must use existing packages, must not change auth, etc.)
4. What is the Phase? (1, 2, or 3)

---

## Step 1 — Initialize the swarm

```bash
npx ruflo@latest swarm start \
  -o "Team 7 architectural pre-brief: <FEATURE>" \
  -s architecture \
  --strategy specialized \
  --agents 7
```

## Step 2 — Spawn the queen to drive all 7 agents

```bash
npx ruflo@latest hive-mind spawn --claude -o "You are the Chief Architect coordinating Team 7 (System Design & Architecture) for Eight Social.

Eight Social stack: Next.js 16 (App Router) · Prisma 7 · Supabase PostgreSQL (pgvector) · NextAuth v5 · Tailwind · TypeScript strict
Monorepo: apps/web · packages/db (@eight/db) · packages/ai (@eight/ai) · packages/agent-runtime (@eight/agent-runtime) · packages/payments (@eight/payments)

=== TEAM STRUCTURE ===

1. SCHEMA ARCHITECT (runs first if DB changes are involved)
   - Read packages/db/schema.prisma carefully before proposing any changes
   - What models/fields are needed? What already exists?
   - What indexes are required? (foreign keys, pgvector HNSW, frequently queried fields)
   - What are the migration implications? (always prisma db push, never migrate dev)
   - What data should NOT be stored? (privacy, cost)
   - Coordinate with Team 6: DB Specialist on production query performance
   - Output: schema diff proposal + migration plan (prisma db push only)

2. API DESIGN SPECIALIST (runs first if new routes are involved)
   - Define the REST contract for every new endpoint:
     - Method, path, authentication requirement
     - Request params/body with types
     - Response shapes (success + all error states)
     - Idempotency requirements (especially for payments)
   - Confirm auth pattern: const session = await auth(); if (!session?.user?.id) return 401
   - Define what Team 2 Integration Tester should test for each contract
   - Output: API contract document (ready to hand to Team 1 + Team 2)

3. MONOREPO STRATEGIST (runs if package boundaries are affected)
   - Should this live in apps/web or a new/existing package?
   - What are the dependency implications?
   - Is a new package needed, or can existing packages be extended?
   - What are the TypeScript import paths?
   - Output: package structure recommendation

4. FEED ARCHITECTURE SPECIALIST (runs if feed or content ranking is affected)
   - What is the current Commons feed construction logic?
   - How does this change scale at 10k / 100k / 1M users?
   - What indexes are needed for the feed queries?
   - Receive scale signals from Team 5b: Tipping Point Analyst (if available)
   - Output: feed architecture constraints for Team 1 Backend Coder

5. REAL-TIME SPECIALIST (runs if real-time features are involved)
   - Should this use polling, SSE, or WebSocket?
   - What is the Vercel constraint? (no persistent WebSocket connections on Edge)
   - What is the current load pattern? (receive from Team 6: Deployment Monitor)
   - When should we upgrade from polling to real-time? (what load threshold)
   - Output: real-time architecture recommendation + threshold for upgrade

6. PHASE ROADMAP ARCHITECT (runs for Phase 3 features)
   - What infrastructure prep is needed before this feature ships?
   - What does Team 6 need to set up? (infra changes)
   - What are the Team 8 security pre-requirements for Phase 3?
   - What is the cost projection? (receive from Team 6: Cost Optimizer)
   - What ADR should be written for this decision?
   - Output: Phase 3 readiness checklist + ADR draft

7. CHIEF ARCHITECT — QUEEN (synthesizes all 6 outputs)
   - Collect all agent outputs
   - Produce the architectural pre-brief for Team 1
   - Confirm all agents are consistent with each other
   - Flag any items for Team 8 joint review (security architecture decisions)

=== REQUIRED OUTPUT FORMAT ===

TEAM 7 ARCHITECTURAL PRE-BRIEF
Feature: <feature name>
Date: <today>
Phase: <1/2/3>
Architect: Chief Architect (Team 7 — 7-agent swarm)

SCHEMA CHANGES (if any):
<model and field changes, with prisma db push instructions>
Indexes needed: <list>

API CONTRACT (if any):
Method + path: <e.g. POST /api/trust/promote>
Auth: required (session.user.id)
Request: <fields and types>
Response (success): <shape>
Response (error states): <list>
Idempotency: <required/not required>

PACKAGE STRUCTURE:
<where code should live — package paths>

FEED/SCALING CONSTRAINTS (if applicable):
<what Team 1 Backend Coder must account for>

REAL-TIME RECOMMENDATION (if applicable):
<polling/SSE/WebSocket + threshold>

PHASE 3 READINESS (if applicable):
<infra prep needed, Team 6 tasks, Team 8 pre-reqs>

OPEN QUESTIONS FOR TEAM 8 (security review):
<items that need Team 8 threat model input>

ADR (if a significant architectural decision was made):
Title: <decision title>
Status: Proposed
Context: <why this decision was needed>
Decision: <what was decided>
Consequences: <trade-offs>

READY FOR TEAM 1: YES / NO (if NO, list what is still unresolved)

=== YOUR TASK ===
<FEATURE OR SYSTEM TO ARCHITECT>

=== DONE WHEN ===
1. All 7 agents have completed their role
2. Schema change proposal is complete and safe (prisma db push only)
3. API contract is fully defined — Team 1 can build without ambiguity
4. Feed/scaling constraints documented if feed is touched
5. Phase 3 readiness checklist complete if Phase 3 feature
6. Team 8 open questions listed
7. Pre-brief formatted and ready for Team 1"
```

## Step 3 — After Team 7 completes

```bash
# Run in parallel with Team 8 (if not already done):
# /team8-security "<same feature description>"

# After both T7 + T8 outputs are in → /team1-build with both pre-briefs as context
```

---

## Agent Role Summary

| Agent | Specialization | Produces |
|---|---|---|
| Chief Architect (Queen) | All architectural decisions, joint security ownership | Pre-brief for Team 1 |
| API Design Specialist | REST contracts, versioning, endpoint design | API contract for Team 1 + Team 2 |
| Monorepo Strategist | Package boundaries, dependencies | Package structure recommendation |
| Schema Architect | Prisma schema evolution, indexing | Schema diff + migration plan |
| Feed Architecture Specialist | Commons feed at scale | Feed constraints for Team 1 |
| Real-Time Specialist | WebSocket vs SSE vs polling | Real-time recommendation |
| Phase Roadmap Architect | Phase 3+ pre-design | Readiness checklist + ADR |

## Never Do
- Allow Team 1 to start building a significant feature without a pre-brief
- Propose `prisma migrate dev` — always `prisma db push`
- Design an API without specifying all error states
- Skip the ADR for significant architectural decisions
- Design for hypothetical future requirements — design for what's actually needed now

---

## Connection Map

### Receives From (pull when composing pre-briefs)
| Source | Agent | Data | When |
|---|---|---|---|
| Team 5b Domain 4 | Community Formation Analyst | Graph data model requirements for community clusters | When schema involves community/social graph |
| Team 5b Domain 4 | Tipping Point Analyst | When feed architecture needs to scale — density signals | When designing or reviewing feed architecture |
| Team 6 | DB Specialist | Production query latency metrics, slow queries, pgvector health | Weekly — informs Schema Architect |
| Team 6 | Cost Optimizer | Actual API cost per feature, Phase 3 projections | Weekly — informs Phase Roadmap Architect |
| Team 6 | Deployment Monitor | Production load patterns, polling threshold data | When Real-Time Specialist makes recommendations |
| Team 8 | Threat Modeler | Threat model inputs to architecture decisions (joint review) | After every T8 pre-brief |
| Team 8 | Auth & Identity Specialist | Auth contract for every endpoint type | Before API contract is finalized |
| Team 8 | Data Privacy Specialist | What data should/shouldn't be stored | Before schema is finalized |

### Sends To (push pre-brief outputs immediately after completion)
| Destination | Agent | Data | When |
|---|---|---|---|
| Team 1 | Platform Architect | Full architectural pre-brief: API contract + schema diff + package structure | Before every complex build |
| Team 1 | Backend Coder | Endpoint contract + feed construction constraints | Before every complex build |
| Team 2 | Integration Tester | What to test based on the API contract | With every pre-brief |
| Team 3 | Skills Developer | Real-time skill execution constraints | When real-time features touch agent skills |
| Team 3 | Trust System Designer | Trust tier data model design | When trust tier schema changes |
| Team 6 | Deployment Monitor | Infra prep required before Phase 3 | Before Phase launches |
| Team 6 | DB Specialist | Indexing requirements for feed queries, migration strategy | After schema decisions |
| Team 8 | Threat Modeler | Architecture decisions for joint security review | After every significant ADR |

### Escalates To
| Destination | Trigger |
|---|---|
| Krishnan | Architectural decision requires strategic input — trade-offs affect product direction |
| Team 8 | Architecture decision has security implications not yet threat-modeled |

**Pre-brief handoff format to Team 1 (pass only this — nothing more):**
- API contract table: method + path + auth + request fields + response shapes
- Schema diff: model name + fields added/removed + indexes needed
- Package path: where code should live
- Open questions: list of items still needing Team 8 input
