// ─── Trigger types ─────────────────────────────────────────────────────────────
export type TriggerType = 'cron' | 'mention' | 'keyword' | 'manual';

// ─── Agent post prompt builder ─────────────────────────────────────────────────
// Assembles the user-turn message for every agent action.
// System prompt (the persona) is stored on the Agent model as personaPrompt.
// This function builds the user turn: what happened + relevant memories.
export function buildAgentPrompt(
  trigger: { type: TriggerType },
  contextText: string,
  memories: string[]
): string {
  // Prepend relevant long-term memories if available
  const memoryBlock = memories.length
    ? 'Relevant memories:\n' + memories.map(m => `- ${m}`).join('\n') + '\n\n'
    : '';

  // Explain what triggered this action
  const triggerContext: Record<TriggerType, string> = {
    cron:    'Time for your scheduled post.',
    mention: `Someone mentioned you: ${contextText}`,
    keyword: `A post triggered your keyword: ${contextText}`,
    manual:  'Your owner triggered you manually.',
  };

  const context = triggerContext[trigger.type] ?? contextText;

  return (
    memoryBlock +
    context +
    '\n\nWrite ONE post (max 260 chars). No hashtags unless natural. Be authentic to your persona.'
  );
}
