import { useSyncExternalStore } from 'react';
import { getPreferences, usePreferences } from '../app/preferences';
import { LESSONS as CORE_LESSONS } from './curriculum';
import { withJpd113Quizzes } from './jpd113QuizInject';
import { POLYGLOT_STARTER_LESSONS } from './polyglotStarterLessons';
import { scopeCurriculum, scopeLessonContent } from './scoping';
import type {
  Lesson,
  Level,
  StageId,
  StudyFocusMode,
  StudyLanguageId,
  Track,
} from './types';

/**
 * Modular expansion & multi-language store ("nội dung bổ sung từ từ không gấp"):
 * Combines the 45 core EN/JA/Bilingual lessons, 12 polyglot starter lessons (ZH, KO, DE, FR),
 * curated situational expansion packs, and user-authored custom mini-lessons, and exposes
 * scoped views matching the learner's active study mode and language selection.
 */

export interface CustomLessonInput {
  title: string;
  summary: string;
  stage: StageId;
  track: Track;
  en?: string;
  enIpa?: string;
  jp?: string;
  romaji?: string;
  targetLang?: StudyLanguageId;
  targetText?: string;
  targetReading?: string;
  viNatural: string;
  viLiteralTrap?: string;
  whyNote?: string;
}

export interface CuratedExpansionPack {
  id: string;
  title: string;
  stage: StageId;
  track: Track;
  minutes: number;
  description: string;
  lessonDraft: Omit<Lesson, 'number'>;
}

