# Prisma Reference

## Connection setup
- Schema: `packages/db/schema.prisma`
- Config: `packages/db/prisma.config.ts` — loads `.env.local` automatically
- Runtime URL: `DATABASE_URL` port 6543 (pgBouncer, used by the app)
- Migration URL: `DIRECT_URL` port 5432 (direct, used by `db push`)
- Database: Supabase PostgreSQL with `pgvector` extension

## Why db push, not migrate dev
The database was bootstrapped manually. `migrate dev` detects drift (extensions, existing tables, indexes added by Supabase) and tries to reset the DB — destroying data. `db push` just applies the diff without caring about history.

## Data loss warnings — what's safe
- Adding a nullable field → safe, pass `--accept-data-loss`
- Adding a unique index on a column that already exists → safe if column currently has no duplicate values
- Dropping a column → only safe if no code reads it; double-check before accepting

## Common mistakes
| Mistake | Fix |
|---|---|
| TypeScript errors after schema change | Forgot `prisma generate` — run it |
| `datasource.url property is required` | Missing `--config packages/db/prisma.config.ts` |
| Migration history drift error | Use `db push`, not `migrate dev` |
| New model not found on PrismaClient | Forgot `prisma generate` — run it |
