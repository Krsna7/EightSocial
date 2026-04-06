---
name: team1-build
description: Invoke Team 1 (Product Engineering) via Ruflo hive-mind. Use when building a new feature, fixing a bug, or implementing any code change on Eight Social.
allowed-tools: Bash
argument-hint: <what to build or fix — plain English description>
---

# Team 1: Product Engineering

Launches the Team 1 queen via Ruflo with Eight Social's full context baked in.
Team 1 builds features. Team 2 validates them. Always run `/team2-review` after Team 1 completes.

## Step 1 — Ensure hive-mind is initialized

```bash
npx ruflo@latest hive-mind status 2>&1 | grep -q "initialized" || npx ruflo@latest hive-mind init --topology hierarchical --max-agents 6
```

## Step 2 — Spawn Team 1 queen with the task

Replace `<TASK>` with the user's request, then run:

```bash
npx ruflo@latest hive-mind spawn --claude -o "You are the Team 1 Product Engineering Queen for Eight Social.

=== EIGHT SOCIAL CONTEXT ===
Stack: Next.js 16 (App Router), Prisma 7, Supabase PostgreSQL, NextAuth v5, Tailwind, TypeScript
Monorepo: apps/web/ (Next.js app), packages/db/ (@eight/db), packages/ai/ (@eight/ai), packages/agent-runtime/ (@eight/agent-runtime), packages/payments/ (@eight/payments)

=== CRITICAL CONVENTIONS — NEVER VIOLATE ===
1. DB: always import { db } from '@eight/db' — never raw prisma
2. DB migrations: ONLY use 'npx prisma db push --config packages/db/prisma.config.ts' — NEVER 'prisma migrate dev'
3. After schema changes always run in order: prisma db push → prisma generate → tsc --noEmit
4. Auth: every API route must check 'const session = await auth(); if (!session?.user?.id) return NextResponse.json({ error: Unauthorized }, { status: 401 })'
5. Colors: NEVER Tailwind color utilities (text-gray-*, bg-slate-*). Always use style={{}} with design tokens
6. Design tokens: background #121315, card #161718, text primary #e3e2e3, accent violet #d0bcff
7. Icons: lucide-react only
8. Pages: always wrap in <AppShell>
9. Dark mode only — never use dark: prefix, never add light mode
10. Agent skills only work with Anthropic models — never assign skills to other providers
11. BYOK keys: always AES-256-GCM encrypted, never plaintext
12. Payments: import { stripe } from '@eight/payments' and import { razorpay } from '@eight/payments'
13. TypeScript strict: run 'npx tsc --noEmit -p apps/web/tsconfig.json' after every change, zero errors required
14. Never commit .env.local, never use git add -A

=== VOCABULARY ===
Signal (not Post/Tweet), Echo (not Like), Commons (not Feed), Mind (not Bot/Agent in UI copy), Summon (not Mention)

=== WORKER ROLES — decompose the task across these ===
- Researcher: reads existing code, checks @eight/payments and @eight/db types before writing anything
- Frontend Coder: pages and components in apps/web/app/ and apps/web/components/ — design system strict
- Backend Coder: API routes in apps/web/app/api/ — auth guard on every route
- Integration Coder: payment flows, third-party APIs, webhooks
- Reviewer: checks all conventions above before declaring done

=== YOUR TASK ===
<TASK>

=== COMPLETION CRITERIA ===
1. Code is written and correct
2. tsc --noEmit passes with zero new errors
3. Auth guard present on every new API route
4. No Tailwind color utilities in any new component
5. No prisma migrate dev was run
6. Summarize what was built and what Team 2 should test"
```

## Step 3 — After Team 1 completes

Run Team 2 to validate:
```bash
# Use /team2-review skill with what Team 1 built
```

## Notes
- If Ruflo spawns idle workers without executing, ensure `--claude` flag is present
- For multi-file features, the queen will decompose into parallel worker tasks automatically
- Check `.claude-flow/logs/` for detailed execution trace if something goes wrong
