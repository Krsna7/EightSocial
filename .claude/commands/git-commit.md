---
name: git-commit
description: Full git workflow for Eight Social. Handles feature branches, daily commits, WIP commits, and merging back to master. Use when the user wants to commit, start a session, end a session, or push code.
allowed-tools: Bash
argument-hint: [optional: what you're working on today]
---

# Git Commit & Branch Workflow

Eight Social uses **feature branches per session**. Every push — even a WIP — registers as a green square on the activity graph.

---

## Determine the Situation First

Run:
```bash
git status
git branch --show-current
```

Then pick the right flow below.

---

## Flow 1: Starting a New Session (New Feature or Bug)

Create a branch named after what you're building today:

```bash
# Features
git checkout -b feat/stripe-template-fix
git checkout -b feat/dashboard-plan-card
git checkout -b feat/creator-earnings-view
git checkout -b feat/trust-tier-promotion
git checkout -b feat/clonebutton-india-flow

# Bug fixes
git checkout -b fix/clonebutton-stripe-param
git checkout -b fix/razorpay-webhook-verify

# Research / experiments (may not be merged)
git checkout -b research/eigentrust-integration
git checkout -b research/feed-algorithm-design

# Docs and strategy
git checkout -b docs/teams-structure
git checkout -b docs/design-philosophy
```

**Branch naming rules:**
- Use `feat/` for new features
- Use `fix/` for bug fixes
- Use `docs/` for documentation-only changes
- Use `research/` for experiments — only merge if they become real
- Lowercase, hyphens only, no spaces

---

## Flow 2: Ending a Session (Commit & Push Progress)

Run this at the end of every work session — even if the feature isn't done.

### Step 1 — See what changed
```bash
git status
git diff --stat
```

### Step 2 — Stage specific files (never `git add -A` or `git add .`)
```bash
# Stage only files you actually touched
git add apps/web/app/dashboard/page.tsx
git add apps/web/components/PlanStatusCard.tsx
git add packages/db/schema.prisma
```

**Never stage:**
- `apps/web/.env.local` — real credentials
- `apps/web/.next/` — build output
- `apps/web/tsconfig.tsbuildinfo` — build artifact
- `node_modules/`
- `*.docx`, `*.pages` — binary spec files

### Step 3 — Commit

**If the feature is complete:**
```bash
git commit -m "$(cat <<'EOF'
feat: dashboard plan status card with renewal date

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>
EOF
)"
```

**If it's a work-in-progress (end of session, not done yet):**
```bash
git commit -m "$(cat <<'EOF'
wip: dashboard plan card — layout done, renewal date query pending

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>
EOF
)"
```

### Step 4 — Push the branch
```bash
# Push the feature branch (this registers on the activity graph)
git push origin feat/your-branch-name
```

---

## Flow 3: Continuing Yesterday's Branch

```bash
# Check what branches exist
git branch -a

# Switch back to your in-progress branch
git checkout feat/dashboard-plan-card

# Continue working, then commit and push as in Flow 2
```

---

## Flow 4: Feature Complete — Merge to Master

Only merge when the feature works end-to-end.

```bash
# Make sure you're on the feature branch and everything is committed
git status   # should be clean

# Switch to master and merge
git checkout master
git merge feat/dashboard-plan-card

# Push master
git push origin master

# Clean up the feature branch
git branch -d feat/dashboard-plan-card
git push origin --delete feat/dashboard-plan-card
```

---

## Flow 5: Hotfix (Bug Found on Master)

For urgent fixes that can't wait for a feature branch cycle:

```bash
git checkout master
git checkout -b fix/urgent-bug-description

# fix it, then:
git add <files>
git commit -m "$(cat <<'EOF'
fix: urgent bug description

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>
EOF
)"
git push origin fix/urgent-bug-description

git checkout master
git merge fix/urgent-bug-description
git push origin master

git branch -d fix/urgent-bug-description
git push origin --delete fix/urgent-bug-description
```

---

## Commit Message Format

```
<type>: <short description of what changed>

[optional body — what and why, not how]

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>
```

**Types:**
| Type | When to use |
|---|---|
| `feat` | New feature or capability |
| `fix` | Bug fix |
| `wip` | End-of-session progress commit, feature not done |
| `refactor` | Code restructure, no behavior change |
| `docs` | CLAUDE.md, TEAMS.md, DESIGN_PHILOSOPHY.md, README |
| `chore` | Config, deps, tooling |
| `schema` | Prisma schema changes |

**Good examples:**
```
feat: Stripe checkout handles template param alongside plan param
fix: CloneButton routes IST timezone users to Razorpay for paid templates
wip: creator earnings view — query done, chart component pending
schema: add AgentTemplate and TemplatePurchase models
docs: add Team 8 Security and cross-team agent network to TEAMS.md
```

---

## The Non-Negotiable Daily Rule

> **Push something every day. Even a `wip:` commit on a feature branch counts as a green square.**

The daily habit:
1. Morning → `git checkout -b feat/what-im-building-today`
2. Evening → stage, commit (`wip:` or real), push branch

That's it. The graph fills itself.

---

## Eight Social — Files to Always Be Careful With

| File | Rule |
|---|---|
| `apps/web/.env.local` | Never commit — real API keys |
| `packages/db/schema.prisma` | After every schema change run `prisma db push` + `prisma generate` + `tsc --noEmit` before committing |
| `package-lock.json` | Commit when deps change, skip otherwise |
| `apps/web/tsconfig.tsbuildinfo` | Never commit — build artifact |
| `*.docx`, `*.pages` | Never commit — binary files |
