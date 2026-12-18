# Coti Haha — Editorial Language Desk & Theater Classroom System

## Direction
An editorial Vietnamese language desk, illustrated landing showcase, and full-focus Theater Classroom. Preserves the approved Stone-Paper & Sumi-Ink colour system while replacing developer-CLI monospace numerals and form-like scrolling with `Be Vietnam Pro` lining numerals, spacious `Newsreader Variable` Vietnamese headings, `Klee One` handwritten focal sentences, sumi-ink & muted watercolor art plates, slim micro-switches, and a cinema-board classroom with docked audio narrator scrubber.

## Surfaces & Tonal Elevation
- **Stone-Paper Ground (`--ground` & `--sidebar`)**: `#F8F8F7` (light) / `#0F1012` (dark). Unified rail and stage separated by `1px` hairline (`--rule`).
- **Tonal Dark Surfaces**: `--surface: #15171b`, `--panel: #1b1e23`, `--rule: rgb(255 255 255 / 0.065)`, `--rule-strong: rgb(255 255 255 / 0.12)` with subtle top inset highlight instead of harsh bright wireframe borders.
- **Theater Frame**: `#1C1F24` stage surround (`#0B0C0E` dark) with `#141518` topbar/chapter rail/narrator dock framing a crisp `.theater-canvas` board (`#FBFBFA` light / `#16181C` dark).

## Typography
- **Editorial Serif (`--font-display`)**: `"Newsreader Variable", Georgia, serif` (`font-weight: 500`, `line-height: 1.24`, `letter-spacing: -0.018em`) so Vietnamese diacritics breathe cleanly without vertical collision.
- **Handwritten Focal Script (`--font-hand`)**: `"Klee One", "Be Vietnam Pro", "Noto Sans JP", sans-serif` on `.hand-sentence` and red-pen `.teacher-note`.
- **Clean Tabular Lining Numerals (`--font-ui`)**: `"Be Vietnam Pro"` with `tabular-nums lining-nums` on `.num`, `.rail-count`, `.slide-counter`, `.ledger-row__index`, `.ledger-row__meta`, `.nb-page-tab__num`, and `.slide-dot` — zero slashed zeros (`Ø`).
- **Keyboard Caps Only (`--font-mono`)**: `"IBM Plex Mono"` restricted strictly to `.kbd-cap` (e.g. `Ctrl K`, `1–4`) and `<code>`.
- **IPA & Japanese**: `"Noto Sans"` for `--font-ipa`, `"Noto Sans JP"` for running Japanese, `"Klee One"` for Kana display.

## Ink Hierarchy & Scarce Semantic Palette (Preserved 100%)
- **Sumi Ink (`--ink`, `--ink-2`, `--ink-3`)**: `#141518` / `#3F434A` / `#6E737D` (light) and `#F3F4F6` / `#C4C7CD` / `#8F949C` (dark).
- **Cinnabar Seal & Red Pen (`--red` / `--seal`)**: `#C63626` (light) / `#EE6858` (dark).
- **Prussian Fountain Ink (`--cobalt` / `--en`)**: `#1B568C` (light) / `#68A8E8` (dark).
- **Bamboo Pine (`--ok`)**: `#166A48` (light) / `#3EC28B` (dark).
- **Raw Ochre (`--amber-ink`)**: `#8D5412` (light) / `#E2A94B` (dark).

## Phase 8 Components & Materiality
- **Slim Micro-Switches (`.m-switch`)**: `30×17px` track with `13px` knob.
- **Underline Tabs (`.spring-tabs--underline`, `.hero-specimen-card__tabs`)**: Crisp `2px solid var(--ink)` bottom indicator over `1px` rule.
- **Museum Art Plates (`.art-plate`) & Illustrated Hero Showcase (`.hero-art-showcase`, `.hero-specimen-card`)**: Contextual ink-wash prints (`public/images/*.png`) mounted in stone-paper or warm `#eceae4` dark-mode matte frames.
- **Theater Classroom (`.theater-shell`, `.theater-topbar`, `.theater-chapter-rail`, `.theater-canvas`, `.theater-tile`, `.theater-dock`, `.theater-wave`)**: Focused cinema-board classroom with tactile shortcut-numbered tiles (`1–4`) and docked Web Speech narrator scrubber.
