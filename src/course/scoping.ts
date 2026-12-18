import { BILINGUAL_SENTENCES, type StoryQuestion } from '../data/bilingualData';
import { STAGES } from './curriculum';
import type {
  Block,
  DictationItem,
  Example,
  Lesson,
  Level,
  QuizQuestion,
  StudyFocusMode,
  StudyLanguageId,
  Track,
  VocabItem,
} from './types';

const VALID_LANGUAGES: readonly StudyLanguageId[] = ['en', 'ja', 'zh', 'ko', 'de', 'fr'];

/**
 * Core lessons authored with `track: 'both'` whose primary grammar / script subject is Japanese
 * (merely paired with an English contrast column). In Single-Language mode (or any combination
 * where Japanese `'ja'` is NOT selected), these lessons MUST NOT be forced onto an English-only
 * or non-Japanese learner!
 */
const JAPANESE_CORE_BOTH_IDS = new Set<string>([
  'katakana-tu-muon',
  'trat-tu-cau',
  'chi-dinh-ton-tai',
  'tinh-tu-so-sanh',
  'so-thich-mong-muon',
  'the-nai-bat-buoc',
  'the-ru-the-ta-trai-nghiem',
  'the-thong-thuong-menh-de-bo-nghia',
  'cong-so',
]);

/**
 * Shared bilingual situational / story / checkpoint lessons that genuinely teach BOTH
 * English and Japanese (and seamlessly adapt into pure-English or pure-Japanese when scoped).
 */
const SHARED_EN_JA_BOTH_IDS = new Set<string>([
  'chao-hoi',
  'gioi-thieu',
  'sinh-hoat',
  'an-uong',
  'hoi-duong',
  'cua-hang-tien-loi',
  'phong-van',
  'bo-sung-so-dem-gio-giac',
  'bo-sung-hieu-thuoc',
  'bo-sung-tin-nhan-cong-viec',
  'bo-sung-mua-sam-gia-ca',
  'bo-sung-email-tin-nhan',
  'kiem-tra-1',
  'kiem-tra-2',
  'kiem-tra-3',
  'kiem-tra-4',
  'kiem-tra-5',
]);

/** Fast lookup from English sentence -> BilingualSentence for rewriting quiz prompts in JA-only mode. */
const SENTENCE_BY_EN = new Map(BILINGUAL_SENTENCES.map((s) => [s.en.trim(), s]));

/** Questions that exclusively test Japanese script/vocabulary/keigo and must never hit an EN-only learner. */
const JA_ONLY_QUIZ_IDS = new Set<string>([
  'rq-3', // ごちそうさまでした
  'tq-1', // ホーム (hōmu)
  'iv-q2', // 履歴書 / 職歴
  'iv-q3', // 〜と申します
  'pack1-q2', // 七時に起きます
  'pack2-q2', // 食後 (しょくご)
]);

/** Questions that exclusively test English vocabulary/idioms and must never hit a JA-only learner. */
const EN_ONLY_QUIZ_IDS = new Set<string>([
  'rq-2', // "The broth was rich"
  'tq-2', // "I made it to the office right on time"
  'tq-3', // "I almost missed the train"
  'iv-q1', // "What do you do?"
  'oq-2', // "used to work" vs "is used to"
  'oq-3', // "Eventually"
  'work-q3', // "I'll get back to you tomorrow."
  'cdtt-q3', // "Near the station has a bank" / "There is a bank..."
  'tnbb-q3', // "You ______ smoke in the hospital."
  'pack1-q1', // "half past eight"
  'pack2-q1', // "take medicine"
  'pack3-q1', // "I am running ten minutes late"
]);

function normalizeEffectiveLanguages(
  activeLanguages: readonly StudyLanguageId[],
  mode: StudyFocusMode
): StudyLanguageId[] {
  const cleaned = activeLanguages.filter((l): l is StudyLanguageId =>
    VALID_LANGUAGES.includes(l)
  );
  const unique = [...new Set(cleaned)];
  if (mode === 'single') {
    return [unique[0] ?? 'en'];
  }
  return unique.length > 0 ? unique : ['en', 'ja'];
}

function normalizeAnyLangTag(tag: string): StudyLanguageId | null {
  if (tag === 'jp') return 'ja';
  if ((VALID_LANGUAGES as readonly string[]).includes(tag)) {
    return tag as StudyLanguageId;
  }
  return null;
}

