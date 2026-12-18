import { STAGES } from './curriculum';
import { getAllLessons } from './customPacks';
import {
  LANGUAGE_BY_ID,
  formatActiveLanguagesLabel,
  formatActiveLanguagesNames,
} from './languages';
import {
  getFirstStepsForLanguages,
  getLessonHook,
  getStageMetaForLanguages,
} from './newbieGuide';
import { scopeCurriculum } from './scoping';
import type { StageId, StudyFocusMode, StudyLanguageId } from './types';

export interface WelcomeTrackPreset {
  id: string;
  labelVi: string;
  subtitleVi: string;
  mode: StudyFocusMode;
  langs: StudyLanguageId[];
  badge: string;
}

export interface WelcomeDayOneStep {
  step: 1 | 2 | 3;
  lessonId: string;
  badge: string;
  title: string;
  minutes: number;
  whyFirstVi: string;
}

export interface WelcomeStageLessonPreview {
  id: string;
  number: number;
  title: string;
  minutes: number;
  hookVi: string;
}

export interface WelcomeStageOverview {
  stageId: StageId;
  number: number;
  weeksLabel: string;
  title: string;
  plainGoalVi: string;
  passGateVi: string;
  lessonCount: number;
  previewLessons: WelcomeStageLessonPreview[];
}

export interface WelcomeRoadmapBlueprint {
  mode: StudyFocusMode;
  langs: StudyLanguageId[];
  /** Running-head label, e.g. "Chỉ Tiếng Nhật" or "Song ngữ Anh – Nhật". */
  modeLabelVi: string;
  /** Names for use inside a sentence, e.g. "Tiếng Anh và Tiếng Nhật". */
  languagesNameVi: string;
  headlineVi: string;
  subheadVi: string;
  totalLessons: number;
  totalMinutes: number;
  dayOneSteps: WelcomeDayOneStep[];
  stages: WelcomeStageOverview[];
}

/**
 * One word (or fixed phrase) of an interlinear gloss, rendered as a stacked token:
 * reading on top, the foreign surface in the middle, then role and Vietnamese gloss.
 */
export interface InterlinearChunk {
  surface: string;
  reading: string;
  role: string;
  glossVi: string;
}

export interface WelcomeTrapDemo {
  id: string;
  badgeVi: string;
  headingVi: string;
  sourceText: string;
  sourceLang: StudyLanguageId;
  sourceReading: string;
  /** Word-by-word dissection of `sourceText`, in reading order. */
  chunks: InterlinearChunk[];
  companionText?: string;
  companionLang?: StudyLanguageId;
  companionReading?: string;
  wrongLiteralVi: string;
  naturalVi: string;
  ruleTakeawayVi: string;
}

export interface WelcomeAccountBenefit {
  id: string;
  titleVi: string;
  detailVi: string;
}

export interface WelcomeInteractiveBlank {
  id: string;
  lang: StudyLanguageId;
  kickerVi: string;
  sentenceBefore: string;
  sentenceAfter: string;
  options: string[];
  correctIndex: number;
  trapExplanationVi: string;
  okExplanationVi: string;
  fullSentence: string;
  fullReading?: string;
}

/**
 * Six one-click starting points on the logged-out Welcome page. Each one previews the
 * exact roadmap a visitor would follow before they sign up.
 */
export const WELCOME_TRACK_PRESETS: readonly WelcomeTrackPreset[] = [
  {
    id: 'preset-bilingual-en-ja',
    labelVi: 'Song ngữ Anh – Nhật',
    subtitleVi: 'Lấy lại gốc Tiếng Anh A1–B1 và học Tiếng Nhật từ số 0 lên N5 trên cùng một lộ trình.',
    mode: 'bilingual',
    langs: ['en', 'ja'],
    badge: '45 bài, từ số 0 lên N5 và B1',
  },
  {
    id: 'preset-single-ja',
    labelVi: 'Chỉ Tiếng Nhật từ số 0',
    subtitleVi: 'Thuộc hai bảng Kana, bỏ Romaji, chia bốn thể động từ và đọc được Kanji N5.',
    mode: 'single',
    langs: ['ja'],
    badge: '33 bài trong 24 tuần, đích N5',
  },
  {
    id: 'preset-single-en',
    labelVi: 'Chỉ Tiếng Anh cho người mất gốc',
    subtitleVi: 'Đọc đúng 44 âm IPA, ráp câu đúng khung, nắm sáu thì cốt lõi và tránh bẫy đọc hiểu.',
    mode: 'single',
    langs: ['en'],
    badge: '24 bài, từ A1 lên B1',
  },
  {
    id: 'preset-single-zh',
    labelVi: 'Tiếng Trung từ số 0',
    subtitleVi: 'Pinyin, bốn thanh điệu, lượng từ và những từ Hán Việt đã đổi nghĩa.',
    mode: 'single',
    langs: ['zh'],
    badge: 'Pinyin, HSK 1–2',
  },
  {
    id: 'preset-single-ko',
    labelVi: 'Tiếng Hàn từ số 0',
    subtitleVi: 'Ghép được chữ Hangul sau 15 phút, nắm khung câu S–O–V và cách nói kính ngữ.',
    mode: 'single',
    langs: ['ko'],
    badge: 'Hangul, TOPIK I',
  },
  {
    id: 'preset-euro-de-fr',
    labelVi: 'Tiếng Đức hoặc Tiếng Pháp',
    subtitleVi: 'Phát âm theo quy tắc, giống của danh từ, luật động từ đứng thứ hai và từ dễ nhầm với Tiếng Anh.',
    mode: 'single',
    langs: ['de'],
    badge: 'Khung châu Âu A1–B1',
  },
];

