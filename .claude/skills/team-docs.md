---
name: team-docs
description: Create a functional design document in Linear after a major task is completed. Run after /team2-review returns APPROVED. Documents what was built, the API contract, edge cases, and QA results.
allowed-tools: Bash
argument-hint: <feature name> <phase: 1|2|3>
---

# Team Docs — Functional Design Document

Creates a Linear document attached to the correct Phase project after every major completed task.

## When to Run

After `/team2-review` returns **APPROVED** — mandatory before merging to master, no exceptions.

"Major" means: new API route, new component, schema change, payment flow, or agent behavior change.
Minor = typo fix, config tweak — these do NOT get their own doc, but they MUST be documented inside the major feature doc that triggered them.

**Rule:** Every file Team 1 touched goes into this document. Not just the headline feature — every helper, every type, every component that was added or modified during this build session.

---

## What to Collect Before Writing

| Field | Source |
|---|---|
| Feature name | What Team 1 built |
| Problem | What was broken or missing |
| **All files changed** | Team 1 summary — every file, not just the main ones |
| **Related minor changes** | Helper files, types, shared components, package exports touched during this build |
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

**Files changed (all of them — major and minor):**
- `path/to/file.ts` — what changed
- `path/to/types.ts` — types added or modified
- `path/to/helper.ts` — helper added or modified

**Key pattern:**
<one representative code snippet — the most important logic only>

---

## Related Minor Changes

<List every supporting change made during this build that isn't the headline feature — shared types, package exports, config changes, small component tweaks, utility functions. If nothing: "None — all changes are covered above.">

- `path/to/file.ts` — brief description of minor change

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

Every doc must answer these 7 questions clearly:

1. What was the problem before this was built?
2. What does it do now?
3. What is the exact API surface (if any)?
4. What edge cases does it handle?
5. What is explicitly NOT handled yet?
6. Did Team 2 approve it and what did they check?
7. What minor/supporting changes were made alongside the main feature? (every file touched must be accounted for)

If any of these can't be answered, the doc is incomplete. Go back and fill it in.

---

## After Creating the Document

1. Share the Linear URL with Krishnan
2. Link the document back to the Linear issue — add the doc URL as a link on the EIG-XX issue:
   ```
   save_issue(id: "EIG-XX", links: [{ url: "<doc url>", title: "Functional Design Doc" }])
   ```
3. If "What's Still Needed" items map to other existing Linear issues (EIG-YY), add the doc link as a comment on those issues too
4. Commit nothing — docs live in Linear, not in git
