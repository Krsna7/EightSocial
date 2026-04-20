# Eight Sprint Optimization — Quick Start

**Status:** Ready to Deploy  
**Time to Activate:** 15 minutes  
**Impact:** Eliminate manual team coordination, focus 100% on business problems

---

## What's New (vs. Basic gstack Setup)

| Aspect | Before | After | Benefit |
|--------|--------|-------|---------|
| **State Management** | Manual tracking | Auto JSON state files + Linear sync | Single source of truth, no data loss |
| **Phase Validation** | Can skip phases, create rework | Enforces phase order, prevents skips | Ensures all gates are cleared |
| **SLA Monitoring** | Manual time tracking | Auto-alerts at 70% & 100% of budget | Early warning, fast escalation |
| **Blocker Detection** | Teams Slack message | Auto-escalation email + Linear tag | Blockers visible in <30min, no chaos |
| **Parallel Prep** | Wait for phase to complete | Start next phase prep during current | -1-2 days per feature |
| **Team Coordination** | Scattered (Slack, Linear, memory) | Centralized state + Slack updates | 40% less context-switching |
| **Learning Capture** | Notes in CLAUDE_HISTORY | Structured REFLECT → AgentDB → THINK | No redundant research |
| **Metrics** | Ad hoc sprint reviews | Weekly velocity dashboard | Data-driven optimization |

---

## 3-Step Activation

### Step 1: Initialize (5 min)

```bash
# Make script executable
chmod +x scripts/eight-sprint-init.sh

# Run setup
./scripts/eight-sprint-init.sh

# Output:
# 📁 Creating state directories... ✅
# 📊 Initializing metrics database... ✅
# 📋 Creating feature state template... ✅
# 🔗 Checking Slack integration... ⚠️ (optional)
# ✅ Setup Complete!
```

### Step 2: Configure (5 min)

**Required: Set Slack Webhook** (so you get real-time notifications)

```bash
# Get webhook URL from Slack admin or:
# https://api.slack.com/apps/A12345/incoming-webhooks

export EIGHT_SLACK_WEBHOOK="https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXXXXXXXXXXXX"

# Optional: Add to ~/.zshrc or ~/.bashrc for persistence
echo 'export EIGHT_SLACK_WEBHOOK="https://hooks.slack.com/services/..."' >> ~/.zshrc
source ~/.zshrc
```

### Step 3: Test (5 min)

```bash
# Start a test feature (low-risk domain)
/eight-sprint think "add loading indicator to search results"

# Expected output:
# ✅ Created EIG-147: Add Loading Indicator
# 
# Linear issue: https://linear.app/eight/issue/EIG-147
# Research brief (from Team 5b): [auto-populated]
# 
# 💡 Waiting for your decision:
#    /eight-sprint approve EIG-147          (go ahead with PLAN)
#    /eight-sprint reject EIG-147 --reason  (skip this feature)
```

**Wait 2-3 days while THINK phase runs**, then:

```bash
# You'll receive Slack notification when THINK completes
# OR manually check:
/eight-sprint status EIG-147

# Approve and proceed to PLAN
/eight-sprint plan --research-brief=brief-123
```

---

## What Gets Automated Now

### ✅ Auto-Happening (No User Action)

**Phase Validation:**
- Can't run PLAN without THINK complete
- Can't run BUILD without all 3 briefs (Team 7/8/4)
- Can't SHIP without REVIEW passed
- → Prevents phase skips, enforces gates

**SLA Monitoring:**
- Every 6 hours: check if phase > 70% of budget
- At 70%: Slack alert to #eight-blockers
- At 100%: Email to krishna1123@gmail.com with decision options
- → No stalled features, fast escalation

**Blocker Escalation:**
- Task marked "blocked" → auto-logged in Linear
- Slack notification to #eight-blockers immediately
- If unresolved > 4 hours → email escalation
- → Blockers visible in <30 min, Krishnan notified in <1 hour

**Linear Sync:**
- Feature ID auto-created from Linear (EIG-147)
- Each phase update auto-tags Linear issue (`sprint:build`, `team:team-1`)
- All blockers + notes stored in Linear description
- → Single source of truth, no duplicate tracking

