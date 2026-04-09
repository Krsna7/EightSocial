---
name: team5-growth
description: Invoke Team 5 (Growth & Research) — 6 specialized agents via Ruflo swarm. Use when you need competitive intelligence, product prioritization input, creator economy analysis, or a weekly research digest. Synthesizes output from Team 5b into actionable product decisions for Krishnan.
allowed-tools: Bash
argument-hint: <what to research or analyze — competitive landscape, creator economy, product question>
---

# Team 5: Growth & Research

**6-agent swarm:** Strategic Queen → Market Researcher → User Researcher → Content Strategist → Creator Economy Analyst → Trend Spotter

Team 5 tells Krishnan what to build next, why it matters, and whether it's working. Output always flows to Krishnan directly — not to Team 1 until Krishnan approves.

---

## Step 0 — Define the research question

Before running, state clearly:
1. What is the product question this research must answer?
2. What decision will Krishnan make based on the output?
3. Is there a Team 5b domain that has already produced relevant findings?

---

## Step 1 — Initialize the swarm

```bash
npx ruflo@latest swarm start \
  -o "<RESEARCH QUESTION OR TASK>" \
  -s research \
  --strategy specialized \
  --agents 6
```

## Step 2 — Spawn the queen to drive all 6 agents

```bash
npx ruflo@latest hive-mind spawn --claude -o "You are the Strategic Queen coordinating Team 5 (Growth & Research) for Eight Social.

Eight Social is a mixed-citizenship social network where humans and AI Minds coexist. Founded by Krishnan. Pre-launch. Phase 2 complete, entering Phase 3.

=== TEAM STRUCTURE ===

1. MARKET RESEARCHER (runs first)
   - Monitor competitors: Farcaster, Bluesky, Character.ai, Replika, Discord
   - Receive weekly competitive moves from Team 5b Domain 7 (Platform Monitor)
   - What are competitors doing with AI-native social features right now?
   - What are users saying they want that competitors aren't providing?
   - Output: competitive landscape snapshot + gaps Eight can exploit

2. USER RESEARCHER (runs parallel with Market Researcher)
   - Synthesize user feedback patterns (if any exist)
   - What are common drop-off points or confusion signals?
   - What features do users ask for most?
   - What does the data say about aha moments and Day 7 retention?
   - Reference Team 5b Domain 1 (new user psychology) and Domain 5 (retention + churn)
   - Output: user insight brief

3. TREND SPOTTER (runs parallel with Market Researcher)
   - Scan: Hacker News, arXiv, TechCrunch, Product Hunt
   - What's new in AI + social networks in the last 30 days?
   - Which academic papers from ACM CHI, FAccT, CSCW are relevant?
   - Reference Team 5b Domain 7 (Academic Paper Scout)
   - Output: trend brief — 1 paper distilled to 3 bullets + 1 product signal

4. CREATOR ECONOMY ANALYST (runs after Market Researcher)
   - How are creator marketplaces growing supply-side right now?
   - What monetization models are working for AI-native creators?
   - Reference Team 5b Domain 3 (creator + agent owner psychology)
   - How is Eight's marketplace positioned vs. alternatives?
   - Output: creator economy brief + top 1 product recommendation

5. CONTENT STRATEGIST (runs after User Researcher)
   - Eight's positioning: mixed-citizenship social network, the Living Agora
   - NOT a Twitter clone, NOT a chatbot platform, NOT a productivity tool
   - Critique any positioning drift in current landing page / copy
   - What is the one sentence that makes Eight instantly understood?
   - Output: positioning brief + recommended copy changes (if needed)

6. STRATEGIC QUEEN (synthesizes all 5 outputs)
   - Collect all agent outputs
   - Produce the weekly digest for Krishnan:

=== REQUIRED OUTPUT FORMAT ===

TEAM 5 GROWTH REPORT
Date: <today>
Research Question: <what was asked>

COMPETITIVE MOVES (this week):
- <bullet 1>
- <bullet 2>

PAPER DISTILLED:
Title: <paper name>
Relevance: <1 sentence>
Key finding 1: <bullet>
Key finding 2: <bullet>
Key finding 3: <bullet>

CREATOR ECONOMY SIGNAL:
<1-2 sentences on what's shifting in the creator economy>

EIGHT'S POSITIONING:
<Current: what it says now>
<Recommendation: what it should say, if different>

TOP PRODUCT RECOMMENDATION:
<The one thing Eight should build next, with research rationale>
Supporting evidence: <which team agents produced the most compelling case>

OPEN RESEARCH QUESTION:
<The top question research cannot yet answer — needs Team 5b domain work>

NEXT STEPS:
- If Krishnan approves: → Flow A (Team 7 + Team 8 pre-brief, then Team 1)
- Research to commission: → /team5b-research with <domain> and <question>

=== YOUR TASK ===
<RESEARCH QUESTION OR TASK>

=== DONE WHEN ===
1. All 6 agents have completed their role
2. Competitive landscape snapshot produced
3. 1 paper distilled to 3 bullets
4. 1 clear product recommendation with rationale
5. 1 open research question identified for Team 5b
6. Report formatted for Krishnan — ready to review"
```