export const CURATED_EXPANSION_PACKS: CuratedExpansionPack[] = [
  {
    id: 'pack-so-dem-thoi-gian',
    title: 'Số đếm, giờ giấc & ngày tháng song ngữ',
    stage: 's2',
    track: 'both',
    minutes: 12,
    description: 'Đọc giờ, phút, thứ ngày trong tiếng Anh (on Monday / at 7:30) đối chiếu với tiếng Nhật (月曜日に / 7時半に).',
    lessonDraft: {
      id: 'bo-sung-so-dem-gio-giac',
      stage: 's2',
      track: 'both',
      level: ['A1', 'N5'],
      title: 'Số đếm, giờ giấc và ngày tháng',
      summary: 'Nói giờ hẹn, ngày trong tuần và tránh nhầm giới từ at / on / in với trợ từ に.',
      minutes: 12,
      custom: true,
      goals: [
        'Phân biệt rõ at (giờ), on (ngày), in (tháng/năm) trong tiếng Anh.',
        'Đọc giờ và gắn trợ từ に đúng chỗ khi có con số cụ thể trong tiếng Nhật.',
      ],
      blocks: [
        {
          kind: 'prose',
          heading: 'Quy tắc điểm thời gian: cụ thể có trợ từ, tương đối thì không',
          body: 'Trong tiếng Anh, giờ đi với "at", thứ/ngày đi với "on", nhưng các từ tương đối như "today, tomorrow" đứng một mình. Tiếng Nhật cũng giống hệt: giờ cụ thể dùng に (7時に), còn 今日 (hôm nay), 明日 (ngày mai) KHÔNG gắn に.',
        },
        {
          kind: 'examples',
          heading: 'Mẫu câu đối chiếu Anh – Nhật – Việt',
          items: [
            {
              en: 'The meeting starts at half past eight.',
              enIpa: '/ðə ˈmiː.tɪŋ stɑːrts æt hæf pæst eɪt/',
              jp: '会議は八時半に始まります。',
              furigana: [
                { surface: '会議', ruby: 'かいぎ' },
                { surface: 'は' },
                { surface: '八時半', ruby: 'はちじはん' },
                { surface: 'に' },
                { surface: '始', ruby: 'はじ' },
                { surface: 'まります。' },
              ],
              romaji: 'Kaigi wa hachiji-han ni hajimarimasu.',
              vi: 'Cuộc họp bắt đầu lúc 8 giờ rưỡi.',
              note: 'half past eight = 8 giờ 30 (qua 8 giờ một nửa), người mới rất hay đọc nhầm thành 7 giờ rưỡi.',
            },
            {
              en: 'I work from Monday to Friday.',
              enIpa: '/aɪ wɜːrk frɒm ˈmʌn.deɪ tuː ˈfraɪ.deɪ/',
              jp: '月曜日から金曜日まで働きます。',
              furigana: [
                { surface: '月曜日', ruby: 'げつようび' },
                { surface: 'から' },
                { surface: '金曜日', ruby: 'きんようび' },
                { surface: 'まで' },
                { surface: '働', ruby: 'はたら' },
                { surface: 'きます。' },
              ],
              romaji: 'Getsuyōbi kara kin’yōbi made hatarakimasu.',
              vi: 'Tôi làm việc từ thứ Hai đến thứ Sáu.',
              note: 'from A to B khớp 1-1 với A から B まで.',
            },
          ],
        },
        {
          kind: 'dictation',
          heading: 'Nghe và gõ lại chính tả',
          items: [
            {
              id: 'dic-pack1-1',
              lang: 'en',
              target: 'The meeting starts at eight.',
              reading: '/ðə ˈmiː.tɪŋ stɑːrts æt eɪt/',
              vi: 'Cuộc họp bắt đầu lúc 8 giờ.',
              hint: 'Chú ý âm cuối /s/ ở starts và cách viết eight (e-i-g-h-t).',
            },
            {
              id: 'dic-pack1-2',
              lang: 'ja',
              target: 'はちじはん',
              reading: 'hachiji-han',
              vi: '8 giờ rưỡi (gõ bằng Hiragana)',
              hint: 'は · ち · じ · は · ん (5 chữ Hiragana).',
            },
          ],
        },
      ],
      takeaway: 'Có con số thời gian cụ thể: tiếng Anh chọn at/on/in, tiếng Nhật đặt に ngay sau thời gian đó. Từ chỉ hôm nay/ngày mai (today / 今日): cả hai ngôn ngữ đều bỏ giới từ và trợ từ.',
      quiz: [
        {
          id: 'pack1-q1',
          prompt: '"half past eight" trong tiếng Anh là mấy giờ?',
          options: ['8 giờ 30 phút', '7 giờ 30 phút', '8 giờ kém 30', '8 giờ đúng'],
          correctIndex: 0,
          explanation: '"past" là đã qua: half past eight = đã qua 8 giờ thêm nửa tiếng = 8:30.',
        },
        {
          id: 'pack1-q2',
          prompt: 'Câu nào dưới đây dùng trợ từ thời gian ĐÚNG trong tiếng Nhật?',
          options: ['明日に行きます。', '七時に起きます。', '今日に働きます。', '毎日に行きます。'],
          correctIndex: 1,
          explanation: '七時 (7 giờ) là mốc số cụ thể nên đi với に. 明日, 今日, 毎日 không dùng に.',
        },
      ],
    },
  },
  {
    id: 'pack-kham-benh-nha-thuoc',
    title: 'Đi hiệu thuốc & mô tả triệu chứng cơ bản',
    stage: 's3',
    track: 'both',
    minutes: 13,
    description: 'Nói đau đầu, sốt, dị ứng và hỏi cách uống thuốc chuẩn xác bằng cả tiếng Anh và tiếng Nhật.',
    lessonDraft: {
      id: 'bo-sung-hieu-thuoc',
      stage: 's3',
      track: 'both',
      level: ['A2', 'N5'],
      title: 'Ở hiệu thuốc và khám sức khỏe',
      summary: 'Mô tả triệu chứng đau, sốt, dị ứng và đọc hướng dẫn uống thuốc sau bữa ăn.',
      minutes: 13,
      custom: true,
      goals: [
        'Nói đúng cấu trúc "have a headache / sore throat" và "〜が痛いです".',
        'Hiểu nhãn thuốc Nhật (食後 = sau bữa ăn) và lời dặn tiếng Anh (take after meals).',
      ],
      blocks: [
        {
          kind: 'examples',
          heading: 'Câu thực tế ở hiệu thuốc',
          items: [
            {
              en: 'I have a slight fever and a sore throat.',
              enIpa: '/aɪ hæv ə slaɪt ˈfiː.vər ænd ə sɔːr θrəʊt/',
              jp: '少し熱があって、喉が痛いです。',
              furigana: [
                { surface: '少', ruby: 'すこ' },
                { surface: 'し' },
                { surface: '熱', ruby: 'ねつ' },
                { surface: 'があって、' },
                { surface: '喉', ruby: 'のど' },
                { surface: 'が' },
                { surface: '痛', ruby: 'いた' },
                { surface: 'いです。' },
              ],
              romaji: 'Sukoshi netsu ga atte, nodo ga itai desu.',
              vi: 'Tôi hơi sốt và bị đau họng.',
              note: 'Bộ phận cơ thể bị đau trong tiếng Nhật đi với trợ từ が (喉が痛い), tiếng Anh dùng "have a + triệu chứng".',
            },
            {
              en: 'Take this medicine twice a day after meals.',
              enIpa: '/teɪk ðɪs ˈmed.ɪ.sɪn twaɪs ə deɪ ˈɑːf.tər miːlz/',
              jp: 'この薬は一日二回、食後に飲んでください。',
              furigana: [
                { surface: 'この' },
                { surface: '薬', ruby: 'くすり' },
                { surface: 'は' },
                { surface: '一日二回', ruby: 'いちにちにかい' },
                { surface: '、' },
                { surface: '食後', ruby: 'しょくご' },
                { surface: 'に' },
                { surface: '飲', ruby: 'の' },
                { surface: 'んでください。' },
              ],
              romaji: 'Kono kusuri wa ichinichi nikai, shokugo ni nonde kudasai.',
              vi: 'Hãy uống thuốc này ngày 2 lần sau bữa ăn.',
              note: 'Tiếng Anh uống thuốc dùng động từ "take" (không dùng "drink medicine"), còn tiếng Nhật dùng 飲む (uống).',
            },
          ],
        },
        {
          kind: 'trap',
          heading: 'Bẫy dịch từng chữ từ tiếng Việt: "uống thuốc"',
          source: 'Take your medicine after dinner.',
          sourceLang: 'en',
          reading: '/teɪk jɔːr ˈmed.ɪ.sɪn ˈɑːf.tər ˈdɪn.ər/',
          literal: 'Lấy thuốc của bạn sau bữa tối / Nói sai thành "drink medicine"',
          meaning: 'Uống thuốc sau bữa tối.',
          why: 'Người Việt nói "uống thuốc" nên rất hay ghép "drink medicine". Trong tiếng Anh tự nhiên luôn là "take medicine".',
        },
      ],
      takeaway: 'Uống thuốc: tiếng Anh nói "take medicine", tiếng Nhật nói "薬を飲む", Hán Việt trên vỏ thuốc "食後" (Thực hậu) = sau khi ăn.',
      quiz: [
        {
          id: 'pack2-q1',
          prompt: 'Trong tiếng Anh, "uống thuốc" nói tự nhiên là gì?',
          options: ['take medicine', 'drink medicine', 'eat medicine', 'use pill'],
          correctIndex: 0,
          explanation: 'Tiếng Anh luôn dùng collocation "take medicine", tuyệt đối tránh dịch từng chữ từ tiếng Việt thành "drink medicine".',
        },
        {
          id: 'pack2-q2',
          prompt: 'Chữ "食後 (しょくご)" trên túi thuốc ở Nhật nghĩa là gì?',
          options: ['Uống sau bữa ăn', 'Uống trước bữa ăn', 'Uống trước khi ngủ', 'Uống khi đói'],
          correctIndex: 0,
          explanation: '食 (Thực = ăn) + 後 (Hậu = sau) → uống sau bữa ăn. Trước bữa ăn là 食前 (Thực tiền).',
        },
      ],
    },
  },
  {
    id: 'pack-email-tin-nhan-cong-viec',
    title: 'Viết tin nhắn xin nghỉ phép & báo trễ lịch sự',
    stage: 's5',
    track: 'both',
    minutes: 14,
    description: 'Mẫu câu nhắn Slack/Email bằng tiếng Anh và tiếng Nhật công sở khi bị ốm hoặc tàu trễ.',
    lessonDraft: {
      id: 'bo-sung-tin-nhan-cong-viec',
      stage: 's5',
      track: 'both',
      level: ['B1', 'N5+'],
      title: 'Nhắn tin báo trễ và xin nghỉ phép',
      summary: 'Viết ngắn gọn, đúng lễ nghi công sở khi tàu trễ hoặc cần nghỉ ốm.',
      minutes: 14,
      custom: true,
      goals: [
        'Viết câu xin nghỉ ốm tự nhiên với "take a sick day / not feeling well".',
        'Dùng đúng mẫu câu công sở Nhật khi tàu trễ và xin phép nghỉ.',
      ],
      blocks: [
        {
          kind: 'examples',
          heading: 'Mẫu câu nhắn công sở Anh – Nhật',
          items: [
            {
              en: 'I am running ten minutes late due to a train delay.',
              enIpa: '/aɪ æm ˈrʌn.ɪŋ ten ˈmɪn.ɪts leɪt djuː tuː ə treɪn dɪˈleɪ/',
              jp: '電車の遅延で、十分ほど遅れます。',
              furigana: [
                { surface: '電車', ruby: 'でんしゃ' },
                { surface: 'の' },
                { surface: '遅延', ruby: 'ちえん' },
                { surface: 'で、' },
                { surface: '十分', ruby: 'じゅっぷん' },
                { surface: 'ほど' },
                { surface: '遅', ruby: 'おく' },
                { surface: 'れます。' },
              ],
              romaji: 'Densha no chien de, juppun hodo okuremasu.',
              vi: 'Tôi sẽ đến muộn khoảng 10 phút do tàu bị trễ.',
              note: '"running late" là cụm tự nhiên để báo đang trên đường nhưng sẽ trễ; chữ で trong 電車の遅延で chỉ nguyên nhân.',
            },
            {
              en: 'I am not feeling well today, so I would like to take the day off.',
              enIpa: '/aɪ æm nɒt ˈfiː.lɪŋ wel təˈdeɪ səʊ aɪ wʊd laɪk tuː teɪk ðə deɪ ɒf/',
              jp: '本日は体調不良のため、お休みをいただけますでしょうか。',
              furigana: [
                { surface: '本日', ruby: 'ほんじつ' },
                { surface: 'は' },
                { surface: '体調不良', ruby: 'たいちょうふりょう' },
                { surface: 'のため、お' },
                { surface: '休', ruby: 'やす' },
                { surface: 'みをいただけますでしょうか。' },
              ],
              romaji: 'Honjitsu wa taichō furyō no tame, oyasumi o itadakemasu deshō ka.',
              vi: 'Hôm nay tôi không được khỏe nên xin phép được nghỉ một ngày ạ.',
              note: '体調不良 (Thể điều bất lương) là cụm chuẩn mực ở công ty Nhật để báo mệt/ốm mà không cần kể chi tiết bệnh.',
            },
          ],
        },
      ],
      takeaway: 'Báo trễ: "I am running X minutes late" / "〜分ほど遅れます". Xin nghỉ ốm: "take the day off" / "体調不良のため、お休みをいただきます".',
      quiz: [
        {
          id: 'pack3-q1',
          prompt: '"I am running ten minutes late" nghĩa đúng là gì?',
          options: [
            'Tôi sẽ đến trễ khoảng 10 phút.',
            'Tôi đã chạy bộ được 10 phút muộn.',
            'Tôi bắt đầu chạy lúc 10 giờ tối.',
            'Tôi trễ 10 lần rồi.',
          ],
          correctIndex: 0,
          explanation: '"run late" là cụm cố định nghĩa là bị trễ giờ so với lịch hẹn, không liên quan đến chạy bộ.',
        },
      ],
    },
  },
];