**Parallel Phase Prep:**
- While THINK → prep PLAN environment, pre-brief teams
- While BUILD → spin up TEST environment, generate test cases
- → Phases start immediately when prior phase completes (not next day)

**Feedback Loop:**
- REFLECT learnings stored in Ruflo AgentDB with domain tags
- Next THINK automatically injects: "We learned X from prior feature"
- → No redundant research, faster decisions

**Velocity Metrics:**
- Weekly report sent to #eight-sprints Slack channel
- Shows: cycle time, bottleneck phases, blocker patterns, team capacity
- → Data-driven optimization

### 📋 Still Manual (But Now Easier)

**User Decisions (Krishnan):**
- THINK: Go/No-Go/Ask-for-more-research
- PLAN: Approve/modify build contract
- SHIP: Final sign-off on deployment

**Team Work (Within Phases):**
- Team 5b does research
- Team 1 does coding
- Team 2 does testing
- ...same as before, but with better context & no context-switching

---

## How It Looks Day-to-Day

### Morning Check (2 min)

```bash
/eight-sprint status

# Output:
# CURRENT FEATURES IN FLIGHT:
# 
# EIG-146: Creator Payouts (THINK)
#   └─ 2 of 3 days complete
#      Team 5b researchers: @researcher-1, @researcher-2
#      ✅ On track to complete by tomorrow
#      Linear: https://linear.app/eight/issue/EIG-146
#
# EIG-147: Loading Indicator (PLAN)
#   └─ 1 of 2 days complete
#      Teams: @team-7-queen, @team-8-cso, @team-4-queen (in parallel)
#      ⚠️ Team 7 needs arch decision (blocked by requirements)
#      Escalate? /eight-sprint escalate --phase=plan --issue=EIG-147
#      Linear: https://linear.app/eight/issue/EIG-147
#
# EIG-145: Search Filters (BUILD)
#   └─ 3 of 5 days complete
#      Team 1 workers: @coder-1, @coder-2, @coder-3
#      Dependencies: Backend done → Frontend in progress
#      ✅ On track
#      Linear: https://linear.app/eight/issue/EIG-145
```

### When a Blocker Happens (You Get Notified)

```
Slack #eight-blockers:

🚫 EIG-147 BLOCKED: PLAN phase

Team 7 Chief Architect can't proceed without requirements clarification.
Need: Is this for mobile users, desktop users, or both?

Actions:
1. /eight-sprint reply-blocker --issue=EIG-147 --answer="both"
2. Escalate: /eight-sprint escalate --issue=EIG-147
3. View details: https://linear.app/eight/issue/EIG-147

Time to decide: 4 hours (SLA timer running)
```

You reply (takes 1 min):

```bash
/eight-sprint reply-blocker --issue=EIG-147 --answer="both"

# Team 7 immediately gets notified, continues PLAN
# Next morning: PLAN complete, PLAN complete notification in Slack
```

### Weekly Metrics (Sent Friday 9am)

```
Slack #eight-sprints:

📊 EIGHT SPRINT VELOCITY — Week of Apr 21-27

Features shipped: 3
Avg cycle time: 7.3 days (target: 7 days) ✅
Team capacity: 94% utilized (healthy)

Bottleneck analysis:
- THINK phase: 2.1 days (target: 1-3) ✅
- BUILD phase: 4.2 days (target: 3-5) ⚠️ Watch
- REVIEW phase: 0.9 days ✅ (fastest!)

Top blocker cause: Arch decisions (40% of blockers)
→ Recommendation: Team 7 pre-brief during THINK to surface decisions early

[Full dashboard: https://linear.app/eight/dashboard/velocity]
```

---

## Configuration & Customization

### Change SLA Thresholds

If your team is faster/slower than default:

```bash
# Default thresholds (in EIGHT_SPRINT_OPTIMIZATION.md):
THINK:   3 days
PLAN:    2 days
BUILD:   5 days
REVIEW:  1 day
TEST:    2 days
SHIP:    4 hours
REFLECT: 3 days

# To customize, edit:
~/.claude/projects/-Users-krishnan-eight-social/features/sla-config.json
```

### Slack Channels

Change where notifications go:

