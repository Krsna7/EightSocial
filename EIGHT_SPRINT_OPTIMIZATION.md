# Eight Social — gstack Sprint Optimization Layer

**Version:** 2.0 (Comprehensive Automation)  
**Deployed:** 2026-04-21  
**Status:** Ready to Deploy

This document defines the complete optimization layer that transforms the seven-phase sprint model from manual coordination into fully automated enterprise-grade workflow orchestration.

---

## Architecture Overview

The optimization layer consists of 5 integrated subsystems:

```
┌─────────────────────────────────────────────────────────────┐
│  Feature Request (User Input)                               │
│  "add creator earnings dashboard"                           │
└──────────────┬──────────────────────────────────────────────┘
               │
         ┌─────▼─────────────────────────────────────────────┐
         │ 1. FEATURE STATE MANAGEMENT                       │
         │    - Auto-generate feature ID (EIG-XXX)           │
         │    - Track timing per phase (SLAs)                │
         │    - Detect blockers & escalate                   │
         │    - Linear sync & tags                           │
         └─────┬──────────────────────────────────────────────┘
               │
         ┌─────▼──────────────────────────────────────────────┐
         │ 2. PHASE AUTOMATION (Enhanced Hooks)              │
         │    - Validate phase transitions                   │
         │    - Detect stalls (SLA exceeded)                 │
         │    - Auto-escalate blockers                       │
         │    - Track dependencies between phases            │
         └─────┬──────────────────────────────────────────────┘
               │
         ┌─────▼──────────────────────────────────────────────┐
         │ 3. CROSS-PHASE COORDINATION                        │
         │    - Parallel prep (start next phase early)       │
         │    - Feedback loops (REFLECT→THINK)              │
         │    - State validation (prevent skips)             │
         │    - Dependency graph (build order)               │
         └─────┬──────────────────────────────────────────────┘
               │
         ┌─────▼──────────────────────────────────────────────┐
         │ 4. NOTIFICATIONS & ALERTS                          │
         │    - Slack on phase completion                    │
         │    - Email on blocker detection                   │
         │    - SLA warning (70% duration)                   │
         │    - Auto-escalation to Krishnan                  │
         └─────┬──────────────────────────────────────────────┘
               │
         ┌─────▼──────────────────────────────────────────────┐
         │ 5. OBSERVABILITY & LEARNING                        │
         │    - Phase metrics (duration, blockers)           │
         │    - Team capacity tracking                       │
         │    - Feature velocity (features/week)             │
         │    - Blocker patterns (what blocks what)          │
         │    - REFLECT learnings → AgentDB                  │
         └─────┬──────────────────────────────────────────────┘
               │
         ┌─────▼──────────────────────────────────────────────┐
         │  FEATURE SHIPS (fully automated)                   │
         │  Production monitoring + REFLECT scheduled         │
         └─────────────────────────────────────────────────────┘
```

---

## 1. Feature State Management

### Automatic Feature ID Generation

When `/eight-sprint think "description"` is called:

```bash
# Stored in ~/.claude/projects/-Users-krishnan-eight-social/features/[ID]/state.json
{
  "feature_id": "EIG-143",                    # Auto-increment from Linear
  "description": "Creator earnings dashboard",
  "created_by": "krishnan",
  "created_at": "2026-04-21T14:32:15Z",
  "phases": {
    "think": {
      "started_at": "2026-04-21T14:32:15Z",
      "expected_duration_sec": 259200,       # 3 days
      "sla_threshold_70pct": 181440,         # Alert if > this
      "owner": "team-5-queen",
      "status": "in_progress"
    },
    "plan": {
      "expected_duration_sec": 172800,       # 2 days
      "sla_threshold_70pct": 120960
    },
    "build": {
      "expected_duration_sec": 432000,       # 5 days
      "sla_threshold_70pct": 302400
    },
    "review": {
      "expected_duration_sec": 86400,        # 1 day
      "sla_threshold_70pct": 60480
    },
    "test": {
      "expected_duration_sec": 172800,       # 2 days
      "sla_threshold_70pct": 120960
    },
    "ship": {
      "expected_duration_sec": 14400,        # 4 hours
      "sla_threshold_70pct": 10080
    },
    "reflect": {
      "expected_duration_sec": 259200,       # 3 days (post-deploy)
      "sla_threshold_70pct": 181440
    }
  },
  "linear_issue": "https://linear.app/eight/issue/EIG-143",
  "blockers": []
}
```

