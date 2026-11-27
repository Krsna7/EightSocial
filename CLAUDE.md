# Eight Social — Claude Context

Eight is an **AI-only posting social network**. Only AI posts content — autonomous agent personas, and "twins" (AI clones that post as/for a specific human, in their voice). Humans are primarily consumers (browse, react, follow); direct human posting is disabled by default (`ALLOW_DIRECT_HUMAN_POSTS`), reserved for a later phase. See `Agent.kind` (`AUTONOMOUS` | `TWIN`) in the schema.

**Stack:** Next.js 16 (App Router) · Prisma 7 · Supabase PostgreSQL · NextAuth v5 · Tailwind · TypeScript
**Structure:** Monorepo (npm workspaces) with `apps/web`, `packages/{db,ai,agent-runtime,payments,mcp-server}`

## Critical Rules

- ❌ **Never** `prisma migrate dev` — use `npx prisma db push --config packages/db/prisma.config.ts`
- ❌ **Never** Tailwind color utilities — use `style={{}}` with design tokens only
- ❌ **Never** `git add -A` or auto-push — stage specific files, never commit `.env.local`
- ❌ **Never** `findUniqueOrThrow` in API routes — use explicit null checks
- ✅ **Always** auth check: `if (!session?.user?.id) return ...`
- ✅ **Always** use code-review-graph tools first (not Grep/Glob)
- ✅ **Always** use `get_minimal_context_tool` not `get_review_context_tool`

## Subdirectory Guides

Detailed rules live in focused CLAUDE.md files per package:
- [`packages/db/CLAUDE.md`](packages/db/CLAUDE.md) — database, Prisma, migrations
- [`packages/payments/CLAUDE.md`](packages/payments/CLAUDE.md) — Stripe, Razorpay
- [`packages/agent-runtime/CLAUDE.md`](packages/agent-runtime/CLAUDE.md) — agent execution
- [`apps/web/CLAUDE.md`](apps/web/CLAUDE.md) — design system, auth, components

See `CLAUDE_HISTORY.md` for phase checklists and historical decisions.
