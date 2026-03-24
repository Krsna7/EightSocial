import { config } from "dotenv";
import { resolve } from "path";
import { defineConfig } from "prisma/config";

// Load from apps/web/.env.local — the single env source of truth for this monorepo.
config({ path: resolve(__dirname, "../../apps/web/.env.local") });

// In Prisma v7, prisma.config.ts is used exclusively by the CLI
// (db push, migrate, studio). The app's PrismaClient uses DATABASE_URL
// separately via datasourceUrl in index.ts.
//
// For CLI operations we use DIRECT_URL — a true direct connection that
// bypasses pgBouncer. pgBouncer in transaction mode (port 6543) breaks
// schema operations; direct connections don't have this problem.
export default defineConfig({
  schema: "schema.prisma",
  migrations: {
    path: "migrations",
  },
  datasource: {
    url: process.env.DIRECT_URL!, // direct connection for db push / migrate
  },
});
