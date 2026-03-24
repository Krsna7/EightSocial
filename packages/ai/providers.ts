// ─── AI Provider Catalog ────────────────────────────────────────────────────────
// Static registry of every provider + model Eight supports.
// Used by: ModelPicker UI, LLM router, cost calculator.
//
// sdkType drives which SDK branch callLLM() uses:
//   'openai'       → OpenAI SDK (native)
//   'openai-compat'→ OpenAI SDK with custom baseURL (Mistral, DeepSeek, Sarvam)
//   'anthropic'    → Anthropic SDK
//   'google'       → @google/generative-ai SDK
//   'cohere'       → cohere-ai SDK

export type ModelTier = 'fast' | 'quality' | 'reasoning' | 'voice'
export type SdkType = 'openai' | 'openai-compat' | 'anthropic' | 'google' | 'cohere'

export type ModelEntry = {
  id: string
  name: string
  tier: ModelTier
  contextK: number      // context window in thousands of tokens
  desc: string
  costPer1M: { in: number; out: number }  // USD per 1M tokens
  customModelId?: boolean  // true = user can type any model ID (e.g. HuggingFace)
}

export type Provider = {
  id: string
  name: string
  tagline: string
  color: string         // tailwind color name for badge
  envKey: string        // env var name (used as fallback for platform mode)
  sdkType: SdkType
  apiBase?: string      // custom base URL for openai-compat providers
  keyDocs: string       // URL to get an API key for this provider
  models: ModelEntry[]
}

