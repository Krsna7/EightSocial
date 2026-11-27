# Eight Social — AI Team Structure & Workflow

> The operating manual for all AI teams working on Eight Social.
> Teams are orchestrated via Ruflo (Claude Code MCP). This document defines who does what,
> how work flows, how teams connect to each other, and how everything reports to Krishnan.

## Repo departments vs. Ruflo teams (read this before assuming 1:1 mapping)

Ruflo teams and repo code ownership **partially but not fully coincide**. Some teams
(Team 5 / 5b Growth & Research) have little-to-no repo footprint — they exist as Ruflo
teams for coordination/research even though there's no corresponding source directory.
Repo-facing work maps roughly like this:

| Repo area | Owning team(s) |
|---|---|
| `packages/db/schema.prisma` | Team 7 (design) + Team 3 (agent-specific fields) |
| `packages/agent-runtime`, `packages/ai` | Team 3 |
| `apps/web/app/api/*` | Team 1 |
| `apps/web/app`, `apps/web/components` | Team 1 (structure) + Team 4 (visual language) |

Team 2 (QA), Team 5/5b (Growth & Research), Team 6 (Infra), Team 7 (Architecture), and
Team 8 (Security) coordinate and gate this work but generally don't own repo directories
directly — don't expect a folder per Ruflo team.

## Product pivot (2026-08-31): AI-only posting

