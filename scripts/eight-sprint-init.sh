#!/bin/bash
set -e

# Eight Social — Sprint Automation Initialization
# Run this once to set up the optimization layer

echo "🚀 Eight Sprint Optimization Setup"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

HOME_DIR="$HOME"
FEATURES_DIR="$HOME_DIR/.claude/projects/-Users-krishnan-eight-social/features"
METRICS_DIR="$HOME_DIR/.claude/projects/-Users-krishnan-eight-social/metrics"
STATE_DIR="$HOME_DIR/.claude/projects/-Users-krishnan-eight-social"

# 1. Create directories
echo "📁 Creating state directories..."
mkdir -p "$FEATURES_DIR"
mkdir -p "$METRICS_DIR"
echo "   ✅ Directories created"

# 2. Initialize metrics database
echo "📊 Initializing metrics database..."
cat > "$METRICS_DIR/velocity.json" << 'EOF'
{
  "last_7_days": {
    "features_completed": 0,
    "avg_days_per_feature": 0,
    "avg_days_per_phase": {
      "think": 0,
      "plan": 0,
      "build": 0,
      "review": 0,
      "test": 0,
      "ship": 0,
      "reflect": 0
    },
    "blockers_total": 0,
    "blocker_categories": {},
    "features": []
  },
  "trends": {
    "cycle_time": "→ Baseline (first week)",
    "blocker_frequency": "→ Tracking...",
    "team_capacity": "→ Measuring..."
  }
}
EOF
echo "   ✅ Metrics database initialized"

# 3. Initialize feature template
echo "📋 Creating feature state template..."
cat > "$FEATURES_DIR/TEMPLATE.json" << 'EOF'
{
  "feature_id": "EIG-XXX",
  "description": "",
  "created_by": "krishnan",
  "created_at": "2026-04-21T00:00:00Z",
  "linear_issue": "",
  "phases": {
    "think": {
      "started_at": null,
      "ended_at": null,
      "expected_duration_sec": 259200,
      "sla_threshold_70pct": 181440,
      "owner": "team-5-queen",
      "status": "pending",
      "blockers": []
    },
    "plan": {
      "started_at": null,
      "ended_at": null,
      "expected_duration_sec": 172800,
      "sla_threshold_70pct": 120960,
      "owner": "team-7-8-4",
      "status": "pending",
      "blockers": []
    },
    "build": {
      "started_at": null,
      "ended_at": null,
      "expected_duration_sec": 432000,
      "sla_threshold_70pct": 302400,
      "owner": "team-1-queen",
      "status": "pending",
      "blockers": []
    },
    "review": {
      "started_at": null,
      "ended_at": null,
      "expected_duration_sec": 86400,
      "sla_threshold_70pct": 60480,
      "owner": "team-2",
      "status": "pending",
      "blockers": []
    },
    "test": {
      "started_at": null,
      "ended_at": null,
      "expected_duration_sec": 172800,
      "sla_threshold_70pct": 120960,
      "owner": "team-2",
      "status": "pending",
      "blockers": []
    },
    "ship": {
      "started_at": null,
      "ended_at": null,
      "expected_duration_sec": 14400,
      "sla_threshold_70pct": 10080,
      "owner": "team-6",
      "status": "pending",
      "blockers": []
    },
    "reflect": {
      "started_at": null,
      "ended_at": null,
      "expected_duration_sec": 259200,
      "sla_threshold_70pct": 181440,
      "owner": "team-7",
      "status": "pending",
      "blockers": []
    }
  },
  "blockers": [],
  "learnings": null,
  "metrics": {
    "total_duration_sec": 0,
    "longest_phase": null
  }
}
EOF
echo "   ✅ Feature template created"

# 4. Check Slack webhook
echo "🔗 Checking Slack integration..."
if [ -z "$EIGHT_SLACK_WEBHOOK" ]; then
    echo "   ⚠️  EIGHT_SLACK_WEBHOOK not set"
    echo "   To enable Slack notifications, set:"
    echo "   export EIGHT_SLACK_WEBHOOK='https://hooks.slack.com/services/...'"
    echo ""
    echo "   Get webhook URL from: https://api.slack.com/messaging/webhooks"
else
    echo "   ✅ Slack webhook configured"
fi

# 5. Test hooks setup
echo "🔧 Verifying hooks in settings.json..."
if grep -q '"eight_sprint"' "$HOME_DIR/.claude/settings.json" 2>/dev/null; then
    echo "   ✅ Eight sprint hooks detected"
else
    echo "   ⚠️  Eight sprint hooks not yet in settings.json"
    echo "   Run: /update-config to add enhanced hooks"
fi

# 6. Summary
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Setup Complete!"
echo ""
echo "Next steps:"
echo "1. Set Slack webhook (if not already done):"
echo "   export EIGHT_SLACK_WEBHOOK='https://hooks.slack.com/services/...'"
echo ""
echo "2. Test with a simple feature:"
echo "   /eight-sprint think \"add user dashboard card\""
echo ""
echo "3. Monitor for 7 days, then adjust SLA thresholds if needed"
echo ""
echo "For more info:"
echo "- EIGHT_SPRINT_OPTIMIZATION.md — Full automation architecture"
echo "- GSTACK_INTEGRATION.md — Phase details"
echo "- /eight-sprint help — Command reference"
echo ""
