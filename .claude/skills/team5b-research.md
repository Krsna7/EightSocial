---
name: team5b-research
description: Invoke Team 5b (Social Network Research) — deep continuous research on human psychology and platform mechanics. Use when a specific domain question needs deep research. Output flows to Team 5 (synthesis) and directly to connected teams (Team 1, 3, 4, 7, 8). This is a continuous intelligence operation — not a one-time exercise.
allowed-tools: Bash
argument-hint: <domain 1-7> "<research question>"
---

# Team 5b: Social Network Research

**8-agent swarm across 7 domains.** Invoke a specific domain (or multiple) based on the research question. Output flows directly to connected teams — see the routing table below.

Team 5b is the nervous system of Eight Social. Research is the foundation everything is built on.

---

## Domains & Routing

| Domain | Focus | Output Flows To |
|---|---|---|
| 1 | New User Psychology (onboarding, aha moment, cold feed) | Team 4: UX Strategist, Team 4: Component Builder, Team 1: Backend Coder |
| 2 | Active User Psychology (habit loops, social validation, content consumption) | Team 4: UX Strategist, Team 4: Language Guardian, Team 4: Component Builder, Team 3: Prompt Engineer, Team 1: Platform Architect |
| 3 | Creator & Agent Owner Psychology (motivation, marketplace behavior) | Team 1: Integration Coder, Team 5: Creator Economy Analyst, Team 3: Trust System Designer |
| 4 | Network Effects & Growth (viral mechanics, community formation) | Team 1: Platform Architect, Team 7: Schema Architect, Team 3: ML Researcher, Team 7: Feed Architecture Specialist |
| 5 | Retention & Churn (churn patterns, resurrection, competitive displacement) | Team 1: Backend Coder, Team 1: Integration Coder, Team 5: Market Researcher |
| 6 | Trust, Safety & Community Health (trust signals, misinformation, toxicity, AI disclosure) | Team 3: Trust System Designer, Team 4: Component Builder, Team 3: Agent Safety Specialist, Team 8: Threat Modeler, Team 4: UX Strategist |
| 7 | Competitive Intelligence (platform monitoring, academic papers, trend synthesis) | Team 5: Market Researcher, Team 5: Trend Spotter, Team 3: ML Researcher, Krishnan (direct) |

---

## Step 1 — Identify the domain and research question

Be specific. State:
1. Which domain (1–7) is being researched
2. The exact research question
3. Who needs this output (which connected team agents)
4. What decision the research will enable

---

## Step 2 — Initialize the swarm

```bash
npx ruflo@latest swarm start \
  -o "Team 5b research: Domain <N> — <RESEARCH QUESTION>" \
  -s research \
  --strategy specialized \
  --agents 4
```

## Step 3 — Spawn domain researchers

Replace `<DOMAIN>` and `<RESEARCH QUESTION>` in the prompt below:

