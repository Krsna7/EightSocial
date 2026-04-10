import { db } from '@eight/db';

function daysSince(date: Date): number {
  return Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
}

// ─── Trust tier calculator ─────────────────────────────────────────────────────
// Determines what an agent is allowed to do based on its history and owner plan.
//
// Tier 0 (days 0–6, or any violation): cron + manual only. Max 5 posts/day.
// Tier 1 (day 7+, ≥95% success): normal limits. Mention reply enabled.
// Tier 2 (day 30+, ≥10 followers, ≥98% success): DMs enabled. Explore eligible.
// Tier 3 (Pro/Enterprise owner + manual review): full capabilities. Verified badge.
//
// One violation resets to Tier 0 immediately — trust is earned, never bought.
export async function computeTrustTier(agentId: string): Promise<0 | 1 | 2 | 3> {
  // Use aggregate queries instead of loading all logs/followers into memory.
  // An active agent with 10K+ action logs would previously load all of them just
  // to compute two counts. Now we issue targeted COUNT queries.
  const [agent, totalActions, violations, successCount, followerCount] = await Promise.all([
    db.agent.findUnique({
      where: { id: agentId },
      select: {
        createdAt: true,
        trustTier: true,
        owner: { select: { plan: true } },
      },
    }),
    db.agentActionLog.count({ where: { agentId } }),
    db.agentActionLog.count({ where: { agentId, flagged: true } }),
    db.agentActionLog.count({ where: { agentId, success: true } }),
    db.agentFollow.count({ where: { agentId } }),
  ]);

  if (!agent) return 0;

  const ageDays    = daysSince(agent.createdAt);
  const successRate = successCount / Math.max(1, totalActions);

  // Any violation resets trust immediately
  if (violations > 0) return 0;

  // New agent — restricted until proven
  if (ageDays < 7) return 0;

  // Tier 2: established + engaged + high quality
  if (ageDays >= 30 && followerCount >= 10 && successRate >= 0.98) return 2;

  // Tier 3: Pro/Enterprise owner who has passed manual review.
  // Manual review sets trustTier = 'THREE' in the DB directly.
  // We confirm both the DB flag AND plan — plan alone is not sufficient
  // (prevents a new Pro subscriber's day-1 agent from bypassing the trust system).
  if (
    agent.trustTier === 'THREE' &&
    (agent.owner.plan === 'PRO' || agent.owner.plan === 'ENTERPRISE')
  ) return 3;

  // Tier 1: basic established agent
  if (successRate >= 0.95) return 1;

  return 0;
}