/**
 * Determines which target language(s) make a lesson eligible to appear in the learner's roadmap.
 */
export function getLessonTargetLanguages(
  lesson: Pick<Lesson, 'id' | 'track' | 'languages' | 'blocks' | 'checkpoint' | 'custom'>
): StudyLanguageId[] {
  if (lesson.languages && lesson.languages.length > 0) {
    return [...lesson.languages];
  }

  switch (lesson.track) {
    case 'en':
      return ['en'];
    case 'jp':
      return ['ja'];
    case 'zh':
    case 'ko':
    case 'de':
    case 'fr':
      return [lesson.track];
    case 'both': {
      if (JAPANESE_CORE_BOTH_IDS.has(lesson.id)) {
        return ['ja'];
      }
      if (SHARED_EN_JA_BOTH_IDS.has(lesson.id) || lesson.checkpoint) {
        return ['en', 'ja'];
      }
      // For user-created custom lessons with track === 'both', inspect which language texts were authored
      if (lesson.custom && lesson.blocks?.length) {
        const detected = new Set<StudyLanguageId>();
        for (const b of lesson.blocks) {
          if (b.kind === 'examples') {
            for (const item of b.items) {
              if (item.en) detected.add('en');
              if (item.jp) detected.add('ja');
              if (item.targetLang && item.targetText) detected.add(item.targetLang);
            }
          }
        }
        if (detected.size > 0) return [...detected];
      }
      return ['en', 'ja'];
    }
  }
}

function scopeLevels(levels: Level[], activeSet: ReadonlySet<StudyLanguageId>): Level[] {
  return levels.filter((lv) => {
    if (lv === 'A1' || lv === 'A2' || lv === 'B1') {
      return activeSet.has('en') || activeSet.has('de') || activeSet.has('fr');
    }
    if (lv === 'N5' || lv === 'N5+') {
      return activeSet.has('ja');
    }
    if (lv === 'HSK1' || lv === 'HSK2') {
      return activeSet.has('zh');
    }
    if (lv === 'TOPIK1') {
      return activeSet.has('ko');
    }
    return true;
  });
}

function scopeTrack(track: Track, activeSet: ReadonlySet<StudyLanguageId>): Track {
  if (track !== 'both') return track;
  const hasEn = activeSet.has('en');
  const hasJa = activeSet.has('ja');
  if (hasEn && !hasJa) return 'en';
  if (hasJa && !hasEn) return 'jp';
  return 'both';
}

function cleanHeadingForSingleLang(
  heading: string,
  hasEn: boolean,
  hasJa: boolean
): string {
  if (hasEn && !hasJa) {
    return heading
      .replace(/\s*\(自己紹介\)/g, '')
      .replace(/Anh\s*[–-]\s*Nhật\s*([–-]\s*Việt)?/gi, 'Tiếng Anh – Tiếng Việt')
      .replace(/ba thứ tiếng|3 ngôn ngữ/gi, 'Tiếng Anh & Tiếng Việt');
  }
  if (hasJa && !hasEn) {
    return heading
      .replace(/\(Đối chiếu tiếng Anh\)/gi, '')
      .replace(/Anh\s*[–-]\s*Nhật\s*([–-]\s*Việt)?/gi, 'Tiếng Nhật – Tiếng Việt')
      .replace(/Anh\s*↔\s*Nhật\s*↔\s*Việt/gi, 'Tiếng Nhật ↔ Tiếng Việt')
      .replace(/ba thứ tiếng|3 ngôn ngữ/gi, 'Tiếng Nhật & Tiếng Việt');
  }
  return heading;
}

function scopeExampleItem(
  item: Example,
  activeSet: ReadonlySet<StudyLanguageId>
): Example | null {
  const hasEn = activeSet.has('en');
  const hasJa = activeSet.has('ja');
  const hasTarget = Boolean(
    item.targetLang && item.targetText && activeSet.has(item.targetLang)
  );

  const next: Example = {
    vi: item.vi,
    note: item.note,
  };

  if (hasEn && item.en) {
    next.en = item.en;
    next.enIpa = item.enIpa;
  }
  if (hasJa && item.jp) {
    next.jp = item.jp;
    next.furigana = item.furigana;
    next.romaji = item.romaji;
  }
  if (hasTarget && item.targetLang && item.targetText) {
    next.targetLang = item.targetLang;
    next.targetText = item.targetText;
    next.targetReading = item.targetReading;
  }

  if (!next.en && !next.jp && !next.targetText) {
    return null;
  }
  return next;
}