export const WELCOME_ACCOUNT_BENEFITS: readonly WelcomeAccountBenefit[] = [
  {
    id: 'benefit-roadmap-progress',
    titleVi: 'Giữ nguyên tiến độ năm chặng và lịch 24 tuần',
    detailVi:
      'Mỗi bài đã xong, điểm tự kiểm tra, chữ Kana đã thuộc và từng tuần đạt chuẩn đều được lưu lại, nên mở máy lên là học tiếp đúng chỗ.',
  },
  {
    id: 'benefit-srs-continuity',
    titleVi: 'Lịch ôn thẻ nhớ không bị đứt quãng',
    detailVi:
      'Mọi mẫu câu và bẫy đọc hiểu bạn đã lưu tiếp tục được nhắc ôn đúng hạn theo thuật toán SM-2, không phải học lại từ đầu.',
  },
  {
    id: 'benefit-lossless-sync',
    titleVi: 'Bài học thử được gộp vào tài khoản',
    detailVi:
      'Bạn có thể học thử ngay mà chưa cần đăng ký. Khi tạo tài khoản bằng Email hoặc đăng nhập Google, mọi bài và thẻ đã học được giữ nguyên.',
  },
];

const VALID_LANG_IDS: readonly StudyLanguageId[] = ['en', 'ja', 'zh', 'ko', 'de', 'fr'];

/**
 * Removes template tells from text that comes from other modules (lesson hooks,
 * stage meta, first-step cards): middle-dot chains, spaced em dashes and trailing arrows.
 * Number ranges written with an en dash ("Tuần 1 – 3", "A1–B1") are left alone.
 */
function editorial(text: string): string {
  return text
    .replace(/\s*·\s*/g, ', ')
    .replace(/\s+—\s+/g, ', ')
    .replace(/\s*→\s*$/u, '')
    .replace(/,\s*,/g, ',')
    .trim();
}

/** "Bước 1 · Tiếng Anh" reads better as a label with a colon: "Bước 1: Tiếng Anh". */
function editorialBadge(text: string): string {
  return editorial(text.replace(/\s*·\s*/, ': '));
}

function sanitizeSelection(
  langs: readonly StudyLanguageId[],
  mode: StudyFocusMode
): { effectiveLangs: StudyLanguageId[]; effectiveMode: StudyFocusMode } {
  const cleaned = [...new Set(langs.filter((id): id is StudyLanguageId => VALID_LANG_IDS.includes(id)))];
  if (mode === 'single') {
    return {
      effectiveMode: 'single',
      effectiveLangs: [cleaned[0] ?? 'en'],
    };
  }
  if (cleaned.length >= 2) {
    return {
      effectiveMode: 'bilingual',
      effectiveLangs: cleaned,
    };
  }
  if (cleaned.length === 1) {
    const first = cleaned[0];
    return {
      effectiveMode: 'bilingual',
      effectiveLangs: first === 'en' ? ['en', 'ja'] : [first, 'en'],
    };
  }
  return {
    effectiveMode: 'bilingual',
    effectiveLangs: ['en', 'ja'],
  };
}

