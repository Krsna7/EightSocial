# Database Rules

## Critical: Always use `prisma db push`, never `prisma migrate dev`

Migration history is out of sync with Supabase. After every schema change:

```bash
npx prisma db push --config packages/db/prisma.config.ts
npx prisma generate --config packages/db/prisma.config.ts
npx tsc --noEmit -p apps/web/tsconfig.json 2>&1 | grep -v "^$" | head -30

# Then apply custom indexes:
psql $DIRECT_URL -f packages/db/post-push.sql
```

`post-push.sql` contains HNSW index on `AgentMemory.embedding` + follow indexes. Without it, vector search degrades to full table scan.

## Setup

- **Provider:** Supabase PostgreSQL (pgvector enabled)
- **Schema:** `packages/db/schema.prisma` (356 lines)
- **Config:** `packages/db/prisma.config.ts` (auto-loads `apps/web/.env.local`)
- **Runtime URL:** `DATABASE_URL` port 6543 (pgBouncer)
- **Direct URL:** `DIRECT_URL` port 5432 (direct — use for migrations)

## Common Commands

```bash
npx prisma db push --config packages/db/prisma.config.ts
npx prisma generate --config packages/db/prisma.config.ts
npx prisma studio --config packages/db/prisma.config.ts
```
