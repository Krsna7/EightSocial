---
name: prisma-change
description: Runs the correct push → generate → type-check sequence after any edit to packages/db/schema.prisma. Use when adding fields, models, enums, or relations to the Prisma schema, or when the user asks to update the database schema.
allowed-tools: Bash
---

# Prisma Schema Change

After every schema edit, run these three commands in order — no exceptions:

## 1. Push to database
```bash
npx prisma db push --config packages/db/prisma.config.ts
```
If warned about data loss on a nullable/optional field: `--accept-data-loss` is safe.

## 2. Regenerate the client
```bash
npx prisma generate --config packages/db/prisma.config.ts
```

## 3. Type-check
```bash
npx tsc --noEmit -p apps/web/tsconfig.json 2>&1 | grep -v "^$" | head -30
```

## Critical rules
- **Never use `prisma migrate dev`** — migration history is out of sync with Supabase. Always `db push`.
- **Never hardcode DATABASE_URL** — `prisma.config.ts` loads it from `apps/web/.env.local` automatically.
- **Always run generate after push** — skipping it causes TypeScript errors on new models/fields.

See [REFERENCE.md](REFERENCE.md) for DB connection details and common mistakes.