function scopeStoryQuestion(
  q: StoryQuestion,
  hasEn: boolean,
  hasJa: boolean
): StoryQuestion | null {
  if (hasEn && !hasJa) {
    if (JA_ONLY_QUIZ_IDS.has(q.id)) return null;
    if (q.id === 'rq-1') {
      return {
        ...q,
        questionVi: 'Câu nói "Tonight is on me" có nghĩa là gì?',
      };
    }
    if (q.id === 'kq-1') {
      return {
        ...q,
        questionVi: 'Khi người mua ở quầy thu ngân nói "No bag, I am fine", ý của họ là gì?',
      };
    }
    if (q.id === 'kq-2') {
      return {
        ...q,
        questionVi: 'Từ "Actually" ở đầu câu thứ 2 mang nghĩa chuẩn nhất là gì?',
      };
    }
  }

  if (hasJa && !hasEn) {
    if (EN_ONLY_QUIZ_IDS.has(q.id)) return null;
    if (q.id === 'rq-1') {
      return {
        ...q,
        questionVi: 'Câu nói "今夜は僕がおごるよ" có nghĩa là gì?',
      };
    }
    if (q.id === 'kq-1') {
      return {
        ...q,
        questionVi: 'Khi người mua ở quầy thu ngân nói "袋は大丈夫です", ý của họ là gì?',
      };
    }
    if (q.id === 'kq-2') {
      return {
        ...q,
        questionVi: 'Từ "実は (じつは)" ở đầu câu thứ 2 mang nghĩa chuẩn nhất là gì?',
      };
    }
    if (q.id === 'kq-3') {
      return {
        ...q,
        questionVi: 'Câu nhân viên nói "お会計は680円になります" nên hiểu thế nào cho tự nhiên?',
      };
    }
  }

  return q;
}

