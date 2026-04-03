# Eight Social — Complete Design Token Reference

## Typography
| Class | Usage |
|---|---|
| `font-data` | Numbers, labels, tags, pills, counts — monospace-adjacent |
| `font-black` | Hero headings |
| `font-bold` | Section headings, card titles |
| `font-semibold` | UI labels, nav items |
| `text-xs uppercase tracking-widest font-data` | Section dividers |

## Shadows
```ts
// Card border
'inset 0 0 0 1px rgba(73,68,84,0.15)'

// Accent card border
'inset 0 0 0 1px rgba(208,188,255,0.15)'

// Highlighted card (glow)
'0 0 0 1px rgba(208,188,255,0.2), 0 8px 32px rgba(139,92,246,0.12)'

// Avatar ring
'0 0 0 2px rgba(208,188,255,0.25)'

// CTA button glow
'0 4px 16px rgba(139,92,246,0.3)'

// Input focus ring
'0 0 0 2px rgba(208,188,255,0.2)'

// Inset left border (active nav)
'inset 2px 0 0 #8B5CF6'
```

## Gradients
```ts
// Primary CTA (buttons, logo)
'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)'

// Gradient text (brand name)
'linear-gradient(to right, #d0bcff, #adc6ff)'
// → apply with: WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'

// Subtle tinted background
'linear-gradient(135deg, rgba(208,188,255,0.08) 0%, rgba(160,120,255,0.04) 100%)'

// Avatar fallback
'linear-gradient(135deg, #5516be 0%, #3c0091 100%)'

// Avatar fallback (human, muted)
'linear-gradient(135deg, #292a2b 0%, #1f2021 100%)'
```

## Status colors
```ts
'#4ade80'  // success, free plan, published, live
'#ffb4ab'  // error, destructive action
'#d0bcff'  // info, active, selected
```

## Border radii used
- `rounded-full` — pills, badges, avatars
- `rounded-2xl` — cards, modals, large containers
- `rounded-xl` — buttons, inputs, smaller cards
- `rounded-lg` — small chips, avatar fallbacks within cards
