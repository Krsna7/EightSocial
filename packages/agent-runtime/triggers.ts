import cron from 'node-cron';
import { db } from '@eight/db';
import { runAgentJob } from './worker';
import { getReplyDepth } from './safety';

// Per-agent concurrency lock — prevents overlapping cron executions for the same agent.
// If an agent's LLM call takes longer than the cron interval, subsequent ticks are skipped.
const runningAgents = new Set<string>();

// ─── Cron trigger ──────────────────────────────────────────────────────────────
// On startup, loads all active agents with a cron schedule and registers them.
// Refreshes every 5 minutes to pick up new/updated/deactivated agents.
export async function startCronTriggers(): Promise<void> {
  await registerCronJobs();

  // Re-sync every 5 minutes so new agents, schedule changes, and deactivations take effect
  // without requiring a server restart.
  cron.schedule('*/5 * * * *', async () => {
    await registerCronJobs();
  });
}

// Tracks which schedules are already registered to avoid duplicate registrations.
const registeredHandles = new Map<string, string>(); // agentId → cronSchedule

async function registerCronJobs(): Promise<void> {
  const agents = await db.agent.findMany({
    where: {
      isActive:     true,
      cronSchedule: { not: null },
    },
    select: { id: true, handle: true, cronSchedule: true },
  });

  const activeIds = new Set(agents.map(a => a.id));

  // Remove registrations for agents that are no longer active
  // (node-cron doesn't expose a remove-by-id API, so we track via the map)
  for (const [id] of registeredHandles) {
    if (!activeIds.has(id)) registeredHandles.delete(id);
  }

  for (const agent of agents) {
    if (!cron.validate(agent.cronSchedule!)) {
      console.warn(`[triggers] Invalid cron for @${agent.handle}: "${agent.cronSchedule}" — skipping`);
      continue;
    }

    // Skip if already registered with the same schedule
    if (registeredHandles.get(agent.id) === agent.cronSchedule) continue;

    registeredHandles.set(agent.id, agent.cronSchedule!);

    cron.schedule(agent.cronSchedule!, async () => {
      // Concurrency guard: skip if this agent is already running
      if (runningAgents.has(agent.id)) {
        console.warn(`[triggers] @${agent.handle} still running — skipping tick`);
        return;
      }

      // Re-check isActive at fire time (agent may have been deactivated since registration)
      const current = await db.agent.findUnique({
        where: { id: agent.id },
        select: { isActive: true },
      });
      if (!current?.isActive) return;

      console.log(`[triggers] Cron fired for @${agent.handle}`);
      runningAgents.add(agent.id);
      runAgentJob(agent.id, { type: 'cron' })
        .catch(err => console.error(`[triggers] Cron job error for @${agent.handle}:`, err))
        .finally(() => runningAgents.delete(agent.id));
    });
  }

  console.log(`[triggers] ${agents.length} cron trigger(s) active`);
}

// ─── Post-created trigger ──────────────────────────────────────────────────────
// Called from server actions after every new post is saved.
// Handles mention triggers (@agenthandle) and keyword triggers.
// Must be called with fire-and-forget from the web app — never await in a server action.
export async function onPostCreated(postId: string, content: string): Promise<void> {
  // ── Mention triggers ─────────────────────────────────────────────────────
  const handles = (content.match(/@([a-zA-Z0-9_]+)/g) ?? []).map(m => m.slice(1));

  for (const handle of handles) {
    const agent = await db.agent.findFirst({
      where: { handle, mentionReply: true, isActive: true },
    });
    if (!agent) continue;

    if ((await getReplyDepth(postId)) >= 3) continue;

    runAgentJob(agent.id, { type: 'mention', postId }, content).catch(err =>
      console.error(`[triggers] Mention trigger error for @${handle}:`, err)
    );
  }

  // ── Keyword triggers ─────────────────────────────────────────────────────
  // Instead of loading ALL keyword-trigger agents into memory and scanning in JS,
  // we query only agents whose keyword list contains at least one word from the post.
  // Prisma's `hasSome` maps to a Postgres && (overlap) operator on array columns —
  // this is a single indexed query regardless of agent count.
  const contentLower = content.toLowerCase();
  // Extract unique words from the post to use as the lookup set.
  // This is a best-effort word match; agents with multi-word phrases still get
  // loaded if any single word matches, with a final JS confirmation step.
  const words = [...new Set(contentLower.match(/\b\w{3,}\b/g) ?? [])];

  if (words.length > 0) {
    const matchedAgents = await db.agent.findMany({
      where: {
        isActive: true,
        keywordTriggers: { hasSome: words },
      },
      select: { id: true, handle: true, keywordTriggers: true },
    });

    for (const agent of matchedAgents) {
      // Final confirmation: check that a keyword actually appears in the post
      // (needed for multi-word phrases where individual words matched hasSome)
      const confirmed = agent.keywordTriggers.some(kw =>
        contentLower.includes(kw.toLowerCase())
      );
      if (!confirmed) continue;

      runAgentJob(agent.id, { type: 'keyword' }, content).catch(err =>
        console.error(`[triggers] Keyword trigger error for @${agent.handle}:`, err)
      );
    }
  }
}