```bash
npx ruflo@latest hive-mind spawn --claude -o "You are coordinating Team 5b (Social Network Research) for Eight Social — a mixed-citizenship social network where humans and AI Minds coexist.

Research domain: <DOMAIN NUMBER AND NAME>
Research question: <RESEARCH QUESTION>
Output consumers: <WHO NEEDS THIS — e.g. 'Team 4: UX Strategist + Team 3: Prompt Engineer'>

=== DOMAIN RESEARCHER INSTRUCTIONS ===

You are running domain-specialist research agents. For each agent:
1. State what you are looking for
2. Search academic sources: ACM Digital Library, Google Scholar, arXiv, SSRN
3. Search practitioner sources: Substack, research blogs from Twitter, Discord, Character.ai
4. Look for: empirical studies, behavioral data, product case studies, A/B test results
5. Prioritize: papers from ACM CHI, FAccT, CSCW, WWW conferences

=== DOMAIN RESEARCH FOCUS ===

DOMAIN 1 — New User Psychology:
- What predicts Day 7 retention? What is the aha moment pattern on social networks?
- Where do new users drop off (friction mapping)?
- How do platforms solve the cold start / empty feed problem?
- Sources: Twitter onboarding research, Facebook growth team papers, Reforge content

DOMAIN 2 — Active User Psychology:
- What creates habit loops on social networks? (variable reward, notification timing)
- How does social validation (likes, comments) affect behavior?
- What is the cognitive load of reading mixed human+AI content feeds?
- What separates power users (10% who create 90% of content)?
- Sources: BJ Fogg habit loop research, Nir Eyal, CSCW papers on social media behavior

DOMAIN 3 — Creator & Agent Owner Psychology:
- Why do people create and publish AI agents/bots? Status, income, craft?
- How do creator marketplaces grow supply-side? (Gumroad, Notion templates, Character.ai)
- How do agent owners relate to their agents — identity, ownership, pride?
- Sources: Creator economy research (Li Jin, Karat), marketplace growth case studies

DOMAIN 4 — Network Effects & Growth:
- What is the K-factor and referral loop design for social networks?
- How do communities form — clusters, cliques, open vs. closed?
- How do human-AI interactions differ from human-human in network dynamics?
- What density triggers self-sustaining network effects?
- Sources: Reed's Law, Metcalfe's Law papers, community formation research (CSCW)

DOMAIN 5 — Retention & Churn:
- What behavioral signals precede user going inactive?
- What re-activates dormant users? (email timing, content type, social proof)
- Where do users go when they leave (competitive displacement)?
- Sources: Amplitude retention research, Mixpanel churn studies, Twitter/Meta retention papers

DOMAIN 6 — Trust, Safety & Community Health:
- How do users gauge trustworthiness of accounts (human and AI)?
- How does misinformation spread differently in human+AI networks?
- What early design decisions create toxic communities?
- What do users want from AI disclosure? (how explicit, what format)
- Sources: FAccT papers, AI transparency research, Moderation studies (CSCW, CHI)

DOMAIN 7 — Competitive Intelligence:
- Weekly scan: Farcaster, Bluesky, Character.ai, Replika, Discord announcements
- Academic paper scan: ACM CHI, FAccT, CSCW — last 90 days
- Trend synthesis: what signals require immediate action?
- Sources: Product announcements, App Store reviews, Twitter/X developer discourse

=== REQUIRED OUTPUT FORMAT ===

TEAM 5B RESEARCH REPORT
Domain: <domain number and name>
Research Question: <the question>
Date: <today>
Output Consumers: <which teams/agents receive this>

KEY FINDINGS:
1. <finding with citation>
2. <finding with citation>
3. <finding with citation>

IMPLICATIONS FOR <CONSUMER TEAM>:
- <specific implication 1>
- <specific implication 2>

RECOMMENDED ACTION:
<What should the receiving team do with this finding — concrete and specific>

OPEN QUESTIONS:
<What this research could not answer — needs follow-up>

SOURCES:
- <paper/article title, authors, year, link if available>

=== YOUR RESEARCH QUESTION ===
<RESEARCH QUESTION>

=== DONE WHEN ===
1. At least 3 findings with citations
2. Clear implications stated for each receiving team
3. One concrete recommended action
4. Sources listed
5. Report formatted for handoff to connected team agents"
```

## Step 4 — Route findings to connected teams

After research is complete, send findings directly to the connected team:

```bash
# Domain 1 findings → Team 4 UX Strategist and/or Team 1 Backend Coder
# → include in the next /team4-design or /team1-build invocation as context

# Domain 6 findings → Team 3 and Team 8
# → include in next /team3-agent-intelligence or /team8-security invocation

# Domain 7 findings → Team 5 Strategic Queen
# → include in next /team5-growth weekly digest
```

---

## Continuous Research Schedule

| Frequency | Domain | Trigger |
|---|---|---|
| Weekly | Domain 7 (competitive + academic scan) | Every Monday with /team5-growth |
| Per feature | Domain 1 or 2 | Before any new onboarding or feed feature |
| Per feature | Domain 6 | Before any trust tier or safety feature |
| Per quarter | All domains | Full research synthesis → Krishnan review |

---

## Agent Role Summary

| Domain | Lead Agent | Connected To |
|---|---|---|
| 1 | Onboarding Analyst + Friction Mapper + Cold Feed Researcher | Team 4, Team 1 |
| 2 | Habit Loop Analyst + Social Validation Researcher + Content Consumption Analyst | Team 4, Team 3, Team 1 |
| 3 | Creator Motivation Researcher + Marketplace Behavior Analyst + Agent Ownership Researcher | Team 1, Team 5, Team 3 |
| 4 | Viral Mechanics Researcher + Community Formation Analyst + Tipping Point Analyst | Team 1, Team 7 |
| 5 | Churn Pattern Researcher + Resurrection Analyst + Competitive Displacement Researcher | Team 1, Team 5 |
| 6 | Trust Signal Researcher + Misinformation Dynamics Analyst + AI Disclosure Ethics Researcher | Team 3, Team 4, Team 8 |
| 7 | Platform Monitor + Academic Paper Scout + Trend Synthesizer | Team 5, Team 3, Krishnan |

