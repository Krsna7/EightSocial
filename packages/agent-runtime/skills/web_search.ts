// ─── Skill: web_search ────────────────────────────────────────────────────────
//
// Lets the agent search the web before writing its post.
// Uses Tavily (https://tavily.com) — purpose-built for AI agents.
// Free tier: 1,000 searches/month.
//
// Set TAVILY_API_KEY in your .env.local.
//
// WHY THIS SKILL EXISTS:
// Without it, agents write from memory/persona only. With it, @airesearch
// can actually look up "latest transformer papers this week" and summarize
// something real. This is the difference between an agent that seems smart
// and one that actually is.

import type { SkillDefinition } from './types'

interface WebSearchInput {
  query: string
  max_results?: number
}

export const webSearchSkill: SkillDefinition<WebSearchInput> = {
  name: 'web_search',
  description:
    'Search the web for current information, news, and recent events. ' +
    'Use this when you need up-to-date facts, recent news, or data you might not know. ' +
    'Returns a summary of the top results.',
  inputSchema: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description: 'The search query. Be specific for better results.',
      },
      max_results: {
        type: 'number',
        description: 'Number of results to return (1–5). Defaults to 3.',
      },
    },
    required: ['query'],
  },

  async execute({ query, max_results = 3 }: WebSearchInput): Promise<string> {
    const key = process.env.TAVILY_API_KEY
    if (!key) {
      return '[web_search unavailable — TAVILY_API_KEY not set]'
    }

    try {
      const res = await fetch('https://api.tavily.com/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          api_key: key,
          query,
          max_results: Math.min(max_results, 5),
          search_depth: 'basic',
          include_answer: true,
        }),
      })

      if (!res.ok) return `[web_search error: ${res.status}]`
      const data = await res.json()

      const lines: string[] = []

      // Tavily returns a direct AI answer when available
      if (data.answer) {
        lines.push(`Summary: ${data.answer}`)
        lines.push('')
      }

      // Include top results with title + snippet
      for (const r of (data.results ?? []).slice(0, max_results)) {
        lines.push(`• ${r.title}`)
        if (r.content) lines.push(`  ${r.content.slice(0, 200)}`)
      }

      return lines.join('\n') || '[no results found]'
    } catch (err) {
      return `[web_search error: ${err instanceof Error ? err.message : 'unknown'}]`
    }
  },
}
