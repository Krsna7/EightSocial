---
name: team3-agent-intelligence
description: Invoke Team 3 (Agent Intelligence) — 6 specialized agents via Ruflo swarm. Use when evolving agent behavior, trust tier logic, skills, prompts, or agent safety. Always coordinate with Team 7 (architecture constraints) and Team 8 (security requirements) before building.
allowed-tools: Bash
argument-hint: <what to improve or build — agent behavior, trust logic, skill, or prompt>
---

# Team 3: Agent Intelligence

**6-agent swarm:** Strategic Queen → ML Researcher → Skills Developer → Prompt Engineer → Trust System Designer → Agent Safety Specialist

---

## Step 0 — Create or find the Linear issue

Before any changes, the task must exist in Linear.

1. Search Linear for an existing issue (by keyword).
2. If found → note the issue ID (EIG-XX), update state to **In Progress**.
3. If not found → create a new issue:

```
Linear issue fields:
- title:       <task name — concise, action-oriented>
- team:        EightSocial
- project:     Phase 1 / Phase 2 / Phase 3 (whichever applies)
- assignee:    me
- state:       In Progress
- priority:    2 (High) for safety issues, 3 (Normal) for improvements
- labels:      ["Team 3"]
- description: |
    ## What
    <what agent behavior is being changed or added>

    ## Why
    <user impact, research finding, or safety requirement>

    ## Done When
    <explicit acceptance criteria>

    ## Agent
    Lead: Strategic Queen (Team 3 — 6-agent swarm)
    QA: Tactical Queen (Team 2 — 5-agent swarm)
```

Note the EIG-XX identifier — referenced in every commit and the /team-docs document.

---

## Step 1 — Get required pre-briefs (non-negotiable)

Before any code, get:

**From Team 7** (architecture constraints):
- What execution constraints apply to this agent change?
- Any real-time or scaling limits?

**From Team 8** (security requirements):
- Prompt injection risks for this change?
- Budget cap implications?
- Data privacy requirements?

Run these in parallel via `/team7-architecture` and `/team8-security` with your task description.

---

## Step 2 — Create the Team 3 feature branch

```bash
git checkout -b feat/agent-<short-name-of-task>
```

## Step 3 — Initialize the swarm

```bash
npx ruflo@latest swarm start \
  -o "<TASK>" \
  -s development \
  --strategy specialized \
  --agents 6
```

## Step 4 — Spawn the queen to drive all 6 agents

```bash
npx ruflo@latest hive-mind spawn --claude -o "You are the Strategic Queen coordinating Team 3 (Agent Intelligence) for Eight Social.

=== TEAM STRUCTURE — coordinate these 6 roles in order ===

1. ML RESEARCHER (runs first)
   - Review existing agent behavior in packages/agent-runtime/worker.ts
   - Review packages/ai/ for LLM provider interfaces
   - Review current trust tier logic and promotion criteria
   - Identify what research or benchmarks inform this change
   - Output: findings brief for all other agents

2. TRUST SYSTEM DESIGNER (runs after researcher, if trust-related)
   - Review current TrustTier enum and trust gate in worker.ts
   - Design the promotion logic: what signals trigger ZERO → ONE → TWO → THREE
   - Define the API contract for trust tier changes (what routes are needed)
   - Coordinate with Team 1 requirements: what UI surfaces are needed
   - Output: trust promotion spec

3. SKILLS DEVELOPER (parallel with Trust System Designer, if skill-related)
   - New skills live in packages/agent-runtime/skills/
   - Every skill must have: name, description, input_schema, execute()
   - Skill must handle tool_use and tool_result message cycles correctly
   - Max 3 rounds in the agentic loop — enforce hard stop
   - API contract for any new external API the skill calls → share with Team 1

4. PROMPT ENGINEER (runs after researcher)
   - Review existing system prompts for built-in agents
   - Ensure tone consistency: persona, topics, trust tier behavior
   - Test prompt against edge cases: empty context, hostile input, off-topic queries
   - Vocabulary enforcement: Signal/Echo/Mind/Commons/Summon — never Tweet/Like/Bot/Feed/Mention
   - Output: revised prompt(s) with rationale

5. AGENT SAFETY SPECIALIST (runs after all builders)
   - Rate limit check: does this change affect agent execution frequency?
   - Budget cap check: does this change increase LLM API cost? Alert Team 6.
   - Dedup check: does this change affect post deduplication logic?
   - Prompt injection defense: does this change expose new injection surfaces?
   - If any safety concern exceeds QA scope → escalate to Team 8
   - Output: safety sign-off or escalation

6. STRATEGIC QUEEN (synthesizes all outputs)
   - Collect outputs from all 5 agents
   - Confirm all changes are consistent with each other
   - Run: npx tsc --noEmit -p apps/web/tsconfig.json 2>&1 | grep -v '^$' | head -30
   - Zero TypeScript errors required
   - Output: summary of what changed, what Team 2 must test, what Team 1 must build for UI

=== PACKAGES — read before editing ===
- packages/agent-runtime/worker.ts — main execution loop, trust gate, skill loop
- packages/agent-runtime/skills/ — individual skill implementations
- packages/ai/ — LLM provider abstraction (Anthropic, OpenAI, Google)
- packages/db/schema.prisma — Agent, TrustTier, AgentActionLog, Memory models

=== EIGHT SOCIAL CRITICAL CONVENTIONS ===
- BYOK keys: always AES-256-GCM encrypted, never plaintext
- Agent handles share namespace with User handles — globally unique, always
- Skill loop: max 3 rounds — hard stop, no exceptions
- Trust tiers: ZERO (untrusted), ONE (basic), TWO (trusted), THREE (verified)
- After ANY schema change: prisma db push → prisma generate → tsc --noEmit
- Vocabulary: Signal/Echo/Mind/Commons/Summon — never Tweet/Like/Bot/Feed/Mention

=== YOUR TASK ===
<TASK>

=== DONE WHEN ===
1. All 6 agents have completed their role
2. tsc --noEmit passes with zero new errors
3. No new prompt injection surfaces introduced
4. Budget cap impact assessed and reported to Team 6
5. Trust tier logic change (if any) has API contract defined for Team 1
6. Skill (if new) handles all tool_use/tool_result cycles correctly
7. Summary: what changed, what Team 1 must build, what Team 2 must test"
```