function scopeBlock(
  block: Block,
  lessonId: string,
  activeSet: ReadonlySet<StudyLanguageId>
): Block | null {
  const hasEn = activeSet.has('en');
  const hasJa = activeSet.has('ja');
  const heading = cleanHeadingForSingleLang(block.heading, hasEn, hasJa);

  switch (block.kind) {
    case 'examples': {
      const items = block.items
        .map((e) => scopeExampleItem(e, activeSet))
        .filter((e): e is Example => e !== null);
      if (items.length === 0) return null;
      return { ...block, heading, items };
    }

    case 'vocab': {
      const items = block.items.filter((v: VocabItem) => {
        const mapped = normalizeAnyLangTag(v.lang);
        return mapped ? activeSet.has(mapped) : true;
      });
      if (items.length === 0) return null;
      return { ...block, heading, items };
    }

    case 'dictation': {
      const items = block.items.filter((d: DictationItem) => {
        const mapped = normalizeAnyLangTag(d.lang);
        return mapped ? activeSet.has(mapped) : true;
      });
      if (items.length === 0) return null;
      return { ...block, heading, items };
    }

    case 'listen': {
      const drills = block.drills.filter((d) => {
        const mapped = normalizeAnyLangTag(d.lang);
        return mapped ? activeSet.has(mapped) : true;
      });
      if (drills.length === 0) return null;
      return { ...block, heading, drills };
    }

    case 'build': {
      const drills = block.drills.filter((d) => {
        const mapped = normalizeAnyLangTag(d.lang);
        return mapped ? activeSet.has(mapped) : true;
      });
      if (drills.length === 0) return null;
      return { ...block, heading, drills };
    }

    case 'compare': {
      if (hasEn && !hasJa) {
        return {
          ...block,
          heading: 'Mẫu câu chuẩn & Bẫy dịch từng chữ cần tránh',
        };
      }
      if (hasJa && !hasEn) {
        return {
          ...block,
          heading: 'Mẫu câu Tiếng Nhật chuẩn & Bẫy sai ngữ pháp',
        };
      }
      return block;
    }

    case 'formula': {
      if (hasJa && !hasEn && lessonId === 'the-thong-thuong-menh-de-bo-nghia') {
        return {
          ...block,
          heading: 'Bí mật đọc câu dài số 1: Mệnh đề bổ nghĩa tiếng Nhật luôn đứng TRƯỚC Danh từ',
          parts: block.parts.map((p, idx) =>
            idx === 0
              ? {
                  label: 'TIẾNG VIỆT (Danh từ đi TRƯỚC)',
                  detail: 'quyển sách [mà tôi đã mua hôm qua]',
                  role: p.role,
                }
              : p
          ),
        };
      }
      return block;
    }

    case 'trap': {
      const srcLang = normalizeAnyLangTag(block.sourceLang);
      if (srcLang && !activeSet.has(srcLang)) {
        // Adapt bilingual N5 traps cleanly to pure Japanese when EN is off
        if (hasJa && !hasEn && lessonId === 'chi-dinh-ton-tai') {
          return {
            kind: 'trap',
            heading: 'Bẫy gán trợ từ は cho nơi chốn và nhầm あります / います',
            source: '家の近くに公園が二つあります。',
            sourceLang: 'jp',
            reading: 'Ie no chikaku ni kōen ga futatsu arimasu.',
            literal: '*家の近くは公園を二ついます (Dùng sai trợ từ nơi chốn và nhầm います cho vật vô tri)',
            meaning: 'Gần nhà tôi có hai công viên.',
            why: 'Vị trí tồn tại tĩnh đi với trợ từ に (家の近くに), đối tượng tồn tại đi với が, và công viên là vật đứng yên nên chốt bằng あります.',
          };
        }
        if (hasJa && !hasEn && lessonId === 'the-nai-bat-buoc') {
          return {
            kind: 'trap',
            heading: 'Bẫy đọc hiểu đề thi JLPT N5: 「〜なくてもいいです」 ≠ 「〜てはいけません」！',
            source: '明日は休みですから、会社へ来なくてもいいです。',
            sourceLang: 'jp',
            reading: 'Ashita wa yasumi desu kara, kaisha e konakute mo ii desu.',
            literal: 'Ngày mai là ngày nghỉ nên bạn CẤM KHÔNG ĐƯỢC đến công ty.',
            meaning: 'Ngày mai là ngày nghỉ nên bạn KHÔNG CẦN đến công ty đâu (không bắt buộc).',
            why: '〜てはいけません mới là CẤM LÀM; còn 〜なくてもいいです nghĩa là KHÔNG CẦN LÀM CŨNG ĐƯỢC (giảm bớt nghĩa vụ cho người nghe).',
          };
        }
        return null;
      }
      // Strip secondary "/ English..." or "/ Japanese..." suffixes in dual-language trap sources
      if (hasJa && !hasEn && lessonId === 'so-thich-mong-muon') {
        return {
          ...block,
          source: 'コーヒーはいかがですか。',
          reading: 'Kōhī wa ikaga desu ka?',
          why: 'Mẫu 〜たいです chạm thẳng vào ham muốn cá nhân nên chỉ dùng với bạn bè ngang hàng. Khi mời thầy cô, sếp hoặc khách hàng, hãy dùng 「〜はいかがですか」 hoặc 「〜ませんか」.',
        };
      }
      if (hasJa && !hasEn && lessonId === 'the-ru-the-ta-trai-nghiem') {
        return {
          ...block,
          heading: 'Bẫy nhầm mốc thời gian: Cấm ghép 「きのう」 vào mẫu 「〜たことがあります」！',
          source: 'きのう、寿司を食べました。 ≠ 寿司を食べたことがあります。',
          literal: '*きのう、寿司を食べたことがあります。',
          meaning: 'Có mốc quá khứ cụ thể (きのう = hôm qua) → dùng 〜ました. Kể vốn trải nghiệm trong đời → dùng 〜たことがあります!',
          why: 'Mẫu V-たことがあります tổng kết trải nghiệm tính đến hiện tại ("đã từng có lần..."), nên không đi kèm mốc thời gian quá khứ xác định như きのう hay 先週.',
        };
      }
      return { ...block, heading };
    }

    case 'story': {
      // In JA-only mode, `story-offer` in `phong-van` focuses entirely on English "used to / be used to / turn down"
      if (hasJa && !hasEn && block.story.id === 'story-offer') {
        return null;
      }
      const scopedQuestions = block.story.questions
        .map((q) => scopeStoryQuestion(q, hasEn, hasJa))
        .filter((q): q is StoryQuestion => q !== null);
      return {
        ...block,
        heading,
        story: {
          ...block.story,
          questions: scopedQuestions.length > 0 ? scopedQuestions : block.story.questions.slice(0, 1),
        },
      };
    }

    default:
      return { ...block, heading };
  }
}

