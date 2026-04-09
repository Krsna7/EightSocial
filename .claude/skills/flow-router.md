---
name: flow-router
description: Task intake and routing for Eight Social. Run this FIRST for any new task — it classifies complexity, enforces mandatory gates, and routes to the correct teams in the correct order. Prevents unnecessary cross-team invocation and enforces the 4-gate rule.
allowed-tools: Bash
argument-hint: "<describe the task in plain English>"
---

# Flow Router — Task Intake & Routing

**Run this before any team skill.** It classifies your task and tells you exactly which skills to invoke, in which order, passing only what each downstream team needs.

---

## Complexity Classification

### SIMPLE — Single team, no gates required

A task is SIMPLE if ALL of the following are true:
- Confined to one team's domain (no schema change + no new API + no payment touch + no agent skill change)
- No new API route (adding or modifying)
- No Prisma schema change
- No auth, payment, or agent execution path touched
- No new UI component (token compliance fix on existing component is OK)

| Simple Task Type | Invoke |
|---|---|
| Bug in existing UI (token violation, wrong icon) | `/team4-design "<what to fix>"` |
| Agent prompt quality tweak (no skill/trust change) | `/team3-agent-intelligence "<prompt issue>"` |
| Research question for one domain | `/team5b-research <domain> "<question>"` |
| Infra health check or cost review | `/team6-infra "weekly health check"` |
| Competitive research digest | `/team5-growth "<research question>"` |
| Bug fix with no schema/auth/payment change | `/team1-build "<bug>" ` then `/team2-review "<bug>"` |
| TypeScript or lint error fix | `/team2-review "<what broke>"` then `/team1-build "<fix>"` |

**Token rule:** Simple tasks invoke ONE team. Never pre-emptively run T7 or T8 for simple tasks.

---

### COMPLEX — Multi-team, gates required

A task is COMPLEX if ANY of the following are true:
- Adds or modifies an API route
- Changes the Prisma schema
- Touches auth, payment, or agent execution paths
- Adds a new UI component or page (not fixing an existing one)
- Adds or modifies an agent skill or trust tier logic
- Is a Phase 3 feature
- Requires cross-package changes

**All COMPLEX tasks must clear gates in this order before Team 1 starts:**

```
Gate 1 (parallel): /team7-architecture + /team8-security
Gate 2 (after Gate 1, if UI): /team4-design
Gate 3: /team1-build (receives outputs from Gate 1 + Gate 2)
Gate 4: /team2-review
Gate 5: /team6-infra (post-deploy monitoring)
```

---

## Flow Selection

### Flow A — New Feature

```
Task: new feature (any complexity level above SIMPLE)

Step 1 (parallel — BOTH required before proceeding):
  /team7-architecture "<feature description>"
  /team8-security "<feature description>"

Step 2 (parallel — after Step 1 outputs are in):
  /team5b-research <relevant domain> "<psychology question for this feature>"  ← if UX-facing
  /team4-design "<feature>" [pass: T7 technical constraints + T8 abuse patterns]  ← if UI exists

Step 3:
  /team1-build "<feature>" [pass: T7 pre-brief + T8 threat model + T4 design brief]

Step 4:
  /team2-review "<feature>" [pass: T8 security test cases + T4 design compliance checklist]

Step 5 (post-merge):
  /team6-infra "post-deploy: <feature>" [pass: T1 deployment notes]

Context to pass between steps:
  T7 → T1: API contract, schema diff, package structure
  T8 → T1: auth requirements, payment security requirements, agent security requirements
  T8 → T2: security test cases (do NOT re-derive — use T8's list directly)
  T4 → T1: component spec, token list, copy strings
  T4 → T2: design compliance checklist
  T1 → T6: deployment notes, new env vars needed
  T6 → T7: cost impact, query performance data (async — next T7 session)
```

### Flow B — Bug Report

```
Task: bug fix

Step 1: /team2-review "<bug description>"
  T2 classifies:
    - Architectural root cause? → /team7-architecture "<architectural issue>"
    - Security root cause? → /team8-security "<security issue>"  [+ notify Krishnan if HIGH]
    - Code bug only? → proceed to Step 2 directly

Step 2: /team1-build "<bug fix>" [pass: T2 reproduction + root cause]

Step 3: /team2-review "<bug fix re-validation>"

Step 4: /team6-infra "hotfix deploy: <bug>" [pass: T1 fix summary]
```

