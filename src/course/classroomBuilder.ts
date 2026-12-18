import type { LangCode, StudyLanguageId } from '../types/learning';
import { trackToLanguageId } from './languages';
import { getLessonHook } from './newbieGuide';
import type { Block, Lesson, QuizQuestion, Track } from './types';

export interface InlineDrill {
  id: string;
  prompt: string;
  sentenceBefore: string;
  sentenceAfter: string;
  options: string[];
  correctIndex: number;
  trapWhyVi: string;
  audioText?: string;
  audioLang?: LangCode;
}

export interface ClassroomSlide {
  id: string;
  stepLabel: string;
  title: string;
  kind: 'intro' | 'concept' | 'practice' | 'summary';
  blocks: Block[];
  drill?: InlineDrill;
  memoryTip?: string;
}

export interface VocabLedgerEntry {
  id: string;
  term: string;
  reading?: string;
  lang: LangCode;
  meaningVi: string;
  note?: string;
}

const NON_ASCII_KANA_KANJI = /[\u3040-\u30FF\u4E00-\u9FFF]/;
const KO_HANGUL = /[\uAC00-\uD7AF]/;
const DE_HINT = /[äöüßÄÖÜ]/;
const FR_HINT = /[çœæÇŒÆàéèêëîïôùûü]/i;

function normalizeLangTag(raw: string): StudyLanguageId {
  if (raw === 'jp') return 'ja';
  if (raw === 'en' || raw === 'ja' || raw === 'zh' || raw === 'ko' || raw === 'de' || raw === 'fr') {
    return raw;
  }
  return 'en';
}

function defaultAudioLangForLesson(lesson: Pick<Lesson, 'track' | 'languages'>): LangCode {
  if (lesson.languages && lesson.languages.length > 0) {
    return lesson.languages[0];
  }
  const fromTrack = trackToLanguageId(lesson.track as Track);
  return fromTrack ?? 'en';
}

function inferTextLang(text: string, fallback: LangCode): LangCode {
  if (KO_HANGUL.test(text)) return 'ko';
  if (/[\u3040-\u30FF]/.test(text)) return 'ja';
  if (NON_ASCII_KANA_KANJI.test(text)) return fallback === 'zh' ? 'zh' : 'ja';
  if (DE_HINT.test(text)) return 'de';
  if (FR_HINT.test(text)) return 'fr';
  return fallback;
}

function stripParentheticalReading(option: string): string {
  return option.replace(/\s*[（(][^()（）]*[）)]/g, '').trim();
}

function quizToInlineDrill(
  q: QuizQuestion,
  fallbackLang: LangCode
): InlineDrill {
  const lang: LangCode = q.lang ?? fallbackLang;
  const blankMatch = q.sentence ? q.sentence.match(/_{2,}/) : null;

  let sentenceBefore = '';
  let sentenceAfter = '';
  let prompt = q.prompt;
  let audioText: string | undefined;

  if (q.sentence && blankMatch && typeof blankMatch.index === 'number') {
    sentenceBefore = q.sentence.slice(0, blankMatch.index);
    sentenceAfter = q.sentence.slice(blankMatch.index + blankMatch[0].length);
    const chosen = stripParentheticalReading(q.options[q.correctIndex] ?? '');
    if (chosen) {
      const filled = `${sentenceBefore}${chosen}${sentenceAfter}`.replace(/\s*\([^)]*\)\s*$/, '').trim();
      audioText = filled;
    }
  } else {
    if (q.sentence) {
      prompt = `${q.prompt} (${q.sentence})`;
    }
    const quoted = q.prompt.match(/[「"“]([^「」"”]+)[」"”]/);
    if (quoted && quoted[1]) {
      audioText = quoted[1].trim();
    }
  }

  const audioLang = audioText ? inferTextLang(audioText, lang) : lang;

  return {
    id: `drill-${q.id}`,
    prompt,
    sentenceBefore,
    sentenceAfter,
    options: q.options,
    correctIndex: q.correctIndex,
    trapWhyVi: q.explanation,
    audioText,
    audioLang,
  };
}

function buildDrillFromTrapBlock(
  block: Extract<Block, { kind: 'trap' }>,
  lessonId: string,
  idx: number
): InlineDrill {
  const id = `drill-${lessonId}-trap-${idx}`;
  // Deterministic option order so the right answer isn't always option A
  let hash = 0;
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const rightFirst = hash % 2 === 0;
  const options = rightFirst ? [block.meaning, block.literal] : [block.literal, block.meaning];
  const correctIndex = rightFirst ? 0 : 1;
  const audioLang = normalizeLangTag(block.sourceLang);

  return {
    id,
    prompt: `Đọc kỹ câu mẫu rồi chọn nghĩa đúng (tránh dịch ghép từng chữ): ${block.source}`,
    sentenceBefore: '',
    sentenceAfter: '',
    options,
    correctIndex,
    trapWhyVi: block.why,
    audioText: block.source,
    audioLang,
  };
}

