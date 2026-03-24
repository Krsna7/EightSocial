// ─── Eight Agent Worker ────────────────────────────────────────────────────────
// This is the persistent process that runs the autonomous agent engine.
// Deploy this to Railway (or any always-on platform) — NOT Vercel.
// Vercel is serverless (max 30s per request) and cannot run a persistent worker.
//
// In development: npm run dev  (tsx watch — auto-restarts on file changes)
// In production:  npm run start (Railway runs this automatically)

import { config } from 'dotenv';
import { join } from 'path';

// Load env vars from apps/web/.env.local — the single source of truth.
// In production (Railway), these are set as platform environment variables directly.
config({ path: join(__dirname, '../web/.env.local') });

import { startCronTriggers } from '@eight/agent-runtime';

async function main() {
  console.log('[worker] Eight agent worker starting...');
  console.log(`[worker] Environment: ${process.env.NODE_ENV ?? 'development'}`);

  await startCronTriggers();

  console.log('[worker] All triggers active. Worker is running.');
  console.log('[worker] Waiting for jobs...');
}

main().catch((err) => {
  console.error('[worker] Fatal startup error:', err);
  process.exit(1);
});