function buildCopyForSelection(
  langs: readonly StudyLanguageId[],
  mode: StudyFocusMode
): { headlineVi: string; subheadVi: string } {
  if (mode === 'single') {
    const only = langs[0] ?? 'en';
    switch (only) {
      case 'ja':
        return {
          headlineVi: 'Từ chữ Hiragana đầu tiên đến đọc được câu dài và thi đỗ N5.',
          subheadVi:
            'Dành cho người bắt đầu từ số 0. Bạn thuộc hai bảng Kana với nhịp đọc chuẩn, bỏ hẳn Romaji khi xong chặng 1, chia được bốn thể động từ và nhớ hơn 130 chữ Kanji nhờ âm Hán Việt.',
        };
      case 'en':
        return {
          headlineVi: 'Xây lại gốc Tiếng Anh, từ phát âm IPA đến đọc hiểu câu dài trình độ B1.',
          subheadVi:
            'Dành cho người phát âm chưa chuẩn, hay nhầm am, is, are với do, does, hoặc hiểu từng chữ mà ghép cả câu lại vẫn sai nghĩa. Lộ trình chỉ có Tiếng Anh, giải thích bằng Tiếng Việt dễ hiểu.',
        };
      case 'zh':
        return {
          headlineVi: 'Học Tiếng Trung từ Pinyin và bốn thanh điệu đến tự nói câu giao tiếp trình độ HSK 2.',
          subheadVi:
            'Người Việt nghe thanh điệu rất nhạy và đã biết sẵn nhiều âm Hán Việt. Lộ trình tận dụng hai lợi thế đó, đồng thời dạy kỹ lượng từ, cách phân biệt 不 với 没 và những từ Hán Việt đã đổi nghĩa.',
        };
      case 'ko':
        return {
          headlineVi: 'Đọc được chữ Hangul ngay buổi đầu và nói câu giao tiếp lịch sự bằng Tiếng Hàn.',
          subheadVi:
            'Không học phiên âm bồi. Bạn hiểu cách ghép chữ Hangul theo ô vuông, đọc nối phụ âm cuối Batchim, gắn đúng tiểu từ 은/는, 이/가, 을/를 và nói đuôi lịch sự -아요/-어요.',
        };
      case 'de':
        return {
          headlineVi: 'Nhập môn Tiếng Đức có hệ thống: đọc đúng như chữ viết, nhớ der, die, das và luật động từ đứng thứ hai.',
          subheadVi:
            'Ngữ pháp Tiếng Đức chặt chẽ như công thức. Bạn đọc đúng các chữ ä, ö, ü, ß, giữ động từ ở vị trí số hai, tách được từ ghép dài và không nhầm những từ trông giống Tiếng Anh.',
        };
      case 'fr':
        return {
          headlineVi: 'Làm quen Tiếng Pháp với nguyên âm mũi, cách nối âm và lối nói lịch sự.',
          subheadVi:
            'Bạn sẽ hiểu vì sao chữ Pháp viết dài mà đọc rất gọn nhờ quy tắc âm cuối CaReFuL, nắm hai giống le và la, hai động từ être và avoir, cách phủ định ne… pas và những từ dễ nhầm với Tiếng Anh.',
        };
    }
  }

  if (langs.length === 2 && langs.includes('en') && langs.includes('ja')) {
    return {
      headlineVi: 'Lấy lại gốc Tiếng Anh và học Tiếng Nhật từ số 0 trên cùng một lộ trình.',
      subheadVi:
        'Mọi bài đều giải thích bằng Tiếng Việt đời thường, không dùng thuật ngữ khó. Khung câu xuôi của Tiếng Anh (ai, làm, gì) được đặt cạnh khung câu ngược của Tiếng Nhật (ai は, gì を, làm), nên bạn nhớ cả hai mà không rối.',
    };
  }

  return {
    headlineVi: `Học đối chiếu ${formatActiveLanguagesNames(langs)} theo từng bước nhỏ, hiểu nghĩa cả câu thay vì dịch từng chữ.`,
    subheadVi:
      'Mỗi bài chỉ có một mục tiêu và dài 12 đến 18 phút. Bài nào cũng có giải thích bằng Tiếng Việt, giọng đọc bản ngữ, bài nghe chép chính tả và thẻ ôn theo lịch SM-2.',
  };
}

/**
 * Builds the logged-out Welcome page roadmap for any single or multi-language
 * selection. Every lesson id it returns exists in the scoped curriculum.
 */
