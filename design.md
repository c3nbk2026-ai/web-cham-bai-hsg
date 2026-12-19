# Design: NBK's VIP (Nền tảng Luyện thi HSG Tin học)

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: editorial
- Scope: app screen (5 routes: `/`, `/lo-trinh`, `/tu-hoc`, `/luyen-de`, `/thi`)
- Theme: brand (Giấy ấm, mực tím NBK, dấu son chấm bài, chữ điểm viết tay)
- Axes: light/grotesk-sans/chromatic-purple · posture: quiet

## Tokens
`src/app/tokens.css` is the source of truth. Core roles:
```css
:root {
  --color-paper: oklch(98.2% 0.004 75);
  --color-paper-2: oklch(99.5% 0.002 75);
  --color-paper-3: oklch(95.4% 0.012 288);
  --color-ink: oklch(23% 0.055 288);
  --color-ink-2: oklch(39% 0.032 288);
  --color-muted: oklch(50% 0.024 288);
  --color-rule: oklch(88% 0.016 288);
  --color-accent: oklch(43% 0.145 288);
  --color-accent-ink: oklch(98.8% 0.004 75);
  --color-focus: oklch(50% 0.14 288);
  --color-error: oklch(49% 0.19 25);
  --color-success: oklch(46% 0.115 162);
  --color-warn: oklch(48% 0.12 72);
  --font-display: "Be Vietnam Pro", ui-sans-serif, system-ui, sans-serif;
  --font-body: "Be Vietnam Pro", ui-sans-serif, system-ui, sans-serif;
  --font-outlier: "Patrick Hand", cursive;
  --radius-card: 12px;
  --radius-control: 8px;
  --rule-hair: 1px;
  --shadow-card: 0 1px 2px oklch(23% 0.055 288 / 0.06);
}
```
The spacing scale, type scale, exam dark surface tokens, easings and durations live in `src/app/tokens.css`.

## Controls
- Primary: `bg-accent text-accent-ink` · `rounded-control` (8px) · 36–40px height · `hover:bg-accent-hover`, `:active` 1px press, `:focus-visible` 2px `--color-focus`
- Secondary: `bg-paper-2 text-ink border border-rule` · same radius and height · `hover:border-rule-2 hover:bg-paper-3`
- Inputs & Selects: `bg-paper-2 border border-rule rounded-control` · 40px height · constant 1px border, focus via `outline`

## Motion
- Character: brisk (`--dur-micro` 120ms, `--dur-short` 220ms); state transitions only (`transition-colors`, `transition-opacity`, `transition-transform`). Under `prefers-reduced-motion: reduce`, all motion collapses immediately.

## Exports
`src/app/tokens.css` mapped into `tailwind.config.ts` (`theme.extend.colors`, `borderRadius`, `boxShadow`).

## Deployment
- Always deploy this project via GitHub (`git add` → `git commit` → `git push` to `origin` `c3nbk2026-ai/web-cham-bai-hsg`), letting Vercel auto-build and deploy `web-hsg-nbk.vercel.app`. Do not use `vercel deploy` CLI directly.