### Flow C — Research → Product Decision

```
Task: research-driven product question

Step 1: /team5b-research <domain 1-7> "<research question>"
Step 2: /team5-growth "<synthesize findings + product recommendation>"
Step 3: → Krishnan decision
  YES → Flow A from top
  NO / NOT NOW → Linear comment on relevant EIG issue
```

### Flow D — Architecture Evolution

```
Task: scaling or architecture concern

Step 1: /team7-architecture "<what will break at scale + current Team 6 data>"
  [pass: Team 6 DB performance data + cost data if available]
Step 2: → Krishnan reviews ADR
Step 3: /team8-security "<ADR security review>"
Step 4 (parallel): /team6-infra "<infra changes>" + /team1-build "<code changes>"
Step 5: /team2-review "<regression validation>"
```

### Flow E — Agent / Mind Evolution

```
Task: evolve agent behavior, trust tier, skills, or prompts

Step 1 (parallel):
  /team3-agent-intelligence "<what to improve>"
  /team7-architecture "<execution architecture constraints>"  ← only if skill/trust tier changes
  /team8-security "<agent security requirements>"  ← only if skill/trust tier changes

Step 2 (if UI surface needed):
  /team1-build "<agent UI change>" [pass: T3 API contract + T7 brief + T8 requirements]

Step 3: /team2-review "<agent change>" [pass: T3 safety test cases + T8 agent security cases]

Step 4: /team6-infra "cost monitoring: <new behavior>"
  [pass: T3 cost impact estimate]
```

### Flow F — Security Incident

```
IMMEDIATE: notify Krishnan before any other step.

Step 1: /team8-security "INCIDENT: <what was detected>"
  T8 CSO Queen: triage → containment → root cause → fix spec
  [parallel: Krishnan notified]

Step 2: /team1-build "security fix: <T8 fix spec>"

Step 3: /team2-review + /team8-security "joint validation: <fix>"

Step 4: /team6-infra "deploy security fix"

Step 5: /team7-architecture "post-mortem: <structural prevention>"
```

---

## Token Efficiency Rules

1. **Never invoke T7 or T8 for SIMPLE tasks** — they are gates, not assistants
2. **Pass outputs as structured summaries** — do not pass full conversation transcripts between teams
3. **T2 receives T8 security test cases as a list** — do not re-derive them
4. **T4 design brief for T1 = component spec + tokens + copy strings only** — not the full T4 reasoning
5. **T6 feeds T7 as data points** — not as new architectural proposals (T7 interprets, T6 reports)
6. **Team 5b findings route to exactly one or two connected agents** — never broadcast to all teams
7. **Escalations carry only the issue description + evidence** — not the full team session

---

## What Context to Pass (Minimum Viable Handoff)

| From | To | Pass exactly |
|---|---|---|
| T7 | T1 | API contract table + schema diff + package path |
| T8 | T1 | Auth requirements list + payment security checklist + agent security list |
| T8 | T2 | Security test cases list (numbered) |
| T4 | T1 | Component name + token list + interaction spec + copy strings |
| T4 | T2 | Design compliance checklist (checkboxes) |
| T3 | T1 | New skill API contract + trust tier data model (if changed) |
| T3 | T6 | Estimated cost per execution for new skill |
| T6 | T7 | Query latency metrics + API cost breakdown |
| T5b | T4 | Research finding + 1 design implication |
| T5b | T3 | Research finding + 1 agent behavior implication |
| T2 → T8 | T8 | Issue description + route path + evidence (grep output) |

---

## Routing Decision Tree

```
New task arrives
│
├── Is it purely research? → Flow C (/team5b then /team5-growth)
│
├── Is it a security incident? → Flow F (notify Krishnan first, then /team8-security)
│
├── Is it a bug?
│     ├── Root cause known + no schema/auth/payment → /team1-build + /team2-review
│     └── Root cause unknown → Flow B (/team2-review first)
│
├── Is it an agent/Mind behavior change?
│     ├── Prompt only (no skill/trust change) → /team3-agent-intelligence (SIMPLE)
│     └── Skill or trust tier change → Flow E
│
├── Is it a UI fix (token/icon/copy violation)?
│     └── /team4-design (SIMPLE)
│
└── Is it a new feature?
      └── Flow A (T7 + T8 gates first, always)
```