export function getWelcomeRoadmapBlueprint(
  langs: readonly StudyLanguageId[],
  mode: StudyFocusMode
): WelcomeRoadmapBlueprint {
  const { effectiveLangs, effectiveMode } = sanitizeSelection(langs, mode);
  const allLessons = getAllLessons();
  const scopedLessons = scopeCurriculum(allLessons, effectiveLangs, effectiveMode);
  const regularScoped = scopedLessons.filter((l) => !l.checkpoint);
  const byId = new Map(regularScoped.map((l) => [l.id, l]));

  const totalLessons = scopedLessons.length;
  const totalMinutes = scopedLessons.reduce((sum, l) => sum + l.minutes, 0);
  const { headlineVi, subheadVi } = buildCopyForSelection(effectiveLangs, effectiveMode);

  // Three Day-1 steps, resolved against lessons that actually exist in this selection.
  const candidateFirstSteps = getFirstStepsForLanguages(effectiveLangs, effectiveMode);
  const resolvedSteps: WelcomeDayOneStep[] = [];
  const usedIds = new Set<string>();

  for (const card of candidateFirstSteps) {
    const matched = byId.get(card.lessonId);
    if (matched && !usedIds.has(matched.id)) {
      usedIds.add(matched.id);
      resolvedSteps.push({
        step: (resolvedSteps.length + 1) as 1 | 2 | 3,
        lessonId: matched.id,
        badge: editorialBadge(card.badge),
        title: editorial(card.title),
        minutes: matched.minutes,
        whyFirstVi: editorial(card.whyFirst),
      });
    }
    if (resolvedSteps.length === 3) break;
  }

  // Fill any gap from the earliest scoped lessons so there are always three valid steps.
  for (const lesson of regularScoped) {
    if (resolvedSteps.length >= 3) break;
    if (usedIds.has(lesson.id)) continue;
    usedIds.add(lesson.id);
    resolvedSteps.push({
      step: (resolvedSteps.length + 1) as 1 | 2 | 3,
      lessonId: lesson.id,
      badge: `Bước ${resolvedSteps.length + 1}: Nền móng`,
      title: lesson.title,
      minutes: lesson.minutes,
      whyFirstVi: editorial(getLessonHook(lesson.id, lesson.summary)),
    });
  }

  const stages: WelcomeStageOverview[] = [];
  for (const stage of STAGES) {
    const inStage = scopedLessons.filter((l) => l.stage === stage.id);
    if (inStage.length === 0) continue;

    const regularInStage = inStage.filter((l) => !l.checkpoint);
    const meta = getStageMetaForLanguages(stage.id, effectiveLangs);

    stages.push({
      stageId: stage.id,
      number: stage.number,
      weeksLabel: editorial(meta.weeksLabel),
      title: stage.title,
      plainGoalVi: editorial(meta.outcomeVi.replace(/^Xong chặng này:\s*/i, '')),
      passGateVi: editorial(meta.passGateVi),
      lessonCount: inStage.length,
      previewLessons: regularInStage.slice(0, 3).map((l) => ({
        id: l.id,
        number: l.number,
        title: l.title,
        minutes: l.minutes,
        hookVi: editorial(getLessonHook(l.id, l.summary)),
      })),
    });
  }

  return {
    mode: effectiveMode,
    langs: effectiveLangs,
    modeLabelVi: formatActiveLanguagesLabel(effectiveLangs, effectiveMode),
    languagesNameVi: formatActiveLanguagesNames(effectiveLangs),
    headlineVi,
    subheadVi,
    totalLessons,
    totalMinutes,
    dayOneSteps: resolvedSteps,
    stages,
  };
}

interface TrapSeed {
  id: string;
  badgeVi: string;
  headingVi: string;
  sourceText: string;
  sourceLang: StudyLanguageId;
  sourceReading: string;
  chunks: InterlinearChunk[];
  enCompanionText: string;
  enCompanionReading: string;
  jaCompanionText: string;
  jaCompanionReading: string;
  wrongLiteralVi: string;
  naturalVi: string;
  ruleTakeawayVi: string;
}

