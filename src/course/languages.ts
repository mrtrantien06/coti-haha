import type { StudyFocusMode, StudyLanguageId, Track } from './types';

export interface LanguageConfig {
  id: StudyLanguageId;
  trackKey: Exclude<Track, 'both'>;
  nameVi: string;
  shortVi: string;
  nativeName: string;
  badgeCode: string;
  bcp47: string;
  translateCode: string;
  syntaxOrder: string;
  levelRange: string;
  scriptSummaryVi: string;
  romanizationLabel?: string;
  tier: 'full' | 'starter';
}

export interface PolyglotPhoneticsItem {
  id: string;
  symbol: string;
  reading: string;
  example: string;
  exampleReading: string;
  meaningVi: string;
  tipVi: string;
}

export interface PolyglotPhoneticsGroup {
  id: string;
  title: string;
  note: string;
  items: PolyglotPhoneticsItem[];
}

export interface PolyglotPhoneticsBoard {
  lang: StudyLanguageId;
  title: string;
  subtitleVi: string;
  goldenRuleVi: string;
  groups: PolyglotPhoneticsGroup[];
}

export const LANGUAGE_CATALOG: readonly LanguageConfig[] = [
  {
    id: 'en',
    trackKey: 'en',
    nameVi: 'Tiếng Anh',
    shortVi: 'Anh',
    nativeName: 'English',
    badgeCode: 'EN',
    bcp47: 'en-US',
    translateCode: 'en',
    syntaxOrder: 'S – V – O (Ai → Làm → Gì)',
    levelRange: '0 → CEFR B1',
    scriptSummaryVi: 'Chữ Latinh · 44 âm chuẩn IPA, độ dài nguyên âm & phụ âm cuối',
    romanizationLabel: 'IPA',
    tier: 'full',
  },
  {
    id: 'ja',
    trackKey: 'jp',
    nameVi: 'Tiếng Nhật',
    shortVi: 'Nhật',
    nativeName: '日本語',
    badgeCode: 'JA',
    bcp47: 'ja-JP',
    translateCode: 'ja',
    syntaxOrder: 'S – O – V (Ai [は] → Gì [を] → Làm)',
    levelRange: '0 → JLPT N5+',
    scriptSummaryVi: 'Hiragana · Katakana · Kanji (kèm Furigana & cầu nối Hán Việt)',
    romanizationLabel: 'Romaji',
    tier: 'full',
  },
  {
    id: 'zh',
    trackKey: 'zh',
    nameVi: 'Tiếng Trung',
    shortVi: 'Trung',
    nativeName: '中文',
    badgeCode: 'ZH',
    bcp47: 'zh-CN',
    translateCode: 'zh-CN',
    syntaxOrder: 'S – V – O (Giống trật tự Việt + Lượng từ bắt buộc)',
    levelRange: '0 → HSK 2',
    scriptSummaryVi: 'Chữ Hán giản thể · Pinyin & 4 thanh điệu cốt lõi',
    romanizationLabel: 'Pinyin',
    tier: 'starter',
  },
  {
    id: 'ko',
    trackKey: 'ko',
    nameVi: 'Tiếng Hàn',
    shortVi: 'Hàn',
    nativeName: '한국어',
    badgeCode: 'KO',
    bcp47: 'ko-KR',
    translateCode: 'ko',
    syntaxOrder: 'S – O – V (Tiểu từ gắn sau danh từ, động từ chốt cuối)',
    levelRange: '0 → TOPIK I',
    scriptSummaryVi: 'Chữ Hangul ghép ô vuông khoa học & phụ âm đáy Batchim',
    romanizationLabel: 'Romaja',
    tier: 'starter',
  },
  {
    id: 'de',
    trackKey: 'de',
    nameVi: 'Tiếng Đức',
    shortVi: 'Đức',
    nativeName: 'Deutsch',
    badgeCode: 'DE',
    bcp47: 'de-DE',
    translateCode: 'de',
    syntaxOrder: 'V2 (Động từ chia luôn khóa cứng ở vị trí số 2)',
    levelRange: 'A1 → B1',
    scriptSummaryVi: 'Chữ Latinh + Umlaut (ä, ö, ü, ß) & 3 giống danh từ der/die/das',
    romanizationLabel: 'IPA',
    tier: 'starter',
  },
  {
    id: 'fr',
    trackKey: 'fr',
    nameVi: 'Tiếng Pháp',
    shortVi: 'Pháp',
    nativeName: 'Français',
    badgeCode: 'FR',
    bcp47: 'fr-FR',
    translateCode: 'fr',
    syntaxOrder: 'S – V – O (Giống đực/cái le/la & phủ định kẹp đôi ne...pas)',
    levelRange: 'A1 → B1',
    scriptSummaryVi: 'Chữ Latinh có dấu · Nguyên âm mũi, âm câm cuối & nối âm Liaison',
    romanizationLabel: 'IPA',
    tier: 'starter',
  },
] as const;

