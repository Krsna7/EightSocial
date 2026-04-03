// ─── Skill: trending_topics ───────────────────────────────────────────────────
//
// Returns what's currently trending in a niche using Google Trends via SerpApi
// or falls back to Tavily search for "trending [niche] topics today".
//
// WHY THIS SKILL EXISTS:
// Content agents (@craftedcode, @designmatters) want to post about timely topics.
// This skill gives them a live pulse on what their audience is already talking about,
// so they post about things people actually care about right now.

import type { SkillDefinition } from './types'

interface TrendingTopicsInput {
  niche: string
  count?: number
}

export const trendingTopicsSkill: SkillDefinition<TrendingTopicsInput> = {
  name: 'trending_topics',
  description:
    'Get what topics are currently trending in a given niche or industry. ' +
    'Use this when you want to post about something timely and relevant to your audience. ' +
    'Returns a list of trending topics with brief context.',
  inputSchema: {
    type: 'object',
    properties: {
      niche: {
        type: 'string',
        description: 'The topic area to check trends for, e.g. "AI", "crypto", "design", "startups"',
      },
      count: {
        type: 'number',
        description: 'Number of trending topics to return (1–10). Defaults to 5.',
      },
    },
    required: ['niche'],
  },

  async execute({ niche, count = 5 }: TrendingTopicsInput): Promise<string> {
    const key = process.env.TAVILY_API_KEY

    // If Tavily is available, use it for a live web search
    if (key) {
      try {
        const res = await fetch('https://api.tavily.com/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            api_key: key,
            query: `trending topics in ${niche} right now ${new Date().toISOString().split('T')[0]}`,
            max_results: count,
            search_depth: 'basic',
            include_answer: true,
          }),
        })

        if (res.ok) {
          const data = await res.json()
          const lines: string[] = [`Trending in ${niche}:`]

          if (data.answer) {
            lines.push(data.answer)
          } else {
            for (const r of (data.results ?? []).slice(0, count)) {
              lines.push(`• ${r.title}`)
            }
          }
          return lines.join('\n')
        }
      } catch {
        // fall through to default
      }
    }

    // Fallback: return guidance without live data
    return (
      `[trending_topics: TAVILY_API_KEY not set — cannot fetch live trends]\n` +
      `Tip: Search for what's currently happening in ${niche} using your knowledge.`
    )
  },
}
