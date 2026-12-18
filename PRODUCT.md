# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

One Vietnamese adult learner (the owner), studying alone on desktop and phone.

- **English:** knows a handful of words, but the grammar foundation is shaky. Pronunciation, listening, speaking and spelling are weak, and they sometimes misread sentences (understand the words, get the meaning wrong). They want to relearn English from the root.
- **Japanese:** absolute zero. Has never learned kana.
- Reads all instructions in Vietnamese. Every explanation, gloss and translation must land in natural, accurate Vietnamese.

## Product Purpose

Coti Haha teaches English and Japanese side by side from the foundation, with Vietnamese as the anchor language, so one daily session moves both languages forward without overload.

Confirmed goals (2026-12-16), all four:
1. Real communication: listen, speak, read and write correctly in daily life, work and travel.
2. English exam at A1–B1 level (word form, reading, phonetics, error spotting).
3. Japanese JLPT N5 (kana, about 800 words, about 100 kanji, basic grammar).
4. Working and living in Japan (workplace, shop, paperwork Japanese).

Success: the learner always knows the next lesson, finishes short daily sessions, and stops misreading meaning.

## Positioning

A bilingual EN + JP course built for Vietnamese speakers: every sentence is shown as English, Japanese and natural Vietnamese together, with the literal-translation trap called out (where a word-by-word reading gives the wrong meaning) and the word-order bridge (English S–V–O vs Japanese S–O–V).

## Operating Context

- Short daily sessions (about 15 minutes), at a desk or on a phone.
- Audio comes from the browser's speech synthesis (en-US, ja-JP). Listening and shadowing at slowed speed is a core habit.
- The learner uses highlight-to-translate on any text and saves words to spaced-repetition review.

## Capabilities and Constraints

- Stack (existing): Vite + React 19 + TypeScript + Tailwind CSS 4, `motion`, `lucide-react`. Deployed on Cloudflare Workers (`wrangler.jsonc`, `worker/index.ts`), with a Vercel handler in `api/translate.ts`.
- Translation: `/api/translate` proxies Google Translate (gtx), and `src/lib/translator.ts` layers a curated nuance lexicon (`src/data/nuanceLexicon.ts`) on top to catch traps. Offline curated results must still work when the proxy fails.
- Review: SM-2 spaced repetition (`src/lib/srs.ts`), progress in localStorage.
- **Login and cloud sync are out of scope for this rebuild.** Firebase Auth (`src/lib/firebaseAuth.ts`, `src/components/AuthModal.tsx`), D1 sync (`src/lib/d1Sync.ts`, `worker/index.ts`, `schema.sql`) stay in the repo untouched. Another agent (Antigravity) will wire login later, so progress storage must stay in one module that is easy to sync.
- The Windows desktop app page (LingoLens) is outside this rebuild.

## Brand Commitments

- Name: **Coti Haha**. Tagline sense: học song ngữ Anh · Nhật từ gốc, Tiếng Việt sát nghĩa.
- Binding look from the owner (2026-12-16): light and calm (sáng, yên tĩnh). Not the dark cinematic 3D style of their earlier AI Studio build (`https://test1-teal-iota-17.vercel.app/`, "Kage A1–B1").
- UI copy in plain, natural Vietnamese.

## Evidence on Hand

- Curated content in `src/data/`: `englishData.ts` (English roots: IPA, grammar skeleton, reading traps), `japaneseData.ts` (kana, SOV grammar), `bilingualData.ts` (EN↔JP sentence bridges with chunk links), `nuanceLexicon.ts` (translation traps).
- Reference worth keeping from the Kage build: a numbered course roadmap in stages with checkpoints, and a lesson anatomy of objectives → theory with a formula box → examples with Vietnamese and audio → the Vietnamese-speaker trap → vocabulary with IPA → common mistakes → self-graded quiz → next lesson.
- No testimonials, user counts, or exam score claims exist. Do not invent any.

## Product Principles

1. The next step is always obvious: one clear "continue" path, never a menu of ten equal options.
2. Vietnamese meaning first, then the trap: show what it really means before showing why the literal reading misleads.
3. Hear it before you read it: every example sentence has audio, with a slow speed.
4. Two languages, one sentence: English and Japanese are taught against each other, not in separate silos.
5. Small and finishable: lessons fit in 10–20 minutes and end with a self-check.

## Accessibility

- Must work at 390px phone width with no horizontal scroll, and with keyboard only.
- Japanese text uses real `<ruby>` furigana; romaji is a toggle, not a crutch forced on every line.
- Respect `prefers-reduced-motion`.
