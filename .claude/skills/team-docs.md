---
name: team-docs
description: Create a functional design document in Linear after a major task is completed. Run after /team2-review returns APPROVED. Documents what was built, the API contract, edge cases, and QA results.
allowed-tools: Bash
argument-hint: <feature name> <phase: 1|2|3>
---

# Team Docs — Functional Design Document

Creates a Linear document attached to the correct Phase project after every major completed task.

## When to Run

After `/team2-review` returns **APPROVED** for any major feature or bug fix.
"Major" means: new API route, new component, schema change, payment flow, or agent behavior change.
Minor = typo fix, config tweak — skip docs for those.

---

## What to Collect Before Writing

| Field | Source |
|---|---|
| Feature name | What Team 1 built |
| Problem | What was broken or missing |
| Files changed | Team 1 summary |
| API contract | New/modified routes — method, params, responses |
| DB changes | Any schema changes (prisma db push) |
| Edge cases | What Team 1 handled, what's still TODO |
| Team 2 QA results | The 5-agent report from team2-review |
| Phase | 1, 2, or 3 |
| Related Linear issues | EIG-XX if known |

---

## Linear Project Mapping

| Phase | Linear Project Name |
|---|---|
| 1 | Phase 1 — Foundation |
| 2 | Phase 2 — Marketplace + Payments + Skills |
| 3 | Phase 3 — Scale & Polish |

---

## Document Template

Use this structure for every document. Never skip a section — write "None" or "N/A" if not applicable.

```markdown
# <Feature Name>

## Summary

<1-2 sentences: what was built and why>

**Status:** Complete — Team 2 approved, merged to master
**Date:** <today>
**Branch:** <feat/fix branch name>
**Built by:** Team 1 (Ruflo swarm) + validated by Team 2

---

## Problem

<What was broken, missing, or needed. Why this mattered.>

---

## Solution

<How it was solved — what the feature does, not line-by-line code.>

---

## API Contract

**Route:** `METHOD /api/path`

| Param | Type | Description |
|---|---|---|
| param | type | description |

| Condition | Response |
|---|---|
| condition | response |

---

## DB Changes

<Models/fields added or modified. If none: "No schema changes.">

---

## Implementation

**Files changed:**
- `path/to/file.ts` — what changed

**Key pattern:**
<one representative code snippet — the most important logic only>

---

## Edge Cases Handled

- <edge case 1>
- <edge case 2>

---

## What's Still Needed

- <follow-up task — if nothing: "None — feature complete.">

---

## Related Issues

- EIG-XX: <issue title>

---

## Team 2 QA Report

| Check | Result |
|---|---|
| TypeScript | PASS/FAIL |
| Auth guard | PASS/FAIL/N/A |
| Payment security | PASS/FAIL/N/A |
| Design system | PASS/FAIL/N/A |
| Env safety | PASS |
| DB safety | PASS |
| Agent safety | PASS/N/A |
| Security audit | PASS/FAIL |

**Verdict: APPROVED**
```

---

## Naming Convention

| Type | Title Format | Example |
|---|---|---|
| New feature | `<Feature> — <Sub-feature>` | `Agent Skills — Web Search Integration` |
| Bug fix | `Fix: <What Was Fixed>` | `Fix: CloneButton India Razorpay Routing` |
| Schema change | `Schema: <What Changed>` | `Schema: AgentTemplate + TemplatePurchase` |
| API change | `API: <Route>` | `API: Stripe Checkout Template Flow` |

---

## Document Quality Bar

Every doc must answer these 6 questions clearly:

1. What was the problem before this was built?
2. What does it do now?
3. What is the exact API surface (if any)?
4. What edge cases does it handle?
5. What is explicitly NOT handled yet?
6. Did Team 2 approve it and what did they check?

If any of these can't be answered, the doc is incomplete. Go back and fill it in.

---

## After Creating the Document

1. Share the Linear URL with Krishnan
2. If "What's Still Needed" items map to existing Linear issues (EIG-XX), add the doc link as a comment on those issues
3. Commit nothing — docs live in Linear, not in git