const CUSTOM_KEY = 'coti.customLessons.v1';

interface StoredExpansions {
  enabledPackIds: string[];
  userLessons: Omit<Lesson, 'number'>[];
}

const EMPTY_EXPANSIONS: StoredExpansions = {
  enabledPackIds: [],
  userLessons: [],
};

function readExpansions(): StoredExpansions {
  if (typeof localStorage === 'undefined') return EMPTY_EXPANSIONS;
  try {
    const raw = localStorage.getItem(CUSTOM_KEY);
    if (!raw) return EMPTY_EXPANSIONS;
    const parsed = JSON.parse(raw) as Partial<StoredExpansions>;
    return {
      enabledPackIds: Array.isArray(parsed.enabledPackIds) ? parsed.enabledPackIds : [],
      userLessons: Array.isArray(parsed.userLessons) ? parsed.userLessons : [],
    };
  } catch {
    return EMPTY_EXPANSIONS;
  }
}

let state: StoredExpansions = readExpansions();
let cachedAllLessons: Lesson[] | null = null;
let cachedScoped: {
  allRef: Lesson[];
  mode: StudyFocusMode;
  langsKey: string;
  lessons: Lesson[];
} | null = null;
const listeners = new Set<() => void>();

const BASE_LESSONS: Lesson[] = withJpd113Quizzes(CORE_LESSONS);