const TRAP_SEEDS: Record<StudyLanguageId, TrapSeed> = {
  en: {
    id: 'trap-demo-en',
    badgeVi: 'Bẫy đọc hiểu Tiếng Anh',
    headingVi: 'Biết nghĩa từng chữ, ghép lại vẫn hiểu ngược',
    sourceText: 'I am used to waking up early.',
    sourceLang: 'en',
    sourceReading: '/aɪ æm juːst tə ˈweɪ.kɪŋ ʌp ˈɜːr.li/',
    chunks: [
      { surface: 'I', reading: '/aɪ/', role: 'Chủ ngữ (S)', glossVi: 'tôi' },
      { surface: 'am used to', reading: '/æm juːst tə/', role: 'Cụm cố định', glossVi: 'đã quen với' },
      { surface: 'waking up', reading: '/ˈweɪ.kɪŋ ʌp/', role: 'Danh động từ (V-ing)', glossVi: 'việc thức dậy' },
      { surface: 'early', reading: '/ˈɜːr.li/', role: 'Trạng từ', glossVi: 'sớm' },
    ],
    enCompanionText: 'I am used to waking up early.',
    enCompanionReading: '/aɪ æm juːst tə ˈweɪ.kɪŋ ʌp ˈɜːr.li/',
    jaCompanionText: '早起きに慣れています。',
    jaCompanionReading: 'Hayaoki ni narete imasu.',
    wrongLiteralVi: 'Tôi bị sử dụng để thức dậy sớm.',
    naturalVi: 'Tôi đã quen với việc dậy sớm rồi.',
    ruleTakeawayVi:
      'Có am, is hoặc are đứng trước "used to + V-ing" thì nghĩa là "đã quen với". Câu "I used to wake up early" không có am lại nghĩa là "trước đây tôi từng dậy sớm, giờ thì không".',
  },
  ja: {
    id: 'trap-demo-ja',
    badgeVi: 'Bẫy giao tiếp Tiếng Nhật',
    headingVi: 'Đúng nghĩa trong từ điển, sai ý ở quầy thu ngân',
    sourceText: '袋は大丈夫です。',
    sourceLang: 'ja',
    sourceReading: 'Fukuro wa daijōbu desu.',
    chunks: [
      { surface: '袋', reading: 'ふくろ (fukuro)', role: 'Danh từ', glossVi: 'túi nilon' },
      { surface: 'は', reading: 'wa', role: 'Trợ từ chủ đề', glossVi: 'về phần' },
      { surface: '大丈夫', reading: 'だいじょうぶ (daijōbu)', role: 'Tính từ -na', glossVi: 'ổn, không cần' },
      { surface: 'です', reading: 'desu', role: 'Đuôi lịch sự', glossVi: 'đâu ạ' },
    ],
    enCompanionText: "I'm good, thanks.",
    enCompanionReading: '/aɪm ɡʊd θæŋks/',
    jaCompanionText: '袋は大丈夫です。',
    jaCompanionReading: 'Fukuro wa daijōbu desu.',
    wrongLiteralVi: 'Cái túi thì không sao đâu.',
    naturalVi: 'Tôi không lấy túi nilon đâu ạ.',
    ruleTakeawayVi:
      'Khi nhân viên hỏi có lấy túi hay hâm nóng cơm hộp không, trả lời 「大丈夫です」 là cách từ chối lịch sự, giống câu "I\'m good, thanks" trong Tiếng Anh.',
  },
  zh: {
    id: 'trap-demo-zh',
    badgeVi: 'Bẫy Hán Việt trong Tiếng Trung',
    headingVi: 'Đoán theo âm Hán Việt, lời tiễn khách thành lời giục chạy',
    sourceText: '慢走！小心路滑。',
    sourceLang: 'zh',
    sourceReading: 'Màn zǒu! Xiǎoxīn lù huá.',
    chunks: [
      { surface: '慢', reading: 'màn', role: 'Trạng ngữ', glossVi: 'thong thả' },
      { surface: '走', reading: 'zǒu', role: 'Động từ (V)', glossVi: 'đi, ra về' },
      { surface: '小心', reading: 'xiǎoxīn', role: 'Động từ (V)', glossVi: 'cẩn thận' },
      { surface: '路', reading: 'lù', role: 'Chủ ngữ (S)', glossVi: 'đường' },
      { surface: '滑', reading: 'huá', role: 'Vị ngữ', glossVi: 'trơn' },
    ],
    enCompanionText: 'Take care on your way home. The road is slippery.',
    enCompanionReading: '/teɪk ker ɑːn jʊr weɪ hoʊm | ðə roʊd ɪz ˈslɪp.ər.i/',
    jaCompanionText: 'お気をつけて。道が滑りやすいですよ。',
    jaCompanionReading: 'Oki o tsukete. Michi ga suberiyasui desu yo.',
    wrongLiteralVi: 'Chạy chậm thôi! Đường trơn thì đừng nhỏ nhen.',
    naturalVi: 'Anh chị về cẩn thận nhé! Đường trơn đấy.',
    ruleTakeawayVi:
      'Trong Tiếng Trung hiện đại, 走 là đi bộ hoặc ra về (chạy là 跑), còn 小心 là cẩn thận. Chủ quán nói 「慢走」 để chúc khách ra về bình an.',
  },
  ko: {
    id: 'trap-demo-ko',
    badgeVi: 'Bẫy câu nghi thức Tiếng Hàn',
    headingVi: 'Câu nói trước bữa ăn không dịch từng chữ được',
    sourceText: '잘 먹겠습니다!',
    sourceLang: 'ko',
    sourceReading: 'Jal meokgetseumnida!',
    chunks: [
      { surface: '잘', reading: 'jal', role: 'Trạng từ', glossVi: 'ngon lành' },
      { surface: '먹', reading: 'meok', role: 'Gốc động từ (V)', glossVi: 'ăn' },
      { surface: '겠', reading: 'get', role: 'Đuôi ý định', glossVi: 'xin phép sẽ' },
      { surface: '습니다', reading: 'seumnida', role: 'Đuôi kính ngữ', glossVi: 'ạ' },
    ],
    enCompanionText: 'Thank you for the meal!',
    enCompanionReading: '/θæŋk juː fər ðə miːl/',
    jaCompanionText: 'いただきます！',
    jaCompanionReading: 'Itadakimasu!',
    wrongLiteralVi: 'Tôi sẽ ăn thật giỏi.',
    naturalVi: 'Xin phép mọi người, tôi dùng bữa ạ.',
    ruleTakeawayVi:
      'Đây là câu cảm ơn người nấu hoặc người mời, nói trước khi cầm đũa. Ăn xong thì nói 「잘 먹었습니다」, giống cặp いただきます và ごちそうさまでした của Tiếng Nhật.',
  },
  de: {
    id: 'trap-demo-de',
    badgeVi: 'Bẫy từ giống Tiếng Anh trong Tiếng Đức',
    headingVi: 'Trông như "become", nghĩa lại hoàn toàn khác',
    sourceText: 'Ich bekomme ein Wasser, bitte.',
    sourceLang: 'de',
    sourceReading: '/ɪç bəˈkɔmə aɪn ˈvasɐ ˈbɪtə/',
    chunks: [
      { surface: 'Ich', reading: '/ɪç/', role: 'Chủ ngữ (S)', glossVi: 'tôi' },
      { surface: 'bekomme', reading: '/bəˈkɔmə/', role: 'Động từ (V2)', glossVi: 'nhận, lấy' },
      { surface: 'ein Wasser', reading: '/aɪn ˈvasɐ/', role: 'Tân ngữ (O)', glossVi: 'một chai nước' },
      { surface: 'bitte', reading: '/ˈbɪtə/', role: 'Từ lịch sự', glossVi: 'làm ơn' },
    ],
    enCompanionText: "I'll have a water, please.",
    enCompanionReading: '/aɪl hæv ə ˈwɔː.tər pliːz/',
    jaCompanionText: 'お水をください。',
    jaCompanionReading: 'Omizu o kudasai.',
    wrongLiteralVi: 'Tôi trở thành một chai nước, làm ơn.',
    naturalVi: 'Cho tôi một chai nước nhé.',
    ruleTakeawayVi:
      'Trong Tiếng Đức, "bekommen" nghĩa là nhận được hoặc gọi món. "Trở thành" là "werden". Tương tự, "das Gift" là chất độc, còn món quà là "das Geschenk".',
  },
  fr: {
    id: 'trap-demo-fr',
    badgeVi: 'Bẫy từ giống Tiếng Anh trong Tiếng Pháp',
    headingVi: 'Trông như "actually", nghĩa lại là "hiện tại"',
    sourceText: 'Actuellement, je travaille à Lyon.',
    sourceLang: 'fr',
    sourceReading: '/ak.tɥɛl.mɑ̃ ʒə tʁa.vaj a ljɔ̃/',
    chunks: [
      { surface: 'Actuellement', reading: '/ak.tɥɛl.mɑ̃/', role: 'Trạng từ thời gian', glossVi: 'hiện tại' },
      { surface: 'je', reading: '/ʒə/', role: 'Chủ ngữ (S)', glossVi: 'tôi' },
      { surface: 'travaille', reading: '/tʁa.vaj/', role: 'Động từ (V)', glossVi: 'làm việc' },
      { surface: 'à Lyon', reading: '/a ljɔ̃/', role: 'Nơi chốn', glossVi: 'ở Lyon' },
    ],
    enCompanionText: 'I currently work in Lyon.',
    enCompanionReading: '/aɪ ˈkɜːr.ənt.li wɜːrk ɪn liˈɔːn/',
    jaCompanionText: '現在、私はリヨンで働いています。',
    jaCompanionReading: 'Genzai, watashi wa Riyon de hataraite imasu.',
    wrongLiteralVi: 'Thực ra thì tôi đi du lịch ở Lyon.',
    naturalVi: 'Hiện tại tôi đang làm việc ở Lyon.',
    ruleTakeawayVi:
      '"Actuellement" nghĩa là hiện tại; "thực ra" trong Tiếng Pháp là "en fait". "Travailler" là làm việc, không phải "travel". Tương tự, "la librairie" là hiệu sách, còn thư viện là "la bibliothèque".',
  },
};