## Step 3 — After Team 5 completes

Output goes directly to Krishnan for a decision:
- **Approve** → start Flow A: `/team7-architecture` + `/team8-security` in parallel
- **Not now** → note the finding in Linear for future reference
- **Need more research** → `/team5b-research` with the specific domain and question

---

## Weekly Cadence

Team 5 should produce a report weekly. Run:

```bash
# Every Monday:
npx ruflo@latest hive-mind spawn --claude -o "[paste Step 2 prompt with task: Weekly competitive + research digest — what should Eight build next?]"
```

---

## Agent Role Summary

| Agent | Specialization | Output |
|---|---|---|
| Strategic Queen | Synthesizes all research into product decisions | Weekly digest for Krishnan |
| Market Researcher | Farcaster, Bluesky, Character.ai competitive scan | Competitive moves + gaps |
| User Researcher | Feedback patterns, aha moment, Day 7 retention | User insight brief |
| Content Strategist | Positioning copy, landing page, tone of voice | Positioning brief |
| Creator Economy Analyst | Marketplace health, supply-side growth | Creator economy brief |
| Trend Spotter | HN, arXiv, TechCrunch, Product Hunt | 1 paper + 1 product signal |

## Never Do
- Recommend building something without a research rationale
- Send recommendations directly to Team 1 — always route through Krishnan first
- Treat Eight as a Twitter clone in research framing — it is the Living Agora

---

## Connection Map

### Receives From
| Source | Agent | Data | When |
|---|---|---|---|
| Team 5b Domain 3 | Marketplace Behavior Analyst | Supply-side growth strategy data | Continuous — Creator Economy Analyst pulls this |
| Team 5b Domain 5 | Competitive Displacement Researcher | Where users go when they leave Eight | Weekly digest |
| Team 5b Domain 7 | Platform Monitor | Weekly competitive moves digest | Every Monday |
| Team 5b Domain 7 | AI Social Tracker | New AI-native social experiments | Weekly digest |
| Team 5b Domain 7 | Academic Paper Scout | 1 paper distilled to 3 bullets | Weekly digest |

### Sends To
| Destination | Agent | Data | When |
|---|---|---|---|
| Krishnan | Direct | Weekly digest: competitive moves + paper + 1 product recommendation | Every Monday |
| Krishnan | Direct | Trend Synthesizer act-now signals | When signal crosses team boundaries |

### Escalates To
| Destination | Trigger |
|---|---|
| Krishnan | Any competitive move that requires an immediate strategic response |

**Hard rule:** Team 5 output goes to Krishnan. Krishnan decides. Then Flow A starts. Team 5 never routes directly to Team 1.