function buildDrillFromBuildBlock(
  block: Extract<Block, { kind: 'build' }>,
  lessonId: string,
  idx: number
): InlineDrill | undefined {
  const d = block.drills[0];
  if (!d) return undefined;
  const id = `drill-${lessonId}-build-${idx}`;
  const sep = d.lang === 'ja' ? '' : ' ';
  const correct = d.correctChunks.join(sep);
  const reversed = [...d.correctChunks].reverse().join(sep);
  const rotated =
    d.correctChunks.length > 1
      ? [...d.correctChunks.slice(1), d.correctChunks[0]].join(sep)
      : d.scrambledChunks.join(sep);
  const distractors = [reversed, rotated].filter((cand) => cand && cand !== correct);

  const all = [correct, ...distractors].slice(0, 3);
  let hash = 0;
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const shift = all.length > 0 ? hash % all.length : 0;
  const options = all.map((_, i) => all[(i + shift) % all.length]);

  return {
    id,
    prompt: `${d.promptVi} (Khung: ${d.structurePattern})`,
    sentenceBefore: '',
    sentenceAfter: '',
    options,
    correctIndex: options.indexOf(correct),
    trapWhyVi: d.grammarNoteVi,
    audioText: d.targetSentence,
    audioLang: d.lang,
  };
}

function isTheoryLeadBlock(b: Block): boolean {
  return b.kind === 'prose' || b.kind === 'formula' || b.kind === 'textFormula' || b.kind === 'rules';
}

function isPracticeBlock(b: Block): boolean {
  return b.kind === 'build' || b.kind === 'listen' || b.kind === 'dictation' || b.kind === 'trap' || b.kind === 'traps';
}

/**
 * Groups a lesson's blocks into small, focused classroom slides (1–2 blocks per slide)
 * paired with inline quick-check drills so the learner progresses step-by-step instead
 * of scrolling through a long wall of text.
 */