function rebuildAllLessons(): Lesson[] {
  const activePackDrafts = CURATED_EXPANSION_PACKS.filter((p) =>
    state.enabledPackIds.includes(p.id)
  ).map((p) => p.lessonDraft);

  const extras: Omit<Lesson, 'number'>[] = [
    ...POLYGLOT_STARTER_LESSONS,
    ...activePackDrafts,
    ...state.userLessons,
  ];

  // Insert starter & expansion lessons right before each stage's checkpoint so stage flow stays coherent!
  const out: Omit<Lesson, 'number'>[] = [];
  const stages: StageId[] = ['s1', 's2', 's3', 's4', 's5'];

  for (const st of stages) {
    const coreInStage = BASE_LESSONS.filter((l) => l.stage === st);
    const checkpoint = coreInStage.find((l) => l.checkpoint);
    const regular = coreInStage.filter((l) => !l.checkpoint);
    const extraInStage = extras.filter((l) => l.stage === st);

    out.push(...regular, ...extraInStage);
    if (checkpoint) out.push(checkpoint);
  }

  return out.map((l, idx) => ({ ...l, number: idx + 1, displayNumber: idx + 1 }));
}

export function getAllLessons(): Lesson[] {
  if (!cachedAllLessons) {
    cachedAllLessons = rebuildAllLessons();
  }
  return cachedAllLessons;
}

