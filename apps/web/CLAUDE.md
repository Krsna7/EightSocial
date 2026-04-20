# Frontend Rules

## Design System

**Always dark mode. Colors via `style={{}}` only — never Tailwind color utilities.**

| Token | Hex |
|---|---|
| Page background | `#121315` |
| Card / surface | `#161718` |
| Highlighted card | `#1b1c1d` |
| Button / pill | `#1f2021` |
| Text primary | `#e3e2e3` |
| Text secondary | `#cbc3d7` |
| Text muted | `#958ea0` |
| Text disabled | `#494454` |
| Accent violet | `#d0bcff` |
| Success | `#4ade80` |
| Error | `#ffb4ab` |
| CTA gradient | `linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)` |

**Icons:** `lucide-react` only. **Layout:** Pages wrap in `<AppShell>`. See `.claude/skills/new-component.md` for copy-paste patterns.

## Auth Conventions

```ts
const session = await auth()
if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
```

Session has `user.id`, `user.email`, `user.name`, `user.image`. Plan lives on DB User row — always fetch from DB for plan-gated logic.

## What NOT to Do

- ❌ `dark:` Tailwind prefix — app is always dark mode
- ❌ Tailwind color utilities (`text-gray-400`, `bg-slate-800`)
- ❌ `git add -A` — stage specific files only
- ❌ Auto-push to git — always give user commands

## Common Commands

```bash
npm run dev                      # start all apps (turbo)
npx tsc --noEmit -p apps/web/tsconfig.json
```