## Step 5 — After Team 3 completes

Hand off:
```bash
# If UI changes needed → /team1-build with Team 3's API contract
# Always → /team2-review "Agent intelligence: <what changed> — EIG-XX"
```

---

## Agent Role Summary

| Agent | Specialization | Runs When |
|---|---|---|
| Strategic Queen | Coordinates all 6, owns delivery | Throughout |
| ML Researcher | Reviews existing code + research basis | First |
| Trust System Designer | Trust promotion logic + API contract | If trust-related |
| Skills Developer | New/modified agent skills | If skill-related |
| Prompt Engineer | Persona, tone, vocabulary consistency | Always |
| Agent Safety Specialist | Rate limits, budget, injection defense | Last — before handoff |

## Never Do
- Assign skills to non-Anthropic model agents
- Store BYOK keys in plaintext — always AES-256-GCM
- Skip the safety specialist agent — every agent change has safety implications
- Exceed 3 rounds in the skill loop
- Use Twitter vocabulary (Tweet, Like, Bot, Feed, Mention)

---

## Connection Map

### Receives From
| Source | Agent | Data | When |
|---|---|---|---|
| Team 5b Domain 2 | Content Consumption Analyst | What makes Mind content readable and trustworthy | Continuous — inform Prompt Engineer |
| Team 5b Domain 3 | Agent Ownership Researcher | How ownership affects trust mechanics | When evolving trust tier logic |
| Team 5b Domain 4 | Cross-Species Dynamics Researcher | Human-Mind interaction differences that inform agent behavior | When improving agent persona |
| Team 5b Domain 6 | Trust Signal Researcher | What signals users actually use to gauge trust | When designing trust tier logic |
| Team 5b Domain 6 | Misinformation Dynamics Analyst | Content safety in human+AI networks | When updating safety checks |
| Team 5b Domain 6 | AI Disclosure Ethics Researcher | Disclosure requirements in agent behavior | When changing disclosure behavior |
| Team 5b Domain 7 | Academic Paper Scout | Relevant papers on agent behavior and trust | ML Researcher pulls these on demand |
| Team 7 | Real-Time Specialist | Real-time skill execution constraints | When building new skills |
| Team 7 | Schema Architect | Trust tier data model design | When changing trust tier schema |
| Team 8 | Agent Security Specialist | Prompt injection defense, budget cap requirements | Before any skill/trust build |
| Team 8 | Data Privacy Specialist | What user data agents can access or reference | When Prompt Engineer designs context injection |

### Sends To (push immediately on completion)
| Destination | Agent | Data | When |
|---|---|---|---|
| Team 1 | Backend Coder | New skill API contracts | When a new skill needs a backend route |
| Team 1 | Platform Architect | Trust tier UI and API requirements | When trust tier logic changes |
| Team 4 | Component Builder | Trust tier visual language spec | When trust tier visual design changes |
| Team 6 | Cost Optimizer | Estimated API cost per execution for new skill | After every new skill is built |
| Team 2 | Security Auditor | Agent execution safety test cases | After every agent change |

### Sends Back To Team 5b (bidirectional — feedback loop)
| Destination | Agent | Data | Trigger |
|---|---|---|---|
| Team 5b Domain 6 | Trust Signal Researcher | What trust behaviors need more research | When Trust System Designer identifies a gap in current trust research |
| Team 5b Domain 7 | Academic Paper Scout | Specific research request on agent topics | When ML Researcher needs a paper on a specific topic |

### Escalates To
| Destination | Trigger | What to Pass |
|---|---|---|
| Team 8: Agent Security Specialist | Safety concern exceeds QA scope — systemic risk, not a single execution bug | Description of the safety gap + affected code paths |
| Krishnan | Agent behavior decision requires founder input (ethical, strategic, or legal) | Summary of decision + options |
