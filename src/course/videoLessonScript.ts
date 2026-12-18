import type { ClassroomSlide, InlineDrill } from './classroomBuilder';
import { getLessonHook } from './newbieGuide';
import type { Block, Lesson } from './types';

export type VideoBeatKind =
  | 'title'
  | 'premise'
  | 'trap-strike'
  | 'rule'
  | 'block'
  | 'drill'
  | 'summary';

export interface TrapStrikePayload {
  premiseVi?: string;
  wrongExample: string;
  rightExample?: string;
  noteVi: string;
}

export interface VideoBeat {
  id: string;
  kind: VideoBeatKind;
  /** Offset in seconds from the start of the scene. */
  offsetSec: number;
  /** Base duration in seconds at 1.0x speed. */
  durationSec: number;
  captionVi: string;
  text?: string;
  trap?: TrapStrikePayload;
  block?: Block;
  blockIndex?: number;
  drill?: InlineDrill;
  /** When true, the video clock pauses and counts down for the user to click an answer. */
  interactivePause?: boolean;
}

export interface VideoScene {
  index: number;
  slideId: string;
  kicker: string;
  title: string;
  kind: ClassroomSlide['kind'];
  startSec: number;
  endSec: number;
  durationSec: number;
  beats: VideoBeat[];
  drillOffsetSec?: number;
  hasDrill: boolean;
  narrationVi: string;
}

