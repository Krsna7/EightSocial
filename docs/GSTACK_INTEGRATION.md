# Eight Social × gstack Integration

> Automates the AI team workflow by mapping Eight's 8 teams to gstack's phase-based sprint model.
> This transforms manual team coordination into automated phase gates with real-time feedback loops.

---

## Sprint Model: Think → Plan → Build → Review → Test → Ship → Reflect

### Phase 1: THINK (Research & Validation)
**Duration:** 1-3 days  
**Owners:** Team 5 (Growth & Research) + Team 5b (Social Network Research)

**What happens:**
- Team 5b researches the problem space (user psychology, competitive context, technical constraints)
- Team 5 Strategic Queen synthesizes findings
- Output: "Why we should build this" brief

**Automation:** `@eight/think`
```bash
/eight-sprint think "feature description"
```
- Spawn Team 5b researchers across 2-3 domains
- Auto-generate research brief with source citations
- Flag if insufficient evidence for build decision
- Feed brief to Krishnan for go/no-go decision

**Gate:** Krishnan approves or rejects based on research brief

---

### Phase 2: PLAN (Architecture & Design)
**Duration:** 1-2 days  
**Owners:** Team 7 (Architecture) + Team 8 (Security) + Team 4 (Design)

**What happens:**
- Team 7 Chief Architect briefs the architecture (schema, APIs, data flow)
- Team 8 CSO briefs threat model (attack vectors, compliance, rate limits)
- Team 4 Adaptive Queen briefs visual design spec
- Output: 3 briefs (arch, security, design) that Team 1 builds against

**Automation:** `@eight/plan`
```bash
/eight-sprint plan --research-brief=[brief-id]
```
- Team 7 generates ADR (Architecture Decision Record)
- Team 8 generates threat model + test cases
- Team 4 generates Figma spec + component list
- All three outputs merged into unified "build contract"
- Parallel teams spawn automatically

**Gate:** All 3 briefs must pass before Team 1 can start

---

### Phase 3: BUILD (Engineering)
**Duration:** 3-5 days  
**Owner:** Team 1 (Product Engineering)

**What happens:**
- Team 1 builds against the unified contract from PLAN phase
- Code is written, migrations created, tests written
- Output: PR with full feature implementation

**Automation:** `@eight/build`
```bash
/eight-sprint build --plan-contract=[contract-id]
```
- Team 1 Strategic Queen decomposes work across 3-6 workers
- Each worker owns a slice of the feature
- Parallel builds with auto-dependency detection
- Commit messages auto-formatted with phase + feature ID

**Gate:** Feature must be 100% complete before code review starts

---

### Phase 4: REVIEW (Code Quality + Security)
**Duration:** 1 day  
**Owners:** Team 2 (QA) + Team 1 (Code Reviewer) + Team 8 (Security)

**What happens:**
- Team 2 runs automated code review with gstack `/review`
- Type checking, linting, security static analysis
- Team 8 Security Auditor spot-checks based on threat model from PLAN
- Output: Approval or list of blockers

