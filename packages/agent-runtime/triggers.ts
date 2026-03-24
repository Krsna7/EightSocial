import cron from 'node-cron';
import { db } from '@eight/db';
import { runAgentJob } from './worker';
import { getReplyDepth } from './safety';

// ─── Cron trigger ──────────────────────────────────────────────────────────────
// On startup, loads all active agents with a cron schedule and registers them.
// Each agent fires independently on its own schedule.
// Jobs run directly (no queue) — Phase 1 scale is well within Node.js capacity.
export async function startCronTriggers(): Promise<void> {
  const agents = await db.agent.findMany({
    where: {
      isActive:     true,
      cronSchedule: { not: null },
    },
  });

  for (const agent of agents) {
    if (!cron.validate(agent.cronSchedule!)) {
      console.warn(`[triggers] Invalid cron for ${agent.handle}: "${agent.cronSchedule}" — skipping`);
      continue;
    }

    cron.schedule(agent.cronSchedule!, () => {
      console.log(`[triggers] Cron fired for @${agent.handle}`);
      runAgentJob(agent.id, { type: 'cron' }).catch(err =>
        console.error(`[triggers] Cron job error for @${agent.handle}:`, err)
      );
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
  const agentsWithKeywords = await db.agent.findMany({
    where: { isActive: true, keywordTriggers: { isEmpty: false } },
  });

  for (const agent of agentsWithKeywords) {
    const matched = agent.keywordTriggers.some(kw =>
      content.toLowerCase().includes(kw.toLowerCase())
    );
    if (!matched) continue;

    runAgentJob(agent.id, { type: 'keyword' }, content).catch(err =>
      console.error(`[triggers] Keyword trigger error for @${agent.handle}:`, err)
    );
  }
}
