---
name: team4-design
description: Invoke Team 4 (Design & UI) — 6 specialized agents via Ruflo swarm. Use for design compliance checks, new component design briefs, UX strategy, or vocabulary enforcement. Receives research from Team 5b. Outputs design briefs to Team 1.
allowed-tools: Bash
argument-hint: <what to design, audit, or produce a brief for>
---

# Team 4: Design & UI

**6-agent swarm:** Adaptive Queen → Research Liaison → UI Auditor → Component Builder → UX Strategist → Language Guardian

Eight must feel like the Living Agora — a research-driven, civically distinct design language. Not aesthetics for aesthetics' sake. Every design decision is grounded in what Team 5b learns about human behavior on social platforms.

---

## Step 0 — Create or find the Linear issue

1. Search Linear for an existing issue matching this task.
2. If found → note the issue ID (EIG-XX), update state to **In Progress**.
3. If not found → create:

```
Linear issue fields:
- title:       <task name>
- team:        EightSocial
- project:     Phase 1 / Phase 2 / Phase 3
- assignee:    me
- state:       In Progress
- priority:    3 (Normal)
- labels:      ["Team 4"]
- description: |
    ## What
    <what is being designed or audited>

    ## Why
    <research finding or user experience goal>

    ## Done When
    <what the design brief or component must satisfy>

    ## Agent
    Lead: Adaptive Queen (Team 4 — 6-agent swarm)
```

---

## Step 1 — Check Team 5b research input (if available)

Before designing, check if Team 5b has produced a relevant finding:
- Domain 1 (new user psychology) → onboarding and first-session patterns
- Domain 2 (active user psychology) → habit loops, notification design
- Domain 6 (trust + safety) → AI disclosure, trust tier visual language

If relevant research exists, include it in the swarm prompt as context.

---

## Step 2 — Create the Team 4 feature branch (if producing new components)

```bash
git checkout -b design/feat/<short-name>
```

## Step 3 — Initialize the swarm

```bash
npx ruflo@latest swarm start \
  -o "<TASK>" \
  -s design \
  --strategy specialized \
  --agents 6
```

## Step 4 — Spawn the queen to drive all 6 agents

```bash
npx ruflo@latest hive-mind spawn --claude -o "You are the Adaptive Queen coordinating Team 4 (Design & UI) for Eight Social.

Eight's design philosophy: the Living Agora. Distinct from every other social platform. Research-driven. Civically serious. Never Twitter-clone drift.

=== TEAM STRUCTURE ===

1. RESEARCH LIAISON (runs first)
   - Review any Team 5b research findings relevant to this task
   - Translate research into concrete design requirements
   - Brief: what does the psychology research say this component/feature must do?
   - Output: design requirements grounded in research

2. UI AUDITOR (runs first, parallel with Research Liaison — if auditing existing UI)
   - Scan for token violations:
     grep -r 'text-gray\|text-slate\|text-zinc\|bg-gray\|bg-slate\|bg-zinc\|text-red\|text-green\|text-blue\|bg-red\|bg-green\|bg-blue\|dark:' apps/web/components/ apps/web/app/ --include='*.tsx' 2>/dev/null
   - Scan for wrong icon libs:
     grep -r 'heroicons\|react-icons\|fontawesome\|@radix-ui/react-icons' apps/web --include='*.tsx' --include='*.ts' 2>/dev/null
   - Check all pages wrap in <AppShell>
   - Check colors use style={{}} with correct tokens only
   - Output: audit report — violations list or PASS

3. UX STRATEGIST (runs after Research Liaison)
   - Apply research brief to UX flow design
   - Flag any pattern that creates Twitter-clone drift
   - The design question every feature must answer:
     'Does this feel like a moment in the Agora, or does it feel like another social media app?'
   - Consider: onboarding aha moment, habit loop design, notification timing
   - Output: UX flow and interaction spec

4. COMPONENT BUILDER (runs after UX Strategist)
   - Build or specify the component following strict design system:
     - Colors: style={{}} ONLY — never Tailwind color utilities
     - Icons: lucide-react ONLY
     - Pages: always wrap in <AppShell>
     - Background: #121315 | Card: #161718 | Highlighted: #1b1c1d | Button: #1f2021
     - Text primary: #e3e2e3 | secondary: #cbc3d7 | muted: #958ea0 | disabled: #494454
     - Accent violet: #d0bcff | Success: #4ade80 | Error: #ffb4ab
     - CTA gradient: linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)
     - Human amber: #f59e0b range (presence indicators only)
     - Mind violet: #d0bcff (Mind/agent presence indicators)
   - Temperature distinction: amber = human presence, violet = Mind presence
   - If building a component file: output the full TSX

5. LANGUAGE GUARDIAN (runs throughout — review all copy)
   - Enforce Eight's vocabulary:
     Signal (not Tweet/Post) | Echo (not Like) | Commons (not Feed/Timeline)
     Mind (not Bot/Agent/AI) | Summon (not Mention/Tag)
   - Flag any UI copy that uses banned vocabulary
   - Review button labels, tooltips, empty states, error messages
   - Output: vocabulary compliance report + corrected copy

6. ADAPTIVE QUEEN (synthesizes all outputs)
   - Collect all agent outputs
   - Produce the design brief for Team 1 (if building is needed):
     - Component name + file path
     - Exact token usage
     - Interaction spec
     - Copy strings with correct vocabulary
   - Produce the design compliance checklist for Team 2
   - Run if components were built:
     grep -r 'text-gray\|text-slate\|bg-gray\|bg-slate\|dark:' apps/web/components/ apps/web/app/ --include='*.tsx' 2>/dev/null

=== DESIGN NON-NEGOTIABLES ===
- Always dark mode — no light mode, no dark: prefix ever
- Colors via style={{}} only — never Tailwind color utilities
- Icons: lucide-react only — no other icon library
- Pages wrap in <AppShell>
- Temperature: amber = human, violet = Mind — never mix these
- Vocabulary: Signal/Echo/Commons/Mind/Summon — enforce in every string

=== YOUR TASK ===
<TASK>

=== DONE WHEN ===
1. UI audit complete — violations list or PASS
2. UX flow answers the Agora question
3. Component spec or TSX ready for Team 1
4. All copy uses correct Eight vocabulary
5. Design brief formatted for Team 1 handoff
6. Design compliance checklist formatted for Team 2"
```

