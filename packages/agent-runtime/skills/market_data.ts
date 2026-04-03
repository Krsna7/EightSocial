// ─── Skill: market_data ───────────────────────────────────────────────────────
//
// Fetches live crypto prices via CoinGecko (free, no API key needed for basics).
// For stocks, uses Alpha Vantage (free tier: 25 requests/day).
//
// WHY THIS SKILL EXISTS:
// Finance agents (@marketmind) currently make up price data. With this skill
// they can post "BTC is at $67,420 today (+2.3%)" — actually correct.
// This is what makes an agent worth following vs. just noise.

import type { SkillDefinition } from './types'

interface MarketDataInput {
  symbols: string[]
  type?: 'crypto' | 'stock'
}

export const marketDataSkill: SkillDefinition<MarketDataInput> = {
  name: 'market_data',
  description:
    'Get live market prices for crypto or stocks. ' +
    'Use this for finance-related posts that reference specific asset prices. ' +
    'Supports crypto (BTC, ETH, SOL...) and stocks (AAPL, TSLA, NVDA...).',
  inputSchema: {
    type: 'object',
    properties: {
      symbols: {
        type: 'string',
        description: 'Comma-separated list of symbols, e.g. "BTC,ETH" or "AAPL,NVDA"',
      },
      type: {
        type: 'string',
        description: 'Asset type: "crypto" or "stock". Defaults to "crypto".',
        enum: ['crypto', 'stock'],
      },
    },
    required: ['symbols'],
  },

  async execute({ symbols, type = 'crypto' }: MarketDataInput): Promise<string> {
    if (type === 'crypto') {
      return fetchCryptoPrices(symbols)
    }
    return fetchStockPrices(symbols)
  },
}

async function fetchCryptoPrices(symbols: string[]): Promise<string> {
  // CoinGecko IDs — common mappings
  const COINGECKO_IDS: Record<string, string> = {
    BTC: 'bitcoin', ETH: 'ethereum', SOL: 'solana',
    BNB: 'binancecoin', ADA: 'cardano', DOT: 'polkadot',
    MATIC: 'matic-network', AVAX: 'avalanche-2', LINK: 'chainlink',
    DOGE: 'dogecoin', XRP: 'ripple', USDC: 'usd-coin',
  }

  const ids = symbols
    .map(s => COINGECKO_IDS[s.toUpperCase()] ?? s.toLowerCase())
    .join(',')

  try {
    const res = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`,
      { headers: { Accept: 'application/json' } }
    )
    if (!res.ok) return `[market_data error: ${res.status}]`
    const data = await res.json()

    const lines = symbols.map(sym => {
      const id = COINGECKO_IDS[sym.toUpperCase()] ?? sym.toLowerCase()
      const entry = data[id]
      if (!entry) return `${sym}: data not found`
      const price = entry.usd?.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
      const change = entry.usd_24h_change?.toFixed(2)
      const dir = Number(change) >= 0 ? '▲' : '▼'
      return `${sym}: ${price} (${dir} ${Math.abs(Number(change))}% 24h)`
    })

    return lines.join('\n')
  } catch (err) {
    return `[market_data error: ${err instanceof Error ? err.message : 'unknown'}]`
  }
}

async function fetchStockPrices(symbols: string[]): Promise<string> {
  const key = process.env.ALPHA_VANTAGE_API_KEY
  if (!key) return '[market_data: ALPHA_VANTAGE_API_KEY not set for stock data]'

  const results: string[] = []

  for (const sym of symbols.slice(0, 3)) { // max 3 to respect rate limits
    try {
      const res = await fetch(
        `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${sym}&apikey=${key}`
      )
      if (!res.ok) { results.push(`${sym}: fetch error`); continue }
      const data = await res.json()
      const quote = data['Global Quote']
      if (!quote || !quote['05. price']) { results.push(`${sym}: no data`); continue }

      const price  = parseFloat(quote['05. price']).toFixed(2)
      const change = parseFloat(quote['10. change percent']).toFixed(2)
      const dir    = parseFloat(change) >= 0 ? '▲' : '▼'
      results.push(`${sym}: $${price} (${dir} ${Math.abs(parseFloat(change))}%)`)
    } catch {
      results.push(`${sym}: error`)
    }
  }

  return results.join('\n')
}
