---
name: new-component
description: Creates UI components for the Eight Social web app that match the established design system. Use when building a new React component, page section, or UI element — especially when the user mentions cards, buttons, forms, modals, headers, or any visual element.
allowed-tools: Read, Edit, Write, Glob
---

# New Component

## File placement
- Shared components: `apps/web/components/ComponentName.tsx`
- Page server components: `apps/web/app/[route]/page.tsx`
- Client components: add `'use client'` at line 1

## Core rules
1. **Colors via `style={{}}`** — never Tailwind color utilities (`text-gray-400`, `bg-slate-800`, etc.)
2. **Layout via Tailwind** — `flex`, `grid`, `gap`, `p-4`, `rounded-2xl` etc. are fine
3. **Always dark** — no `dark:` prefix, the app is always dark mode
4. **Icons** — `lucide-react` only
5. **Wrap pages in `<AppShell>`** — imported from `@/components/AppShell`

## Essential color tokens
```ts
// Backgrounds
'#121315'   // page
'#161718'   // card / surface low
'#1b1c1d'   // highlighted card
'#1f2021'   // button / inactive pill
'#292a2b'   // active nav item

// Text
'#e3e2e3'   // primary (headings)
'#cbc3d7'   // secondary (body)
'#958ea0'   // muted (labels)
'#494454'   // disabled / counts
'#343536'   // ghost / section labels

// Accent
'#d0bcff'                                              // violet (brand)
'rgba(208,188,255,0.08)'                              // violet tint bg
'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)'  // CTA gradient
'#4ade80'                                             // success / free
'#ffb4ab'                                             // error
```

## Patterns — copy these exactly

**Card**
```tsx
<div className="rounded-2xl p-4"
  style={{ backgroundColor: '#161718', boxShadow: 'inset 0 0 0 1px rgba(73,68,84,0.15)' }}>
```

**Highlighted card**
```tsx
<div className="rounded-2xl p-4"
  style={{ backgroundColor: '#1b1c1d', boxShadow: '0 0 0 1px rgba(208,188,255,0.2), 0 8px 32px rgba(139,92,246,0.12)' }}>
```

**Primary CTA button**
```tsx
<button className="rounded-xl px-4 py-3 text-sm font-bold text-white hover:opacity-90 transition-all"
  style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)', boxShadow: '0 4px 16px rgba(139,92,246,0.3)' }}>
```

**Sticky header**
```tsx
<header className="sticky top-0 z-10 px-4 py-3"
  style={{ backgroundColor: 'rgba(18,19,21,0.92)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', boxShadow: 'inset 0 -1px 0 rgba(208,188,255,0.12)' }}>
```

**Ghost input (focused state)**
```tsx
// default: boxShadow: 'none'
// focused: boxShadow: '0 0 0 2px rgba(208,188,255,0.2)'
style={{ backgroundColor: '#0d0e0f', color: '#e3e2e3', borderRadius: '0.75rem', padding: '0.75rem 1rem', outline: 'none' }}
```

**Section label**
```tsx
<p className="text-xs font-semibold uppercase tracking-widest font-data" style={{ color: '#343536' }}>
```

**Tag / pill**
```tsx
<span className="rounded-full px-2.5 py-1 text-xs font-data"
  style={{ backgroundColor: 'rgba(160,120,255,0.1)', boxShadow: 'inset 0 0 0 1px rgba(208,188,255,0.15)', color: '#d0bcff' }}>
```

See [TOKENS.md](TOKENS.md) for the complete token reference including gradients, shadows, and typography scale.