export interface VideoTimeline {
  scenes: VideoScene[];
  totalSec: number;
  cueMarkers: { sec: number; sceneIndex: number; label: string; isDrill: boolean }[];
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

function extractTrapStrike(lesson: Lesson, slide: ClassroomSlide): TrapStrikePayload | undefined {
  for (const b of slide.blocks) {
    if (b.kind === 'trap') {
      return {
        premiseVi: `Hiểu sai thường gặp: "${b.literal}"`,
        wrongExample: b.literal,
        rightExample: b.meaning,
        noteVi: b.why,
      };
    }
    if (b.kind === 'traps' && b.items.length > 0) {
      const first = b.items[0];
      return {
        premiseVi: `Nhiều bạn hay hiểu nhầm "${first.highlightPhrase}"`,
        wrongExample: first.wrongReadingVi,
        rightExample: first.rightMeaningVi,
        noteVi: first.whyExplanationVi,
      };
    }
  }

  // On intro slides, surface a memorable literal-trap strike from the lesson's first drill or trap block.
  if (slide.kind === 'intro') {
    for (const b of lesson.blocks) {
      if (b.kind === 'trap') {
        return {
          premiseVi: `Nếu dịch ghép từng chữ câu "${b.source}":`,
          wrongExample: b.literal,
          rightExample: b.meaning,
          noteVi: b.why,
        };
      }
      if (b.kind === 'traps' && b.items.length > 0) {
        const first = b.items[0];
        return {
          premiseVi: `Cảnh giác bẫy quen thuộc với "${first.highlightPhrase}":`,
          wrongExample: first.wrongReadingVi,
          rightExample: first.rightMeaningVi,
          noteVi: first.whyExplanationVi,
        };
      }
    }

    if (slide.drill) {
      const wrongIdx = slide.drill.options.findIndex((_, i) => i !== slide.drill!.correctIndex);
      if (wrongIdx >= 0) {
        const wrongText = slide.drill.options[wrongIdx];
        const rightText = slide.drill.options[slide.drill.correctIndex];
        return {
          premiseVi: 'Phản xạ sai phổ biến người Việt hay mắc:',
          wrongExample: slide.drill.sentenceBefore || slide.drill.sentenceAfter
            ? `${slide.drill.sentenceBefore}${wrongText}${slide.drill.sentenceAfter}`.trim()
            : wrongText,
          rightExample: slide.drill.sentenceBefore || slide.drill.sentenceAfter
            ? `${slide.drill.sentenceBefore}${rightText}${slide.drill.sentenceAfter}`.trim()
            : rightText,
          noteVi: slide.drill.trapWhyVi,
        };
      }
    }
  }

  return undefined;
}

function summarizeBlockCaption(block: Block): string {
  switch (block.kind) {
    case 'prose':
      return block.body.length > 130 ? `${block.body.slice(0, 128)}…` : block.body;
    case 'formula':
      return block.note ?? `Cấu trúc chuẩn: ${block.parts.map((p) => p.label).join(' + ')}`;
    case 'textFormula':
      return block.note ?? `Công thức trọng tâm: ${block.formula}`;
    case 'examples':
      return block.items[0] ? `Ví dụ: ${block.items[0].vi}` : block.heading;
    case 'rules':
      return block.items[0] ?? block.heading;
    case 'compare':
      return block.rows[0]
        ? `So sánh: "${block.rows[0].viLiteralContrast}" khác với nghĩa đúng "${block.rows[0].viAccurate}"`
        : block.heading;
    case 'trap':
      return `Tránh bẫy "${block.literal}": nghĩa thực tế là "${block.meaning}".`;
    case 'traps':
      return block.items[0]
        ? `Tránh hiểu sai "${block.items[0].highlightPhrase}" thành "${block.items[0].wrongReadingVi}".`
        : block.heading;
    default:
      return block.heading;
  }
}

export function buildVideoTimeline(lesson: Lesson, slides: ClassroomSlide[]): VideoTimeline {
  const hook = getLessonHook(lesson.id, lesson.summary);
  let cursorSec = 0;
  const scenes: VideoScene[] = [];
  const cueMarkers: VideoTimeline['cueMarkers'] = [];

  slides.forEach((slide, idx) => {
    const beats: VideoBeat[] = [];
    let localSec = 0;

    const pushBeat = (beat: Omit<VideoBeat, 'offsetSec'>) => {
      beats.push({ ...beat, offsetSec: localSec });
      localSec += beat.durationSec;
    };

    const numStr = String(idx + 1).padStart(2, '0');
    const kicker =
      slide.kind === 'intro'
        ? `MỞ BÀI · BÀI ${lesson.displayNumber ?? lesson.number}`
        : slide.kind === 'summary'
          ? `TỔNG KẾT · PHẦN ${numStr}`
          : slide.kind === 'practice'
            ? `THỰC HÀNH · PHẦN ${numStr}`
            : `KIẾN THỨC · PHẦN ${numStr}`;

    if (slide.kind === 'intro') {
      pushBeat({
        id: `${slide.id}-b0`,
        kind: 'title',
        durationSec: 3.0,
        captionVi: `Chào mừng tới Bài ${lesson.displayNumber ?? lesson.number}: ${lesson.title}. ${lesson.summary}`,
        text: lesson.title,
      });

      const premiseText = lesson.goals[0] ?? lesson.summary;
      pushBeat({
        id: `${slide.id}-b1`,
        kind: 'premise',
        durationSec: 3.6,
        captionVi: `Mục tiêu cốt lõi: ${premiseText}`,
        text: premiseText,
      });

      const strike = extractTrapStrike(lesson, slide);
      if (strike) {
        pushBeat({
          id: `${slide.id}-b2`,
          kind: 'trap-strike',
          durationSec: 4.0,
          captionVi: `Cẩn thận lỗi kinh điển: ${strike.wrongExample} là cách hiểu/viết sai! ${strike.noteVi}`,
          trap: strike,
        });
      }

      pushBeat({
        id: `${slide.id}-b3`,
        kind: 'rule',
        durationSec: 3.8,
        captionVi: `Chìa khoá nhớ nhanh: ${slide.memoryTip ?? hook}`,
        text: slide.memoryTip ?? hook,
      });

      if (slide.drill) {
        pushBeat({
          id: `${slide.id}-b4`,
          kind: 'drill',
          durationSec: 6.0,
          captionVi: `Thử phản xạ ngay 5 giây nhé: ${slide.drill.prompt} Bấm thẳng lên đáp án đúng trên màn hình!`,
          drill: slide.drill,
          interactivePause: true,
        });
      }
    } else if (slide.kind === 'summary') {
      pushBeat({
        id: `${slide.id}-b0`,
        kind: 'summary',
        durationSec: 4.5,
        captionVi: `Chốt lại toàn bài: ${slide.memoryTip ?? lesson.takeaway ?? hook}`,
        text: slide.memoryTip ?? lesson.takeaway ?? hook,
      });
    } else {
      pushBeat({
        id: `${slide.id}-b0`,
        kind: 'title',
        durationSec: 2.6,
        captionVi: `${slide.title}`,
        text: slide.title,
      });

      const strike = extractTrapStrike(lesson, slide);
      let showedStrike = false;

      slide.blocks.forEach((b, bIdx) => {
        if ((b.kind === 'trap' || b.kind === 'traps') && strike && !showedStrike) {
          showedStrike = true;
          pushBeat({
            id: `${slide.id}-b-${bIdx}`,
            kind: 'trap-strike',
            durationSec: 4.4,
            captionVi: summarizeBlockCaption(b),
            trap: strike,
          });
        } else {
          const readLen = b.kind === 'prose' ? b.body.length : 120;
          pushBeat({
            id: `${slide.id}-b-${bIdx}`,
            kind: 'block',
            durationSec: clamp(Math.round(readLen / 38), 3.6, 5.8),
            captionVi: summarizeBlockCaption(b),
            block: b,
            blockIndex: bIdx,
          });
        }
      });

      if (slide.memoryTip) {
        pushBeat({
          id: `${slide.id}-tip`,
          kind: 'rule',
          durationSec: 3.4,
          captionVi: `Mẹo nhớ: ${slide.memoryTip}`,
          text: slide.memoryTip,
        });
      }

      if (slide.drill) {
        pushBeat({
          id: `${slide.id}-drill`,
          kind: 'drill',
          durationSec: 6.0,
          captionVi: `Thử phản xạ 5 giây: ${slide.drill.prompt} Bấm chọn đáp án trực tiếp ngay trên khung video.`,
          drill: slide.drill,
          interactivePause: true,
        });
      }
    }

    const drillBeat = beats.find((b) => b.kind === 'drill');
    const sceneDuration = Math.max(localSec, 4);
    const scene: VideoScene = {
      index: idx,
      slideId: slide.id,
      kicker,
      title: slide.title,
      kind: slide.kind,
      startSec: cursorSec,
      endSec: cursorSec + sceneDuration,
      durationSec: sceneDuration,
      beats,
      drillOffsetSec: drillBeat?.offsetSec,
      hasDrill: Boolean(drillBeat),
      narrationVi: beats.map((b) => b.captionVi).join(' '),
    };

    cueMarkers.push({
      sec: cursorSec,
      sceneIndex: idx,
      label: slide.title,
      isDrill: false,
    });
    if (drillBeat) {
      cueMarkers.push({
        sec: cursorSec + drillBeat.offsetSec,
        sceneIndex: idx,
        label: `Phản xạ: ${slide.title}`,
        isDrill: true,
      });
    }

    scenes.push(scene);
    cursorSec += sceneDuration;
  });

  return {
    scenes,
    totalSec: Math.max(cursorSec, 1),
    cueMarkers,
  };
}

export function formatVideoTime(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