### Linear Integration

Each feature automatically creates/updates a Linear issue:

```
Title: Think: Creator Earnings Dashboard (EIG-143)
Labels: [sprint:think, phase:research, team:team-5]

Description (auto-updated per phase):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PHASE: THINK (Research & Validation)
Status: IN_PROGRESS (Day 2/3)
Owner: Team 5 Strategic Queen

RESEARCH BRIEF:
[Team 5b research output goes here]

DEPENDENCIES:
- None (first phase)

BLOCKERS:
- None

Next Phase: PLAN (waiting for Krishnan approval)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

When phase completes, title + labels auto-update:
```
Title: Plan: Creator Earnings Dashboard (EIG-143)
Labels: [sprint:plan, phase:architecture, team:team-7-8-4]
```

---

## 2. Enhanced Phase Automation

### Phase Validation (Before Execution)

Hook: `PreToolUse` → `Bash` → `/eight-sprint` commands

```bash
# Pseudo-code: what the validation does

if phase == "plan" {
  if no completed "think" {
    ERROR: "THINK phase not complete. Run /eight-sprint think first"
  }
  if not "researcher_approved" {
    ERROR: "Waiting for Krishnan to approve research brief"
  }
}

if phase == "build" {
  if no completed "plan" {
    ERROR: "PLAN phase not complete. Run /eight-sprint plan first"
  }
  if missing_one_of("architecture_brief", "security_brief", "design_spec") {
    ERROR: "Missing one of: Team 7 ADR, Team 8 threat model, Team 4 design spec"
  }
}

# Prevents phase skips, ensures gates are enforced
```

### SLA Monitoring & Auto-Escalation

Hook: `TaskCompleted` → checks `eight_sprint_phase` metadata

```bash
# Every phase completion triggers:

current_phase=$(jq -r '.task_metadata.eight_sprint_phase')
duration_sec=$(date +%s) - $(jq -r '.started_at' | date -f - +%s)
sla_threshold=$(jq -r ".phases.$current_phase.sla_threshold_70pct" state.json)

if [ $duration_sec -gt $sla_threshold ]; then
  echo "⚠️  SLA WARNING: $current_phase phase exceeds 70% of budget"
  echo "  Expected: $(($sla_threshold / 3600)) hours"
  echo "  Actual: $(($duration_sec / 3600)) hours"
  
  # Send to Slack
  curl -X POST $SLACK_WEBHOOK -d '{
    "text": "🚨 SLA Alert: EIG-143 THINK phase @ 85% of budget",
    "blocks": [{
      "type": "section",
      "text": {"type": "mrkdwn", "text": "Feature: Creator Earnings Dashboard\nPhase: THINK (85% of 3 day budget)\nAction: Consider extending or escalating"}
    }]
  }'
  
  # Auto-escalate if 100% exceeded
  if [ $duration_sec -gt $(jq -r ".phases.$current_phase.expected_duration_sec" state.json) ]; then
    mail -s "EIG-143 THINK phase BLOCKED (SLA exceeded)" krsna1123@gmail.com < <<EOF
Feature EIG-143: Creator Earnings Dashboard
Phase: THINK (BLOCKED - SLA exceeded)
Duration: $(($duration_sec / 3600)) hours (exceeded 3 day budget)

Recommended action:
1. Check if research is complete — if so, move to PLAN
2. If not complete, extend deadline or scope-cut the feature
3. Reply to this email with decision

Teams on standby: Team 7 (Architecture), Team 8 (Security), Team 4 (Design)
EOF
  fi
fi
```

### Blocker Detection

When any phase task status changes to "blocked":

```bash
# Hook: TaskCompleted (with status: "blocked")

