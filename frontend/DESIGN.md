# KaamSetu design system

KaamSetu sends a tradesperson to your door. The look comes from that world: painted
metal toolboxes, enamel shop shutters, truck art, chalk marks, hardware on a counter.
Surfaces are flat, confident colour. The one indulgence is our own set of 3D hand tools.

## Palette

| Token | Light | Use |
|---|---|---|
| `enamel` / `primary` | `#0B5240` | Shutter green. Primary buttons, active nav, big colour fields |
| `marigold` / `accent` | `#FFB619` | The loud one. Hero field, one highlight per screen, money moments |
| `rani` | `#D9265F` | Truck-art pink. Only for things that need a human now: unread, overdue, disputes |
| `sky` | `#CFE6EE` | Calm panels: maps, travel, information |
| `lime` (limewash) / `background` | `#F3F6F4` | Page. Cool, never cream |
| `ink` / `foreground` | `#0C241D` | Text. Green-black, never grey-black |

Text on `marigold` and `sky` is always `text-ink`, in both themes. Text on `enamel` is
`text-white` or `text-marigold`. Dark mode is deep green, not navy and not black.
Use semantic tokens (`bg-card`, `text-muted-foreground`, `bg-primary`) for anything that
must flip with the theme. Do not use raw Tailwind palette colours (`blue-500`, `slate-*`, `amber-*`...).

## Type

One family, Anek (Ek Type, Mumbai), because it covers every script the app supports.
Its width axis does the work a second font usually does.

- `font-display`: expanded, heavy, tight leading. Page titles, prices, big numbers.
- default: normal width. Everything else. Body is 16px, secondary 14px, nothing below 12px.
- Numbers that line up use `tabular-nums`.
- Sentence case everywhere. No all-caps labels, no letter-spaced eyebrows above headings.

## Shape

Radius follows size, not habit: `rounded-full` buttons and chips, `rounded-2xl` (20px)
panels, `rounded-[28px]`+ full colour fields, `rounded-lg` inputs inside panels.
No soft grey shadows. Depth is a colour change or a solid border. Floating layers
(dialogs, menus) use `shadow-float`.

Not everything is a card. Lists are rows with dividers. One panel can hold several facts.
A dashboard opens with one large colour field that says what matters now, then plain lists.

## Icons

- Trades and categories: `<ToolArt trade="plumbing" />` from `@/components/three/tool-art`.
  These are renders of our own 3D tools.
- Interface: import from `@/components/icons` only. Never `lucide-react`.
- An icon must tell the reader something the label does not, or be the only label
  (with `aria-label`). No icon-in-a-tinted-square beside every heading. No sparkles. No emoji.

## Motion

- Import from `motion/react`. Springs, 150 to 500ms. Animate `transform` and `opacity` only.
- Motion answers an action (open, confirm, reorder) or shows progress (job status, matching).
  Do not fade-and-slide every section on scroll. Do not lift every card on hover.
- Shared helpers live in `@/components/motion`: `Press`, `Swap`, `CountUp`, `Stagger`.
- Respect `prefers-reduced-motion`; the helpers already do.

## Words

Plain verbs, sentence case, the reader's own terms. Buttons say what happens:
"Book a plumber", not "Get started". Errors say what happened and what to do next.
No invented statistics, reviews, awards or customer counts.
No middle dots joining facts, no "WORD — fragment" labels, no arrows glued to link text.
