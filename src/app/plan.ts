import { FEATURED_DAILY_TRAPS, type DailyTrapFeature } from '../data/bilingualData';
import { SOV_BRIDGE_EXAMPLES, type SovBridgeExample } from '../data/japaneseData';
import { STAGES } from '../course/curriculum';
import { getScopedLessons } from '../course/customPacks';
import type { Lesson, Stage, StudyLanguageId } from '../course/types';
import type { CourseProgress } from './progress';

export interface PlanTask {
  id: string;
  label: string;
  detail: string;
  minutes: number;
  /** Hash route the task opens. */
  to: string;
}

const dayNumber = (d = new Date()) =>
  Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86_400_000);

export function nextLesson(p: CourseProgress, lessons: Lesson[] = getScopedLessons()): Lesson {
  const last = p.lastLessonId ? lessons.find((l) => l.id === p.lastLessonId) : undefined;
  if (last && !p.completed[last.id]) return last;
  return lessons.find((l) => !p.completed[l.id]) ?? lessons[lessons.length - 1];
}

export const isUnlocked = (
  l: Lesson,
  p: CourseProgress,
  lessons: Lesson[] = getScopedLessons()
) => {
  if (l.number === 1 || l.displayNumber === 1 || p.completed[l.id]) return true;
  if (!l.checkpoint) return true;
  const stageLessons = lessons.filter((x) => x.stage === l.stage && !x.checkpoint);
  if (stageLessons.length === 0) return true;
  const done = stageLessons.filter((x) => p.completed[x.id]).length;
  return done >= Math.ceil(stageLessons.length * 0.6);
};

export interface StageProgress {
  stage: Stage;
  lessons: Lesson[];
  done: number;
  total: number;
}

export function stageProgress(
  p: CourseProgress,
  lessons: Lesson[] = getScopedLessons()
): StageProgress[] {
  return STAGES.map((stage) => {
    const inStage = lessons.filter((l) => l.stage === stage.id);
    return {
      stage,
      lessons: inStage,
      done: inStage.filter((l) => p.completed[l.id]).length,
      total: inStage.length,
    };
  });
}

export function overall(p: CourseProgress, lessons: Lesson[] = getScopedLessons()) {
  const done = lessons.filter((l) => p.completed[l.id]).length;
  return {
    done,
    total: lessons.length,
    minutesLeft: lessons
      .filter((l) => !p.completed[l.id])
      .reduce((a, l) => a + l.minutes, 0),
  };
}

export function trapOfTheDay(activeLanguages?: readonly StudyLanguageId[]): DailyTrapFeature {
  if (activeLanguages && activeLanguages.length > 0) {
    const hasEn = activeLanguages.includes('en');
    const hasJa = activeLanguages.includes('ja');
    if (hasEn && !hasJa) {
      const enPool = FEATURED_DAILY_TRAPS.filter((t) => t.lang === 'en');
      if (enPool.length > 0) return enPool[dayNumber() % enPool.length];
    }
    if (hasJa && !hasEn) {
      const jaPool = FEATURED_DAILY_TRAPS.filter((t) => t.lang === 'ja');
      if (jaPool.length > 0) return jaPool[dayNumber() % jaPool.length];
    }
  }
  return FEATURED_DAILY_TRAPS[dayNumber() % FEATURED_DAILY_TRAPS.length];
}

export function bridgeOfTheDay(): SovBridgeExample {
  return SOV_BRIDGE_EXAMPLES[dayNumber() % SOV_BRIDGE_EXAMPLES.length];
}

/** A balanced daily plan across listening, core lesson, active scripts/pronunciation, and SRS review. */
export function todayPlan(
  p: CourseProgress,
  dueCards: number,
  lessons: Lesson[] = getScopedLessons()
): PlanTask[] {
  const lesson = nextLesson(p, lessons);
  const tasks: PlanTask[] = [
    {
      id: 'warmup',
      label: 'Khởi động tai & chống dịch sai',
      detail: 'Nghe chậm 0.72× và nắm quy tắc khung câu hôm nay',
      minutes: 3,
      to: '#cau-bay',
    },
    {
      id: `lesson:${lesson.id}`,
      label: `Bài ${lesson.displayNumber ?? lesson.number}: ${lesson.title}`,
      detail: lesson.summary,
      minutes: lesson.minutes,
      to: `#/bai/${lesson.id}`,
    },
    {
      id: 'scripts-practice',
      label: 'Rèn phát âm & hệ thống chữ gốc',
      detail: 'Nghe âm mẫu và đọc to rõ ràng từng từ khóa',
      minutes: 3,
      to: '#/am-va-chu',
    },
  ];
  if (dueCards > 0) {
    tasks.push({
      id: 'review',
      label: `Ôn ${dueCards} thẻ đến hạn (lật thẻ + gõ chính tả)`,
      detail: 'Củng cố từ vựng và cách viết trước khi quên',
      minutes: Math.max(2, Math.ceil(dueCards / 4)),
      to: '#/on-tap',
    });
  }
  return tasks;
}
