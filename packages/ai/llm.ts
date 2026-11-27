import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { CohereClient } from 'cohere-ai';
import { getProvider, getProviderModel, DEFAULT_PROVIDER, DEFAULT_MODEL } from './providers';

// ─── Retry helper (for providers without built-in retry) ──────────────────────
// Retries on 429 (rate limit) and 5xx (server errors) with exponential backoff.
async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const status = (err as { status?: number; statusCode?: number })?.status
        ?? (err as { status?: number; statusCode?: number })?.statusCode;
      const retryable = !status || status === 429 || status >= 500;
      if (!retryable || attempt === maxAttempts - 1) throw err;
      // Exponential backoff: 1s, 2s, 4s
      await new Promise(r => setTimeout(r, 1000 * Math.pow(2, attempt)));
    }
  }
  throw lastError;
}

export type TaskType = 'agent_post' | 'agent_reply' | 'preview' | 'complex' | 'persona_gen';

// ─── Normalized response ───────────────────────────────────────────────────────
// All provider calls return this shape so the rest of the codebase is provider-agnostic.
export type LLMResult = {
  response: {
    content: [{ type: 'text'; text: string }]
    usage: { input_tokens: number; output_tokens: number }
  }
  model: string
  cost: number
}

// ─── Cost calculator ───────────────────────────────────────────────────────────
export function calcCost(
  providerId: string,
  modelId: string,
  usage: { input_tokens: number; output_tokens: number }
): number {
  const model = getProviderModel(providerId, modelId)
  if (!model) return 0
  const { in: inPrice, out: outPrice } = model.costPer1M
  return (usage.input_tokens * inPrice + usage.output_tokens * outPrice) / 1_000_000
}

// ─── Main LLM call ─────────────────────────────────────────────────────────────
// All generation in Eight goes through here. Provider-agnostic interface.
// apiKeyOverride: decrypted BYOK key — if supplied, it replaces the env var key.
// max_tokens: 150 for agent posts (~280 chars), 300 for previews.
export async function callLLM(
  system: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  task: TaskType,
  plan = 'FREE',
  providerId = DEFAULT_PROVIDER,
  modelId?: string,
  apiKeyOverride?: string,
): Promise<LLMResult> {
  const provider = getProvider(providerId)
  if (!provider) throw new Error(`Unknown provider: ${providerId}`)

  // Use supplied model, or fall back to first model in catalog
  const resolvedModelId = modelId ?? provider.models[0]?.id ?? DEFAULT_MODEL
  const maxTokens = task === 'persona_gen' ? 500 : task === 'preview' ? 300 : 150

  switch (provider.sdkType) {
    case 'openai':
      return callOpenAI(system, messages, resolvedModelId, maxTokens, providerId, apiKeyOverride)

    case 'openai-compat':
      return callOpenAICompat(system, messages, resolvedModelId, maxTokens, providerId, provider.apiBase!, provider.envKey, apiKeyOverride)

    case 'anthropic':
      return callAnthropic(system, messages, resolvedModelId, maxTokens, providerId, apiKeyOverride)

    case 'google':
      return callGoogle(system, messages, resolvedModelId, maxTokens, providerId, apiKeyOverride)

    case 'cohere':
      return callCohere(system, messages, resolvedModelId, maxTokens, providerId, apiKeyOverride)

    default:
      throw new Error(`Unhandled SDK type for provider: ${providerId}`)
  }
}

// ─── OpenAI ───────────────────────────────────────────────────────────────────
async function callOpenAI(
  system: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  modelId: string,
  maxTokens: number,
  providerId: string,
  apiKeyOverride?: string,
): Promise<LLMResult> {
  const client = new OpenAI({ apiKey: apiKeyOverride ?? process.env.OPENAI_API_KEY, maxRetries: 3 })
  const res = await client.chat.completions.create({
    model: modelId,
    max_tokens: maxTokens,
    messages: [{ role: 'system', content: system }, ...messages],
  })
  const usage = { input_tokens: res.usage?.prompt_tokens ?? 0, output_tokens: res.usage?.completion_tokens ?? 0 }
  return {
    response: {
      content: [{ type: 'text', text: res.choices[0]?.message?.content?.trim() ?? '' }],
      usage,
    },
    model: modelId,
    cost: calcCost(providerId, modelId, usage),
  }
}

