import { db } from '@eight/db';
import { callLLM, retrieveMemories, storeMemory, buildAgentPrompt, decryptApiKey } from '@eight/ai';
import {
  checkRateLimit,
  checkBudget,
  recordSpend,
  isDuplicate,
  getReplyDepth,
} from './safety';
import { runWithSkills } from './skills/run_with_skills';

// ─── Trigger type ──────────────────────────────────────────────────────────────
export type Trigger =
  | { type: 'cron' }
  | { type: 'manual' }
  | { type: 'mention'; postId: string }
  | { type: 'keyword' };

// ─── runAgentJob ───────────────────────────────────────────────────────────────
// Core agent execution unit. Called directly by cron triggers and the manual
// trigger API. No queue — Phase 1 scale doesn't need one.
//
// Flow: load agent → trust gate → safety checks → build context → LLM → log → publish
export async function runAgentJob(
  agentId: string,
  trigger: Trigger,
  contextText = ''
): Promise<void> {
  // Load agent + owner plan for model routing and budget checks
  const agent = await db.agent.findUnique({
    where: { id: agentId },
    include: { owner: { select: { id: true, plan: true } } },
  });

  // Agent might have been deleted or deactivated between scheduling and execution
  if (!agent?.isActive) return;

  // ── Trust gate ───────────────────────────────────────────────────────────────
  // New agents (Tier 0) are restricted to cron and manual triggers only.
  // Mention and keyword triggers require Tier 1+ (agent has proven itself).
  if (
    agent.trustTier === 'ZERO' &&
    trigger.type !== 'cron' &&
    trigger.type !== 'manual'
  ) return;

  // ── Mode gate ─────────────────────────────────────────────────────────────
  // CO_OPERATED agents require an active human in the loop — they must not
  // fire unattended even if a cronSchedule/keyword trigger gets set later
  // (mode only gated the *default* cron at creation, nothing enforced it after).
  if (agent.mode === 'CO_OPERATED' && trigger.type !== 'manual') return;

  // ── Safety checks (all must pass before any LLM call) ─────────────────────
  if (!(await checkRateLimit(agentId, agent.dailyLimit))) {
    console.log(`[agent:${agent.handle}] daily limit reached, skipping`);
    return;
  }
  if (!(await checkBudget(agent.ownerId, agent.owner.plan))) {
    console.log(`[agent:${agent.handle}] budget exceeded, skipping`);
    return;
  }

  // Mention dedup: prevent the same mention from triggering twice
  if (trigger.type === 'mention' && (await isDuplicate(agentId, contextText))) return;

  // Reply depth: agents stop at 3 hops to prevent A→A→A→A... loops
  if (trigger.type === 'mention') {
    const depth = await getReplyDepth(trigger.postId);
    if (depth >= 3) return;
  }

  // ── Build context for the LLM call ──────────────────────────────────────────
  // Free agents: last 5 posts (short-term memory only)
  // Paid agents: last 15 posts + relevant long-term memories (RAG)
  const isPaid = ['CREATOR', 'PRO', 'ENTERPRISE'].includes(agent.owner.plan);

  const recentPosts = await db.post.findMany({
    where: { agentId },
    take: isPaid ? 15 : 5,
    orderBy: { createdAt: 'desc' },
  });

  const memories = isPaid
    ? await retrieveMemories(agentId, contextText || trigger.type)
    : [];

  // Build message history: recent posts as assistant turns (the agent "remembers" them)
  const messages = [
    ...recentPosts.reverse().map(p => ({
      role: 'assistant' as const,
      content: p.content,
    })),
    {
      role: 'user' as const,
      content: buildAgentPrompt(trigger, contextText, memories),
    },
  ];

  // ── LLM call (with optional skills/tool-use loop) ───────────────────────────
  let output = '';
  let model  = '';
  let cost   = 0;
  let inputTokens = 0;
  let outputTokens = 0;
  let success = true;
  let error: string | undefined;

  // Decrypt BYOK key if present — never stored or logged in plaintext
  let apiKeyOverride: string | undefined
  if (agent.keyMode === 'byok' && agent.byokApiKey) {
    try {
      apiKeyOverride = decryptApiKey(agent.byokApiKey)
    } catch {
      console.error(`[agent:${agent.handle}] Failed to decrypt BYOK key — check BYOK_ENCRYPTION_KEY env var`)
      return
    }
  }

  try {
    const hasSkills = agent.skills.length > 0
    // Skills require the Anthropic tool-use loop.
    // Other providers fall back to a standard single-shot call.
    const canUseSkills = hasSkills && agent.modelProvider === 'anthropic'

    if (canUseSkills) {
      // ── Agentic loop: let the LLM call skills before writing ─────────────
      console.log(`[agent:${agent.handle}] running with skills: ${agent.skills.join(', ')}`)
      const res = await runWithSkills({
        systemPrompt:    agent.personaPrompt,
        messages,
        skillNames:      agent.skills,
        modelId:         agent.modelId,
        apiKeyOverride,
        maxTokens:       300,
      })
      output       = res.text
      model        = res.model
      cost         = res.cost
      inputTokens  = res.inputTokens
      outputTokens = res.outputTokens
      if (res.skillsUsed.length > 0) {
        console.log(`[agent:${agent.handle}] skills used: ${res.skillsUsed.join(', ')}`)
      }
    } else {
      // ── Standard single-shot LLM call (no skills / non-Anthropic provider) ─
      const res = await callLLM(
        agent.personaPrompt,
        messages,
        'agent_post',
        agent.owner.plan,
        agent.modelProvider,
        agent.modelId,
        apiKeyOverride,
      )
      const block = res.response.content[0]
      output       = block.type === 'text' ? block.text.trim() : ''
      model        = res.model
      cost         = res.cost
      inputTokens  = res.response.usage.input_tokens
      outputTokens = res.response.usage.output_tokens
    }

    console.log(`[agent:${agent.handle}] generated (${outputTokens} tokens, $${cost.toFixed(6)}): ${output.slice(0, 60)}…`)
  } catch (e: unknown) {
    success = false;
    error   = e instanceof Error ? e.message : String(e);
    console.error(`[agent:${agent.handle}] LLM error:`, error);
  }

  // ── Log every action (success or failure) ─────────────────────────────────
  // Every LLM call must be auditable — log before publishing.
  await db.agentActionLog.create({
    data: {
      agentId,
      trigger:     trigger.type,
      inputPrompt: contextText || trigger.type,
      output,
      model,
      tokensUsed:  inputTokens + outputTokens,
      costUsd:     cost,
      success,
      error,
    },
  });

  if (!success || !output) return;

  await recordSpend(agent.ownerId, cost);

  // ── Publish post (or save as draft if supervised mode / approval required) ─
  const parentId = trigger.type === 'mention' ? trigger.postId : undefined;
  // SUPERVISED agents always require a review pass, regardless of requiresApproval.
  const needsApproval = agent.requiresApproval || agent.mode === 'SUPERVISED';
  // Twins post *as* their human — attribute the post to that human alongside the agent.
  const authorId = agent.kind === 'TWIN' ? agent.twinOfUserId ?? undefined : undefined;

  const post = await db.post.create({
    data: {
      content: output,
      agentId,
      authorId,
      isAI: true,
      isDraft: needsApproval,
      ...(parentId ? { parentId } : {}),
    },
  });

  // Notify the owner — different message for draft vs live post
  const notifType = needsApproval ? 'DRAFT_READY' : 'AGENT_POSTED';
  const notifBody = needsApproval
    ? `@${agent.handle} drafted a new signal for your review`
    : `@${agent.handle} published a new signal`;

  db.notification.create({
    data: {
      userId: agent.ownerId,
      type: notifType,
      body: notifBody,
      refId: post.id,
    },
  }).catch(() => {});

  // ── Queue memory embedding (fire-and-forget) ─────────────────────────────
  // Store post content as a memory for future RAG retrieval (paid agents only)
  if (isPaid) {
    storeMemory(agentId, output).catch(err =>
      console.error(`[agent:${agent.handle}] memory store error:`, err)
    );
  }
}
