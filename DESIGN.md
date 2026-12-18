---
name: Coti Haha — Editorial Language Desk & Theater Classroom
description: Stone-paper desk, unified sidebar rail, Newsreader display serif with balanced Vietnamese leading, Klee One handwritten lesson sentences, clean Be Vietnam Pro tabular numerals (zero slashed zeros), tonal dark surfaces, and Full-Focus Theater Classroom.
colors:
  ground: "#f8f8f7"
  sidebar: "#f8f8f7"
  panel: "#f3f3f1"
  inset: "#f1f1ef"
  surface: "#ffffff"
  ink: "#141518"
  ink-2: "#3f434a"
  ink-3: "#6e737d"
  rule: "rgb(17 19 24 / 0.09)"
  rule-strong: "rgb(17 19 24 / 0.16)"
  cobalt: "#1b568c"
  cobalt-hover: "#154571"
  cobalt-soft: "#eef3f8"
  en: "#1b568c"
  en-soft: "#eef3f8"
  red: "#c63626"
  red-hover: "#a82c1e"
  red-soft: "#fbefed"
  seal: "#c63626"
  ok: "#166a48"
  ok-soft: "#edf5f1"
  amber: "#b87a24"
  amber-ink: "#8d5412"
  amber-soft: "#f8f1e7"
  plate: "#17181b"
  plate-2: "#202226"
  chalk: "#f3f4f6"
  chalk-2: "#b9bdc4"
typography:
  hero-display:
    fontFamily: "Newsreader Variable, Georgia, Times New Roman, serif"
    fontSize: "2.5rem"
    fontWeight: 500
    lineHeight: 1.24
    letterSpacing: "-0.018em"
  lesson-display:
    fontFamily: "Newsreader Variable, Georgia, Times New Roman, serif"
    fontSize: "2.125rem"
    fontWeight: 500
    lineHeight: 1.24
    letterSpacing: "-0.018em"
  display:
    fontFamily: "Newsreader Variable, Georgia, Times New Roman, serif"
    fontSize: "2rem"
    fontWeight: 500
    lineHeight: 1.24
    letterSpacing: "-0.018em"
  hand-focal:
    fontFamily: "Klee One, Be Vietnam Pro, Noto Sans JP, sans-serif"
    fontSize: "clamp(1.45rem, 2.5vw, 2rem)"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "-0.01em"
  slide-title:
    fontFamily: "Newsreader Variable, Georgia, Times New Roman, serif"
    fontSize: "1.5rem"
    fontWeight: 500
    lineHeight: 1.24
    letterSpacing: "-0.018em"
  title:
    fontFamily: "Newsreader Variable, Georgia, Times New Roman, serif"
    fontSize: "1.375rem"
    fontWeight: 500
    lineHeight: 1.24
    letterSpacing: "-0.018em"
  section-title:
    fontFamily: "Be Vietnam Pro, Noto Sans, Noto Sans JP, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Be Vietnam Pro, Noto Sans, Noto Sans JP, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "tnum"
  small:
    fontFamily: "Be Vietnam Pro, Noto Sans, Noto Sans JP, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
  label:
    fontFamily: "Be Vietnam Pro, Noto Sans, Noto Sans JP, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
  micro:
    fontFamily: "Be Vietnam Pro, Noto Sans, Noto Sans JP, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    letterSpacing: "-0.01em"
  kbd:
    fontFamily: "IBM Plex Mono, ui-monospace, SFMono-Regular, Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    letterSpacing: "-0.01em"
  jp-running:
    fontFamily: "Noto Sans JP, Be Vietnam Pro, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 500
    lineHeight: 2.05
  kana:
    fontFamily: "Klee One, Noto Sans JP, sans-serif"
    fontSize: "2rem"
    fontWeight: 600
    lineHeight: 1.1
rounded:
  tag: "4px"
  sm: "6px"
  md: "8px"
  lg: "12px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  card: "22px"
  gutter: "28px"
  block: "36px"