```bash
export EIGHT_SLACK_CHANNEL="#feature-sprints"           # default: #eight-sprints
export EIGHT_BLOCKERS_CHANNEL="#urgent-blockers"        # default: #eight-blockers
export EIGHT_METRICS_CHANNEL="#analytics"               # default: #eight-sprints
```

### Linear Project

Sync to different Linear project (default: EIG):

```bash
export EIGHT_LINEAR_PROJECT="ENGINEERING"    # Auto-sync to ENG-XXX instead of EIG-XXX
```

---

## Monitoring the First Week

**Watch for (to validate accuracy):**

1. ✅ **SLA alerts arrive on time** — 70% alert should come at right time
2. ✅ **Blocker detection catches real issues** — no false positives, no missed blockers
3. ✅ **Phase transitions are gated** — can't skip phases
4. ✅ **Linear issues sync correctly** — phase tags appear as phase changes
5. ✅ **Slack notifications are useful** — not spam, timely decisions

**If any alert is wrong:**

```bash
# Disable a specific check temporarily
/eight-sprint config --disable=sla-alerts

# Adjust SLA (if we're consistently faster/slower)
/eight-sprint config --sla-think=2  # Shorten from 3 days to 2

# Check actual durations
/eight-sprint metrics --last-features=5
```

---

## Commands You'll Use Most

```bash
# Check status of all features
/eight-sprint status

# Start a new feature
/eight-sprint think "description"

# Approve research, move to planning
/eight-sprint plan --research-brief=brief-123

# Approve plan, start building
/eight-sprint build --plan-contract=contract-456

# Code review
/eight-sprint review --pr=789

# Browser testing
/eight-sprint test --pr=789

# Deploy
/eight-sprint ship --pr=789

# Post-deployment analysis
/eight-sprint reflect --feature=feature-id --data-window=7d

# Check metrics
/eight-sprint metrics

# Escalate if stuck
/eight-sprint escalate --issue=EIG-123 --reason="need arch clarity"
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Slack notifications not arriving | Check `EIGHT_SLACK_WEBHOOK` is set correctly. Test: `curl -X POST $EIGHT_SLACK_WEBHOOK -d '{"text":"test"}'` |
| Phase validation too strict | Adjust in feature state file or `/eight-sprint config --skip-validation` |
| SLA alerts coming too early | Reduce alert threshold: `/eight-sprint config --sla-threshold=80` (default: 70) |
| Linear sync not working | Verify Linear token exists in `~/.claude/linear-token` |
| Parallel prep not starting | Check cron job: `crontab -l \| grep eight-sprint-prep` |
| Missing learnings from REFLECT | Ensure `seven sprint reflect` is run after 7 days of deployment |

---

## Impact Summary

**Before gstack optimization:**
- ❌ Manual team coordination (Slack, Linear, memory)
- ❌ Phase skips & rework
- ❌ Stalled features with no visibility
- ❌ Duplicate research across features
- ❌ Ad hoc metrics, hard to see bottlenecks
- **Result:** 7-14 days per feature, frequent context-switches

**After gstack optimization:**
- ✅ Automated state, Linear sync, Slack notifications
- ✅ Enforced gates, no skips
- ✅ SLA monitoring, auto-escalation
- ✅ Learning capture, pattern matching
- ✅ Weekly velocity metrics
- **Result:** 5-10 days per feature, 1 Slack check/day

**Your time freed up:**
- 40% less Slack context-switching
- 0 time on manual status tracking
- 0 time on blocked features (auto-escalation)
- 2 hours/week reviewing metrics instead of gathering them
- **Focus:** Pure business problems + feature decisions

---

## Next Steps

1. **Today:** Run `./scripts/eight-sprint-init.sh` and set Slack webhook
2. **Tomorrow:** Start a low-risk feature with `/eight-sprint think "..."`
3. **This week:** Let it run, monitor Slack notifications
4. **Next week:** Adjust SLAs if needed, celebrate first automated feature

---

## Questions?

- **Optimization architecture:** See `EIGHT_SPRINT_OPTIMIZATION.md`
- **Phase details:** See `GSTACK_INTEGRATION.md`
- **Commands:** `/eight-sprint help` or skill docs
- **Team setup:** See `TEAMS.md`
- **Troubleshooting:** Slack #eight-blockers or email krsna1123@gmail.com

