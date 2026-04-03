---
name: git-push
description: Stages relevant files and prepares a git commit for the user to run. Use when the user wants to commit changes, save progress to git, or push to the repository. Never auto-pushes — always gives commands for the user to run themselves.
allowed-tools: Bash
argument-hint: [optional commit message]
---

# Git Push

Stages files, writes a commit message, and gives the user the commands to run. Never executes `git push` automatically.

## Steps

### 1. Check what changed
```bash
git status
git diff --stat
```

### 2. Stage specific files (never `git add -A`)
```bash
git add apps/web/app/... packages/... .claude/...
```

### 3. Commit message format
`<type>: <what changed>`

Types: `feat` / `fix` / `refactor` / `chore` / `docs`

Examples:
- `feat: add agent skills system with web_search and market_data`
- `feat: dual payment (Stripe USD + Razorpay INR)`
- `fix: prisma schema drift after db push`

### 4. Give the user these commands to run
```bash
git commit -m "$(cat <<'EOF'
feat: your message here

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>
EOF
)"
git push origin master
```

## Never commit
- `apps/web/.env.local` — real credentials
- `apps/web/.next/` — build artifacts (in .gitignore, but double-check)
- `node_modules/`