export function getScopedLessons(
  overrideLanguages?: readonly StudyLanguageId[],
  overrideMode?: StudyFocusMode
): Lesson[] {
  const all = getAllLessons();
  const prefs = getPreferences() as {
    studyMode?: StudyFocusMode;
    activeLanguages?: StudyLanguageId[];
  };
  const mode: StudyFocusMode = overrideMode ?? prefs.studyMode ?? 'bilingual';
  const langs: readonly StudyLanguageId[] =
    overrideLanguages ??
    (prefs.activeLanguages && prefs.activeLanguages.length > 0
      ? prefs.activeLanguages
      : ['en', 'ja']);
  const langsKey = `${mode}:${langs.join(',')}`;

  if (
    cachedScoped &&
    cachedScoped.allRef === all &&
    cachedScoped.mode === mode &&
    cachedScoped.langsKey === langsKey
  ) {
    return cachedScoped.lessons;
  }

  const scoped = scopeCurriculum(all, langs, mode);
  cachedScoped = {
    allRef: all,
    mode,
    langsKey,
    lessons: scoped,
  };
  return scoped;
}

export function findLessonById(id: string): Lesson | undefined {
  return getAllLessons().find((l) => l.id === id);
}

export function findScopedLessonById(id: string): Lesson | undefined {
  const inScoped = getScopedLessons().find((l) => l.id === id);
  if (inScoped) return inScoped;
  const raw = findLessonById(id);
  if (!raw) return undefined;
  const prefs = getPreferences() as {
    studyMode?: StudyFocusMode;
    activeLanguages?: StudyLanguageId[];
  };
  const mode: StudyFocusMode = prefs.studyMode ?? 'bilingual';
  const langs: readonly StudyLanguageId[] =
    prefs.activeLanguages && prefs.activeLanguages.length > 0
      ? prefs.activeLanguages
      : ['en', 'ja'];
  return scopeLessonContent(raw, langs, mode);
}

