---
name: team2-review
description: Invoke Team 2 (QA & Stability) — 5 specialized agents via Ruflo swarm. Run after Team 1 completes. Hard merge gate — nothing goes to master without Team 2 approval.
allowed-tools: Bash
argument-hint: <what Team 1 just built — feature name or files changed>
---

# Team 2: QA & Stability

**5-agent swarm:** Tactical Queen → Integration Tester → Frontend Tester → Security Auditor → TypeScript Checker

Team 2 is the merge gate. If any agent returns FAIL, the branch does not merge until fixed.

---

## Step 1 — Initialize the 5-agent QA swarm

```bash
npx ruflo@latest swarm start \
  -o "QA review: <WHAT_TEAM1_BUILT>" \
  -s testing \
  --strategy specialized \
  --agents 5
```

## Step 2 — Spawn the queen to drive all 5 agents in parallel

```bash
npx ruflo@latest hive-mind spawn --claude -o "You are the Tactical Queen coordinating Team 2 (QA & Stability) for Eight Social.

Team 1 just completed: <WHAT_TEAM1_BUILT>

=== TEAM STRUCTURE — run all 5 agents, report each individually ===

1. TYPESCRIPT CHECKER (runs first, blocks everything if it fails)
   Command: npx tsc --noEmit -p apps/web/tsconfig.json 2>&1 | grep -v '^$' | head -30
   PASS: zero errors
   FAIL: any TypeScript error → list all errors, mark BLOCKED

2. INTEGRATION TESTER (runs parallel with Frontend Tester)
   Test all new/modified API routes:
   - Does every route have: const session = await auth(); if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
   - Stripe webhooks: is stripe.webhooks.constructEvent() called before any DB write?
   - Razorpay webhooks: is validateWebhookSignature() called before any DB write?
   - Do Stripe/Razorpay routes return proper errors for missing/invalid params?
   - Are DB queries using Prisma (never raw SQL)?
   - Grep: grep -r 'prisma migrate dev' . --include='*.sh' --include='*.ts' 2>/dev/null

3. FRONTEND TESTER (runs parallel with Integration Tester)
   Check all new/modified components and pages:
   - No Tailwind color utilities: grep -r 'text-gray\|text-slate\|text-zinc\|bg-gray\|bg-slate\|bg-zinc\|text-red\|text-green\|text-blue\|bg-red\|bg-green\|bg-blue\|dark:' apps/web/components/ apps/web/app/ --include='*.tsx' 2>/dev/null
   - All pages wrapped in <AppShell>
   - Icons: grep -r 'heroicons\|react-icons\|fontawesome\|@radix-ui/react-icons' apps/web --include='*.tsx' --include='*.ts' 2>/dev/null (should be zero)
   - No console.log in component files
   - Colors use style={{}} with correct tokens: #121315, #161718, #1b1c1d, #1f2021, #e3e2e3, #d0bcff

4. SECURITY AUDITOR (runs after Integration Tester)
   Audit all new/modified API routes:
   - Input validation: are user-supplied values validated before DB write?
   - No internal errors exposed: grep -r 'error.stack\|error.message' apps/web/app/api --include='*.ts' 2>/dev/null
   - No secrets in source: grep -r 'ANTHROPIC_API_KEY\|STRIPE_SECRET\|RAZORPAY_KEY_SECRET\|DATABASE_URL\|NEXTAUTH_SECRET' apps/web/app/ apps/web/components/ packages/ --include='*.ts' --include='*.tsx' 2>/dev/null | grep -v '.env'
   - BYOK keys: any agent key handling must use AES-256-GCM — grep for plaintext key storage
   - Rate limiting: agent execution routes must have rate limit check present
   - Admin routes: grep for any route that lacks auth guard using 'x-admin' or 'admin' in path

5. TACTICAL QUEEN (synthesizes all 4 agent reports)
   Collect results from all 4 agents above.
   Produce the final MERGE VERDICT.

=== EIGHT SOCIAL CONVENTIONS TO VERIFY ===
- DB import: import { db } from '@eight/db' (never raw prisma client)
- Auth import: import { auth } from '@/auth'
- Payment imports: import { stripe } from '@eight/payments' or import { razorpay } from '@eight/payments'
- Never commit .env.local — grep staged files for .env.local presence


=== FINAL REPORT FORMAT (required) ===

TEAM 2 QA REPORT
Feature: <what was reviewed>
Date: <today>

AGENT RESULTS:
TypeScript Checker:   [PASS/FAIL] — <details>
Integration Tester:   [PASS/FAIL] — <details>
Frontend Tester:      [PASS/FAIL] — <details>
Security Auditor:     [PASS/FAIL] — <details>

MERGE VERDICT: [APPROVED / BLOCKED]

If BLOCKED:
- List each failure with the exact file and line
- State exactly what Team 1 must fix
- Re-review required after fixes"
```