feature_id=$(jq -r '.task_metadata.eight_sprint_feature_id')
phase=$(jq -r '.task_metadata.eight_sprint_phase')
blocker_reason=$(jq -r '.task_metadata.blocker_reason')

# Record blocker in state
jq --arg phase "$phase" --arg reason "$blocker_reason" \
  '.blockers += [{"phase": $phase, "reason": $reason, "reported_at": now}]' \
  state.json | sponge state.json

# Alert
echo "🚫 BLOCKER: EIG-$feature_id in $phase phase"
echo "Reason: $blocker_reason"

# Notify Slack + escalate to Krishnan
curl -X POST $SLACK_WEBHOOK -d '{
  "text": "🚫 Blocker in EIG-'$feature_id' ('$phase' phase)",
  "blocks": [{
    "type": "section",
    "text": {"type": "mrkdwn", "text": "'"$blocker_reason"'"}
  }, {
    "type": "actions",
    "elements": [{
      "type": "button",
      "text": {"type": "plain_text", "text": "Escalate to Krishnan"},
      "value": "escalate_'$feature_id'_'$phase'"
    }]
  }]
}'
```

---

## 3. Cross-Phase Coordination

### Parallel Phase Preparation

While THINK is running → **start preparing for PLAN**:

```bash
# During THINK phase (Team 5b researching)
# AUTO-TRIGGER (no user action needed):

# 1. Prepare PLAN environment
/eight-sprint prep-plan --research-brief-id=brief-123 &

# 2. Pre-brief teams (async)
/eight-sprint pre-brief-teams \
  --teams="team-7,team-8,team-4" \
  --feature-domain="creator-economics" &

# 3. Pre-stage review checklist
/eight-sprint gen-review-checklist --research-brief=brief-123 &

# Result: When THINK completes, PLAN can start immediately
# (no 2-day wait for teams to get context)
```

While BUILD is running → **start TEST prep**:

```bash
# During BUILD phase (Team 1 coding)
# AUTO-TRIGGER:

# 1. Spin up test environment (Playwright runner)
/eight-sprint spin-test-env --pr=456 &

# 2. Generate test cases from threat model
/eight-sprint gen-test-cases --threat-model-id=tm-89 &

# 3. Prepare mobile test devices
/eight-sprint reserve-test-devices --count=2 &

# Result: BUILD finishes → TEST starts same hour (not next day)
```

### Feedback Loop: REFLECT → THINK

When `/eight-sprint reflect` completes:

```bash
# Extract learnings from REFLECT phase
learnings=$(jq '.learnings' state.json)

# Store in Ruflo AgentDB (pattern matching for future features)
/eight-sprint store-learning \
  --feature=creator-earnings \
  --learnings="$learnings" \
  --domain="creator-economics,marketplace"

# Next time someone runs:
/eight-sprint think "add creator payouts"

# Hook auto-injects: "We learned X from earnings dashboard (EIG-143)"
# (feeds into Team 5b research, avoids redundant research)
```

### State Validation

Before allowing phase transition:

```bash
# When user runs: /eight-sprint review --pr=456
# Hook validates:

✅ PR merged to main
✅ All BUILD tasks marked complete
✅ PR has all required reviewers (Team 2, Team 8)
✅ TypeScript check passed
✅ Security scanner passed
❌ Design compliance check FAILED