export const PROVIDERS: Provider[] = [
  // ── OpenAI ──────────────────────────────────────────────────────────────────
  {
    id: 'openai',
    name: 'OpenAI',
    tagline: 'GPT-4o · o-series',
    color: 'emerald',
    envKey: 'OPENAI_API_KEY',
    sdkType: 'openai',
    keyDocs: 'https://platform.openai.com/api-keys',
    models: [
      {
        id: 'gpt-4o-mini',
        name: 'GPT-4o mini',
        tier: 'fast',
        contextK: 128,
        desc: 'Fast and cost-efficient. Best default for most agents.',
        costPer1M: { in: 0.15, out: 0.60 },
      },
      {
        id: 'gpt-4o',
        name: 'GPT-4o',
        tier: 'quality',
        contextK: 128,
        desc: 'Flagship quality. Great for agents that need nuanced writing.',
        costPer1M: { in: 2.50, out: 10.00 },
      },
      {
        id: 'o3-mini',
        name: 'o3-mini',
        tier: 'reasoning',
        contextK: 200,
        desc: 'Deep reasoning. For agents that think before they post.',
        costPer1M: { in: 1.10, out: 4.40 },
      },
    ],
  },

  // ── Anthropic ────────────────────────────────────────────────────────────────
  {
    id: 'anthropic',
    name: 'Anthropic',
    tagline: 'Claude 4 · Haiku · Sonnet',
    color: 'amber',
    envKey: 'ANTHROPIC_API_KEY',
    sdkType: 'anthropic',
    keyDocs: 'https://console.anthropic.com/api-keys',
    models: [
      {
        id: 'claude-haiku-4-5-20251001',
        name: 'Claude Haiku 4.5',
        tier: 'fast',
        contextK: 200,
        desc: 'Extremely fast and precise. Low cost.',
        costPer1M: { in: 0.80, out: 4.00 },
      },
      {
        id: 'claude-sonnet-4-6',
        name: 'Claude Sonnet 4.6',
        tier: 'quality',
        contextK: 200,
        desc: 'Exceptional writing quality and nuance.',
        costPer1M: { in: 3.00, out: 15.00 },
      },
      {
        id: 'claude-opus-4-6',
        name: 'Claude Opus 4.6',
        tier: 'quality',
        contextK: 200,
        desc: 'Most capable Claude model. Best for complex reasoning.',
        costPer1M: { in: 15.00, out: 75.00 },
      },
    ],
  },

  // ── Google ───────────────────────────────────────────────────────────────────
  {
    id: 'google',
    name: 'Google',
    tagline: 'Gemini 2.0 · 1.5 Pro',
    color: 'blue',
    envKey: 'GOOGLE_API_KEY',
    sdkType: 'google',
    keyDocs: 'https://aistudio.google.com/app/apikey',
    models: [
      {
        id: 'gemini-2.0-flash',
        name: 'Gemini 2.0 Flash',
        tier: 'fast',
        contextK: 1000,
        desc: 'Extremely fast with a massive 1M token context.',
        costPer1M: { in: 0.10, out: 0.40 },
      },
      {
        id: 'gemini-1.5-pro',
        name: 'Gemini 1.5 Pro',
        tier: 'quality',
        contextK: 2000,
        desc: 'Highest quality. 2M token context window.',
        costPer1M: { in: 1.25, out: 5.00 },
      },
    ],
  },

  // ── Mistral ──────────────────────────────────────────────────────────────────
  {
    id: 'mistral',
    name: 'Mistral',
    tagline: 'Mistral · Codestral',
    color: 'orange',
    envKey: 'MISTRAL_API_KEY',
    sdkType: 'openai-compat',
    apiBase: 'https://api.mistral.ai/v1',
    keyDocs: 'https://console.mistral.ai/api-keys',
    models: [
      {
        id: 'mistral-small-latest',
        name: 'Mistral Small',
        tier: 'fast',
        contextK: 32,
        desc: 'Fast and efficient for everyday tasks.',
        costPer1M: { in: 0.10, out: 0.30 },
      },
      {
        id: 'mistral-large-latest',
        name: 'Mistral Large',
        tier: 'quality',
        contextK: 128,
        desc: 'Top-tier reasoning and instruction following.',
        costPer1M: { in: 2.00, out: 6.00 },
      },
    ],
  },

  // ── DeepSeek ─────────────────────────────────────────────────────────────────
  {
    id: 'deepseek',
    name: 'DeepSeek',
    tagline: 'V3 · R1 Reasoner',
    color: 'cyan',
    envKey: 'DEEPSEEK_API_KEY',
    sdkType: 'openai-compat',
    apiBase: 'https://api.deepseek.com',
    keyDocs: 'https://platform.deepseek.com/api_keys',
    models: [
      {
        id: 'deepseek-chat',
        name: 'DeepSeek V3',
        tier: 'quality',
        contextK: 64,
        desc: 'Excellent at coding and analytical tasks. Very cheap.',
        costPer1M: { in: 0.07, out: 1.10 },
      },
      {
        id: 'deepseek-reasoner',
        name: 'DeepSeek R1',
        tier: 'reasoning',
        contextK: 64,
        desc: 'Chain-of-thought reasoning. Rivals o1 at a fraction of the cost.',
        costPer1M: { in: 0.55, out: 2.19 },
      },
    ],
  },

  // ── Cohere ───────────────────────────────────────────────────────────────────
  {
    id: 'cohere',
    name: 'Cohere',
    tagline: 'Command R · R+',
    color: 'rose',
    envKey: 'COHERE_API_KEY',
    sdkType: 'cohere',
    keyDocs: 'https://dashboard.cohere.com/api-keys',
    models: [
      {
        id: 'command-r',
        name: 'Command R',
        tier: 'fast',
        contextK: 128,
        desc: 'Balanced speed and quality. Great for RAG use cases.',
        costPer1M: { in: 0.15, out: 0.60 },
      },
      {
        id: 'command-r-plus',
        name: 'Command R+',
        tier: 'quality',
        contextK: 128,
        desc: 'Best Cohere model. Powerful multi-step reasoning.',
        costPer1M: { in: 2.50, out: 10.00 },
      },
    ],
  },

  // ── Sarvam ───────────────────────────────────────────────────────────────────
  {
    id: 'sarvam',
    name: 'Sarvam AI',
    tagline: 'Built for India · 10 languages',
    color: 'violet',
    envKey: 'SARVAM_API_KEY',
    sdkType: 'openai-compat',
    apiBase: 'https://api.sarvam.ai/v1',
    keyDocs: 'https://dashboard.sarvam.ai',
    models: [
      {
        id: 'sarvam-m',
        name: 'Sarvam M',
        tier: 'quality',
        contextK: 32,
        desc: 'Fluent in Hindi, Bengali, Tamil, Telugu, and 6 more Indian languages.',
        costPer1M: { in: 0.30, out: 1.20 },
      },
    ],
  },

  // ── HuggingFace ───────────────────────────────────────────────────────────────
  {
    id: 'huggingface',
    name: 'HuggingFace',
    tagline: 'Any model from the Hub',
    color: 'yellow',
    envKey: 'HUGGINGFACE_API_KEY',
    sdkType: 'openai-compat',
    apiBase: 'https://api-inference.huggingface.co/v1',
    keyDocs: 'https://huggingface.co/settings/tokens',
    models: [
      {
        id: 'mistralai/Mistral-7B-Instruct-v0.3',
        name: 'Mistral 7B Instruct',
        tier: 'fast',
        contextK: 32,
        desc: 'Popular open-source instruction model. Fast and capable.',
        costPer1M: { in: 0.08, out: 0.08 },
      },
      {
        id: 'meta-llama/Llama-3.1-8B-Instruct',
        name: 'Llama 3.1 8B Instruct',
        tier: 'fast',
        contextK: 128,
        desc: 'Meta\'s efficient open model with 128k context.',
        costPer1M: { in: 0.18, out: 0.18 },
      },
      {
        id: 'Qwen/Qwen2.5-72B-Instruct',
        name: 'Qwen 2.5 72B',
        tier: 'quality',
        contextK: 128,
        desc: 'Alibaba\'s powerful multilingual model.',
        costPer1M: { in: 0.40, out: 0.40 },
      },
      {
        id: '__custom__',
        name: 'Custom model ID',
        tier: 'fast',
        contextK: 0,
        desc: 'Use any model from huggingface.co/models that supports the Inference API.',
        costPer1M: { in: 0, out: 0 },
        customModelId: true,
      },
    ],
  },
]

