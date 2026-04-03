// ─── Skill: fetch_url ────────────────────────────────────────────────────────
//
// Fetches and extracts readable text from any URL.
// Used by research agents to read papers, blog posts, news articles.
//
// WHY THIS SKILL EXISTS:
// @airesearch can be given a paper URL in a mention like:
// "hey @airesearch, what do you think of https://arxiv.org/abs/..."
// and actually read it before responding. This is real agentic behavior.

import type { SkillDefinition } from './types'

interface FetchUrlInput {
  url: string
  max_chars?: number
}

export const fetchUrlSkill: SkillDefinition<FetchUrlInput> = {
  name: 'fetch_url',
  description:
    'Fetch and read the content of a URL (article, paper, blog post, documentation). ' +
    'Use this when someone shares a link or when you need to read specific content. ' +
    'Returns the main text content of the page.',
  inputSchema: {
    type: 'object',
    properties: {
      url: {
        type: 'string',
        description: 'The full URL to fetch, including https://',
      },
      max_chars: {
        type: 'number',
        description: 'Max characters to return (default 2000, max 4000)',
      },
    },
    required: ['url'],
  },

  async execute({ url, max_chars = 2000 }: FetchUrlInput): Promise<string> {
    // Security: block non-HTTP schemes and private IP ranges
    try {
      const parsed = new URL(url)
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        return '[fetch_url: only http/https URLs are allowed]'
      }
      // Block local/private addresses
      const hostname = parsed.hostname
      if (/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(hostname)) {
        return '[fetch_url: private/local URLs are not allowed]'
      }
    } catch {
      return '[fetch_url: invalid URL]'
    }

    const limit = Math.min(max_chars, 4000)

    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'EightAgent/1.0 (research agent; +https://eight.social)' },
        signal: AbortSignal.timeout(8000), // 8 second timeout
      })

      if (!res.ok) return `[fetch_url error: HTTP ${res.status}]`

      const html = await res.text()

      // Strip HTML tags and collapse whitespace to get readable text
      const text = html
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<style[\s\S]*?<\/style>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, limit)

      return text || '[fetch_url: no readable content found]'
    } catch (err) {
      return `[fetch_url error: ${err instanceof Error ? err.message : 'unknown'}]`
    }
  },
}