export const LANGUAGE_BY_ID: Record<StudyLanguageId, LanguageConfig> = {
  en: LANGUAGE_CATALOG[0],
  ja: LANGUAGE_CATALOG[1],
  zh: LANGUAGE_CATALOG[2],
  ko: LANGUAGE_CATALOG[3],
  de: LANGUAGE_CATALOG[4],
  fr: LANGUAGE_CATALOG[5],
};

export function getLanguageConfig(id: StudyLanguageId): LanguageConfig {
  return LANGUAGE_BY_ID[id] ?? LANGUAGE_BY_ID.en;
}

export function trackToLanguageId(track: Track): StudyLanguageId | null {
  switch (track) {
    case 'en':
      return 'en';
    case 'jp':
      return 'ja';
    case 'zh':
      return 'zh';
    case 'ko':
      return 'ko';
    case 'de':
      return 'de';
    case 'fr':
      return 'fr';
    case 'both':
      return null;
  }
}

function uniqueKnownLanguages(langs: readonly StudyLanguageId[]): StudyLanguageId[] {
  return langs.filter(
    (id, idx) => Boolean(LANGUAGE_BY_ID[id]) && langs.indexOf(id) === idx
  );
}

/**
 * Short, natural Vietnamese label for the learner's study mode, written like a book
 * running head rather than template syntax:
 * - single:      "Chỉ Tiếng Nhật"
 * - 2 languages: "Song ngữ Anh – Nhật"
 * - 3 or more:   "Đa ngữ Anh, Nhật, Trung"
 */
export function formatActiveLanguagesLabel(
  langs: readonly StudyLanguageId[],
  mode?: StudyFocusMode
): string {
  const unique = uniqueKnownLanguages(langs);
  const resolvedMode: StudyFocusMode =
    mode ?? (unique.length <= 1 ? 'single' : 'bilingual');

  if (resolvedMode === 'single' || unique.length <= 1) {
    const target = LANGUAGE_BY_ID[unique[0] ?? 'en'];
    return `Chỉ ${target.nameVi}`;
  }

  const shortNames = unique.map((id) => LANGUAGE_BY_ID[id].shortVi);
  if (unique.length === 2) {
    return `Song ngữ ${shortNames[0]} – ${shortNames[1]}`;
  }
  return `Đa ngữ ${shortNames.join(', ')}`;
}

/**
 * Full language names only, for use inside a sentence
 * ("Sẵn sàng bắt đầu 45 bài Tiếng Anh và Tiếng Nhật?"):
 * - 1 language:  "Tiếng Nhật"
 * - 2 languages: "Tiếng Anh và Tiếng Nhật"
 * - 3 or more:   "Tiếng Anh, Tiếng Nhật và Tiếng Trung"
 */
export function formatActiveLanguagesNames(langs: readonly StudyLanguageId[]): string {
  const names = uniqueKnownLanguages(langs).map((id) => LANGUAGE_BY_ID[id].nameVi);
  if (names.length === 0) return LANGUAGE_BY_ID.en.nameVi;
  if (names.length === 1) return names[0];
  return `${names.slice(0, -1).join(', ')} và ${names[names.length - 1]}`;
}

export const POLYGLOT_PHONETICS_BOARDS: Partial<
  Record<StudyLanguageId, PolyglotPhoneticsBoard>