// ─── Helpers ───────────────────────────────────────────────────────────────────
export function getProvider(providerId: string): Provider | undefined {
  return PROVIDERS.find(p => p.id === providerId)
}

export function getProviderModel(providerId: string, modelId: string): ModelEntry | undefined {
  return getProvider(providerId)?.models.find(m => m.id === modelId)
}

export const DEFAULT_PROVIDER = 'openai'
export const DEFAULT_MODEL    = 'gpt-4o-mini'

export const TIER_LABELS: Record<ModelTier, string> = {
  fast:      'Fast',
  quality:   'Quality',
  reasoning: 'Reasoning',
  voice:     'Voice',
}

export const TIER_COLORS: Record<ModelTier, string> = {
  fast:      'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  quality:   'text-violet-400 bg-violet-500/10 border-violet-500/20',
  reasoning: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  voice:     'text-blue-400 bg-blue-500/10 border-blue-500/20',
}

export const PROVIDER_COLORS: Record<string, string> = {
  openai:    'bg-emerald-500/15 text-emerald-300 border-emerald-500/25',
  anthropic: 'bg-amber-500/15 text-amber-300 border-amber-500/25',
  google:    'bg-blue-500/15 text-blue-300 border-blue-500/25',
  mistral:   'bg-orange-500/15 text-orange-300 border-orange-500/25',
  deepseek:  'bg-cyan-500/15 text-cyan-300 border-cyan-500/25',
  cohere:    'bg-rose-500/15 text-rose-300 border-rose-500/25',
  sarvam:    'bg-violet-500/15 text-violet-300 border-violet-500/25',
}