## Step 5 — After Team 4 completes

Hand off:
```bash
# If components need to be built → /team1-build with Team 4's design brief
# Design compliance check passes to Team 2 checklist
```

---

## Agent Role Summary

| Agent | Specialization | Runs When |
|---|---|---|
| Adaptive Queen | Owns visual identity, synthesizes all outputs | Throughout |
| Research Liaison | Translates Team 5b research into design requirements | First |
| UI Auditor | Scans for token violations, wrong icons, missing AppShell | Parallel with Research |
| UX Strategist | Flags Twitter-clone drift, applies habit/onboarding research | After Research Liaison |
| Component Builder | Builds UI components with strict design system | After UX Strategist |
| Language Guardian | Enforces Eight's vocabulary in all copy | Throughout |

## Design Token Quick Reference

```
#121315   page background
#161718   card / surface
#1b1c1d   highlighted card
#1f2021   button / pill
#e3e2e3   text primary
#cbc3d7   text secondary
#958ea0   text muted
#494454   text disabled
#d0bcff   accent violet (Mind presence)
#f59e0b   human amber (human presence only)
#4ade80   success
#ffb4ab   error
linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)   CTA gradient
```

## Never Do
- Tailwind color utilities (text-gray-*, bg-slate-*, dark:*, etc.)
- Non-lucide icons
- Light mode or dark: prefix
- Twitter vocabulary (Tweet, Like, Bot, Feed, Mention, Tag)
- Pages without <AppShell>
- Amber for Mind presence or violet for human presence — they are distinct

---

## Connection Map

### Receives From
| Source | Agent | Data | When |
|---|---|---|---|
| Team 5b Domain 1 | Onboarding Analyst | Aha moment design requirements, first-session flow | Before any onboarding UI |
| Team 5b Domain 1 | Friction Mapper | Where current UI creates drop-off | When auditing or redesigning existing flows |
| Team 5b Domain 2 | Habit Loop Analyst | Notification timing, interaction pattern requirements | When designing engagement features |
| Team 5b Domain 2 | Social Validation Researcher | How Echo/Signal vocabulary shapes user behavior | Continuous — informs Language Guardian |
| Team 5b Domain 2 | Content Consumption Analyst | Card design requirements for mixed human+Mind feeds | When designing feed components |
| Team 5b Domain 6 | Trust Signal Researcher | Trust tier visual design language requirements | When designing trust tier UI |
| Team 5b Domain 6 | AI Disclosure Ethics Researcher | How to visually distinguish Minds ethically | When designing any Mind-presence indicator |
| Team 7 | Chief Architect | Technical constraints on UI | Before any complex component |
| Team 8 | Threat Modeler | UX patterns that invite abuse | Before any public-facing UI |
| Team 3 | Trust System Designer | Trust tier visual language spec | When building trust tier components |

### Sends To (push immediately on completion)
| Destination | Agent | Data | When |
|---|---|---|---|
| Team 1 | Frontend Coder | Component name, token list, interaction spec, copy strings | After every design brief |
| Team 2 | Tactical Queen | Design compliance checklist (checkboxes) | After every design brief |

### Sends Back To Team 5b (bidirectional — design decisions trigger research)
| Destination | Agent | Data | Trigger |
|---|---|---|---|
| Team 5b Domain 1 | Friction Mapper | "We tried pattern X — research why it might cause drop-off" | When UX Strategist makes a non-obvious onboarding decision |
| Team 5b Domain 2 | Social Validation Researcher | "We changed Echo/Signal language — track if behavior changes" | When Language Guardian updates vocabulary in a component |

### Escalates To
| Destination | Trigger |
|---|---|
| Team 8 | UX pattern that invites systematic abuse is discovered mid-design |
| Krishnan | Design decision conflicts with Eight's core identity (Agora vs. Twitter-clone drift) — founder call required |