export function buildClassroomDeck(lesson: Lesson): ClassroomSlide[] {
  const defaultLang = defaultAudioLangForLesson(lesson);
  const lessonHook = getLessonHook(lesson.id, lesson.summary);
  const quizQueue = lesson.quiz.map((q) => quizToInlineDrill(q, defaultLang));
  let quizCursor = 0;

  const takeNextQuizDrill = (): InlineDrill | undefined => {
    if (quizCursor >= quizQueue.length) return undefined;
    const next = quizQueue[quizCursor];
    quizCursor += 1;
    return next;
  };

  // Checkpoint lessons have 0 blocks and consist purely of quiz questions
  if (lesson.blocks.length === 0) {
    const slides: ClassroomSlide[] = [
      {
        id: `${lesson.id}-slide-intro`,
        stepLabel: 'Khởi động kiểm tra',
        title: 'Khởi động kiểm tra chặng',
        kind: 'intro',
        blocks: [],
        drill: takeNextQuizDrill(),
        memoryTip: lessonHook,
      },
    ];

    let qIdx = 2;
    while (quizCursor < quizQueue.length) {
      const drill = takeNextQuizDrill();
      if (!drill) break;
      slides.push({
        id: `${lesson.id}-slide-q-${qIdx}`,
        stepLabel: `Câu thử sức ${qIdx}`,
        title: 'Kiểm tra phản xạ nhanh',
        kind: 'practice',
        blocks: [],
        drill,
      });
      qIdx += 1;
    }

    slides.push({
      id: `${lesson.id}-slide-summary`,
      stepLabel: 'Chốt chặng',
      title: 'Tổng kết chặng học',
      kind: 'summary',
      blocks: [],
      memoryTip: lesson.takeaway ?? lessonHook,
    });

    return slides.map((s, idx) => ({
      ...s,
      stepLabel: `Bước ${String(idx + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`,
    }));
  }

  // Group lesson.blocks into compact pairs (1–2 blocks per slide)
  const blockGroups: Block[][] = [];
  let i = 0;
  while (i < lesson.blocks.length) {
    const current = lesson.blocks[i];
    const next = lesson.blocks[i + 1];

    if (
      next &&
      isTheoryLeadBlock(current) &&
      (next.kind === 'formula' ||
        next.kind === 'textFormula' ||
        next.kind === 'rules' ||
        next.kind === 'examples' ||
        next.kind === 'compare' ||
        next.kind === 'kana' ||
        next.kind === 'dakuten' ||
        next.kind === 'yoon')
    ) {
      blockGroups.push([current, next]);
      i += 2;
    } else if (
      next &&
      current.kind === 'examples' &&
      (next.kind === 'vocab' || next.kind === 'dictation')
    ) {
      blockGroups.push([current, next]);
      i += 2;
    } else {
      blockGroups.push([current]);
      i += 1;
    }
  }

  const rawSlides: ClassroomSlide[] = [];

  // Slide 1: Intro (goals + memory hook + lead block if short, or dedicated intro with first drill)
  const introBlocks: Block[] = [];
  if (blockGroups.length > 0 && blockGroups[0].every((b) => b.kind === 'prose')) {
    introBlocks.push(...blockGroups.shift()!);
  }

  const introTitle =
    introBlocks[0]?.heading && introBlocks[0].heading !== lesson.title
      ? introBlocks[0].heading
      : 'Mục tiêu & Công thức cốt lõi';

  rawSlides.push({
    id: `${lesson.id}-slide-intro`,
    stepLabel: 'Bước 01',
    title: introTitle,
    kind: 'intro',
    blocks: introBlocks,
    drill: takeNextQuizDrill(),
    memoryTip: lessonHook,
  });

  // Concept & practice slides from remaining block groups
  blockGroups.forEach((group, groupIdx) => {
    const lead = group[0];
    const hasPractice = group.some(isPracticeBlock);
    let drill: InlineDrill | undefined;

    if (hasPractice || groupIdx === blockGroups.length - 1) {
      drill = takeNextQuizDrill();
    }
    if (!drill) {
      const trapBlock = group.find((b): b is Extract<Block, { kind: 'trap' }> => b.kind === 'trap');
      const buildBlock = group.find((b): b is Extract<Block, { kind: 'build' }> => b.kind === 'build');
      if (trapBlock) {
        drill = buildDrillFromTrapBlock(trapBlock, lesson.id, groupIdx);
      } else if (buildBlock) {
        drill = buildDrillFromBuildBlock(buildBlock, lesson.id, groupIdx);
      } else if (quizCursor < quizQueue.length && groupIdx % 2 === 0) {
        drill = takeNextQuizDrill();
      }
    }

    rawSlides.push({
      id: `${lesson.id}-slide-${groupIdx + 1}`,
      stepLabel: `Phần ${groupIdx + 1}`,
      title: lead.heading,
      kind: hasPractice ? 'practice' : 'concept',
      blocks: group,
      drill,
    });
  });

  // If any quiz questions remain unused, attach quick practice slides before summary
  let extraIdx = 1;
  while (quizCursor < quizQueue.length) {
    const remaining = takeNextQuizDrill();
    if (!remaining) break;
    rawSlides.push({
      id: `${lesson.id}-slide-check-${extraIdx}`,
      stepLabel: 'Thực hành',
      title: 'Kiểm tra hiểu đúng nghĩa',
      kind: 'practice',
      blocks: [],
      drill: remaining,
    });
    extraIdx += 1;
  }

  // Final summary slide
  rawSlides.push({
    id: `${lesson.id}-slide-summary`,
    stepLabel: 'Tổng kết',
    title: 'Chốt cốt lõi cần nhớ',
    kind: 'summary',
    blocks: [],
    memoryTip: lesson.takeaway ?? lessonHook,
  });

  const totalStr = String(rawSlides.length).padStart(2, '0');
  return rawSlides.map((slide, idx) => ({
    ...slide,
    stepLabel: `Bước ${String(idx + 1).padStart(2, '0')} / ${totalStr}`,
  }));
}

/**
 * Extracts a deduplicated vocabulary, phrase, Kanji, and sound-example ledger from
 * a lesson's blocks, optionally restricted to `activeLanguages`.
 */
