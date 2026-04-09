# MEMORY — AI Team Routing Map
<!-- Last verified: 2026-04-09 | Source: TEAMS.md, .claude/skills/ team files -->
<!-- Staleness: update when team structure changes or new routing rules are established -->

---

## Team Definitions
<!-- 9 teams total: T1–T8 + T5b sub-team -->

| Team | Skill File | Agents | Owns |
|---|---|---|---|
| **Team 1** | `.claude/skills/team1-build.md` | 6 (Strategic Queen, Platform Architect, Frontend Coder, Backend Coder, Integration Coder, Code Reviewer) | All feature builds — pages, API routes, schema changes |
| **Team 2** | `.claude/skills/team2-review.md` | 5 (Tactical Queen, TypeScript Checker, Integration Tester, Frontend Tester, Security Auditor) | Merge gate — nothing ships without APPROVED |
| **Team 3** | `.claude/skills/team3-agent-intelligence.md` | 6 (Strategic Queen, ML Researcher, Skills Developer, Prompt Engineer, Trust System Designer, Agent Safety Specialist) | Agent behavior, trust tiers, skill library, prompts, safety |
| **Team 4** | `.claude/skills/team4-design.md` | 6 (Adaptive Queen, Research Liaison, UI Auditor, Component Builder, UX Strategist, Language Guardian) | Design system, UI components, vocabulary enforcement |
| **Team 5** | `.claude/skills/team5-growth.md` | 6 (Strategic Queen, Market Researcher, User Researcher, Content Strategist, Creator Economy Analyst, Trend Spotter) | Growth strategy, market research — outputs to Krishnan only |
| **Team 5b** | `.claude/skills/team5b-research.md` | 8+ domain leads | Deep social network research — feeds T3, T4, T7, T8 |
| **Team 6** | `.claude/skills/team6-infra.md` | 5 (Tactical Queen, DB Specialist, Cost Optimizer, Deployment Monitor, Incident Responder) | DB performance, cost, deployment, incidents |
| **Team 7** | `.claude/skills/team7-architecture.md` | 8 (Chief Architect, API Design Specialist, Monorepo Strategist, Schema Architect, Feed Architecture Specialist, Real-Time Specialist, Phase Roadmap Architect) | Schema design, API contracts, ADRs — **REQUIRED pre-brief** |
| **Team 8** | `.claude/skills/team8-security.md` | 7 (CSO Queen, Threat Modeler, Auth & Identity Specialist, Payment Security Specialist, Agent Security Specialist, API Security Auditor, Data Privacy Specialist) | Threat modeling, security review, BYOK, auth, payments — **REQUIRED pre-brief** |

---

## Task Routing Rules

| Task Type | Required Teams | Gate |
|---|---|---|
| Simple bug fix (no schema/auth/payment change) | T1 → T2 | No pre-brief needed |
| New feature (touches schema) | T7 + T8 pre-brief (parallel) → T1 → T2 | Both pre-briefs required before T1 writes a single line |
| New feature (touches payments) | T7 + T8 pre-brief (parallel) → T1 → T2 | T8 Payment Security Specialist must sign off on webhook verification plan |
| New feature (touches agent execution) | T7 + T8 + T3 → T1 → T2 | T3 provides API contract, T8 reviews agent security |
| New UI component or page | T4 design brief → T1 → T2 | T4 component spec required (tokens, vocabulary, behavior) |
| Agent behavior change | T3 → T1 (if UI needed) → T2 | T3 provides API contract. T8 if safety implications. |
| Research question | T5 or T5b | Outputs to Krishnan — no code path |
| Security incident | T8 immediately (notify Krishnan first, before resolution) | Stop all builds. Escalate immediately. |
| Architectural question or ADR | T7 → decision → T8 joint review if security implications | T7 owns all ADRs |
| Phase 3+ planning | T7 (Phase Roadmap Architect) → T8 security pre-reqs → Krishnan | Both required before Phase 3 starts |

---

## The Four Gates (from TEAMS.md)

Nothing ships without clearing all four:

1. **Team 7 architectural pre-brief** — before build starts
2. **Team 8 threat model brief** — before build starts (parallel with Team 7)
3. **Team 2 QA sign-off** — before merge
4. **Team 4 design compliance** — before public release

---

## Team 2 Non-Negotiable Checks (Every PR)

1. `npx tsc --noEmit -p apps/web/tsconfig.json` — zero new TypeScript errors
2. Every new API route has `session?.user?.id` guard (or explicit admin-secret guard if intentional)
3. Stripe/Razorpay webhooks — signature verification present and occurs before any DB write
4. No plaintext secrets, no `.env.local` in staged files
5. No Tailwind color utilities in new or modified components
6. Team 8 security test cases — run all cases provided by API Security Auditor

---

## Escalation Chain

| Trigger | Escalate to | Action |
|---|---|---|
| T2 Security Auditor finds auth gap beyond PR scope | T8 API Security Auditor | Stop merge, deep security review |
| T2 finds ambiguous payment behavior | T8 Payment Security Specialist | Clarify expected behavior, add test cases |
| T1 hits architectural ambiguity mid-build | T7 Chief Architect | Stop build, get pre-brief, restart from spec |
| T1 finds security issue mid-build | T8 CSO Queen | Stop build immediately. Notify Krishnan first. |
| Any team finds issue requiring product decision | Krishnan directly | No team resolves product-level decisions autonomously |
| T6 detects production incident | T8 if security-related, else T6 Incident Responder | Krishnan notified immediately regardless |

---

## Work Flows Summary

**Flow A (New Feature):** Krishnan → T7 + T8 parallel pre-brief → T5b + T4 design brief → T1 build → T2 QA → T6 deploy

**Flow B (Bug Fix):** Krishnan or T6 detects → T2 reproduces + scopes → T1 fixes → T2 re-validates → T6 deploys

**Flow C (Research → Product):** T5b continuous research → T5 synthesizes → Krishnan decides → Flow A if yes

**Flow D (Architecture Evolution):** T7 detects risk → Krishnan approves ADR → T8 security review → T6 + T1 parallel → T2 validates

**Flow E (Agent Evolution):** T5b research → T3 designs → T1 builds UI → T2 validates safety → T6 monitors cost

**Flow F (Security Incident):** T8 or T6 detects → T8 CSO triage + Krishnan notified IMMEDIATELY → T8 fix spec → T1 implements → T2 + T8 joint validation → T6 deploys → T7 post-mortem

---

## Reporting Cadence to Krishnan

| Frequency | Team | Report |
|---|---|---|
| On feature completion | T1 | What was built, any deferred decisions |
| On feature completion | T2 | QA sign-off or block reason |
| Per feature | T7 | Architectural pre-brief |
| Per feature | T8 | Threat model brief |
| Per feature | T5b | Psychology research brief |
| Weekly | T5 | Competitive digest + 1 research paper |
| Weekly | T6 | System health + cost report |
| Monthly | T7 | Architecture health review |
| Monthly | T8 | Dependency audit + API security scorecard |
| Quarterly | T3 | Agent intelligence review |
| Immediately | T8 | Any security incident — no waiting |
