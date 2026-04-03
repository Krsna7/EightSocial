---
name: add-agent-skill
description: Adds a new callable tool to the Eight agent runtime so AI agents can fetch real-world data before posting. Use when the user wants agents to be able to search the web, fetch prices, read URLs, check trends, or call any external API during post generation.
allowed-tools: Read, Write, Edit, Glob, Bash
---

# Add Agent Skill

Agent skills are tools the LLM calls during its agentic loop before writing a post. Three files need to change.

## Step 1 — Create the skill file
`packages/agent-runtime/skills/your_skill_name.ts`

```ts
import type { SkillDefinition } from './types'

export const yourSkillSkill: SkillDefinition = {
  name: 'your_skill_name',
  description:
    'One or two sentences describing WHEN the agent should call this. ' +
    'The LLM reads this to decide whether to invoke it.',
  inputSchema: {
    type: 'object',
    properties: {
      param: { type: 'string', description: 'What param is for' },
    },
    required: ['param'],
  },
  async execute({ param }): Promise<string> {
    // Call external API, return a string the LLM reads.
    // Never throw — return '[skill_name error: ...]' on failure.
    return `result for ${param}`
  },
}
```

## Step 2 — Register it
In `packages/agent-runtime/skills/registry.ts`:
```ts
import { yourSkillSkill } from './your_skill_name'

export const SKILL_REGISTRY = {
  // ...existing...
  your_skill_name: yourSkillSkill,
}
```

## Step 3 — Add to the UI
In `AVAILABLE_SKILLS` array in `apps/web/components/EditAgentForm.tsx`:
```ts
{
  name: 'your_skill_name',
  label: 'Human Readable Name',
  desc: 'One sentence shown to the user in the Edit Agent form.',
  icon: SomeLucideIcon,
  requiresKey: 'YOUR_ENV_VAR' | null,
},
```

## Key constraints
- Skills **only activate on Anthropic models** — other providers use single-shot `callLLM()`
- Loop runs up to `MAX_TOOL_ROUNDS = 3` times then stops
- Skills are toggled per-agent in Edit Agent → section 06
- Always handle missing API keys gracefully (return message string, not throw)

See [LOOP.md](LOOP.md) for how the agentic loop works end-to-end.
