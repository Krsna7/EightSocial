// ─── Agentic Loop with Skills ─────────────────────────────────────────────────
//
// This is the core of what the "Introduction to Agent Skills" course teaches.
//
// Instead of:
//   prompt → LLM → text
//
// We run:
//   prompt → LLM (with tools available)
//         → if LLM calls a tool: execute it, feed result back, repeat
//         → when LLM is done: return final text
//
// This is called an "agentic loop" or "tool-use loop".
// The LLM is the "brain" that decides WHEN to use a skill.
// We are the "hands" that actually execute it.
//
// Max rounds = 3 to prevent infinite loops (a safety rail).

import Anthropic from '@anthropic-ai/sdk'
import { getSkills, toAnthropicTool } from './registry'
import type { SkillInput } from './types'
import { MAX_TOOL_ROUNDS } from './types'
import { calcCost } from '@eight/ai'

interface RunWithSkillsOptions {
  systemPrompt: string
  messages: Array<{ role: 'user' | 'assistant'; content: string }>
  skillNames: string[]         // which skills this agent has enabled
  modelId: string
  apiKeyOverride?: string      // BYOK key
  maxTokens?: number
}

interface RunWithSkillsResult {
  text: string
  model: string
  cost: number
  inputTokens: number
  outputTokens: number
  skillsUsed: string[]         // which skills were actually called
}

export async function runWithSkills(opts: RunWithSkillsOptions): Promise<RunWithSkillsResult> {
  const {
    systemPrompt,
    messages,
    skillNames,
    modelId,
    apiKeyOverride,
    maxTokens = 300,
  } = opts

  const skills = getSkills(skillNames)
  const client = new Anthropic({ apiKey: apiKeyOverride ?? process.env.ANTHROPIC_API_KEY, maxRetries: 3 })

  // Convert our message format to Anthropic's format
  // Anthropic expects alternating user/assistant, starting with user
  type AnthropicMessage = Parameters<typeof client.messages.create>[0]['messages'][number]
  let anthropicMessages: AnthropicMessage[] = messages.map(m => ({
    role: m.role,
    content: m.content,
  }))

  let totalInputTokens = 0
  let totalOutputTokens = 0
  let finalText = ''
  const skillsUsed: string[] = []

  // ── Agentic loop ─────────────────────────────────────────────────────────────
  for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
    const tools = skills.map(toAnthropicTool)

    const res = await client.messages.create({
      model: modelId,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: anthropicMessages,
      // Only pass tools if the agent has skills enabled
      ...(tools.length > 0 ? { tools } : {}),
    })

    totalInputTokens  += res.usage.input_tokens
    totalOutputTokens += res.usage.output_tokens

    // ── Check why the model stopped ──────────────────────────────────────────
    if (res.stop_reason === 'end_turn') {
      // LLM is done — extract the final text
      for (const block of res.content) {
        if (block.type === 'text') {
          finalText = block.text.trim()
        }
      }
      break
    }

    if (res.stop_reason === 'tool_use') {
      // LLM wants to call one or more tools
      // First, add the assistant's response (with tool_use blocks) to message history
      anthropicMessages.push({ role: 'assistant', content: res.content })

      // Execute each tool call and collect results
      const toolResults: Array<{
        type: 'tool_result'
        tool_use_id: string
        content: string
      }> = []

      for (const block of res.content) {
        if (block.type !== 'tool_use') continue

        const skill = skills.find(s => s.name === block.name)
        if (!skill) {
          toolResults.push({
            type: 'tool_result',
            tool_use_id: block.id,
            content: `[skill "${block.name}" not found]`,
          })
          continue
        }

        console.log(`[skills] agent calling ${block.name} with:`, block.input)

        let result: string
        try {
          result = await skill.execute(block.input as SkillInput)
          skillsUsed.push(block.name)
        } catch (err) {
          result = `[${block.name} error: ${err instanceof Error ? err.message : 'unknown'}]`
        }

        console.log(`[skills] ${block.name} returned:`, result.slice(0, 100))

        toolResults.push({
          type: 'tool_result',
          tool_use_id: block.id,
          content: result,
        })
      }

      // Feed tool results back to the LLM as a user message
      anthropicMessages.push({
        role: 'user',
        content: toolResults,
      })

      // Continue the loop — the LLM will now read these results and decide
      // whether to call another tool or write its final post
      continue
    }

    // Any other stop reason (max_tokens, etc.) — use what we have
    for (const block of res.content) {
      if (block.type === 'text') finalText = block.text.trim()
    }
    break
  }

  const cost = calcCost('anthropic', modelId, {
    input_tokens: totalInputTokens,
    output_tokens: totalOutputTokens,
  })

  return {
    text: finalText,
    model: modelId,
    cost,
    inputTokens: totalInputTokens,
    outputTokens: totalOutputTokens,
    skillsUsed,
  }
}