export function extractLessonVocab(
  lesson: Lesson,
  activeLanguages?: readonly StudyLanguageId[]
): VocabLedgerEntry[] {
  const allowedSet =
    activeLanguages && activeLanguages.length > 0 ? new Set(activeLanguages) : null;

  const entries: VocabLedgerEntry[] = [];
  const seen = new Set<string>();

  const pushEntry = (
    term: string | undefined,
    lang: LangCode,
    meaningVi: string | undefined,
    reading?: string,
    note?: string
  ) => {
    const cleanTerm = term?.trim();
    const cleanMeaning = meaningVi?.trim();
    if (!cleanTerm || !cleanMeaning) return;
    if (allowedSet && lang !== 'vi' && !allowedSet.has(lang)) return;

    const dedupeKey = `${lang}:${cleanTerm.toLowerCase()}`;
    if (seen.has(dedupeKey)) return;
    seen.add(dedupeKey);

    entries.push({
      id: `voc-${lesson.id}-${entries.length + 1}`,
      term: cleanTerm,
      reading: reading?.trim() || undefined,
      lang,
      meaningVi: cleanMeaning,
      note: note?.trim() || undefined,
    });
  };

  for (const block of lesson.blocks) {
    switch (block.kind) {
      case 'vocab':
        for (const v of block.items) {
          pushEntry(v.term, normalizeLangTag(v.lang), v.vi, v.reading, v.example);
        }
        break;

      case 'kanji':
        for (const k of block.items) {
          pushEntry(
            k.kanji,
            'ja',
            `${k.meaningVi} (${k.enMeaning})`,
            `Hán-Việt: ${k.hanViet}, Kun: ${k.kunyomi}, On: ${k.onyomi}`,
            k.mnemonicVi
          );
          for (const ex of k.examples) {
            pushEntry(ex.jp, 'ja', ex.vi, ex.romaji, `Ví dụ chữ ${k.kanji}`);
          }
        }
        break;

      case 'examples':
        for (const e of block.items) {
          if (e.en) pushEntry(e.en, 'en', e.vi, e.enIpa, e.note);
          if (e.jp) pushEntry(e.jp, 'ja', e.vi, e.romaji, e.note);
          if (e.targetLang && e.targetText) {
            pushEntry(e.targetText, e.targetLang, e.vi, e.targetReading, e.note);
          }
        }
        break;

      case 'sentences':
        for (const s of block.items) {
          pushEntry(s.en, 'en', s.viNatural, s.enIpa, s.trapWarning || s.grammarNote);
          pushEntry(s.jp, 'ja', s.viNatural, s.jpRomaji, s.trapWarning || s.grammarNote);
        }
        break;

      case 'compare':
        for (const r of block.rows) {
          pushEntry(r.en, 'en', r.viAccurate, r.ipa, r.noteVi);
          pushEntry(r.jp, 'ja', r.viAccurate, r.jpReading, r.noteVi);
        }
        break;

      case 'particles':
        for (const p of block.items) {
          pushEntry(p.particle, 'ja', p.roleVi, p.reading, p.summaryVi);
          for (const ex of p.examples) {
            pushEntry(ex.jp, 'ja', ex.vi, ex.romaji, ex.highlightNote);
          }
        }
        break;

      case 'kana':
        for (const row of block.rows) {
          for (const cell of row.cells) {
            if (!cell) continue;
            pushEntry(
              cell.exampleWord,
              'ja',
              cell.exampleVi,
              `${cell.char} (${cell.romaji}), ${cell.exampleReading}`,
              cell.mnemonicVi
            );
          }
        }
        break;

      case 'dakuten':
      case 'yoon':
        for (const row of block.rows) {
          for (const cell of row.cells) {
            pushEntry(
              cell.exampleWord,
              'ja',
              cell.exampleVi,
              `${cell.char} (${cell.romaji}), ${cell.exampleReading}`,
              cell.mnemonicVi
            );
          }
        }
        break;

      case 'sounds':
        for (const s of block.sounds) {
          pushEntry(s.sampleWord, 'en', s.sampleVi, `${s.symbol} (${s.sampleIpa})`, s.mouthTipVi);
          for (const ex of s.extraWords) {
            pushEntry(ex.word, 'en', ex.vi, ex.ipa);
          }
        }
        break;

      case 'pairs':
        for (const p of block.pairs) {
          pushEntry(p.left.word, 'en', p.left.vi, p.left.ipa, p.left.exampleEn);
          pushEntry(p.right.word, 'en', p.right.vi, p.right.ipa, p.right.exampleEn);
        }
        break;

      case 'story':
        for (const g of block.story.glossary) {
          pushEntry(g.surface, g.lang, g.contextMeaningVi, g.reading, g.whyNotLiteral);
        }
        break;

      case 'traps':
        for (const t of block.items) {
          pushEntry(t.sentenceEn, 'en', t.rightMeaningVi, t.sentenceIpa, t.memoryTipVi);
          pushEntry(t.jpEquivalent, 'ja', t.rightMeaningVi, t.jpReading, t.memoryTipVi);
        }
        break;

      case 'trap':
        pushEntry(block.source, normalizeLangTag(block.sourceLang), block.meaning, block.reading, block.why);
        break;

      case 'dictation':
        for (const d of block.items) {
          pushEntry(d.target, normalizeLangTag(d.lang), d.vi, d.reading, d.hint);
        }
        break;

      default:
        break;
    }
  }

  return entries;
}