function adaptQuizQuestion(
  q: QuizQuestion,
  lessonId: string,
  activeSet: ReadonlySet<StudyLanguageId>
): QuizQuestion | null {
  if (q.lang && !activeSet.has(q.lang)) {
    return null;
  }

  const hasEn = activeSet.has('en');
  const hasJa = activeSet.has('ja');

  /* ---- English active, Japanese inactive ---- */
  if (hasEn && !hasJa) {
    if (JA_ONLY_QUIZ_IDS.has(q.id)) return null;

    if (q.id === 'rq-1') {
      return { ...q, prompt: 'Câu nói "Tonight is on me" có nghĩa là gì?' };
    }
    if (q.id === 'kq-1') {
      return {
        ...q,
        prompt: 'Khi người mua ở quầy thu ngân nói "No bag, I am fine", ý của họ là gì?',
      };
    }
    if (q.id === 'kq-2') {
      return {
        ...q,
        prompt: 'Từ "Actually" ở đầu câu thứ 2 mang nghĩa chuẩn nhất là gì?',
      };
    }
  }

  /* ---- Japanese active, English inactive ---- */
  if (hasJa && !hasEn) {
    // 1. Rewrite English-quoted BILINGUAL_SENTENCES prompts (`"${s.en}" nghĩa tự nhiên là gì?`) to Japanese!
    const quotedMatch = q.prompt.match(/^"(.+)" nghĩa tự nhiên là gì\?$/);
    if (quotedMatch) {
      const matchedSentence = SENTENCE_BY_EN.get(quotedMatch[1].trim());
      if (matchedSentence) {
        let jpPromptText = matchedSentence.jp;
        if (matchedSentence.id === 'intro-2') {
          jpPromptText = '私は日本語をゼロから勉強しています。';
        }
        return {
          ...q,
          prompt: `"${jpPromptText}" nghĩa tự nhiên là gì?`,
          options: q.options.map((opt) =>
            opt.replace('tiếng Anh và tiếng Nhật', 'tiếng Nhật')
          ),
        };
      }
    }

    // 2. Replace or adapt bilingual/English-paired questions in N5 & story lessons
    if (q.id === 'rq-1') {
      return { ...q, prompt: 'Câu nói "今夜は僕がおごるよ" có nghĩa là gì?' };
    }
    if (q.id === 'kq-1') {
      return {
        ...q,
        prompt: 'Khi người mua ở quầy thu ngân nói "袋は大丈夫です", ý của họ là gì?',
      };
    }
    if (q.id === 'kq-2') {
      return {
        ...q,
        prompt: 'Từ "実は (じつは)" trong câu thứ 2 mang nghĩa chuẩn nhất là gì?',
      };
    }
    if (q.id === 'kq-3') {
      return {
        ...q,
        prompt: 'Câu nhân viên nói "お会計は680円になります" nên hiểu thế nào cho tự nhiên?',
      };
    }
    if (q.id === 'cdtt-q3') {
      return {
        id: 'cdtt-q3',
        lang: 'ja',
        prompt: 'Muốn nói "Ở gần nhà ga có một ngân hàng", câu tiếng Nhật nào đúng?',
        options: [
          '駅の近くに銀行がいます。',
          '駅の近くに銀行があります。',
          '駅の近くで銀行をあります。',
        ],
        correctIndex: 1,
        explanation: 'Ngân hàng (銀行) là tòa nhà đứng yên nên dùng あります, vị trí tồn tại đi với trợ từ に.',
      };
    }
    if (q.id === 'ttss-q3') {
      return {
        id: 'ttss-q3',
        lang: 'ja',
        prompt: 'Câu 「電車はバスより速いです」 có nghĩa chính xác là gì?',
        options: [
          'Xe buýt nhanh hơn tàu điện.',
          'Tàu điện nhanh hơn xe buýt.',
          'Tàu điện và xe buýt nhanh bằng nhau.',
        ],
        correctIndex: 1,
        explanation: 'バスより = "so với xe buýt", 電車は...速いです = "tàu điện thì nhanh hơn".',
      };
    }
    if (q.id === 'stmm-q3') {
      return {
        id: 'stmm-q3',
        lang: 'ja',
        prompt: 'Khi mời trà một vị khách đến công ty, câu tiếng Nhật nào lịch sự và tự nhiên nhất?',
        options: [
          'お茶を飲みたいですか。',
          'お茶はいかがですか。',
          'お茶がほしいですか。',
        ],
        correctIndex: 1,
        explanation: 'Với khách hàng hoặc cấp trên, không hỏi thẳng bằng 〜たいですか / ほしいですか mà dùng lời mời lịch sự 「〜はいかがですか」.',
      };
    }
    if (q.id === 'tnbb-q3') {
      return {
        id: 'tnbb-q3',
        lang: 'ja',
        prompt: 'Muốn nói biển cấm "Trong bệnh viện không được phép hút thuốc", câu nào đúng?',
        options: [
          '病院でたばこを吸わなくてもいいです。',
          '病院でたばこを吸ってはいけません。',
          '病院でたばこを吸わなければなりません。',
        ],
        correctIndex: 1,
        explanation: 'Cấm đoán bắt buộc dùng Thể Te + はいけません. Nếu dùng 吸わなくてもいいです sẽ biến thành "không cần hút cũng được"!',
      };
    }
    if (q.id === 'trtt-q3') {
      return {
        id: 'trtt-q3',
        lang: 'ja',
        prompt: 'Vì có mốc quá khứ xác định 「きのうの夜」(tối hôm qua), câu tiếng Nhật nào ĐÚNG ngữ pháp?',
        options: [
          'きのうの夜、あの映画を見たことがあります。',
          'きのうの夜、あの映画を見ました。',
          'きのうの夜、あの映画を見ています。',
        ],
        correctIndex: 1,
        explanation: 'Khi có mốc quá khứ cụ thể (きのうの夜), phải dùng quá khứ đơn 〜ました, không ghép vào mẫu trải nghiệm 〜たことがあります.',
      };
    }
    if (q.id === 'ttmd-q3') {
      return {
        id: 'ttmd-q3',
        lang: 'ja',
        prompt: 'Câu nào chia ĐÚNG mẫu nhượng bộ 「〜ても」 cho tính từ đuôi -i 「忙しい」(Mặc dù bận nhưng anh ấy vẫn học mỗi ngày)?',
        options: [
          '忙しくても、彼は毎日勉強します。',
          '忙しいでも、彼は毎日勉強します。',
          '忙しかったら、彼は毎日勉強します。',
        ],
        correctIndex: 0,
        explanation: 'Tính từ đuôi -i (忙しい) khi ghép với 〜ても phải đổi chữ い thành くても → 忙しくても.',
      };
    }
    if (q.id === 'pack3-q1' && lessonId === 'bo-sung-tin-nhan-cong-viec') {
      return {
        id: 'pack3-q1',
        lang: 'ja',
        prompt: 'Trong tin nhắn công sở Nhật, cụm 「体調不良のため」(たいちょうふりょうのため) dùng để báo điều gì?',
        options: [
          'Do sức khỏe không được tốt (xin phép nghỉ ốm lịch sự)',
          'Do tàu điện bị trễ giờ',
          'Do có cuộc họp khẩn cấp với khách hàng',
        ],
        correctIndex: 0,
        explanation: '体調不良 (Thể điều bất lương) là cách diễn đạt trang trọng, chuẩn mực ở công ty Nhật khi xin nghỉ vì mệt/ốm.',
      };
    }

    if (EN_ONLY_QUIZ_IDS.has(q.id)) return null;
  }

  return q;
}