function commit(next: StoredExpansions) {
  state = next;
  cachedAllLessons = null;
  cachedScoped = null;
  try {
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  listeners.forEach((fn) => fn());
}

export function toggleExpansionPack(packId: string) {
  const set = new Set(state.enabledPackIds);
  if (set.has(packId)) set.delete(packId);
  else set.add(packId);
  commit({ ...state, enabledPackIds: [...set] });
}

function defaultLevelsForTrack(track: Track): Level[] {
  switch (track) {
    case 'jp':
      return ['N5'];
    case 'zh':
      return ['HSK1'];
    case 'ko':
      return ['TOPIK1'];
    case 'en':
    case 'de':
    case 'fr':
      return ['A1'];
    case 'both':
      return ['A1', 'N5'];
  }
}

function languagesForCustomInput(input: CustomLessonInput): StudyLanguageId[] {
  const langs = new Set<StudyLanguageId>();
  if (input.en?.trim()) langs.add('en');
  if (input.jp?.trim()) langs.add('ja');
  if (input.targetLang && input.targetText?.trim()) langs.add(input.targetLang);
  if (langs.size > 0) return [...langs];
  if (input.track === 'jp') return ['ja'];
  if (input.track === 'both') return ['en', 'ja'];
  return [input.track];
}

export function addCustomUserLesson(input: CustomLessonInput): string {
  const slug = `tu-them-${Date.now().toString(36)}`;
  const wrongOption =
    input.viLiteralTrap?.trim() || 'Nghĩa suy đoán từng chữ chưa xét ngữ cảnh';
  const enText = input.en?.trim() || '';
  const jpText = input.jp?.trim() || '';
  const polyLang: StudyLanguageId | undefined =
    input.targetLang ??
    (input.track !== 'en' && input.track !== 'jp' && input.track !== 'both'
      ? input.track
      : undefined);
  const polyText = input.targetText?.trim() || '';
  const polyReading = input.targetReading?.trim() || undefined;

  const primaryForeign = enText || jpText || polyText;
  const primaryLang: StudyLanguageId = enText
    ? 'en'
    : jpText
      ? 'ja'
      : polyLang ?? 'en';
  const primaryReading =
    input.enIpa?.trim() || input.romaji?.trim() || polyReading;

  const draft: Omit<Lesson, 'number'> = {
    id: slug,
    stage: input.stage,
    track: input.track,
    languages: languagesForCustomInput(input),
    level: defaultLevelsForTrack(input.track),
    title: input.title.trim(),
    summary: input.summary.trim() || 'Bài học tự bổ sung theo nhu cầu cá nhân.',
    minutes: 8,
    custom: true,
    goals: ['Nắm chắc nghĩa tiếng Việt tự nhiên và nghe – viết lại được mẫu câu đã lưu.'],
    blocks: [
      {
        kind: 'examples',
        heading: 'Mẫu câu đã lưu',
        items: [
          {
            en: enText || undefined,
            enIpa: input.enIpa?.trim() || undefined,
            jp: jpText || undefined,
            romaji: input.romaji?.trim() || undefined,
            targetLang: polyText ? polyLang : undefined,
            targetText: polyText || undefined,
            targetReading: polyReading,
            vi: input.viNatural.trim(),
            note: input.whyNote?.trim() || undefined,
          },
        ],
      },
      ...(input.viLiteralTrap?.trim() && primaryForeign
        ? [
            {
              kind: 'trap' as const,
              heading: 'Chỗ dễ hiểu sai cần tránh',
              source: primaryForeign,
              sourceLang: (primaryLang === 'ja' ? 'jp' : primaryLang) as
                | 'en'
                | 'jp'
                | StudyLanguageId,
              reading: primaryReading,
              literal: input.viLiteralTrap.trim(),
              meaning: input.viNatural.trim(),
              why: input.whyNote?.trim() || 'Đối chiếu cả cụm trong ngữ cảnh thay vì ghép từng chữ rời.',
            },
          ]
        : []),
      ...(primaryForeign
        ? [
            {
              kind: 'dictation' as const,
              heading: 'Nghe và gõ lại chính tả',
              items: [
                {
                  id: `${slug}-dic`,
                  lang: primaryLang,
                  target: primaryForeign,
                  reading: primaryReading,
                  vi: input.viNatural.trim(),
                },
              ],
            },
          ]
        : []),
    ],
    takeaway: input.whyNote?.trim() || input.viNatural.trim(),
    quiz: [
      {
        id: `${slug}-q1`,
        lang: primaryLang,
        prompt: `Nghĩa tiếng Việt chuẩn của "${primaryForeign}" là gì?`,
        options: [input.viNatural.trim(), wrongOption],
        correctIndex: 0,
        explanation: input.whyNote?.trim() || `Nghĩa tự nhiên là "${input.viNatural.trim()}".`,
      },
    ],
  };

  commit({
    ...state,
    userLessons: [...state.userLessons, draft],
  });
  return slug;
}

export function removeCustomUserLesson(lessonId: string) {
  commit({
    ...state,
    userLessons: state.userLessons.filter((l) => l.id !== lessonId),
  });
}

export function getExpansionsState(): StoredExpansions {
  return state;
}

export function replaceExpansionsState(next: Partial<StoredExpansions>) {
  commit({
    enabledPackIds: Array.isArray(next.enabledPackIds) ? next.enabledPackIds : [],
    userLessons: Array.isArray(next.userLessons) ? next.userLessons : [],
  });
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useExpansions(): StoredExpansions {
  return useSyncExternalStore(subscribe, getExpansionsState, () => EMPTY_EXPANSIONS);
}

export function useAllLessons(): Lesson[] {
  useExpansions();
  return getAllLessons();
}

export function useScopedLessons(): Lesson[] {
  useExpansions();
  const prefs = usePreferences() as {
    studyMode?: StudyFocusMode;
    activeLanguages?: StudyLanguageId[];
  };
  const mode: StudyFocusMode = prefs.studyMode ?? 'bilingual';
  const langs: readonly StudyLanguageId[] =
    prefs.activeLanguages && prefs.activeLanguages.length > 0
      ? prefs.activeLanguages
      : ['en', 'ja'];
  return getScopedLessons(langs, mode);
}
