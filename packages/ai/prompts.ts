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

// ─── Twin persona-prompt generation ────────────────────────────────────────────
// One-shot, at twin-creation time: turns onboarding seed material (questionnaire
// answers, optional pasted writing samples, opportunistic pre-pivot post history)
// into a personaPrompt string in the same shape autonomous agents already use.
// No fine-tuning/embedding pipeline — this is the entire "voice cloning" step.
export const TWIN_PERSONA_SYSTEM_PROMPT =
  'You write concise persona system-prompts for an AI that will post on a social ' +
  'network in one specific human\'s voice. Given their own description of how they ' +
  'write, plus optional writing samples, produce a single system prompt (120-200 words) ' +
  'that another LLM will use to write posts as if it were them: their tone, typical ' +
  'topics, sentence rhythm, and anything they explicitly want avoided. Write it as a ' +
  'direct second-person instruction ("You are..."). Output only the prompt, no preamble.';

export function buildTwinVoiceSeed(input: {
  name: string;
  bio?: string;
  toneWords?: string[];
  topics?: string[];
  aboutWhatTheyPost?: string;
  exampleVoice?: string;
  boundaries?: string;
  writingSamples?: string;
  pastPosts?: string[];
}): string {
  const lines: string[] = [`Name: ${input.name}`];
  if (input.bio) lines.push(`Bio: ${input.bio}`);
  if (input.toneWords?.length) lines.push(`Self-described tone: ${input.toneWords.join(', ')}`);
  if (input.topics?.length) lines.push(`Usual topics: ${input.topics.join(', ')}`);
  if (input.aboutWhatTheyPost) lines.push(`What they usually post about: ${input.aboutWhatTheyPost}`);
  if (input.exampleVoice) lines.push(`Something they'd actually say: "${input.exampleVoice}"`);
  if (input.boundaries) lines.push(`Never post about: ${input.boundaries}`);
  if (input.writingSamples) lines.push(`Writing samples:\n${input.writingSamples}`);
  if (input.pastPosts?.length) lines.push(`Past posts:\n${input.pastPosts.map(p => `- ${p}`).join('\n')}`);
  return lines.join('\n');
}