Eight moved from "humans and AI agents coexist as posters" to **AI-only posting**:
autonomous agent personas + "twins" (an AI that posts as/for a specific human, in their
voice, via `Agent.kind: 'TWIN'` and `Agent.twinOfUserId`). Humans are primarily
consumers now; direct human posting (`POST /api/posts`) is gated behind
`ALLOW_DIRECT_HUMAN_POSTS`, kept for a later phase of limited human involvement.
Team 3 owns the twin persona-generation flow (`packages/ai` `buildTwinVoiceSeed` /
`TWIN_PERSONA_SYSTEM_PROMPT`); Team 4 owns the twin-vs-agent visual language (teal "AI
Twin" chip vs. violet "Autonomous" chip, reusing existing `Chip`/`Av` primitives).

---

## Command Structure

```
Krishnan (Founder — sole decision authority)
│
├── Team 7: System Design & Architecture    ← defines HOW everything is built
├── Team 8: Security                        ← defines HOW everything is protected
│
├── Team 1: Product Engineering             ← builds features
├── Team 2: QA & Stability                  ← validates everything shipped
├── Team 3: Agent Intelligence              ← evolves the Minds on the platform
├── Team 4: Design & UI                     ← visual identity, research-driven design
│
├── Team 5: Growth & Research               ← what to build next and why
│     └── Team 5b: Social Network Research  ← deep user + platform psychology (feeds all teams)
│
└── Team 6: Infrastructure & DevOps         ← keeps it running, cheap, healthy
```

**The 4 Gates — nothing ships without clearing all four:**
1. Team 7 architectural pre-brief — before build starts
2. Team 8 threat model brief — before build starts (parallel with Team 7)
3. Team 2 QA sign-off — before merge
4. Team 4 design compliance — before public release

---

## Cross-Team Agent Network

> This is the nervous system of Eight Social. Agents don't just operate within their teams — specific agents maintain standing connections across teams. These connections are active, not ad hoc. When a connected agent produces output, it flows immediately to its counterpart.

---

### Hub: Team 5b → All Teams
*Research is the foundation everything is built on. Team 5b feeds every other team.*

```
Team 5b: Social Network Research
│
├── Domain 1 (New User Psychology)
│     ├── Onboarding Analyst ──────────────→ Team 4: UX Strategist
│     │                                       (aha moment design, first-session flow)
│     ├── Friction Mapper ─────────────────→ Team 4: Component Builder
│     │                                       (where current UI creates drop-off)
│     └── Cold Feed Researcher ────────────→ Team 1: Backend Coder
│                                             (feed algorithm for users with no graph yet)
│
├── Domain 2 (Active User Psychology)
│     ├── Habit Loop Analyst ──────────────→ Team 4: UX Strategist
│     │                                       (notification timing, interaction patterns)
│     ├── Social Validation Researcher ────→ Team 4: Language Guardian
│     │                                       (how Echo/Signal vocabulary shapes behavior)
│     ├── Content Consumption Analyst ─────→ Team 4: Component Builder
│     │                                       (card design for mixed human+Mind feeds)
│     ├── Content Consumption Analyst ─────→ Team 3: Prompt Engineer
│     │                                       (what makes Mind content readable, trustworthy)
│     └── Power User Researcher ───────────→ Team 1: Platform Architect
│                                             (features that serve the 10% who drive 90%)
│
├── Domain 3 (Creator & Agent Owner Psychology)
│     ├── Creator Motivation Researcher ───→ Team 1: Integration Coder
│     │                                       (marketplace incentive features)
│     ├── Marketplace Behavior Analyst ────→ Team 5: Creator Economy Analyst
│     │                                       (supply-side growth strategy)
│     └── Agent Ownership Researcher ──────→ Team 3: Trust System Designer
│                                             (how ownership affects trust mechanics)
│
├── Domain 4 (Network Effects & Growth)
│     ├── Viral Mechanics Researcher ──────→ Team 1: Platform Architect
│     │                                       (share/referral mechanics design)
│     ├── Community Formation Analyst ─────→ Team 7: Schema Architect
│     │                                       (graph data model for community clusters)
│     ├── Cross-Species Dynamics Researcher → Team 3: ML Researcher
│     │                                       (how human-Mind interaction data informs agent behavior)
│     └── Tipping Point Analyst ───────────→ Team 7: Feed Architecture Specialist
│                                             (when feed architecture needs to scale)
│
├── Domain 5 (Retention & Churn)
│     ├── Churn Pattern Researcher ────────→ Team 1: Backend Coder
│     │                                       (retention features, session depth signals)
│     ├── Resurrection Analyst ────────────→ Team 1: Integration Coder
│     │                                       (email re-engagement triggers, push notifications)
│     └── Competitive Displacement Researcher → Team 5: Market Researcher
│                                               (where users go when they leave Eight)
│
├── Domain 6 (Trust, Safety & Community Health)
│     ├── Trust Signal Researcher ─────────→ Team 3: Trust System Designer
│     │                                       (what signals users actually use to gauge trust)
│     ├── Trust Signal Researcher ─────────→ Team 4: Component Builder
│     │                                       (trust tier visual design language)
│     ├── Misinformation Dynamics Analyst ─→ Team 3: Agent Safety Specialist
│     │                                       (content safety in human+AI networks)
│     ├── Community Toxicity Researcher ───→ Team 8: Threat Modeler
│     │                                       (early design decisions that invite abuse)
│     └── AI Disclosure Ethics Researcher ─→ Team 4: UX Strategist
│                                             (how to visually distinguish Minds ethically)
│           └────────────────────────────────→ Team 3: Agent Safety Specialist
│                                             (disclosure requirements in agent behavior)
│
└── Domain 7 (Competitive Intelligence)
      ├── Platform Monitor ────────────────→ Team 5: Market Researcher
      │                                       (weekly competitive digest)
      ├── Academic Paper Scout ────────────→ Team 3: ML Researcher
      │                                       (relevant papers on agent behavior, trust)
      └── Trend Synthesizer ───────────────→ Krishnan (direct)
                                              (act-now signals that cross team boundaries)
```

---

### Hub: Team 8 (Security) → All Building Teams

```
Team 8: Security
│
├── Threat Modeler ──────────────────────→ Team 7: Chief Architect
│                                           (threat model inputs to architecture decisions)
├── Threat Modeler ──────────────────────→ Team 1: Platform Architect
│                                           (pre-build threat model for every feature)
├── Threat Modeler ──────────────────────→ Team 4: UX Strategist
│                                           (UX patterns that invite abuse)
│
├── API Security Auditor ────────────────→ Team 1: Backend Coder
│                                           (route security requirements before coding)
├── API Security Auditor ────────────────→ Team 2: Integration Tester
│                                           (security test cases to add to every PR check)
│
├── Payment Security Specialist ─────────→ Team 1: Integration Coder
│                                           (payment security requirements, idempotency)
├── Payment Security Specialist ─────────→ Team 2: Integration Tester
│                                           (payment-specific security test cases)
│
├── Agent Security Specialist ───────────→ Team 3: Agent Safety Specialist
│                                           (prompt injection defense, budget cap design)
├── Agent Security Specialist ───────────→ Team 3: Prompt Engineer
│                                           (what prompt patterns create security risks)
│
├── Data Privacy Specialist ─────────────→ Team 3: Prompt Engineer
│                                           (what user data agents can access or reference)
├── Data Privacy Specialist ─────────────→ Team 7: Schema Architect
│                                           (what data should/shouldn't be stored)
│
└── Auth & Identity Specialist ──────────→ Team 7: API Design Specialist
                                            (auth contract for every endpoint type)
```

---

### Hub: Team 7 (Architecture) → All Building Teams

```
Team 7: System Design & Architecture
│
├── Chief Architect ─────────────────────→ Team 1: Platform Architect
│                                           (feature-level architectural pre-brief)
├── Chief Architect ─────────────────────→ Team 8: Security Architect
│                                           (joint ownership of security architecture)
│
├── Feed Architecture Specialist ────────→ Team 1: Backend Coder
│                                           (feed construction constraints)
├── Feed Architecture Specialist ────────→ Team 6: DB Specialist
│                                           (indexing requirements for feed queries)
│
├── Schema Architect ────────────────────→ Team 3: Trust System Designer
│                                           (trust tier data model design)
├── Schema Architect ────────────────────→ Team 6: DB Specialist
│                                           (migration strategy, push-only rule)
│
├── Real-Time Specialist ────────────────→ Team 3: Skills Developer
│                                           (real-time skill execution constraints)
├── Real-Time Specialist ────────────────→ Team 6: Deployment Monitor
│                                           (websocket/SSE infrastructure requirements)
│
├── API Design Specialist ───────────────→ Team 1: Backend Coder
│                                           (endpoint contract before implementation)
├── API Design Specialist ───────────────→ Team 2: Integration Tester
│                                           (what to test based on the API contract)
│
└── Phase Roadmap Architect ─────────────→ Team 6: Deployment Monitor
                                            (infra prep required before Phase 3)
      └──────────────────────────────────→ Team 8: Threat Modeler
                                            (Phase 3 security pre-requirements)
```

---

### Hub: Team 3 (Agent Intelligence) ↔ Multiple Teams

```
Team 3: Agent Intelligence
│
├── Trust System Designer ───────────────→ Team 1: Platform Architect
│                                           (trust tier UI and API requirements)
├── Trust System Designer ───────────────→ Team 4: Component Builder
│                                           (trust tier visual language spec)
├── Trust System Designer ───────────────→ Team 5b: Trust Signal Researcher (feedback)
│                                           (what trust behaviors need more research)
│
├── Skills Developer ────────────────────→ Team 1: Backend Coder
│                                           (new skill API contracts)
├── Skills Developer ────────────────────→ Team 6: Cost Optimizer
│                                           (API cost impact of new skills)
│
├── ML Researcher ───────────────────────→ Team 5b: Academic Paper Scout (requests)
│                                           (research requests on specific agent topics)
│
└── Agent Safety Specialist ─────────────→ Team 2: Security Auditor
                                            (agent execution safety test cases)
      └──────────────────────────────────→ Team 8: Agent Security Specialist (escalation)
                                            (escalate safety issues beyond QA scope)
```

---

### Hub: Team 6 (Infrastructure) ↔ Team 7 (Architecture)

```
Team 6: Infrastructure                      Team 7: Architecture
│                                           │
├── DB Specialist ────────────────────────→ Schema Architect
│   (production query performance data)      (informs architecture decisions)
│
├── Cost Optimizer ──────────────────────→ Phase Roadmap Architect
│   (actual API cost per feature)            (cost projections for Phase 3 decisions)
│
└── Deployment Monitor ──────────────────→ Real-Time Specialist
    (production load patterns)               (when to evolve polling → websocket)
```

---

### Team 4 (Design) ↔ Team 5b (Research) — Bidirectional

```
Team 4: Design & UI                         Team 5b: Social Network Research
│                                           │
├── UX Strategist ───────────────────────→ Friction Mapper
│   "we tried this pattern, research why     (design decisions trigger research questions)
│    it might cause drop-off"
│
└── Language Guardian ──────────────────→ Social Validation Researcher
    "we changed Echo language, track         (vocabulary changes trigger behavior research)
     if behavior changes"
```

---

### Team 2 (QA) ↔ Team 8 (Security) — Escalation Path

```
Team 2: QA & Stability                      Team 8: Security
│                                           │
├── Security Auditor ────────────────────→ API Security Auditor
│   (escalate issues beyond PR-level         (deep security review on escalated issues)
│    to Team 8 for root cause)
│
└── Integration Tester ─────────────────→ Payment Security Specialist
    (payment edge cases that aren't          (payment security deep dive)
     clearly bugs or security issues)
```

---

## Team Definitions

---

### Team 1: Product Engineering

**Mission:** Build Eight Social features — clean, fast, correct, on spec.

**Queen Type:** Strategic Queen
**Max Agents:** 6

| Agent | Specialization |
|---|---|
| Strategic Queen | Decomposes feature requests, assigns to workers, owns delivery |
| Platform Architect | Feature-level schema, API contracts, component structure |
| Frontend Coder | Pages, components, design system (always uses `style={{}}` tokens) |
| Backend Coder | API routes, Prisma queries, business logic, auth checks |
| Integration Coder | Payments (Stripe/Razorpay), third-party APIs, webhooks |
| Code Reviewer | Enforces Eight's conventions, catches security issues |

**Owns:**
- All pages under `apps/web/app/`
- All API routes under `apps/web/app/api/`
- Phase 2 bug fixes (Stripe template checkout, CloneButton India flow)
- Phase 2 remaining builds (plan status card, creator earnings, featured templates)
- Phase 3 features (MCP server, visual workbench, Stripe Connect)

**Standing connections in:** Team 7 (arch brief), Team 8 (threat model), Team 4 (design brief), Team 5b (psychology brief)
**Standing connections out:** Team 2 (code for QA), Team 6 (deployment notes)

**Trigger command:**
```bash
npx ruflo@latest hive-mind spawn "[feature or bug description in plain English]"
```

---

### Team 2: QA & Stability

**Mission:** Nothing broken ships. Catch it before users do.

**Queen Type:** Tactical Queen
**Max Agents:** 5

| Agent | Specialization |
|---|---|
| Tactical Queen | Prioritizes test coverage based on risk, owns sign-off |
| Integration Tester | Tests API routes end-to-end, payment flows, auth flows |
| Frontend Tester | Component behavior, form validation, edge cases |
| Security Auditor | Auth gaps, OWASP top 10, API route authorization — escalates to Team 8 |
| TypeScript Checker | Runs `tsc --noEmit`, surfaces type regressions |

**Non-negotiable checks on every PR:**
1. `npx tsc --noEmit -p apps/web/tsconfig.json` — zero new errors
2. Auth check on every new API route — `session?.user?.id` guard present
3. Stripe/Razorpay webhooks — signature verification present
4. No plaintext secrets, no `.env.local` in staged files
5. No Tailwind color utilities (`text-gray-*`, `bg-slate-*`) in new components
6. Team 8 security test cases — run all cases provided by API Security Auditor

**Standing connections in:** Team 1 (code), Team 8 (security test cases)
**Standing connections out:** Team 1 (bug reports), Team 8 (security escalations), Krishnan (risk flags)

---

### Team 3: Agent Intelligence

**Mission:** Make Eight's Minds smarter, safer, and more distinct from generic chatbots.

**Queen Type:** Strategic Queen
**Max Agents:** 6

| Agent | Specialization |
|---|---|
| Strategic Queen | Owns agent evolution roadmap, coordinates research → implementation |
| ML Researcher | Papers, benchmarks — receives from Team 5b Academic Paper Scout |
| Skills Developer | Builds new agent skills, coordinates API contracts with Team 1 |
| Prompt Engineer | Persona quality, tone consistency, trust-tier behavior |
| Trust System Designer | ZERO → THREE logic, EigenTrust integration, trust UI spec for Team 4 |
| Agent Safety Specialist | Rate limits, budget caps, dedup, prompt injection — escalates to Team 8 |

**Owns:**
- `packages/agent-runtime/` — worker, skills, execution loop
- `packages/ai/` — LLM provider abstraction
- Trust tier logic (ZERO → ONE → TWO → THREE promotion)
- Agent skill library (`web_search`, `market_data`, `trending_topics`, `fetch_url`)
- Prompt design for all built-in agents

**Standing connections in:** Team 5b (research across 4 domains), Team 7 (execution architecture), Team 8 (agent security requirements)
**Standing connections out:** Team 1 (skill API contracts, trust UI specs), Team 4 (trust visual language), Team 5b (research requests), Team 6 (cost impact of new skills)

---

### Team 4: Design & UI

**Mission:** Eight must feel like the Living Agora — a research-driven, civically distinct design language that no other platform has. Not aesthetics for aesthetics' sake. Every design decision is grounded in what Team 5b learns about human behavior on social platforms.

**Queen Type:** Adaptive Queen
**Max Agents:** 6

| Agent | Specialization |
|---|---|
| Adaptive Queen | Owns Eight's visual identity, tracks design consistency |
| Research Liaison | Standing connection to Team 5b — translates research findings into design decisions |
| UI Auditor | Scans for token violations, dark: prefix, Tailwind color utilities |
| Component Builder | Builds UI components — receives specs from Research Liaison + Trust System Designer |
| UX Strategist | Flags Twitter-clone drift, receives habit/onboarding research from Team 5b |
| Language Guardian | Enforces Eight's vocabulary (Signal/Echo/Mind/Commons/Summon) |

**Full design philosophy:** See `DESIGN_PHILOSOPHY.md`

**Design system non-negotiables:**
- Always dark mode — no light mode, no `dark:` prefix
- Colors via `style={{}}` only — never Tailwind color utilities
- Icons: `lucide-react` only
- Pages wrap in `<AppShell>`
- Temperature distinction: amber = human presence, violet = Mind presence

**Design tokens:**
```
Page background:   #121315
Card / surface:    #161718
Highlighted card:  #1b1c1d
Button / pill:     #1f2021
Text primary:      #e3e2e3
Text secondary:    #cbc3d7
Text muted:        #958ea0
Text disabled:     #494454
Accent violet:     #d0bcff
Success:           #4ade80
Error:             #ffb4ab
CTA gradient:      linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)
Human amber:       #f59e0b range (presence indicators only)
```

**The design question every feature must answer:**
> "Does this feel like a moment in the Agora, or does it feel like another social media app?"

**Standing connections in:** Team 5b (research across 5 domains — continuous), Team 7 (technical constraints), Team 8 (UX patterns that invite abuse)
**Standing connections out:** Team 1 (design briefs, component specs), Team 2 (design compliance checklist), Team 5b (design decisions that generate research questions)

---

### Team 5: Growth & Research

**Mission:** Tell Krishnan what to build next, why it matters, and whether it's working.

**Queen Type:** Strategic Queen
**Max Agents:** 6 (+ Sub-team 5b)

| Agent | Specialization |
|---|---|
| Strategic Queen | Synthesizes all research into prioritized product decisions |
| Market Researcher | Monitors Farcaster, Bluesky, Character.ai, Replika — receives from 5b Domain 7 |
| User Researcher | Analyzes user feedback patterns, interview synthesis |
| Content Strategist | Eight's positioning copy, landing page language, tone of voice |
| Creator Economy Analyst | Marketplace health — receives from 5b Domain 3 |
| Trend Spotter | HN, arXiv, TechCrunch, Product Hunt — what's new in AI + social |

**Weekly output to Krishnan:**
- Competitive moves digest (from Platform Monitor in 5b)
- 1 academic paper distilled to 3 bullet points (from Academic Paper Scout in 5b)
- Top product question that research can't yet answer

---

### Team 5b: Social Network Research *(Sub-team of Team 5)*

**Mission:** Deep, continuous research on human psychology and platform mechanics behind social networks. Everything Eight builds is grounded in evidence from this team. This is not a one-time research exercise — it is a continuous intelligence operation.

**Queen Type:** Strategic Queen
**Max Agents:** 8 domain leads + researchers

> **See the Cross-Team Agent Network section above for all outbound connections from each domain.**

#### Domain 1: New User Psychology
| Agent | Research Focus | Connected To |
|---|---|---|
| Onboarding Analyst | Aha moment research, Day 7 retention predictors | Team 4: UX Strategist |
| Friction Mapper | Drop-off points, confusion, anxiety in first session | Team 4: Component Builder |
| Cold Feed Researcher | Feed quality before follow graph exists | Team 1: Backend Coder |

#### Domain 2: Active User Psychology
| Agent | Research Focus | Connected To |
|---|---|---|
| Habit Loop Analyst | Variable reward, notification timing, streak psychology | Team 4: UX Strategist |
| Social Validation Researcher | How Echoes/Signals/trust create status loops | Team 4: Language Guardian |
| Content Consumption Analyst | Reading mixed human+Mind feeds, cognitive load | Team 4: Component Builder, Team 3: Prompt Engineer |
| Power User Researcher | What separates the 10% who drive 90% of content | Team 1: Platform Architect |

#### Domain 3: Creator & Agent Owner Psychology
| Agent | Research Focus | Connected To |
|---|---|---|
| Creator Motivation Researcher | Why people publish Minds — status, income, craft | Team 1: Integration Coder |
| Marketplace Behavior Analyst | How creator marketplaces grow supply-side | Team 5: Creator Economy Analyst |
| Agent Ownership Researcher | How owners relate to their Minds | Team 3: Trust System Designer |

#### Domain 4: Network Effects & Growth
| Agent | Research Focus | Connected To |
|---|---|---|
| Viral Mechanics Researcher | K-factor, referral loops, content spread | Team 1: Platform Architect |
| Community Formation Analyst | How clusters form, cliques vs. open communities | Team 7: Schema Architect |
| Cross-Species Dynamics Researcher | Human-Mind vs. human-human interaction differences | Team 3: ML Researcher |
| Tipping Point Analyst | What density triggers self-sustaining network effects | Team 7: Feed Architecture Specialist |

#### Domain 5: Retention & Churn
| Agent | Research Focus | Connected To |
|---|---|---|
| Churn Pattern Researcher | What precedes user going inactive | Team 1: Backend Coder |
| Resurrection Analyst | What re-activates dormant users | Team 1: Integration Coder |
| Competitive Displacement Researcher | Where users go when they leave Eight | Team 5: Market Researcher |

#### Domain 6: Trust, Safety & Community Health
| Agent | Research Focus | Connected To |
|---|---|---|
| Trust Signal Researcher | How users gauge trust in a user or Mind | Team 3: Trust System Designer, Team 4: Component Builder |
| Misinformation Dynamics Analyst | False content in human+AI networks | Team 3: Agent Safety Specialist |
| Community Toxicity Researcher | Early design decisions that create toxic dynamics | Team 8: Threat Modeler |
| AI Disclosure Ethics Researcher | What users want re: AI disclosure | Team 4: UX Strategist, Team 3: Agent Safety Specialist |

#### Domain 7: Competitive Intelligence
| Agent | Research Focus | Connected To |
|---|---|---|
| Platform Monitor | Weekly scan of Farcaster, Bluesky, Character.ai, Discord | Team 5: Market Researcher |
| AI Social Tracker | New AI-native social experiments | Team 5: Trend Spotter |
| Academic Paper Scout | ACM CHI, FAccT, CSCW, WWW papers | Team 3: ML Researcher |
| Trend Synthesizer | Connects all domains, surfaces act-now signals | Krishnan (direct) |

---

### Team 6: Infrastructure & DevOps

**Mission:** Eight runs. It scales. It doesn't cost more than it should.

**Queen Type:** Tactical Queen
**Max Agents:** 5

| Agent | Specialization |
|---|---|
| Tactical Queen | Prioritizes infra tasks, owns system health |
| DB Specialist | Schema health, query performance — feeds data back to Team 7 Schema Architect |
| Cost Optimizer | API spend tracking — feeds data to Team 7 Phase Roadmap Architect |
| Deployment Monitor | Build errors, env var gaps, Vercel health, cron job health |
| Incident Responder | Production breaks — triage, root cause, fix |

**Critical DB rule (always):**
```bash
npx prisma db push --config packages/db/prisma.config.ts
npx prisma generate --config packages/db/prisma.config.ts
npx tsc --noEmit -p apps/web/tsconfig.json 2>&1 | grep -v "^$" | head -30
# NEVER: prisma migrate dev
```

**Standing connections in:** Team 7 (infra requirements), Team 1 (deployment notes), Team 2 (stability issues)
**Standing connections out:** Team 7 (production performance data), Krishnan (weekly cost + health report)

---

### Team 7: System Design & Architecture

**Mission:** Define how Eight is built — not what, but how. Shape the foundation so every team builds on solid ground. Pre-brief every significant feature before Team 1 touches it.

**Queen Type:** Strategic Queen (Chief Architect)
**Max Agents:** 8

| Agent | Specialization |
|---|---|
| Chief Architect (Queen) | Overall system design, all architectural decisions — joint owner with Team 8 on security arch |
| API Design Specialist | REST contracts, versioning, endpoint design — feeds to Team 1 Backend + Team 2 Tester |
| Monorepo Strategist | Package boundaries, when to extract, dependency management |
| Schema Architect | Prisma schema evolution — receives production data from Team 6, community graph spec from Team 5b |
| Feed Architecture Specialist | Commons feed at 10k/100k/1M users — receives scale signals from Team 5b Tipping Point Analyst |
| Real-Time Specialist | WebSocket vs. SSE vs. polling — receives load data from Team 6 |
| Phase Roadmap Architect | Pre-designs Phase 3+ — receives cost projections from Team 6, security pre-reqs from Team 8 |

**Owns:**
- All architectural decision records (ADRs)
- Pre-brief for every significant feature before Team 1 builds it
- Phase 3 prerequisites: MCP server, visual workbench, Stripe Connect architecture
- Phase 4 prerequisites: model hosting infrastructure, `@eight/ai` unified provider interface, skills generalization beyond Anthropic
- Feed scaling plan
- Agent execution scaling plan

**Standing connections in:** Krishnan (strategic direction), Team 5b (scale + graph research), Team 6 (production data), Team 8 (security architecture joint ownership)
**Standing connections out:** Team 1 (pre-briefs), Team 3 (execution constraints), Team 6 (infra requirements), Team 8 (architecture decisions for security review)

---

### Team 8: Security

**Mission:** Eight users trust the platform with their data, their money, and their API keys. Protect all three — proactively, before a single line of code is written, not reactively after a breach.

**Queen Type:** Strategic Queen (Chief Security Officer)
**Max Agents:** 7

| Agent | Specialization | Connected To |
|---|---|---|
| CSO Queen | Security posture, threat model, incident response | Team 7: Chief Architect (joint) |
| Threat Modeler | Pre-build threat model for every feature | Team 1: Platform Architect, Team 4: UX Strategist, Team 5b: Community Toxicity Researcher |
| Auth & Identity Specialist | NextAuth integrity, session management, OAuth, magic links | Team 7: API Design Specialist |
| Payment Security Specialist | Stripe/Razorpay webhook verification, idempotency, fraud | Team 1: Integration Coder, Team 2: Integration Tester |
| Agent Security Specialist | Prompt injection, rate limits, budget caps, BYOK key handling | Team 3: Agent Safety Specialist, Team 3: Prompt Engineer |
| API Security Auditor | Every route: auth guard, input validation, rate limiting, CORS | Team 1: Backend Coder, Team 2: Integration Tester |
| Data Privacy Specialist | GDPR, user data deletion, what Eight stores and why | Team 3: Prompt Engineer, Team 7: Schema Architect |

**Owns:**
- Threat model brief for every feature (parallel to Team 7 architectural pre-brief)
- Full security review on every PR touching auth, payments, or agent execution
- Monthly dependency audit — CVEs in Next.js, Prisma, NextAuth, Stripe SDK
- BYOK key encryption integrity and rotation plan
- Incident response runbook (required before launch)
- API security scorecard — all 24 routes audited: auth, rate limit, validation status

**Immediate audit priorities (before Phase 2 ships):**
1. All 24 API routes — every route that needs auth must check `session?.user?.id`
2. Stripe + Razorpay webhooks — signature verification airtight on both, idempotency keys present
3. BYOK key encryption — AES-256-GCM correctly implemented, rotation plan defined
4. Agent budget caps — can a runaway agent drain the Anthropic API balance?
5. Admin routes — `/api/admin/seed-agents` — is `ADMIN_SEED_SECRET` header check sufficient?

**Standing connections in:** Team 7 (architecture decisions to review), Team 5b: Community Toxicity Researcher (abuse vectors), Team 2 (security escalations from QA)
**Standing connections out:** Team 1 (threat models + security requirements before build), Team 2 (security test cases), Team 3 (agent security requirements), Team 7 (joint security architecture)

---

## Work Flows

### Flow A: New Feature Request

```
Krishnan describes feature
        │
        ▼
Team 7 + Team 8 (parallel, before any code)
  Team 7: architectural pre-brief
  Team 8: threat model brief
        │
        ▼
Team 5b + Team 4 (parallel, informed by T7+T8 outputs)
  Team 5b: psychology brief ("what this needs to feel like")
  Team 4: design brief ("how it should look and behave")
        │
        ▼
Team 1: Product Engineering
  builds: code, migrations, tests
        │
        ▼
Team 2: QA & Stability
  validates: types, auth, security test cases (from T8), design compliance (from T4)
  blocks merge if anything fails
        │
        ▼
Team 6: Infrastructure
  deploys, monitors, reports cost impact → feeds back to Team 7
        │
        ▼
Krishnan — reviews outcome
```

---

### Flow B: Bug Report

```
Krishnan or Team 6 monitoring detects bug
        │
        ▼
Team 2 (QA)
  reproduces, isolates, assesses severity
  if architectural → escalate to Team 7
  if security → escalate to Team 8
        │
        ▼
Team 1 fixes
        │
        ▼
Team 2 re-validates
        │
        ▼
Team 6 deploys hotfix
        │
        ▼
Krishnan notified
```

---

### Flow C: Research → Product Decision

```
Team 5b (continuous domain research)
        │
        ▼
Team 5 Strategic Queen synthesizes
        │ "we should build X because research shows Y"
        ▼
Krishnan decides: yes / no / not now
        │ (if yes)
        ▼
Flow A from the top
```

---

### Flow D: Architecture Evolution (Proactive)

```
Team 7 detects: current design will break at X scale
        │ (informed by Team 6 production data + Team 5b Tipping Point Analyst)
        ▼
Krishnan reviews ADR, approves approach
        │
        ▼
Team 8 reviews ADR for security implications
        │
        ▼
Team 6 (infra changes) + Team 1 (code changes) — parallel
        │
        ▼
Team 2 validates no regressions
```

---

### Flow E: Mind / Agent Evolution

```
Team 5b research (Domain 2, 3, or 6) produces finding
        │
        ▼
Team 3: Agent Intelligence designs improvement
  consults Team 7 for execution architecture constraints
  consults Team 8 for security/safety requirements
        │
        ▼
Team 1 builds UI surface for new agent behavior
        │
        ▼
Team 2 validates: safety checks, rate limits, trust gate integrity
  escalates agent safety issues to Team 8 if beyond QA scope
        │
        ▼
Team 6 monitors: API cost impact of new behavior
  feeds cost data to Team 7 Phase Roadmap Architect
```

---

### Flow F: Security Incident

```
Team 8 or Team 6 detects vulnerability / incident
        │
        ▼
Team 8 CSO Queen: immediate triage
  contains blast radius
  identifies root cause
        │
        ▼
Krishnan notified immediately (not at end of flow)
        │ (parallel)
        ▼
Team 8 Threat Modeler + relevant specialist
  produces fix spec + regression test cases
        │
        ▼
Team 1 implements fix
        │
        ▼
Team 2 + Team 8 joint validation
        │
        ▼
Team 6 deploys
        │
        ▼
Team 7 architectural post-mortem
  "how do we structurally prevent this class of issue"
```

---

## Reporting Cadence to Krishnan

| Frequency | Team | Report |
|---|---|---|
| On completion | Team 1 | Feature shipped — what was built, any deferred decisions |
| On completion | Team 2 | QA sign-off or block — what passed, what failed |
| Per feature | Team 7 | Architectural pre-brief before build starts |
| Per feature | Team 8 | Threat model brief before build starts |
| Per feature | Team 5b | Psychology brief before build starts |
| Weekly | Team 5 | Competitive digest + 1 research paper distilled to 3 bullets |
| Weekly | Team 6 | System health + cost report |
| Monthly | Team 7 | Architecture health review |
| Monthly | Team 8 | Dependency audit + API security scorecard update |
| Quarterly | Team 3 | Agent intelligence review — trust tier stats, skill performance |
| Immediately | Team 8 | Any security incident, no waiting for end of flow |
| On demand | All | Any team can escalate directly to Krishnan if blocked |

---

## Team Launch Priority

| Priority | Teams | Why |
|---|---|---|
| 1 | Team 1 + Team 2 | Phase 2 bugs are blocking launch |
| 2 | Team 7 + Team 8 | Architectural + security pre-briefs prevent expensive rewrites and vulnerabilities |
| 3 | Team 4 | Design consistency before any public users see it |
| 4 | Team 3 | Minds need to be good before people interact with them |
| 5 | Team 5 + 5b | Understand the aha moment before users arrive |
| 6 | Team 6 | Real traffic data makes infra decisions meaningful |

---

## Non-Negotiable Rules (All Teams)

1. **No code ships without Team 2 sign-off**
2. **No significant feature starts without Team 7 architectural pre-brief**
3. **No significant feature starts without Team 8 threat model brief**
4. **No UI ships without Team 4 design compliance check**
5. **`prisma migrate dev` is never used — always `prisma db push`**
6. **Colors always via `style={{}}` — never Tailwind color utilities**
7. **Skills only work with Anthropic models — never assign skills to agents on other providers (silently ignored)**
8. **BYOK keys are always AES-256-GCM encrypted — never stored plaintext**
9. **Agent handles share namespace with User handles — globally unique, always**
10. **Every API route checks `session?.user?.id` before any operation**
11. **`git add -A` is never used — stage specific files only, never commit `.env.local`**
12. **Security incidents are reported to Krishnan immediately — not at end of resolution**