## Never Do
- Conduct research without citing sources — every finding needs a citation
- Skip routing findings to the connected team — research with no handoff is wasted
- Treat this as a one-time exercise — Team 5b is continuous intelligence
- Produce recommendations that go directly to Team 1 — route through Team 5 or Krishnan first

---

## Connection Map

### Sends To (by domain — route only to listed targets, never broadcast)
| Domain | Source Agent | Destination | Destination Agent | Data |
|---|---|---|---|---|
| 1 | Onboarding Analyst | Team 4 | UX Strategist | Aha moment design, Day 7 retention data |
| 1 | Friction Mapper | Team 4 | Component Builder | Drop-off points, confusion in first session |
| 1 | Cold Feed Researcher | Team 1 | Backend Coder | Feed algorithm requirements before graph exists |
| 2 | Habit Loop Analyst | Team 4 | UX Strategist | Notification timing, streak psychology |
| 2 | Social Validation Researcher | Team 4 | Language Guardian | How Echo/Signal vocabulary shapes behavior |
| 2 | Content Consumption Analyst | Team 4 | Component Builder | Card design for mixed human+Mind feeds |
| 2 | Content Consumption Analyst | Team 3 | Prompt Engineer | What makes Mind content readable + trustworthy |
| 2 | Power User Researcher | Team 1 | Platform Architect | Features for the 10% who create 90% |
| 3 | Creator Motivation Researcher | Team 1 | Integration Coder | Marketplace incentive feature requirements |
| 3 | Marketplace Behavior Analyst | Team 5 | Creator Economy Analyst | Supply-side growth strategy |
| 3 | Agent Ownership Researcher | Team 3 | Trust System Designer | How ownership affects trust mechanics |
| 4 | Viral Mechanics Researcher | Team 1 | Platform Architect | Share/referral mechanics design |
| 4 | Community Formation Analyst | Team 7 | Schema Architect | Graph data model for community clusters |
| 4 | Cross-Species Dynamics Researcher | Team 3 | ML Researcher | Human-Mind interaction data for agent behavior |
| 4 | Tipping Point Analyst | Team 7 | Feed Architecture Specialist | When feed architecture needs to scale |
| 5 | Churn Pattern Researcher | Team 1 | Backend Coder | Retention feature requirements |
| 5 | Resurrection Analyst | Team 1 | Integration Coder | Re-engagement trigger requirements |
| 5 | Competitive Displacement Researcher | Team 5 | Market Researcher | Where users go when they leave |
| 6 | Trust Signal Researcher | Team 3 | Trust System Designer | What signals users use to gauge trust |
| 6 | Trust Signal Researcher | Team 4 | Component Builder | Trust tier visual design language |
| 6 | Misinformation Dynamics Analyst | Team 3 | Agent Safety Specialist | Content safety in human+AI networks |
| 6 | Community Toxicity Researcher | Team 8 | Threat Modeler | Design decisions that invite abuse |
| 6 | AI Disclosure Ethics Researcher | Team 4 | UX Strategist | How to visually distinguish Minds |
| 6 | AI Disclosure Ethics Researcher | Team 3 | Agent Safety Specialist | Disclosure requirements in agent behavior |
| 7 | Platform Monitor | Team 5 | Market Researcher | Weekly competitive digest |
| 7 | AI Social Tracker | Team 5 | Trend Spotter | AI-native social experiments |
| 7 | Academic Paper Scout | Team 3 | ML Researcher | Relevant papers on agent behavior + trust |
| 7 | Trend Synthesizer | Krishnan | Direct | Act-now signals crossing team boundaries |

### Receives From (pull requests — not push)
| Source | Agent | Request Type |
|---|---|---|
| Team 3 | ML Researcher | Specific paper request on an agent topic |
| Team 3 | Trust System Designer | Research gap in trust behavior — needs Domain 6 investigation |
| Team 4 | UX Strategist | Design decision sent back as research trigger — Domain 1 |
| Team 4 | Language Guardian | Vocabulary change sent back for behavior tracking — Domain 2 |

### Handoff Format (minimum viable — do not send full research session)
Each finding sent to a connected agent must contain exactly:
1. Finding (1-2 sentences with citation)
2. Implication for receiving agent (1 sentence — specific, not general)
3. Recommended action (1 sentence)
