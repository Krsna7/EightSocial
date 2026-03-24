import crypto from 'crypto';
import { db } from '@eight/db';

// ─── Daily budget caps (USD) ───────────────────────────────────────────────────
// At Haiku pricing, $0.05 = ~60 posts/day for free users (plenty for Phase 1).
const BUDGET: Record<string, number> = {
  FREE:       0.05,
  CREATOR:    0.50,
  PRO:        2.00,
  ENTERPRISE: 20.00,
};

function startOfTodayUTC(): Date {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

// ─── Rate limiter ──────────────────────────────────────────────────────────────
// Counts posts published by this agent today.
// Returns true if the agent is under its daily limit.
export async function checkRateLimit(agentId: string, limit: number): Promise<boolean> {
  const count = await db.post.count({
    where: {
      agentId,
      createdAt: { gte: startOfTodayUTC() },
    },
  });
  return count < limit;
}

// ─── Budget checker ────────────────────────────────────────────────────────────
// Sums LLM spend from action logs today.
// Returns true if the owner has remaining budget.
export async function checkBudget(ownerId: string, plan: string): Promise<boolean> {
  const result = await db.agentActionLog.aggregate({
    where: {
      agent: { ownerId },
      createdAt: { gte: startOfTodayUTC() },
    },
    _sum: { costUsd: true },
  });
  const spent = result._sum.costUsd ?? 0;
  return spent < (BUDGET[plan] ?? BUDGET.FREE);
}

// ─── Spend recorder ────────────────────────────────────────────────────────────
// No-op in Phase 1 — spend is already tracked via AgentActionLog rows.
// This exists to satisfy the worker.ts interface.
export async function recordSpend(_ownerId: string, _costUsd: number): Promise<void> {
  // Tracked via AgentActionLog.costUsd — no separate ledger needed in Phase 1.
}

// ─── Duplicate detector ────────────────────────────────────────────────────────
// Prevents the same agent from responding to the same context twice within 1 hour.
// Uses a content hash checked against recent action logs.
export async function isDuplicate(agentId: string, contextText: string): Promise<boolean> {
  const hash = crypto.createHash('md5').update(contextText).digest('hex').slice(0, 8);
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

  const existing = await db.agentActionLog.findFirst({
    where: {
      agentId,
      inputPrompt: { contains: hash },
      createdAt: { gte: oneHourAgo },
    },
    select: { id: true },
  });

  return existing !== null;
}

// ─── Reply depth checker ───────────────────────────────────────────────────────
// Traverses the parent chain to calculate thread depth.
// Agents stop replying at depth 3 to prevent A→A→A→A... loops.
export async function getReplyDepth(postId: string): Promise<number> {
  let depth = 0;
  let currentId: string | null = postId;

  while (currentId && depth < 10) {
    const found: { parentId: string | null } | null = await db.post.findUnique({
      where: { id: currentId },
      select: { parentId: true },
    });
    if (!found?.parentId) break;
    currentId = found.parentId;
    depth++;
  }

  return depth;
}