---

# Design System: Coti Haha — Editorial Language Desk & Theater Classroom

## Spatial Architecture

- **Unified Stone-Paper Desk (`#F8F8F7` light / `#0F1012` dark)**: The `256px` left navigation rail (`aside.rail`) shares `--ground` directly, separated solely by a `1px` ink hairline (`--rule`) with quiet `Be Vietnam Pro` tabular-lining numerals (`.rail-count`) and slim `30×17px` micro-switches (`.m-switch`).
- **Full-Focus Theater Classroom (`.theater-shell`)**: Lesson routes (`#/bai/:id`) enter a dedicated distraction-free theater: `52px` Sumi-Ink topbar (`#141518`), `236px` chapter rail (`.theater-chapter-rail`), centered bright stone-paper slide canvas (`.theater-canvas`, dark mode `#16181C`) pairing interactive lesson blocks/drills with contextual ink-wash scene prints (`.art-plate`), and a docked bottom narrator scrubber (`.theater-dock`) with live audio waveform (`.theater-wave`).
- **Editorial Typography (Zero Slashed Zeros)**:
  - **Display Serif (`--font-display`: `Newsreader Variable`)** at weight `500`, `line-height: 1.24`, and `-0.018em` tracking so Vietnamese stacked diacritics (`ễ`, `ể`, `ệ`, `ừ`, `ồ`) never collide; italic `<em>` renders in cinnabar `--red`.
  - **Handwritten Focal Script (`--font-hand`: `Klee One`)** for `.hand-sentence` focal sentences and `.teacher-note` red-pen mentor remarks.
  - **Clean Lining Numerals (`--font-ui`: `Be Vietnam Pro`)** (`tabular-nums lining-nums`) for all consumer counts, indices, and dates; **`IBM Plex Mono` (`--font-mono`)** is scoped strictly to `.kbd-cap` keyboard caps.
- **Thumb-Zone Mobile Adaptation (`≤ 960px`)**: Decluttered borderless `.m-topbar__tools` + fixed `62px` 5-tab bottom dock with `0px` horizontal overflow down to `390px`.

## Surface Elevation & Functional Color Roles (Zero Violet, Zero SaaS Glow)

- **Tonal Surface Elevation**: Whisper light shadow (`rgb(17 19 24 / 0.07)` border + soft lift) and soft dark tonal elevation (`--surface: #15171b`, `--panel: #1b1e23`, `--rule: rgb(255 255 255 / 0.065)`).
- **Solid Sumi Ink Primary Actions (`--ink`: `#141518` light / `#F3F4F6` dark)**: Primary CTAs, active tabs, and selected tiles.
- **Tactile Keycaps & Theater Tiles (`.blank-choice`, `.option`, `.btn--secondary`, `.slide-dot`, `.theater-tile`, `.kbd-cap`)**: Physical `1.5px–2px` lower edge shadow + inner top highlight depressing on `:active`.
- **Scarce Linguistic Inks**: Cinnabar (`#C63626` / `#EE6858`), Prussian (`#1B568C` / `#68A8E8`), Bamboo Pine (`#166A48` / `#3EC28B`), and Raw Ochre (`#8D5412` / `#E2A94B`).

## Art Plates & Editorial Primitives

- **Museum Book-Plate Mount (`.art-plate`)** & **Illustrated Hero Showcase (`.hero-art-showcase`, `.hero-art-backdrop`, `.hero-specimen-card`)**: Warm stone-paper framing in light mode and warm `#eceae4` matte mount with subtle brightness-balanced prints in dark mode.
- **Single-Row Language Strip (`.welcome-lang-bar`)**, **Underline Tabs (`.spring-tabs--underline`)**, **Interlinear Specimen (`.interlinear-specimen`)**, **Hairline Ledger (`.ledger-list`)**, and **Printable `Vở ghi` Drawer (`.nb-drawer`)**.