function demoFromSeed(seed: TrapSeed): WelcomeTrapDemo {
  return {
    id: seed.id,
    badgeVi: seed.badgeVi,
    headingVi: seed.headingVi,
    sourceText: seed.sourceText,
    sourceLang: seed.sourceLang,
    sourceReading: seed.sourceReading,
    chunks: seed.chunks.map((c) => ({ ...c })),
    wrongLiteralVi: seed.wrongLiteralVi,
    naturalVi: seed.naturalVi,
    ruleTakeawayVi: seed.ruleTakeawayVi,
  };
}

/**
 * Returns the "why word-by-word translation fails" demo for the Welcome page, with a
 * real interlinear dissection of the source sentence. Only selected languages appear.
 */
export function getWelcomeTrapDemo(langs: readonly StudyLanguageId[]): WelcomeTrapDemo {
  const cleaned = [...new Set(langs.filter((id): id is StudyLanguageId => VALID_LANG_IDS.includes(id)))];
  const active = cleaned.length > 0 ? cleaned : (['en', 'ja'] as StudyLanguageId[]);

  // One language: the sentence, its dissection and the Vietnamese explanation only.
  if (active.length === 1) {
    return demoFromSeed(TRAP_SEEDS[active[0]]);
  }

  // English + Japanese: the Japanese counter phrase, with the English equivalent beside it.
  if (active.length === 2 && active.includes('en') && active.includes('ja')) {
    const seed = TRAP_SEEDS.ja;
    return {
      ...demoFromSeed(seed),
      id: 'trap-demo-en-ja',
      badgeVi: 'Một câu, hai thứ tiếng',
      headingVi: 'Dịch từng chữ thì sai, hiểu cả câu thì khớp cả Tiếng Anh lẫn Tiếng Nhật',
      companionText: seed.enCompanionText,
      companionLang: 'en',
      companionReading: seed.enCompanionReading,
    };
  }

  // Other combinations: lead with the language that is neither English nor Japanese,
  // and pair it with English or Japanese when one of them is active.
  const primary = active.find((id) => id !== 'en' && id !== 'ja') ?? active[0];
  const secondary = active.find((id) => id !== primary);
  const seed = TRAP_SEEDS[primary];
  const demo = demoFromSeed(seed);

  let companionText: string | undefined;
  let companionLang: StudyLanguageId | undefined;
  let companionReading: string | undefined;

  if (secondary === 'en') {
    companionLang = 'en';
    companionText = seed.enCompanionText;
    companionReading = seed.enCompanionReading;
  } else if (secondary === 'ja') {
    companionLang = 'ja';
    companionText = seed.jaCompanionText;
    companionReading = seed.jaCompanionReading;
  }

  const badgeVi = companionLang
    ? `${seed.badgeVi}, đối chiếu ${LANGUAGE_BY_ID[companionLang].nameVi}`
    : seed.badgeVi;

  return {
    ...demo,
    id: `${seed.id}-pair-${companionLang ?? secondary ?? 'multi'}`,
    badgeVi,
    companionText,
    companionLang,
    companionReading,
  };
}