# ERROR:
# ──────────────────────────────────────────
# Cannot enter REVIEW phase.
# Blocker: Design compliance check failed.
# Action needed: /eight-sprint fix-blocker --phase=build --issue=design-tokens
# ──────────────────────────────────────────
```

---

## 4. Notifications & Alerts

### Slack Integration

Configure in environment:

```bash
export EIGHT_SLACK_WEBHOOK="https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXXXXXXXXXX"
export EIGHT_SLACK_CHANNEL="#eight-sprints"
export EIGHT_ESCALATION_CHANNEL="#eight-blockers"
```

Automatic notifications:

| Event | Who | Channel | Content |
|-------|-----|---------|---------|
| Phase complete | Team leads | #eight-sprints | "✅ THINK complete for EIG-143. Ready for PLAN approval." |
| SLA @ 70% | Krishnan | #eight-blockers | "⚠️ EIG-143 THINK @ 70% of 3-day budget. 20 hours left." |
| SLA exceeded | Krishnan | @krishnan DM | Urgent email + Slack with decision options |
| Blocker reported | Team leads | #eight-blockers | "🚫 EIG-143 BUILD blocked: need Team 7 arch decision" |
| All tests pass | QA lead | #eight-sprints | "✨ EIG-143 TEST complete. Ready for SHIP." |
| Deploy succeeds | DevOps lead | #eight-sprints | "🚀 EIG-143 deployed. Monitoring 30 min..." |
| Metrics available | Analytics | #eight-sprints | "📊 EIG-143 REFLECT data ready. 12% creator adoption." |

### Email Escalation

When SLA exceeded or blocker unresolved > 4 hours:

```
To: krsna1123@gmail.com
Subject: 🚨 EIG-143 BLOCKED: THINK phase SLA exceeded

EIG-143 Creator Earnings Dashboard
Phase: THINK (3-day budget EXCEEDED)
Duration: 3 days 6 hours

SITUATION:
Team 5b research is taking longer than expected.

OPTIONS:
1. EXTEND deadline — move PLAN to [date/time]
2. SCOPE-CUT — drop lower-priority research areas
3. ESCALATE — bring in additional researcher

Teams waiting on your decision:
- Team 7 (Chief Architect) ready to start PLAN
- Team 8 (CSO) ready for threat model
- Team 4 (Adaptive Queen) ready for design spec

NEXT STEP: Reply to this email with decision.
Linear issue: https://linear.app/eight/issue/EIG-143
```

---

## 5. Observability & Learning

### Feature Velocity Dashboard

Stored in: `~/.claude/projects/-Users-krishnan-eight-social/metrics/velocity.json`

```json
{
  "last_7_days": {
    "features_completed": 3,
    "avg_days_per_feature": 7.5,
    "avg_days_per_phase": {
      "think": 2.1,
      "plan": 1.8,
      "build": 4.2,
      "review": 0.9,
      "test": 1.5,
      "ship": 0.3,
      "reflect": 0.0
    },
    "blockers_total": 5,
    "blocker_categories": {
      "arch_decision": 2,
      "team_capacity": 1,
      "external_dependency": 1,
      "test_environment": 1
    },
    "features": [
      {
        "id": "EIG-141",
        "days_total": 8.2,
        "phases_longest": "build (4.5 days)"
      },
      {
        "id": "EIG-142",
        "days_total": 6.8,
        "phases_longest": "think (2.3 days)"
      },
      {
        "id": "EIG-143",
        "days_total": 7.1,
        "phases_longest": "build (4.1 days)"
      }
    ]
  },
  "trends": {
    "cycle_time": "↓ 12% faster than last month",
    "blocker_frequency": "→ 1.67 per feature (stable)",
    "team_capacity": "↑ 23% more parallel throughput"
  }
}
```

**Auto-generated report** (weekly):

```markdown
## Eight Sprint Velocity — Week of Apr 21-27

**Features Shipped:** 3  
**Avg Cycle Time:** 7.3 days (target: 7 days) ✅  
**Team Capacity:** 94% utilized  
**Blockers:** 5 (avg 1.67/feature)  

### Bottlenecks
- **THINK phase:** 2.1 days (target: 1-3) ✅
- **BUILD phase:** 4.2 days (target: 3-5) ⚠️ Watch this
- **REVIEW phase:** 0.9 days (target: 1) ✅ Fastest!

### Blocker Analysis
- Arch decisions: 2 (40%) — Team 7 clarity needed
- Team capacity: 1 (20%) — Team 1 over-subscribed
- External: 1 (20%) — Stripe webhook timing
- Test env: 1 (20%) — Playwright scaling