## Step 3 — After Team 2 verdict

**If APPROVED:**

Step 3a — Close the Linear issue:
```
Update the EIG-XX issue:
- state: Done
- Add a comment: "Team 2 approved. Merged to master. [link to /team-docs document]"
```

Step 3b — Document (mandatory for major features, no exceptions):
```bash
# Run /team-docs before merging
# Pass: the major feature name + EIG-XX + all related minor changes Team 1 touched
```

Step 3c — Merge to master:
```bash
git checkout master
git merge feat/<branch-name>
git push origin master
git branch -d feat/<branch-name>
git push origin --delete feat/<branch-name>
```

**If BLOCKED:**
- Fix all listed issues (re-run `/team1-build` on the specific failures)
- Re-run `/team2-review` before merging

---

## Agent Role Summary

| Agent | What They Check | Blocks Merge If |
|---|---|---|
| TypeScript Checker | tsc --noEmit zero errors | Any TS error |
| Integration Tester | Auth guards, webhooks, DB safety | Missing auth, no webhook sig verify |
| Frontend Tester | Design tokens, no Tailwind colors, icons | Any color utility, wrong icon lib |
| Security Auditor | Secrets, input validation, rate limits | Exposed secrets, missing validation |
| Tactical Queen | Synthesizes all reports, issues verdict | Any agent FAIL |

## Hard Rules
- TypeScript errors = automatic BLOCKED, no exceptions
- Missing auth guard on any API route = automatic BLOCKED
- Stripe/Razorpay webhook without signature verification = automatic BLOCKED
- Any Tailwind color utility in a new component = BLOCKED

---

## Connection Map

### Receives From
| Source | Agent | Data | When |
|---|---|---|---|
| Team 1 | Strategic Queen | Branch name, files changed, summary of what was built | Every review |
| Team 8 | CSO Queen | Security test cases list (numbered) | Every review — use this list, do not re-derive |
| Team 4 | Adaptive Queen | Design compliance checklist | Every review with UI changes |
| Team 3 | Agent Safety Specialist | Agent execution safety test cases | When agent execution paths were touched |

### Sends To
| Destination | Agent | Data | When |
|---|---|---|---|
| Team 1 | Strategic Queen | Bug report: file + line + what must be fixed | If BLOCKED |
| Krishnan | Direct | Risk flag: severity + blast radius | If HIGH severity issue found |

### Escalates To (explicit triggers — not ad hoc)
| Destination | Trigger | What to Pass |
|---|---|---|
| Team 8: API Security Auditor | Auth gap, missing input validation, or exposed error stack beyond PR-level — root cause unclear | Route path + grep evidence + what was expected vs. found |
| Team 8: Payment Security Specialist | Payment edge case that is ambiguous — not clearly a bug, possibly a security flaw | Payment route + scenario + what T2 observed |
| Team 7 | Bug root cause appears architectural (not a code mistake — a structural problem) | Reproduction steps + hypothesis |

**Escalation rule:** Escalate only when the issue exceeds T2's scope. A missing `session?.user?.id` is a T1 fix, not a T8 escalation. An auth bypass that still passes with a valid session token is a T8 escalation.