const INTERACTIVE_BLANK_SEEDS: Record<StudyLanguageId, WelcomeInteractiveBlank> = {
  ja: {
    id: 'trial-blank-ja',
    lang: 'ja',
    kickerVi: 'Thử điền từ ở quầy thu ngân Nhật',
    sentenceBefore: '袋は ',
    sentenceAfter: ' です。',
    options: ['大丈夫', 'いいえ'],
    correctIndex: 0,
    trapExplanationVi:
      'Chưa đúng: không đặt thẳng "いいえ" (không) vào trước です được. Để từ chối lấy túi nhẹ nhàng, người Nhật dùng tính từ 大丈夫.',
    okExplanationVi:
      'Chính xác: 大丈夫です ở quầy thu ngân nghĩa là "không cần túi đâu ạ", tự nhiên như câu "I\'m good, thanks" trong Tiếng Anh.',
    fullSentence: '袋は大丈夫です。',
    fullReading: 'Fukuro wa daijōbu desu.',
  },
  en: {
    id: 'trial-blank-en',
    lang: 'en',
    kickerVi: 'Thử chọn trợ động từ Tiếng Anh',
    sentenceBefore: 'Our hotel ',
    sentenceAfter: ' not accept cash.',
    options: ['does', 'is'],
    correctIndex: 0,
    trapExplanationVi:
      'Mắc bẫy "to be": câu này đã có động từ hành động "accept" (chấp nhận), nên không thể dùng "is". Phải mượn trợ động từ does.',
    okExplanationVi:
      'Chuẩn xác: có động từ hành động (accept) ở ngôi số ít thì mượn "does" + not, không dùng "is not accept".',
    fullSentence: 'Our hotel does not accept cash.',
    fullReading: '/ˈaʊ.ər hoʊˈtel dʌz nɑːt əkˈsept kæʃ/',
  },
  zh: {
    id: 'trial-blank-zh',
    lang: 'zh',
    kickerVi: 'Thử chọn lượng từ Tiếng Trung',
    sentenceBefore: '我想买 ',
    sentenceAfter: ' 咖啡。',
    options: ['一杯', '一个'],
    correctIndex: 0,
    trapExplanationVi:
      'Chưa chuẩn: 一个 dùng cho người hoặc vật nói chung, còn đồ uống đựng trong ly tách như cà phê phải dùng lượng từ 杯 (bēi).',
    okExplanationVi:
      'Chính xác: 一杯咖啡 (yì bēi kāfēi) = một ly cà phê. Chú ý 一 trước thanh 1 đọc biến điệu thành yì.',
    fullSentence: '我想买一杯咖啡。',
    fullReading: 'Wǒ xiǎng mǎi yì bēi kāfēi.',
  },
  ko: {
    id: 'trial-blank-ko',
    lang: 'ko',
    kickerVi: 'Thử gắn tiểu từ Tiếng Hàn',
    sentenceBefore: '저는 매일 커피',
    sentenceAfter: ' 마셔요.',
    options: ['를', '은'],
    correctIndex: 0,
    trapExplanationVi:
      'Nhầm tiểu từ: 커피 (cà phê) là tân ngữ chịu tác động của động từ "uống" (마셔요) và không có Batchim, nên phải dùng tiểu từ tân ngữ 를.',
    okExplanationVi:
      'Chính xác: 커피 không có phụ âm đáy Batchim nên gắn 를 để đánh dấu tân ngữ ("uống cà phê").',
    fullSentence: '저는 매일 커피를 마셔요.',
    fullReading: 'Jeo-neun maeil keopi-reul masyeoyo.',
  },
  de: {
    id: 'trial-blank-de',
    lang: 'de',
    kickerVi: 'Thử chia động từ Tiếng Đức vị trí V2',
    sentenceBefore: 'Ich ',
    sentenceAfter: ' jeden Tag Deutsch.',
    options: ['lerne', 'lernen'],
    correctIndex: 0,
    trapExplanationVi:
      'Quên chia ngôi: "lernen" là nguyên mẫu (dùng cho wir/Sie), còn đi với chủ ngữ "ich" (tôi) thì động từ phải mang đuôi -e là lerne.',
    okExplanationVi:
      'Chính xác: chủ ngữ "ich" chia đuôi -e thành lerne và đứng khóa ngay vị trí số 2 trong câu.',
    fullSentence: 'Ich lerne jeden Tag Deutsch.',
    fullReading: '/ɪç ˈlɛʁnə ˈjeːdn̩ taːk dɔɪtʃ/',
  },
  fr: {
    id: 'trial-blank-fr',
    lang: 'fr',
    kickerVi: 'Thử chọn giới từ đi với thành phố Tiếng Pháp',
    sentenceBefore: "En ce moment, j'habite ",
    sentenceAfter: ' Lyon.',
    options: ['à', 'en'],
    correctIndex: 0,
    trapExplanationVi:
      'Chưa đúng: trong Tiếng Pháp, "en" đi với tên quốc gia giống cái (en France), còn trước tên thành phố luôn phải dùng giới từ à.',
    okExplanationVi:
      'Chính xác: mọi thành phố trong Tiếng Pháp (à Lyon, à Paris, à Hanoï) đều đi với giới từ à.',
    fullSentence: "En ce moment, j'habite à Lyon.",
    fullReading: '/ɑ̃ sə mɔ.mɑ̃ ʒa.bit a ljɔ̃/',
  },
};

/**
 * Returns a single-click interactive fill-in-the-blank drill for the Welcome hero studio,
 * tailored to the visitor's active language selection across all 6 languages.
 */
export function getWelcomeInteractiveTrial(
  langs: readonly StudyLanguageId[]
): WelcomeInteractiveBlank {
  const cleaned = [...new Set(langs.filter((id): id is StudyLanguageId => VALID_LANG_IDS.includes(id)))];
  const active = cleaned.length > 0 ? cleaned : (['en', 'ja'] as StudyLanguageId[]);

  if (active.length === 1) {
    return INTERACTIVE_BLANK_SEEDS[active[0]];
  }
  if (active.includes('en') && active.includes('ja') && active.length === 2) {
    return INTERACTIVE_BLANK_SEEDS.ja;
  }
  const lead = active.find((id) => id !== 'en' && id !== 'ja') ?? active[0];
  return INTERACTIVE_BLANK_SEEDS[lead];
}