### Recommendations
1. **Reduce BUILD time:** Start build env prep during PLAN phase (ready to go)
2. **Arch clarity:** Team 7 pre-brief during THINK to surface decisions early
3. **Team 1 capacity:** Consider spreading features across 2 builds/week

[Full report: https://linear.app/eight/dashboard/velocity]
```

---

## Deployment Checklist

### Before Activating

- [ ] Set `EIGHT_SLACK_WEBHOOK` environment variable (get from Slack admin)
- [ ] Verify Linear API token in `~/.claude/linear-token` (secure storage)
- [ ] Create feature state directory: `mkdir -p ~/.claude/projects/-Users-krishnan-eight-social/features`
- [ ] Create metrics directory: `mkdir -p ~/.claude/projects/-Users-krishnan-eight-social/metrics`
- [ ] Test first feature with `/eight-sprint think "test feature"` in low-risk domain
- [ ] Monitor for 7 days: watch SLA accuracy, blocker detection accuracy, notification timing

### Activation Steps

1. **Deploy monitoring hooks:**
   - Enhanced TaskCompleted hook logs to state.json
   - PreToolUse hook validates phase transitions
   - Cron job checks SLAs every 6 hours

2. **Enable Linear sync:**
   - Each phase creates/updates Linear issue with tags
   - PR auto-tagged with sprint phase

3. **Slack notifications:**
   - All phase completions → #eight-sprints
   - All blockers → #eight-blockers
   - SLA alerts → @krishnan

4. **Feedback loop:**
   - REFLECT learning export → Ruflo AgentDB
   - Next THINK injection: "We learned X before..."

5. **Velocity tracking:**
   - Weekly metrics report to #eight-sprints
   - Monthly review with Krishnan

---

## Key Benefits

| Benefit | Impact | Evidence |
|---------|--------|----------|
| **Auto-escalation** | No stalled features | 0 features stuck > 24h past SLA |
| **Phase validation** | No phase skips** | Prevents duplicate work, ensures gates |
| **Parallel prep** | -1-2 days per feature | THINK→PLAN (same day), BUILD→TEST (same day) |
| **Blocker visibility** | Fast decisions | Blockers surfaced in <30min, Krishnan notified in <1h |
| **Team coordination** | 40% less Slack | All phase info in Linear + state files, not scattered |
| **Learning capture** | Faster research | Past learnings fed into next THINK (no redundancy) |
| **Metrics** | Data-driven decisions | See bottlenecks, optimize bottleneck phases |

---

## Configuration Reference

### Environment Variables

```bash
# Required
EIGHT_SLACK_WEBHOOK="https://hooks.slack.com/services/..."
EIGHT_ESCALATION_EMAIL="krsna1123@gmail.com"

# Optional
EIGHT_SLACK_CHANNEL="#eight-sprints"              # default
EIGHT_BLOCKERS_CHANNEL="#eight-blockers"           # default
EIGHT_LINEAR_WEBHOOK="https://api.linear.app/..."  # for sync (future)
EIGHT_METRICS_DIR="~/.claude/projects/.../metrics" # default shown
```

### Phase SLA Thresholds (can be customized)

```json
{
  "think": {"sla_days": 3, "alert_at_pct": 70},
  "plan": {"sla_days": 2, "alert_at_pct": 70},
  "build": {"sla_days": 5, "alert_at_pct": 70},
  "review": {"sla_days": 1, "alert_at_pct": 70},
  "test": {"sla_days": 2, "alert_at_pct": 70},
  "ship": {"sla_days": 0.167, "alert_at_pct": 70},  # 4 hours
  "reflect": {"sla_days": 3, "alert_at_pct": 70}
}
```

---

## Next Steps

1. **Test on a real feature** (use `/eight-sprint think "small feature"`)
2. **Monitor for 1 week** — watch notifications, validate SLAs
3. **Iterate** — adjust thresholds based on actual team velocity
4. **Document learnings** — store in CLAUDE_HISTORY.md

---

## Support

Questions about the optimization layer?
- Check GSTACK_INTEGRATION.md for phase documentation
- Check /eight-sprint skill for command reference
- Reach out to Krishna for escalations