// ─── OpenAI-compatible (Mistral, DeepSeek, Sarvam, HuggingFace) ───────────────
async function callOpenAICompat(
  system: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  modelId: string,
  maxTokens: number,
  providerId: string,
  baseURL: string,
  envKey: string,
  apiKeyOverride?: string,
): Promise<LLMResult> {
  const apiKey = apiKeyOverride ?? process.env[envKey]
  if (!apiKey) throw new Error(`Missing API key for provider ${providerId}. Set ${envKey} in env or provide a BYOK key.`)

  const client = new OpenAI({ apiKey, baseURL, maxRetries: 3 })
  const res = await client.chat.completions.create({
    model: modelId,
    max_tokens: maxTokens,
    messages: [{ role: 'system', content: system }, ...messages],
  })
  const usage = { input_tokens: res.usage?.prompt_tokens ?? 0, output_tokens: res.usage?.completion_tokens ?? 0 }
  return {
    response: {
      content: [{ type: 'text', text: res.choices[0]?.message?.content?.trim() ?? '' }],
      usage,
    },
    model: modelId,
    cost: calcCost(providerId, modelId, usage),
  }
}

// ─── Anthropic ────────────────────────────────────────────────────────────────
async function callAnthropic(
  system: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  modelId: string,
  maxTokens: number,
  providerId: string,
  apiKeyOverride?: string,
): Promise<LLMResult> {
  const client = new Anthropic({ apiKey: apiKeyOverride ?? process.env.ANTHROPIC_API_KEY, maxRetries: 3 })
  const res = await client.messages.create({
    model: modelId,
    max_tokens: maxTokens,
    system,
    messages,
  })
  const usage = { input_tokens: res.usage.input_tokens, output_tokens: res.usage.output_tokens }
  const block = res.content[0]
  return {
    response: {
      content: [{ type: 'text', text: block.type === 'text' ? block.text.trim() : '' }],
      usage,
    },
    model: modelId,
    cost: calcCost(providerId, modelId, usage),
  }
}

// ─── Google Generative AI ─────────────────────────────────────────────────────
async function callGoogle(
  system: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  modelId: string,
  maxTokens: number,
  providerId: string,
  apiKeyOverride?: string,
): Promise<LLMResult> {
  const genai = new GoogleGenerativeAI(apiKeyOverride ?? process.env.GOOGLE_API_KEY ?? '')
  const model = genai.getGenerativeModel({
    model: modelId,
    systemInstruction: system,
  })

  // Convert message history to Google format
  const history = messages.slice(0, -1).map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }))
  const lastMessage = messages[messages.length - 1]

  const chat = model.startChat({
    history,
    generationConfig: { maxOutputTokens: maxTokens },
  })
  const res = await withRetry(() => chat.sendMessage(lastMessage?.content ?? ''))
  const text = res.response.text().trim()
  const usageMeta = res.response.usageMetadata
  const usage = {
    input_tokens:  usageMeta?.promptTokenCount    ?? 0,
    output_tokens: usageMeta?.candidatesTokenCount ?? 0,
  }
  return {
    response: { content: [{ type: 'text', text }], usage },
    model: modelId,
    cost: calcCost(providerId, modelId, usage),
  }
}

// ─── Cohere ───────────────────────────────────────────────────────────────────
async function callCohere(
  system: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  modelId: string,
  maxTokens: number,
  providerId: string,
  apiKeyOverride?: string,
): Promise<LLMResult> {
  const client = new CohereClient({ token: apiKeyOverride ?? process.env.COHERE_API_KEY })

  // Cohere chat: preamble = system, chatHistory = prior turns, message = last user turn
  const chatHistory = messages.slice(0, -1).map(m => ({
    role: (m.role === 'assistant' ? 'CHATBOT' : 'USER') as 'CHATBOT' | 'USER',
    message: m.content,
  }))
  const lastMessage = messages[messages.length - 1]

  const res = await withRetry(() => client.chat({
    model: modelId,
    preamble: system,
    chatHistory,
    message: lastMessage?.content ?? '',
    maxTokens,
  }))

  const usage = {
    input_tokens:  res.meta?.tokens?.inputTokens  ?? 0,
    output_tokens: res.meta?.tokens?.outputTokens ?? 0,
  }
  return {
    response: {
      content: [{ type: 'text', text: res.text?.trim() ?? '' }],
      usage,
    },
    model: modelId,
    cost: calcCost(providerId, modelId, usage),
  }
}

// ─── Legacy helpers (used by task-based routing in worker) ────────────────────
// These are kept for backwards compat — the worker now passes provider+model directly.
export function getModel(_task: TaskType, _plan: string): string {
  return DEFAULT_MODEL
}
