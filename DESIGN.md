# KotoBridge Design System & Craft Contract

## Product Identity
- **Name**: KotoBridge — Học song ngữ Anh · Nhật từ gốc với Tiếng Việt sát nghĩa.
- **Learner**: Vietnamese adult rebuilding English from fundamentals (pronunciation, grammar skeleton, reading misinterpretation traps, listening/speaking/writing) and starting Japanese from absolute zero (Hiragana/Katakana, particles, SOV word order).
- **Aesthetic World**: Daylight Japanese stationery studio × Oxford grammar desk. Calm, airy, legible, zero SaaS slop.

## Color Tokens (use CSS variables from `src/styles/tokens.css`, NEVER hardcode raw Tailwind grays/hex)
- Canvas: `--paper-canvas` (`#F6F7F9`)
- Cards: `--paper-surface` (`#FFFFFF`) via `.kb-card`
- Recessed inputs/workbenches: `--paper-inset` (`#ECEFF4`) via `.kb-inset`
- Text 4-tier hierarchy: `--ink-primary`, `--ink-secondary`, `--ink-tertiary`, `--ink-muted`
- Borders: `--rule-subtle`, `--rule-strong`, `--rule-focus`
- Semantic language colors (use strictly for language/status meaning, never decoration):
  - English & Primary Action: `--indigo-seal` / `--indigo-soft` / `--indigo-border`
  - Japanese / Kana / SOV: `--jp-jade` / `--jp-soft` / `--jp-border`
  - Misreading Traps & Warnings: `--trap-vermilion` / `--trap-soft` / `--trap-border`
  - Contextual Vietnamese Anchor: `--vi-anchor` / `--vi-soft` / `--vi-border`
  - Mastery / Correct: `--ok-moss` / `--ok-soft` / `--ok-border`

## Typography
- Headings / UI / Vietnamese copy: `Be Vietnam Pro` (`--font-sans`)
- Editorial English reading passages & hero display accents: `Newsreader` (`.font-editorial`)
- Japanese Kana / Kanji / Furigana: `Noto Sans JP` (`.font-jp`) with native `<ruby><rb>...</rb><rt>...</rt></ruby>`
- Phonetic IPA (`/θɪŋk/`) & Romaji codes ONLY: `JetBrains Mono` (`.font-ipa`)
- Numeric counters / timers / percentages: `.tabular-nums`

## Non-Negotiable Craft Floor (`impeccable` + `interface-design` + `emil-design-eng`)
1. NO ALL-CAPS eyebrow/kicker labels above headings.
2. NO decorative `01 / 02 / 03` numbering unless representing an actual ordered lesson step.
3. NO gradient text, NO glassmorphism decoration, NO left-side colored accent bar (`border-l-4`) on rounded cards.
4. NO nested cards inside cards (use subtle hairlines `--rule-subtle` or `.kb-inset` blocks inside a `.kb-card`).
5. NO emoji as UI icons — use `lucide-react` consistently (`strokeWidth={1.75}` or `1.85`).
6. Motion: NEVER `transition: all`; animate only `transform`, `opacity`, `background-color`, `border-color` under 250ms with `--ease-out`. Apply `.kb-press` on buttons (`:active { transform: scale(0.97) }`). Keyboard shortcuts must have ZERO animation delay.
7. Hit areas: interactive buttons ≥ 36–40px height, responsive down to 390px mobile width with zero horizontal overflow.
8. Plain, natural, accurate Vietnamese UI copy throughout. Every error/empty state tells the learner clearly what to do next.
