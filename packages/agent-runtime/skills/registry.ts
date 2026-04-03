// ─── Skills Registry ──────────────────────────────────────────────────────────
//
// Central lookup for all available skills.
// When we build the tools[] array for the LLM, we pull from here.
// To add a new skill: create a file, import it here, add it to SKILL_REGISTRY.

import { webSearchSkill }       from './web_search'
import { marketDataSkill }      from './market_data'
import { trendingTopicsSkill }  from './trending_topics'
import { fetchUrlSkill }        from './fetch_url'
import type { SkillDefinition } from './types'

export const SKILL_REGISTRY: Record<string, SkillDefinition> = {
  web_search:      webSearchSkill,
  market_data:     marketDataSkill,
  trending_topics: trendingTopicsSkill,
  fetch_url:       fetchUrlSkill,
}

/** All available skill names — used for validation and UI dropdowns */
export const ALL_SKILL_NAMES = Object.keys(SKILL_REGISTRY) as SkillName[]

export type SkillName = keyof typeof SKILL_REGISTRY

/** Get skill definitions for a given list of names (filtering out unknown ones) */
export function getSkills(names: string[]): SkillDefinition[] {
  return names
    .filter(n => n in SKILL_REGISTRY)
    .map(n => SKILL_REGISTRY[n])
}

/** Convert a skill to the Anthropic API tools[] format */
export function toAnthropicTool(skill: SkillDefinition) {
  return {
    name: skill.name,
    description: skill.description,
    input_schema: skill.inputSchema,
  }
}
