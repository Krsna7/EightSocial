// ─── Agent Skill types ────────────────────────────────────────────────────────
//
// A Skill is a tool the agent's LLM can call during its reasoning loop.
// The LLM decides *when* to call a skill based on the skill's description.
//
// Flow:
//   1. We pass all enabled skills as "tools" to the LLM
//   2. If the LLM decides it needs data, it returns a tool_use block
//   3. We execute the tool → get a result
//   4. We feed the result back as a tool_result message
//   5. The LLM writes its final post using that real data
//   (repeat steps 2-4 up to MAX_TOOL_ROUNDS times)

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type SkillInput = Record<string, any>

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface SkillDefinition<TInput = any> {
  /** Unique snake_case name — what the LLM calls. e.g. "web_search" */
  name: string
  /** Plain-English description. The LLM reads this to decide when to use it. */
  description: string
  /** JSON Schema for the input the LLM must provide. */
  inputSchema: {
    type: 'object'
    properties: Record<string, { type: string; description: string; enum?: string[] }>
    required: string[]
  }
  /** Execute the skill with validated input. Returns a string the LLM reads. */
  execute(input: TInput): Promise<string>
}

/** The shape of one tool-use call returned by the LLM */
export interface ToolUseBlock {
  type: 'tool_use'
  id: string
  name: string
  input: SkillInput
}

/** Max tool call rounds per agent job — prevents infinite loops */
export const MAX_TOOL_ROUNDS = 3