function supplementalScopedQuestions(
  lessonId: string,
  hasEn: boolean,
  hasJa: boolean
): QuizQuestion[] {
  if (hasEn && !hasJa && lessonId === 'phong-van') {
    return [
      {
        id: 'iv-en-q2',
        lang: 'en',
        prompt: 'Câu kết buổi phỏng vấn "I look forward to working with you." mang ý nghĩa gì?',
        options: [
          'Tôi rất mong được làm việc cùng anh/chị.',
          'Tôi đang tìm kiếm công việc của anh/chị.',
          'Tôi sẽ xem xét lại công việc này sau.',
        ],
        correctIndex: 0,
        explanation: '"look forward to + V-ing" là cấu trúc trang trọng thể hiện sự mong đợi tích cực ("rất mong được...").',
      },
      {
        id: 'iv-en-q3',
        lang: 'en',
        prompt: 'Phân biệt "She used to work late" và "She is used to working early": câu nào nói về việc HIỆN NAY đã quen?',
        options: [
          'She used to work late (trước kia từng làm muộn, giờ hết rồi)',
          'She is used to working early (có to be + used to + V-ing = hiện đã quen với việc dậy làm sớm)',
          'Cả hai câu đều chỉ thói quen hiện tại',
        ],
        correctIndex: 1,
        explanation: '"be used to + V-ing / N" nghĩa là đã quen với điều gì ở hiện tại; còn "used to + V" là thói quen trong quá khứ nay đã chấm dứt.',
      },
    ];
  }

  if (hasJa && !hasEn && lessonId === 'hoi-duong') {
    return [
      {
        id: 'tq-ja-2',
        lang: 'ja',
        prompt: 'Trong câu chuyện đi tàu, cụm 「ギリギリ間に合いました」(girigiri ma ni aimashita) có nghĩa là gì?',
        options: [
          'Đã bị trễ tàu mất một tiếng',
          'Vừa kịp giờ sát nút (suýt soát mà vẫn kịp)',
          'Lên nhầm chuyến tàu ngược chiều',
        ],
        correctIndex: 1,
        explanation: '間に合います nghĩa là "kịp giờ", thêm từ tượng thái ギリギリ (sát nút) nhấn mạnh việc suýt trễ nhưng vẫn kịp.',
      },
    ];
  }

  if (hasJa && !hasEn && lessonId === 'phong-van') {
    return [
      {
        id: 'iv-ja-q3',
        lang: 'ja',
        prompt: 'Khi nhà tuyển dụng hỏi lý do bằng 「どうして日本で働きたいですか」, câu trả lời thường chốt cuối bằng mẫu nào?',
        options: [
          '〜たいからです。(Vì tôi muốn...)',
          '〜てもいいです。(Làm cũng được)',
          '〜ないでください。(Xin đừng...)',
        ],
        correctIndex: 0,
        explanation: 'Khi trả lời câu hỏi どうして (Tại sao), tiếng Nhật đặt mệnh đề thể thông thường + からです ("Vì là...") ở cuối câu.',
      },
    ];
  }

  return [];
}

