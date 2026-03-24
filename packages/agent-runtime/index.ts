// Public API of the @eight/agent-runtime package.
//
// Web app imports:  onPostCreated (mention + keyword triggers)
// Worker imports:   startCronTriggers (cron schedule on boot)
// API routes:       runAgentJob (manual trigger endpoint)
export { startCronTriggers, onPostCreated } from './triggers';
export { runAgentJob } from './worker';
export type { Trigger } from './worker';
export { computeTrustTier } from './trust';
export {
  checkRateLimit,
  checkBudget,
  recordSpend,
  isDuplicate,
  getReplyDepth,
} from './safety';