**Automation:** `@eight/review`
```bash
/eight-sprint review --pr=[pr-number]
```
- Auto-run `/review` (gstack's code auditor)
- Auto-run TypeScript type check
- Auto-run security scanner
- Team 2 Integration Tester runs integration test suite
- Team 8 API Security Auditor spot-checks routes
- Parallel reviews, single approval gate

**Gate:** All checks must pass, no blockers

---

### Phase 5: TEST (Browser + Edge Cases)
**Duration:** 1-2 days  
**Owner:** Team 2 (QA)

**What happens:**
- Real browser testing of the feature (not mocked)
- Mobile + desktop, light + dark, auth + anon
- Edge cases from Team 8 threat model tested
- Output: Pass/fail + regression report

**Automation:** `@eight/test`
```bash
/eight-sprint test --pr=[pr-number]
```
- Auto-spawn browser testing with Playwright
- Test auth flows, payment flows (if applicable), permissions
- Test mobile responsiveness
- Capture screenshots for regression detection
- Team 2 Frontend Tester reviews results

**Gate:** No critical failures, regressions flagged for design

---

### Phase 6: SHIP (Deploy + Monitor)
**Duration:** 2-4 hours  
**Owner:** Team 6 (Infrastructure)

**What happens:**
- Merge to main
- Deploy to production
- Monitor for errors, performance, cost
- Output: Deployment report + cost impact

**Automation:** `@eight/ship`
```bash
/eight-sprint ship --pr=[pr-number]
```
- Auto-merge to main if all gates passed
- Auto-deploy to Vercel
- Auto-monitor: error rates, latency, API costs
- Auto-notify if anomalies detected
- Team 6 Deployment Monitor watches first 30 min

**Gate:** Deployment succeeds with no critical errors

---

### Phase 7: REFLECT (Learning Loop)
**Duration:** 2-4 hours (post-deployment)  
**Owner:** Team 7 + Team 2 + All teams

**What happens:**
- Capture what worked, what didn't
- Compare architecture to reality (did the APIs perform as designed?)
- Compare research predictions to actual user behavior (Team 5b feedback)
- Output: ADR post-mortem, learnings feed back to team memory

**Automation:** `@eight/reflect`
```bash
/eight-sprint reflect --feature=[feature-id] --data-window=[7d]
```
- Auto-collect metrics: API perf, error rates, user adoption, cost
- Team 7 Chief Architect compares to pre-build projections
- Team 5b tracks if research predictions held
- Auto-generate post-mortem ADR
- Store learnings in Ruflo AgentDB for pattern matching on future builds

**Gate:** Reflection captured for next build cycle (no technical gate)

---

## Team → Sprint Phase Mapping

| Sprint Phase | Primary Owner | Supporting Teams | Key Roles |
|---|---|---|---|
| **Think** | Team 5 + 5b | All teams (input on research scope) | Strategic Queen, Domain Leads, Synthesizer |
| **Plan** | Team 7 + 8 + 4 | Team 5b (background), Team 3 (execution constraints) | Chief Architect, Threat Modeler, Adaptive Queen |
| **Build** | Team 1 | Team 3 (skills), Team 6 (infra feasibility) | Strategic Queen, Platform Architect, Coders |
| **Review** | Team 2 | Team 1 (fixes), Team 8 (spot check) | Tactical Queen, Tester, Security Auditor |
| **Test** | Team 2 | Team 4 (regression), Team 3 (agent behavior) | Frontend Tester, Integration Tester |
| **Ship** | Team 6 | Team 1 (hotfixes), Team 7 (incident response) | Deployment Monitor, Tactical Queen |
| **Reflect** | Team 7 + 2 | Team 5b (research validation), Team 3 (cost) | Chief Architect, Tactical Queen, Domain Leads |

---

## Automation Hooks in settings.json

```json
{
  "hooks": {
    "pre-task:feature": [
      {
        "trigger": "when user says feature or build request",
        "action": "spawn @eight/think",
        "description": "Auto-start research phase"
      }
    ],
    "post-task:research-brief": [
      {
        "trigger": "when Team 5 research brief is complete",
        "action": "prompt Krishnan for go/no-go",
        "description": "Gate 1: Research approval"
      }
    ],
    "post-task:research-approval": [
      {
        "trigger": "when Krishnan approves research",
        "action": "spawn @eight/plan",
        "description": "Auto-start plan phase (Team 7+8+4 parallel)"
      }
    ],
    "post-task:plan-complete": [
      {
        "trigger": "when all 3 briefs (arch+security+design) complete",
        "action": "spawn @eight/build",
        "description": "Auto-start build phase"
      }
    ],
    "post-pr:opened": [
      {
        "trigger": "when Team 1 opens a PR",
        "action": "spawn @eight/review",
        "description": "Auto-start code review phase"
      }
    ],
    "post-task:review-passed": [
      {
        "trigger": "when all review checks pass",
        "action": "spawn @eight/test",
        "description": "Auto-start browser testing phase"
      }
    ],
    "post-task:test-passed": [
      {
        "trigger": "when all browser tests pass",
        "action": "spawn @eight/ship",
        "description": "Auto-start deployment phase"
      }
    ],
    "post-deploy": [
      {
        "trigger": "when deployment completes",
        "action": "spawn @eight/reflect",
        "description": "Auto-start reflection phase (7 days later)"
      }
    ]
  }
}
```

---

## The `/eight-sprint` Command

**Usage:**
```bash
/eight-sprint [phase] [options]
```

**Phases:**
```bash
/eight-sprint think "add creator marketplace with earnings dashboard"
/eight-sprint plan --research-brief=brief-12345
/eight-sprint build --plan-contract=contract-56789
/eight-sprint review --pr=123
/eight-sprint test --pr=123
/eight-sprint ship --pr=123
/eight-sprint reflect --feature=creator-marketplace --data-window=7d
/eight-sprint status              # Show current phase + blockers
/eight-sprint history             # Show last 10 features + outcomes
```

**What each phase does:**

### `/eight-sprint think "feature description"`
1. Parse feature description
2. Route to Team 5 Strategic Queen via Ruflo
3. Spawn Team 5b researchers (2-3 domains relevant to feature)
4. Researchers work in parallel for 1-3 days
5. Strategic Queen synthesizes into brief
6. Brief includes: why build it, what users want, competitive context, data backing
7. Prompt Krishnan for decision
8. If yes → auto-trigger `/eight-sprint plan`

### `/eight-sprint plan --research-brief=ID`
1. Parse research brief
2. Spawn Team 7 Chief Architect (parallel)
3. Spawn Team 8 CSO (parallel)
4. Spawn Team 4 Adaptive Queen (parallel)
5. Each team generates their output:
   - T7: ADR + API contract + schema changes
   - T8: Threat model + test cases
   - T4: Component spec + visual design
6. Merge outputs into unified build contract
7. Output contract to Krishnan for sign-off
8. If approved → auto-trigger `/eight-sprint build`

### `/eight-sprint build --plan-contract=ID`
1. Parse build contract
2. Spawn Team 1 Strategic Queen
3. Queen decomposes feature into 3-6 slices
4. Spawn 3-6 Team 1 workers in parallel
5. Each worker owns a slice:
   - Backend Coder: API routes + queries
   - Frontend Coder: Pages + components
   - Integration Coder: Payments/webhooks if applicable
6. Auto-detect dependencies (worker A must finish before B)
7. Parallel builds with dependency graph
8. All code merged to feature branch
9. Auto-create PR with checklist from contract
10. If Team 1 Queen approves → auto-trigger `/eight-sprint review`

### `/eight-sprint review --pr=123`
1. Fetch PR diff
2. Run gstack `/review` (code audit)
3. Run TypeScript checker
4. Run security scanner (linting, secrets check)
5. Spawn Team 2 Integration Tester
6. Spawn Team 8 API Security Auditor (spot check)
7. Parallel reviews
8. Collect results:
   - Any blockers? Return them to Team 1
   - All pass? → auto-trigger `/eight-sprint test`

### `/eight-sprint test --pr=123`
1. Spawn Playwright browser testing
2. Run test suite:
   - Desktop auth flow
   - Mobile auth flow
   - Desktop anon flow
   - Mobile anon flow
   - Payment flows (if applicable)
   - Edge cases from threat model
3. Capture screenshots for regression detection
4. Spawn Team 2 Frontend Tester
5. Parallel testing
6. Results:
   - Blockers? Return to Team 1
   - All pass? → auto-trigger `/eight-sprint ship`

### `/eight-sprint ship --pr=123`
1. Check all prior gates passed
2. Merge to main
3. Deploy to Vercel
4. Monitor for 30 min:
   - Error rates
   - API latency
   - Cost spikes
5. Spawn Team 6 Deployment Monitor
6. If errors detected:
   - Rollback or hotfix?
   - Escalate to Team 1
7. If healthy → auto-trigger `/eight-sprint reflect` (7 days later)

### `/eight-sprint reflect --feature=ID --data-window=7d`
1. Collect production data:
   - API performance vs pre-build projections
   - Error rates
   - User adoption rates
   - API cost impact
2. Spawn Team 7 Chief Architect
3. Chief Architect compares to ADR
4. Spawn Team 5b researchers (relevant domains)
5. Researchers validate if predictions held
6. Generate post-mortem ADR
7. Store learnings in Ruflo AgentDB
8. Feed learnings to next THINK phase

---

## Integration with Ruflo

**Team Spawning:**
```
/eight-sprint build --plan-contract=C123
  ↓
Spawns: Team 1 Strategic Queen (hive-mind:team-1-queen)
  ↓ which spawns:
  - Team 1 Frontend Coder (hive-mind:team-1-frontend)
  - Team 1 Backend Coder (hive-mind:team-1-backend)
  - Team 1 Integration Coder (hive-mind:team-1-integration)
  ↓
Ruflo coordinates via AgentDB memory:
  - Shared build contract
  - Dependency tracking
  - Real-time status
  - Escalation paths
```

**Memory Integration:**
Each phase stores state in Ruflo AgentDB:
- `eight/phase/current` → active phase
- `eight/feature/[id]/research-brief` → Team 5b output
- `eight/feature/[id]/build-contract` → Team 7+8+4 output
- `eight/feature/[id]/pr` → Team 1 PR number
- `eight/feature/[id]/deployment` → Team 6 results
- `eight/feature/[id]/reflection` → Team 7 post-mortem

**Escalation:**
Any phase can escalate to Krishnan if blocked:
```
Team 1 blocked on Team 7 decision?
  → /eight-sprint escalate --phase=build --reason="need arch clarification"
  → Notifies Krishnan immediately
  → Team 7 Chief Architect re-engaged
```

---

## Success Metrics

| Metric | Before gstack | Target |
|---|---|---|
| Time per feature | 7-14 days (manual) | 5-10 days (automated) |
| Review cycle time | 1-2 days | 2-4 hours |
| Testing coverage | Manual + type check | Manual + automated + browser |
| Blocker resolution | Slack/email | Automatic escalation |
| Learning captured | Ad hoc notes | Systematic ADR post-mortems |
| Team coordination overhead | High (manual) | Low (automation) |

---

## Transition Plan

**Week 1:** Set up automation
- Configure hooks in settings.json
- Deploy `/eight-sprint` command
- Create Ruflo team spawning configs
- Train teams on new commands

**Week 2:** Run in dry-run mode
- Start with 1-2 small features
- Use `/eight-sprint status` to monitor
- Capture any missing gates or edge cases
- Adjust hooks based on feedback

**Week 3-4:** Full deployment
- All new features use sprint model
- Legacy features on old workflow (optional)
- Weekly metrics review with Krishnan
- Refine based on outcomes

---

## FAQ

**Q: Does this replace the cross-team agent network?**  
A: No! The network is the *content* of each phase. THINK uses Team 5b research that normally feeds all teams. PLAN uses Team 7 architecture that normally briefs Team 1. The sprint model just *automates when* information flows.

**Q: What if a phase fails?**  
A: Sprint stops. Team lead is notified. Escalation path to Krishnan if needed. Can re-run that phase or entire feature.

**Q: Can phases run in parallel?**  
A: Mostly serial (Think → Plan → Build → Review → Test → Ship → Reflect). Within a phase, yes (e.g., Team 7 + 8 + 4 in parallel during PLAN). Future version could do true DAG-based scheduling.

**Q: What about bugfixes?**  
A: Shortcut workflow: Bug → Team 2 triage → Team 1 fix → Review → Test → Ship. No THINK/PLAN needed (use flow B from TEAMS.md).

**Q: Can Krishnan jump into the middle?**  
A: Yes. `/eight-sprint pause` stops current phase. Krishnan can request re-work or escalation. `/eight-sprint resume` continues.