> = {
  zh: {
    lang: 'zh',
    title: 'Tiếng Trung · 4 Thanh điệu & Pinyin dễ nhầm',
    subtitleVi:
      'Tiếng Trung không đánh vần chữ cái rời: nắm chắc độ cao 4 thanh điệu và 6 phụ âm đầu lưỡi / mặt lưỡi là đọc chuẩn từ ngày đầu.',
    goldenRuleVi:
      'Hai thanh 3 đứng cạnh nhau (3 + 3): chữ đầu tự động nâng lên đọc như thanh 2 (nǐ hǎo → ní hǎo).',
    groups: [
      {
        id: 'zh-tones',
        title: '4 Thanh điệu cốt lõi & Biến điệu',
        note: 'Sai thanh điệu là đổi hẳn chữ Hán và nghĩa câu (mā mẹ ≠ mǎ con ngựa).',
        items: [
          {
            id: 'zh-tone-1',
            symbol: 'ˉ Thanh 1 (mā)',
            reading: 'Cao & ngang đều (55)',
            example: '妈妈',
            exampleReading: 'māma',
            meaningVi: 'Mẹ',
            tipVi:
              'Giữ giọng cao, phẳng và ngân đều như thanh ngang tiếng Việt ở cao độ sáng.',
          },
          {
            id: 'zh-tone-2',
            symbol: 'ˊ Thanh 2 (má)',
            reading: 'Đi lên dứt khoát (35)',
            example: '忙',
            exampleReading: 'máng',
            meaningVi: 'Bận rộn',
            tipVi:
              'Đẩy giọng từ tầm trung vút thẳng lên cao như dấu sắc khi hỏi "Hả?".',
          },
          {
            id: 'zh-tone-3',
            symbol: 'ˇ Thanh 3 (mǎ)',
            reading: 'Trầm xuống rồi nhấc nhẹ (214)',
            example: '马',
            exampleReading: 'mǎ',
            meaningVi: 'Con ngựa',
            tipVi:
              'Hạ giọng xuống thật trầm ở đáy cổ họng rồi nhấc nhẹ lên giống dấu hỏi sâu.',
          },
          {
            id: 'zh-tone-4',
            symbol: 'ˋ Thanh 4 (mà)',
            reading: 'Giáng mạnh từ cao xuống (51)',
            example: '谢谢',
            exampleReading: 'xièxie',
            meaningVi: 'Cảm ơn',
            tipVi:
              'Bổ giọng dứt khoát từ cao xuống thấp trong một nhịp ngắn, không kéo lê như dấu huyền.',
          },
          {
            id: 'zh-tone-neutral',
            symbol: '· Thanh nhẹ (ma)',
            reading: 'Lướt nhẹ, ngắn bằng nửa âm',
            example: '好吗',
            exampleReading: 'hǎo ma',
            meaningVi: 'Được không?',
            tipVi:
              'Chạm cực nhẹ và buông hơi ngay, không nhấn lực vào âm mang thanh nhẹ.',
          },
          {
            id: 'zh-tone-sandhi',
            symbol: '3+3 → 2+3',
            reading: 'Quy tắc biến điệu thanh 3',
            example: '你好',
            exampleReading: 'nǐ hǎo → ní hǎo',
            meaningVi: 'Xin chào',
            tipVi:
              'Chữ viết vẫn giữ dấu ˇ nhưng miệng luôn đọc âm đầu lên dấu sắc (ní hǎo) cho đỡ nghẹn cổ.',
          },
        ],
      },
      {
        id: 'zh-initials',
        title: 'Pinyin dễ nhầm: Nhóm cong lưỡi (zh/ch/sh) & Mặt lưỡi (j/q/x)',
        note: 'Người Việt hay đọc nhầm cả 6 âm này thành "ch/x" tiếng Việt; hãy tách rõ vị trí đầu lưỡi.',
        items: [
          {
            id: 'zh-init-zh',
            symbol: 'zh-',
            reading: 'Cong đầu lưỡi, KHÔNG bật hơi',
            example: '知道',
            exampleReading: 'zhīdào',
            meaningVi: 'Biết',
            tipVi:
              'Cuộn đầu lưỡi chạm vòm trên như "tr" miền Trung, giữ hơi gọn không thổi gió ra tay.',
          },
          {
            id: 'zh-init-ch',
            symbol: 'ch-',
            reading: 'Cong đầu lưỡi, BẬT HƠI mạnh',
            example: '吃饭',
            exampleReading: 'chīfàn',
            meaningVi: 'Ăn cơm',
            tipVi:
              'Khẩu hình y hệt zh- nhưng bật mạnh luồng gió ra ngoài (đặt tay trước miệng thấy mát).',
          },
          {
            id: 'zh-init-sh',
            symbol: 'sh-',
            reading: 'Cong đầu lưỡi xát nhẹ',
            example: '老师',
            exampleReading: 'lǎoshī',
            meaningVi: 'Thầy / cô giáo',
            tipVi:
              'Cong lưỡi như chữ "s" nặng tiếng Việt ("sông suối"), chữ -i sau zh/ch/sh đọc là "ư".',
          },
          {
            id: 'zh-init-j',
            symbol: 'j-',
            reading: 'Mặt lưỡi phẳng, không bật hơi',
            example: '今天',
            exampleReading: 'jīntiān',
            meaningVi: 'Hôm nay',
            tipVi:
              'Đầu lưỡi hạ xuống chạm mặt sau răng dưới, mặt lưỡi nâng sát vòm miệng đọc gọn như "ch" nhẹ.',
          },
          {
            id: 'zh-init-q',
            symbol: 'q-',
            reading: 'Mặt lưỡi phẳng, BẬT HƠI mạnh',
            example: '请问',
            exampleReading: 'qǐngwèn',
            meaningVi: 'Xin hỏi',
            tipVi:
              'Giữ nguyên lưỡi của chữ j- nhưng tống mạnh luồng hơi ra ngoài; cấm đọc thành "qu" tiếng Việt.',
          },
          {
            id: 'zh-init-x',
            symbol: 'x-',
            reading: 'Mặt lưỡi xát êm, mép hơi mỉm',
            example: '学习',
            exampleReading: 'xuéxí',
            meaningVi: 'Học tập',
            tipVi:
              'Kéo nhẹ hai khóe miệng sang ngang như đang mỉm cười; chữ u đi sau j/q/x luôn đọc tròn môi là ü.',
          },
        ],
      },
    ],
  },

  ko: {
    lang: 'ko',
    title: 'Tiếng Hàn · Ô vuông Hangul & Phụ âm đáy Batchim',
    subtitleVi:
      'Bảng chữ Hangul được vua Sejong thiết kế mô phỏng hình dáng cơ quan phát âm — biết ghép Phụ âm đầu + Nguyên âm + Batchim là đọc được mọi chữ Hàn.',
    goldenRuleVi:
      'Chữ ㅇ đứng đầu/bên trái ô vuông là âm CÂM (chỉ giữ chỗ); đứng dưới đáy ô vuông mới đọc là "-ng".',
    groups: [
      {
        id: 'ko-vowels',
        title: 'Nguyên âm Hangul cốt lõi',
        note: 'Nét đứng (ㅏ, ㅓ, ㅣ) luôn viết bên phải phụ âm; nét ngang (ㅗ, ㅜ, ㅡ) luôn viết ngay bên dưới phụ âm.',
        items: [
          {
            id: 'ko-v-a',
            symbol: 'ㅏ (a)',
            reading: '/a/ mở rộng miệng tự nhiên',
            example: '가다',
            exampleReading: 'gada',
            meaningVi: 'Đi',
            tipVi:
              'Ghép ㄱ (g/k) bên trái + ㅏ (a) bên phải thành một ô vuông gọn: 가 (ga).',
          },
          {
            id: 'ko-v-eo',
            symbol: 'ㅓ (eo)',
            reading: '/ʌ/ giữa "ơ" và "o" mở dọc',
            example: '어머니',
            exampleReading: 'eomeoni',
            meaningVi: 'Mẹ',
            tipVi:
              'Hạ cằm xuống mở dọc khoang miệng đọc chữ "ơ" pha "o", không khép môi phẳng.',
          },
          {
            id: 'ko-v-o',
            symbol: 'ㅗ (o)',
            reading: '/o/ tròn môi chu nhẹ ra trước',
            example: '오다',
            exampleReading: 'oda',
            meaningVi: 'Đến',
            tipVi:
              'Chu tròn môi rõ ràng như chữ "ô" tiếng Việt để không bao giờ lẫn với ㅓ.',
          },
          {
            id: 'ko-v-u',
            symbol: 'ㅜ (u)',
            reading: '/u/ chu môi nhỏ hướng xuống',
            example: '우유',
            exampleReading: 'uyu',
            meaningVi: 'Sữa tươi',
            tipVi:
              'Nét gạch nhỏ chĩa xuống dưới gầm nét ngang: đọc "u" tròn gọn; thêm 1 nét thành ㅠ (yu).',
          },
          {
            id: 'ko-v-eu',
            symbol: 'ㅡ (eu)',
            reading: '/ɯ/ kéo ngang mép đọc "ư"',
            example: '으뜸',
            exampleReading: 'eutteum',
            meaningVi: 'Tuyệt nhất / Số một',
            tipVi:
              'Một nét gạch ngang như nụ cười khép hờ hai hàm răng, đọc giống âm "ư" tiếng Việt.',
          },
          {
            id: 'ko-v-i',
            symbol: 'ㅣ (i)',
            reading: '/i/ một nét thẳng đứng',
            example: '이름',
            exampleReading: 'ireum',
            meaningVi: 'Tên',
            tipVi:
              'Đọc gọn như chữ "i" tiếng Việt; rất hay đứng cuối tên người để nối tiểu từ.',
          },
        ],
      },
      {
        id: 'ko-consonants-batchim',
        title: 'Tam giác Phụ âm (Thường · Bật hơi · Căng) & Batchim',
        note: 'Tiếng Hàn phân biệt phụ âm bằng luồng hơi và độ căng thanh quản; phụ âm đáy (Batchim) nối mượt sang nguyên âm sau.',
        items: [
          {
            id: 'ko-c-gk',
            symbol: 'ㄱ · ㅋ · ㄲ',
            reading: 'g/k (mềm) · kh (bật hơi) · kk (căng)',
            example: '커피',
            exampleReading: 'keopi',
            meaningVi: 'Cà phê',
            tipVi:
              'ㄱ đọc mềm hơi trầm; ㅋ bật hơi mạnh như chữ "kh"; ㄲ nén thanh quản bật dứt khoát không gió.',
          },
          {
            id: 'ko-c-dt',
            symbol: 'ㄷ · ㅌ · ㄸ',
            reading: 'd/t (mềm) · th (bật hơi) · tt (căng)',
            example: '따뜻하다',
            exampleReading: 'ttatteuthada',
            meaningVi: 'Ấm áp',
            tipVi:
              'ㄸ đọc giống chữ "t" tiếng Việt sắc gọn; ㅌ đọc bật hơi mạnh như chữ "th" tiếng Việt.',
          },
          {
            id: 'ko-c-bp',
            symbol: 'ㅂ · ㅍ · ㅃ',
            reading: 'b/p (mềm) · ph (bật hơi) · pp (căng)',
            example: '바쁘다',
            exampleReading: 'bappeuda',
            meaningVi: 'Bận rộn',
            tipVi:
              'ㅂ mở môi nhẹ nhàng; ㅍ mím hai môi bật mạnh luồng hơi (không cắn môi dưới như chữ ph Việt).',
          },
          {
            id: 'ko-c-ieung',
            symbol: 'ㅇ (câm / -ng)',
            reading: 'Đầu chữ: câm · Đáy chữ: /-ŋ/',
            example: '안녕',
            exampleReading: 'annyeong',
            meaningVi: 'Xin chào (thân mật)',
            tipVi:
              'Trong chữ 안: ㅇ trên đầu câm (đọc a + n = an); trong chữ 녕: ㅇ dưới đáy đọc là "-ng" (nyeong).',
          },
          {
            id: 'ko-c-batchim',
            symbol: '받침 (Batchim)',
            reading: '7 âm đóng đáy & Quy tắc nối âm',
            example: '한국어',
            exampleReading: 'Hangugeo (한구거)',
            meaningVi: 'Tiếng Hàn Quốc',
            tipVi:
              'Khi ô trước có phụ âm đáy (국) gặp ô sau mở đầu bằng ㅇ câm (어), phụ âm ㄱ nhảy sang đọc thành 구거.',
          },
        ],
      },
    ],
  },

  de: {
    lang: 'de',
    title: 'Tiếng Đức · Umlaut (ä, ö, ü, ß) & Tổ hợp âm quy tắc',
    subtitleVi:
      'Ưu điểm lớn nhất của Tiếng Đức so với Tiếng Anh là quy tắc đánh vần nhất quán gần như tuyệt đối: thuộc bảng tổ hợp này là nhìn từ mới đọc trúng ngay.',
    goldenRuleVi:
      'Mẹo phân biệt cặp đôi sinh tử "ei" vs "ie": nhìn chữ cái ĐỨNG SAU — thấy "ei" đọc là /aɪ/ ("ai"), thấy "ie" ngân dài /iː/ ("i").',
    groups: [
      {
        id: 'de-umlaut',
        title: '4 Chữ cái đặc trưng: ä, ö, ü & Eszett (ß)',
        note: 'Hai dấu chấm Umlaut kéo vị trí lưỡi tiến về phía trước trong khi môi giữ nguyên độ tròn.',
        items: [
          {
            id: 'de-u-ae',
            symbol: 'ä / Ä',
            reading: '/ɛ/ hoặc /ɛː/ (mở như chữ "e")',
            example: 'Mädchen',
            exampleReading: '/ˈmɛːtçən/',
            meaningVi: 'Cô gái / Bé gái',
            tipVi:
              'Mở miệng rộng vừa phải giống âm "e" trong tiếng Việt, ngân dài khi đứng trước một phụ âm đơn.',
          },
          {
            id: 'de-u-oe',
            symbol: 'ö / Ö',
            reading: '/øː/ hoặc /œ/ (lưỡi "ê", môi "ô")',
            example: 'schön',
            exampleReading: '/ʃøːn/',
            meaningVi: 'Đẹp / Tuyệt',
            tipVi:
              'Đặt lưỡi nói chữ "ê" nhưng đồng thời chu tròn môi lại như đang huýt sáo chữ "ô".',
          },
          {
            id: 'de-u-ue',
            symbol: 'ü / Ü',
            reading: '/yː/ hoặc /ʏ/ (lưỡi "i", môi "u")',
            example: 'über',
            exampleReading: '/ˈyːbɐ/',
            meaningVi: 'Về / Ở phía trên',
            tipVi:
              'Giữ đầu lưỡi nói chữ "i" rồi thu tròn hai môi lại như chữ "u" — âm vang rất sáng.',
          },
          {
            id: 'de-u-sz',
            symbol: 'ß (Eszett)',
            reading: '/s/ vô thanh sau nguyên âm dài',
            example: 'Straße',
            exampleReading: '/ˈʃtʁaːsə/',
            meaningVi: 'Đường phố',
            tipVi:
              'Chữ ß không phải chữ B! Nó báo hiệu nguyên âm đứng trước phải ngân dài (Stra-a-se) rồi xì nhẹ /s/.',
          },
        ],
      },
      {
        id: 'de-clusters',
        title: '6 Tổ hợp âm bất biến trong Tiếng Đức',
        note: 'Chữ w luôn đọc /v/, chữ v thường đọc /f/, và chữ s đứng trước nguyên âm đọc rung /z/.',
        items: [
          {
            id: 'de-cl-ei',
            symbol: 'ei / ai',
            reading: '/aɪ/ — luôn đọc là "ai"',
            example: 'mein',
            exampleReading: '/maɪn/',
            meaningVi: 'Của tôi',
            tipVi:
              'Từ eins (1), zwei (2), drei (3) đều chứa "ei" → đọc rõ là "ain-s, tsvai, drai".',
          },
          {
            id: 'de-cl-ie',
            symbol: 'ie',
            reading: '/iː/ — luôn ngân dài âm "i"',
            example: 'sieben',
            exampleReading: '/ˈziːbn̩/',
            meaningVi: 'Số bảy (7)',
            tipVi:
              'Chữ e đi sau chữ i chỉ làm nhiệm vụ kéo dài âm i (như Liebe /ˈliːbə/ = tình yêu).',
          },
          {
            id: 'de-cl-eu',
            symbol: 'eu / äu',
            reading: '/ɔʏ/ — luôn đọc là "oi"',
            example: 'Deutsch',
            exampleReading: '/dɔʏtʃ/',
            meaningVi: 'Tiếng Đức',
            tipVi:
              'Gặp "eu" hay "äu" (như Euro, Häuser) tuyệt đối không đọc "êu" mà tròn môi lướt thành "oi".',
          },
          {
            id: 'de-cl-sch',
            symbol: 'sch',
            reading: '/ʃ/ — chu môi xát mạnh như "sh"',
            example: 'Schule',
            exampleReading: '/ˈʃuːlə/',
            meaningVi: 'Trường học',
            tipVi:
              'Ba chữ s-c-h ghép lại chỉ tạo ra đúng một âm /ʃ/ dày và ấm; sp-/st- đầu từ cũng đọc /ʃp/, /ʃt/.',
          },
          {
            id: 'de-cl-ch',
            symbol: 'ch (ich vs Buch)',
            reading: '/ç/ mềm sau i,e · /x/ họng sau a,o,u',
            example: 'ich · Buch',
            exampleReading: '/ɪç/ · /buːx/',
            meaningVi: 'Tôi · Quyển sách',
            tipVi:
              'Sau i/e/ä/ö/ü xì hơi êm qua kẽ vòm miệng (/ɪç/, không đọc "ích" hay "ish"); sau a/o/u đọc như "kh" sâu.',
          },
          {
            id: 'de-cl-w-v',
            symbol: 'w = /v/ · z = /ts/',
            reading: 'Chữ w đọc v · Chữ z bật ts',
            example: 'Wasser · Zeit',
            exampleReading: '/ˈvasɐ/ · /tsaɪt/',
            meaningVi: 'Nước · Thời gian',
            tipVi:
              'Cắn nhẹ môi dưới cho chữ w (/v/), và chạm đầu lưỡi bật nhanh /ts/ mỗi khi thấy chữ z.',
          },
        ],
      },
    ],
  },

  fr: {
    lang: 'fr',
    title: 'Tiếng Pháp · Nguyên âm mũi, Âm câm cuối & Nối âm Liaison',
    subtitleVi:
      'Tiếng Pháp thanh lịch nhờ 3 bí quyết: bỏ các phụ âm câm ở cuối từ, ngân hơi qua khoang mũi và nối mượt các từ liền nhau thành một chuỗi âm.',
    goldenRuleVi:
      'Quy tắc C-a-R-e-F-u-L: Hầu hết phụ âm cuối tiếng Pháp đều CÂM (như -s, -t, -d, -x, -p), ngoại trừ 4 chữ C, R, F, L thường được đọc!',
    groups: [
      {
        id: 'fr-nasals-vowels',
        title: '3 Nguyên âm mũi & Tổ hợp nguyên âm cốt lõi',
        note: 'Khi thấy nguyên âm đi kèm n/m ở cuối âm tiết, đừng chạm lưỡi lên lợi để đóng chữ n — hãy để hơi ngân vang qua mũi.',
        items: [
          {
            id: 'fr-n-an',
            symbol: 'an / en / am',
            reading: '/ɑ̃/ — âm "a/o" mở rộng ngân mũi',
            example: 'français',
            exampleReading: '/fʁɑ̃.sɛ/',
            meaningVi: 'Tiếng Pháp',
            tipVi:
              'Hạ cằm mở rộng họng như nói "o/a" trầm rồi cho luồng âm cộng hưởng qua mũi, lưỡi nằm yên dưới đáy.',
          },
          {
            id: 'fr-n-on',
            symbol: 'on / om',
            reading: '/ɔ̃/ — tròn môi chữ "ô" ngân mũi',
            example: 'bonjour',
            exampleReading: '/bɔ̃.ʒuʁ/',
            meaningVi: 'Xin chào',
            tipVi:
              'Chu tròn hai môi thật gọn như chữ "ô" tiếng Việt và ngân qua mũi (không khép miệng thành "ông").',
          },
          {
            id: 'fr-n-in',
            symbol: 'in / ain / un',
            reading: '/ɛ̃/ — mở ngang chữ "e" ngân mũi',
            example: 'matin',
            exampleReading: '/ma.tɛ̃/',
            meaningVi: 'Buổi sáng',
            tipVi:
              'Mở khóe miệng ngang như chữ "e" ("anh/enh" nhẹ) nhưng tuyệt đối không khép gốc lưỡi ở cuối.',
          },
          {
            id: 'fr-v-oi',
            symbol: 'oi',
            reading: '/wa/ — luôn đọc là "oa"',
            example: 'bonsoir',
            exampleReading: '/bɔ̃.swaʁ/',
            meaningVi: 'Chào buổi tối',
            tipVi:
              'Gặp "oi" ở bất cứ đâu (moi, toi, trois) đều đọc tròn rồi mở ra thành "oa", không đọc "oi" Việt.',
          },
          {
            id: 'fr-v-ou-u',
            symbol: 'ou /u/ vs u /y/',
            reading: 'ou đọc "u" · u đơn đọc tròn môi "uy"',
            example: 'beaucoup · tu',
            exampleReading: '/bo.ku/ · /ty/',
            meaningVi: 'Rất nhiều · Bạn',
            tipVi:
              'Phải có hai chữ "ou" mới ra âm /u/ thường; còn chữ "u" đứng một mình phải giữ lưỡi "i" trong đôi môi "u".',
          },
          {
            id: 'fr-v-eau',
            symbol: 'eau / au',
            reading: '/o/ — gom 3 chữ thành 1 âm "ô"',
            example: 'eau',
            exampleReading: '/o/',
            meaningVi: 'Nước',
            tipVi:
              'Dù viết dài 3 chữ cái e-a-u (như gâteau, beau), miệng chỉ phát ra duy nhất một âm "ô" tròn trịa.',
          },
        ],
      },
      {
        id: 'fr-silent-liaison',
        title: 'Âm câm cuối từ, Âm R Pháp & Nối âm Liaison',
        note: 'Tiếng Pháp đặt trọng âm nhẹ ở âm tiết CUỐI CÙNG của cả cụm từ thay vì nhấn từng từ rời.',
        items: [
          {
            id: 'fr-s-silent',
            symbol: 'Âm cuối câm',
            reading: 'Bỏ -s, -t, -d, -p, -x, -z ở cuối từ',
            example: 'Paris · petit',
            exampleReading: '/pa.ʁi/ · /pə.ti/',
            meaningVi: 'Paris · Nhỏ bé (giống đực)',
            tipVi:
              'Chỉ khi sang giống cái thêm -e ở cuối (petite /pə.tit/), chữ t mới được "đánh thức" và bật ra!',
          },
          {
            id: 'fr-s-liaison',
            symbol: 'Nối âm Liaison',
            reading: '-s/-x → /z/ · -t/-d → /t/ trước nguyên âm',
            example: 'les amis',
            exampleReading: '/le.za.mi/',
            meaningVi: 'Những người bạn',
            tipVi:
              'Chữ -s vốn câm trong "les" bỗng sống dậy thành âm /z/ nối liền sang chữ a- của "amis": đọc mượt "lê-za-mi".',
          },
          {
            id: 'fr-s-r',
            symbol: 'r /ʁ/',
            reading: 'Xát rất nhẹ ở cuống lưỡi',
            example: 'merci',
            exampleReading: '/mɛʁ.si/',
            meaningVi: 'Cảm ơn',
            tipVi:
              'Đầu lưỡi chạm nhẹ răng dưới, nâng gốc lưỡi lên xát êm ở cổ họng (mềm hơn chữ "kh" Việt rất nhiều).',
          },
          {
            id: 'fr-s-ch-gn',
            symbol: 'ch /ʃ/ · ç /s/',
            reading: 'ch đọc "sh" êm · ç đọc /s/ mềm',
            example: 'ça va · chaud',
            exampleReading: '/sa va/ · /ʃo/',
            meaningVi: 'Khỏe không · Nóng',
            tipVi:
              'Chữ ch tiếng Pháp không bật như "ch" Việt mà xát êm /ʃ/; dấu móc dưới ç giúp c đứng trước a/o/u vẫn đọc /s/.',
          },
        ],
      },
    ],
  },
};
