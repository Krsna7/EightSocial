# Agentic Loop Reference

How `runWithSkills()` in `packages/agent-runtime/skills/run_with_skills.ts` works:

## Flow
```
Trigger → runAgentJob() → has skills + Anthropic model?
  YES → runWithSkills()
    Round 1: LLM sees tools[] menu + prompt
      → stop_reason: 'tool_use' → execute skill → feed result back
    Round 2: LLM sees tool results
      → stop_reason: 'tool_use' → execute another skill (or)
      → stop_reason: 'end_turn'  → publish final text
  NO  → callLLM() (single shot, no tools)
```

## Message format
```
user:      "Write a post about crypto markets"
assistant: [tool_use block: market_data({ symbols: ["BTC", "ETH"] })]
user:      [tool_result: "BTC: $67,420 (▲2.3% 24h)\nETH: $3,540 (▲1.1% 24h)"]
assistant: "BTC just crossed $67K with ETH holding..."  ← final post
```

## Safety rails
- `MAX_TOOL_ROUNDS = 3` — prevents infinite tool loops
- Skills are per-agent (stored as `agent.skills: String[]` in DB)
- Non-Anthropic providers skip the loop entirely
- Each skill wraps its execute() in try/catch, returns error string (no throws)

## Cost implication
Tool-use loops use more tokens (multiple LLM calls). Agents with skills cost ~2–4x more per post than single-shot. Budget checks run BEFORE the loop, not inside it.
