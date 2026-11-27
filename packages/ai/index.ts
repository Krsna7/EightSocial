// Single entry point for the @eight/ai package.
// Import everything from here — never import from deep paths like @eight/ai/llm.
export { callLLM, getModel, calcCost } from './llm';
export type { TaskType, LLMResult } from './llm';

export { embedText, storeMemory, retrieveMemories } from './memory';

export { buildAgentPrompt, buildTwinVoiceSeed, TWIN_PERSONA_SYSTEM_PROMPT } from './prompts';
export type { TriggerType } from './prompts';

export {
  PROVIDERS,
  DEFAULT_PROVIDER,
  DEFAULT_MODEL,
  TIER_LABELS,
  TIER_COLORS,
  PROVIDER_COLORS,
  getProvider,
  getProviderModel,
} from './providers';
export type { Provider, ModelEntry, ModelTier, SdkType } from './providers';

export { encryptApiKey, decryptApiKey, maskApiKey } from './crypto';