/**
 * Pure block & quiz scrubber so Single-Language (or non-EN / non-JA Multi-Language) learners
 * experience zero cross-language clutter or unanswerable foreign quiz questions.
 */
export function scopeLessonContent(
  lesson: Lesson,
  activeLanguages: readonly StudyLanguageId[],
  mode: StudyFocusMode
): Lesson {
  const effective = normalizeEffectiveLanguages(activeLanguages, mode);
  const activeSet = new Set<StudyLanguageId>(effective);
  const hasEn = activeSet.has('en');
  const hasJa = activeSet.has('ja');

  const targets = getLessonTargetLanguages(lesson);
  const activeTargets = targets.filter((t) => activeSet.has(t));
  const resolvedLanguages = activeTargets.length > 0 ? activeTargets : targets;

  // Fast path: when both EN and JA are active and this is an EN/JA lesson, keep full bilingual blocks intact
  if (hasEn && hasJa && resolvedLanguages.every((l) => l === 'en' || l === 'ja')) {
    return {
      ...lesson,
      languages: resolvedLanguages,
    };
  }

  const scopedBlocks = lesson.blocks
    .map((b) => scopeBlock(b, lesson.id, activeSet))
    .filter((b): b is Block => b !== null);

  const scopedQuiz = [
    ...lesson.quiz
      .map((q) => adaptQuizQuestion(q, lesson.id, activeSet))
      .filter((q): q is QuizQuestion => q !== null),
    ...supplementalScopedQuestions(lesson.id, hasEn, hasJa),
  ];

  let summary = lesson.summary;
  if (hasEn && !hasJa) {
    summary = summary
      .replace(/trong cả hai thứ tiếng/gi, 'trong tiếng Anh giao tiếp')
      .replace(/ở mỗi thứ tiếng/gi, 'bằng tiếng Anh tự nhiên')
      .replace(/,\s*và vì sao 大丈夫です nghĩa là "không cần"/gi, ' và cách từ chối lấy túi lịch sự ở quầy thu ngân')
      .replace(/,\s*đọc các mục trên sơ yếu lý lịch Nhật/gi, ' và cách trả lời tự tin bằng tiếng Anh');
  } else if (hasJa && !hasEn) {
    summary = summary
      .replace(/trong cả hai thứ tiếng/gi, 'trong tiếng Nhật tự nhiên')
      .replace(/ở mỗi thứ tiếng/gi, 'bằng tiếng Nhật lịch sự')
      .replace(/song ngữ/gi, 'chuẩn N5');
  }

  const goals = lesson.goals
    .map((g) => {
      if (hasEn && !hasJa) {
        return g
          .replace(/bằng tiếng Nhật và tiếng Anh/gi, 'bằng tiếng Anh trang trọng')
          .replace(/ở mỗi thứ tiếng/gi, 'bằng tiếng Anh');
      }
      if (hasJa && !hasEn) {
        return g
          .replace(/bằng tiếng Nhật và tiếng Anh/gi, 'bằng tiếng Nhật trang trọng')
          .replace(/ở mỗi thứ tiếng/gi, 'bằng tiếng Nhật');
      }
      return g;
    })
    .filter((g) => {
      if (hasJa && !hasEn && /tiếng Anh\s*\(/i.test(g) && !/tiếng Nhật/i.test(g)) {
        return false;
      }
      if (hasEn && !hasJa && /tiếng Nhật/i.test(g) && !/tiếng Anh/i.test(g)) {
        return false;
      }
      return true;
    });

  return {
    ...lesson,
    track: scopeTrack(lesson.track, activeSet),
    level: scopeLevels(lesson.level, activeSet),
    languages: resolvedLanguages,
    summary,
    goals: goals.length > 0 ? goals : lesson.goals,
    blocks: scopedBlocks,
    quiz: scopedQuiz.length > 0 ? scopedQuiz : lesson.quiz.slice(0, 1),
  };
}

/**
 * Filters, scopes, and re-indexes the full lesson catalog according to the learner's
 * chosen `activeLanguages` and `studyMode`, dynamically rebuilding each stage's `kiem-tra-X`
 * checkpoint from ONLY the active scoped lessons in that stage (and omitting checkpoints
 * for stages with 0 active lessons).
 */
export function scopeCurriculum(
  allLessons: Lesson[],
  activeLanguages: readonly StudyLanguageId[],
  mode: StudyFocusMode
): Lesson[] {
  const effective = normalizeEffectiveLanguages(activeLanguages, mode);
  const activeSet = new Set<StudyLanguageId>(effective);

  const regularLessons = allLessons.filter((l) => !l.checkpoint);
  const eligibleRegular = regularLessons.filter((lesson) => {
    const targets = getLessonTargetLanguages(lesson);
    return targets.some((lang) => activeSet.has(lang));
  });

  const ordered: Lesson[] = [];

  for (const stage of STAGES) {
    const inStage = eligibleRegular
      .filter((l) => l.stage === stage.id)
      .map((l) => scopeLessonContent(l, effective, mode));

    if (inStage.length === 0) {
      continue;
    }

    ordered.push(...inStage);

    // Pull 1 flagship question per lesson (or up to 3 if the stage only has 1 starter lesson)
    const takePerLesson = inStage.length === 1 ? 3 : inStage.length === 2 ? 2 : 1;
    const checkpointQuiz = inStage
      .flatMap((d) => d.quiz.slice(0, takePerLesson))
      .map((q) => ({ ...q, id: `kt-${stage.id}-${q.id}` }));

    const checkpointTrack: Track =
      effective.length === 1
        ? effective[0] === 'ja'
          ? 'jp'
          : effective[0]
        : 'both';

    ordered.push({
      id: `kiem-tra-${stage.number}`,
      number: 0,
      stage: stage.id,
      track: checkpointTrack,
      languages: [...effective],
      level: [],
      title: `Kiểm tra chặng ${stage.number}`,
      summary: `${checkpointQuiz.length} câu hỏi tổng hợp từ các bài đang học trong chặng "${stage.title}".`,
      minutes: Math.max(6, Math.round(checkpointQuiz.length * 1.5)),
      goals: ['Kiểm tra nhanh những điểm đã chắc và chỗ cần ôn lại trước khi qua chặng kế tiếp.'],
      blocks: [],
      quiz: checkpointQuiz,
      checkpoint: true,
    });
  }

  return ordered.map((lesson, idx) => ({
    ...lesson,
    number: idx + 1,
    displayNumber: idx + 1,
  }));
}
