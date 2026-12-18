import { getPreferences } from '../app/preferences';
import {
  EN_NUANCE_ENTRIES,
  EXACT_CURATED_SENTENCES,
  JP_NUANCE_ENTRIES,
  OFFLINE_EN_WORDS,
  OFFLINE_JP_CHUNKS,
  SAMPLE_TRANSLATION_PHRASES,
  type CuratedSentenceEntry,
  type EnNuanceEntry,
  type JpNuanceEntry,
  type SampleTranslationPhrase,
} from '../data/nuanceLexicon';
import type {
  LangCode,
  RubySegment,
  StudyLanguageId,
  TranslationDictionaryGroup,
  TranslationResult,
  TranslationToken,
  TranslationTrap,
} from '../types/learning';

export { SAMPLE_TRANSLATION_PHRASES };
export type { SampleTranslationPhrase };

export interface RichTranslationResult extends TranslationResult {
  sourceReading?: string;
  sourceFurigana?: RubySegment[];
}

export interface TranslationHistoryItem {
  id: string;
  timestamp: number;
  result: RichTranslationResult;
}

interface ProxyTranslateResponse {
  translated: string;
  detectedLang: string;
  sourceReading: string;
  targetReading: string;
  dictionary: TranslationDictionaryGroup[];
  engine: string;
}

const HISTORY_STORAGE_KEY = 'kotobridge.translate.history.v1';
const MAX_HISTORY_ITEMS = 12;

const KO_HANGUL_REGEX = /[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/;
const JP_KANA_REGEX = /[\u3040-\u309F\u30A0-\u30FF\uFF66-\uFF9F]/;
const CJK_HANZI_REGEX = /[\u4E00-\u9FFF\u3400-\u4DBF]/;

/** Diacritics & letters that exist ONLY in Vietnamese (never in French or German). */
const VI_UNIQUE_DIACRITIC_REGEX =
  /[ăđơưáảãạắằẳẵặấầẩẫậẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúủũụứừửữựýỳỷỹỵ]/i;
const VI_SHARED_DIACRITIC_REGEX = /[âêôàèéù]/i;
const VI_ASCII_PHRASE_REGEX =
  /\b(xin chao|cam on|khong sao|tieng viet|tieng nhat|tieng anh|tieng trung|tieng han|tieng duc|tieng phap|toi muon|ban co the|xin loi)\b/i;

const DE_CHAR_REGEX = /[äöüßÄÖÜ]/;
const DE_WORD_REGEX =
  /\b(ich|nicht|kein|keine|keinen|und|ist|sind|ein|eine|einen|wir|sie|mit|auf|für|danke|guten|bitte|heiße|spreche|komme|heute|morgen|bekomme|bekommen)\b/i;

const FR_CHAR_REGEX = /[çœæÇŒÆ]/;
const FR_WORD_REGEX =
  /\b(je|suis|est|sont|les|des|une|dans|pour|avec|pas|merci|bonjour|bonsoir|très|vous|nous|mais|où|voudrais|actuellement|librairie)\b|(?:^|\s)(?:c'est|j'ai|n'est|s'il|qu'il|l'addition)\b/i;

export function detectLanguage(text: string): LangCode {
  const trimmed = text.trim();
  if (!trimmed) return 'en';
  if (KO_HANGUL_REGEX.test(trimmed)) return 'ko';
  if (JP_KANA_REGEX.test(trimmed)) return 'ja';
  if (CJK_HANZI_REGEX.test(trimmed)) return 'zh';
  if (VI_UNIQUE_DIACRITIC_REGEX.test(trimmed)) return 'vi';
  if (VI_ASCII_PHRASE_REGEX.test(trimmed)) return 'vi';
  if (DE_CHAR_REGEX.test(trimmed) || DE_WORD_REGEX.test(trimmed)) return 'de';
  if (FR_CHAR_REGEX.test(trimmed) || FR_WORD_REGEX.test(trimmed)) return 'fr';
  if (VI_SHARED_DIACRITIC_REGEX.test(trimmed)) return 'vi';
  return 'en';
}

function toProxyLangCode(lang: LangCode): string {
  if (lang === 'zh') return 'zh-CN';
  return lang;
}

function normalizeLookupKey(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[.!?。！？…]+$/g, '')
    .replace(/\s+/g, ' ');
}

function findCuratedSentence(text: string): CuratedSentenceEntry | null {
  const key = normalizeLookupKey(text);
  if (EXACT_CURATED_SENTENCES[key]) {
    return EXACT_CURATED_SENTENCES[key];
  }
  const exactRaw = text.trim().replace(/[.!?。！？…]+$/g, '');
  if (EXACT_CURATED_SENTENCES[exactRaw]) {
    return EXACT_CURATED_SENTENCES[exactRaw];
  }
  return null;
}

function matchEnglishNuances(text: string): EnNuanceEntry[] {
  const matched: EnNuanceEntry[] = [];
  for (const entry of EN_NUANCE_ENTRIES) {
    if (entry.patterns.some((re) => re.test(text))) {
      matched.push(entry);
    }
  }
  return matched;
}

function matchJapaneseNuances(text: string): JpNuanceEntry[] {
  const matched: JpNuanceEntry[] = [];
  for (const entry of JP_NUANCE_ENTRIES) {
    if (entry.patterns.some((re) => re.test(text))) {
      matched.push(entry);
    }
  }
  return matched;
}

const IRREGULAR_PARTICIPLES =
  'written|spoken|made|taken|done|seen|given|told|sent|built|broken|chosen|known|paid|sold|bought|caught|taught|left|kept|held|found|heard|felt|driven|eaten|drunk|begun|shown|drawn|grown|thrown|worn|forgotten|forgiven|understood|stole|stolen|won|lost|met|read|put|cut|set|run|come|gone|been';

const NON_PASSIVE_PARTICIPLE_ADJS = new Set([
  'used',
  'tired',
  'interested',
  'excited',
  'worried',
  'bored',
  'married',
  'confused',
  'surprised',
  'scared',
  'pleased',
  'satisfied',
  'disappointed',
  'relaxed',
  'crowded',
  'located',
]);

function analyzeEnglishGrammar(text: string, matchedEntries: EnNuanceEntry[]): string[] {
  const notes: string[] = [];

  if (/\b(should|could|would|must|might|may)(?:n't|\s+not)?\s+have\s+[a-z]+\b|\b(should|could|would|must)'ve\b/i.test(text)) {
    notes.push(
      'Cấu trúc Modal Perfect (should/could/must + have + V3): nói về giả định, suy đoán hoặc sự tiếc nuối trong QUÁ KHỨ, không phải hiện tại.'
    );
  }

  const passiveMatch = text.match(
    new RegExp(`\\b(?:am|is|are|was|were|been|be)\\s+(?:not\\s+)?([a-z]{3,}ed|${IRREGULAR_PARTICIPLES})\\b`, 'i')
  );
  if (passiveMatch) {
    const participle = passiveMatch[1].toLowerCase();
    if (!NON_PASSIVE_PARTICIPLE_ADJS.has(participle)) {
      notes.push(
        `Phát hiện thể Bị động (be + "${passiveMatch[1]}"): chủ ngữ là đối tượng ĐƯỢC / BỊ tác động, không phải người thực hiện hành động.`
      );
    }
  }

  if (
    /\b(have|has|haven't|hasn't|'ve|'s)\s+(?:already\s+|just\s+|never\s+|ever\s+|not\s+)?([a-z]{3,}ed|been|done|gone|seen|taken|made|told|given|written|spoken|known|heard|found|had)\b/i.test(
      text
    ) &&
    !/\b(should|could|would|must|might)\s+have\b/i.test(text)
  ) {
    notes.push(
      'Thì Hiện tại hoàn thành (have/has + V3): nhấn mạnh kết quả kéo dài tới hiện tại hoặc trải nghiệm đã từng có.'
    );
  }

  if (
    /\b(am|is|are|was|were|'m|'re|'s)\s+(?:not\s+)?[a-z]{3,}ing\b/i.test(text) &&
    !/\bused\s+to\b/i.test(text)
  ) {
    notes.push(
      'Thì Tiếp diễn (be + V-ing): diễn tả hành động đang diễn ra tại thời điểm nói hoặc kế hoạch gần.'
    );
  }

  if (/\b(will|won't|'ll)\s+[a-z]+\b|\b(am|is|are|'m|'re|'s)\s+going\s+to\s+[a-z]+\b/i.test(text)) {
    notes.push(
      'Diễn đạt Tương lai (will / be going to): "will" thường là quyết định tức thì hoặc lời hứa; "going to" là dự định đã tính trước.'
    );
  }

  if (/\b(don't|doesn't|didn't|won't|can't|cannot|couldn't|shouldn't|wouldn't|isn't|aren't|wasn't|weren't|not|never|hardly|rarely|seldom)\b/i.test(text)) {
    notes.push(
      'Câu có yếu tố Phủ định: chú ý trợ động từ phủ định (don\'t/didn\'t/can\'t) hoặc trạng từ phủ định ẩn (hardly/never) đảo nghĩa cả câu.'
    );
  }

  if (/\?\s*$/.test(text) || /^(do|does|did|can|could|would|should|is|are|was|were|have|has|what|where|when|why|who|how)\b/i.test(text.trim())) {
    notes.push(
      'Cấu trúc Câu hỏi tiếng Anh: đảo trợ động từ (do/does/did/can/could/be) lên trước chủ ngữ.'
    );
  }

  const modals = text.match(/\b(can't|couldn't|shouldn't|wouldn't|can|could|should|must|might|may|would)(?!'[a-z])\b/gi);
  if (modals && modals.length > 0 && !notes.some((n) => n.includes('Modal Perfect'))) {
    const uniqueModals = [...new Set(modals.map((m) => m.toLowerCase()))];
    notes.push(
      `Động từ khuyết thiếu (${uniqueModals.join(', ')}): luôn đi trực tiếp với động từ nguyên mẫu không "to" phía sau.`
    );
  }

  const phrasals = matchedEntries.filter((e) => e.category === 'phrasal');
  if (phrasals.length > 0) {
    notes.push(
      `Có Cụm động từ (${phrasals.map((p) => p.key).join(', ')}): cần học và dịch nguyên cụm thay vì ghép nghĩa từng từ rời.`
    );
  }

  return notes.slice(0, 4);
}

function analyzeJapaneseStructure(text: string): string[] {
  const notes: string[] = [];

  const particleDescriptions: Array<{ char: string; test: RegExp; desc: string }> = [
    { char: 'は', test: /[\u3040-\u30ff\u4e00-\u9fff]は/, desc: 'は (wa): chủ đề' },
    { char: 'が', test: /[\u3040-\u30ff\u4e00-\u9fff]が/, desc: 'が (ga): chủ ngữ nhấn mạnh' },
    { char: 'を', test: /を/, desc: 'を (o): tân ngữ trực tiếp' },
    { char: 'に', test: /[\u3040-\u30ff\u4e00-\u9fff]に/, desc: 'に (ni): điểm đến / mốc giờ / tồn tại' },
    { char: 'で', test: /[\u3040-\u30ff\u4e00-\u9fff]で(?!す|した|しょう|き)/, desc: 'で (de): nơi hành động / phương tiện' },
    { char: 'へ', test: /[\u3040-\u30ff\u4e00-\u9fff]へ/, desc: 'へ (e): phương hướng' },
    { char: 'の', test: /[\u3040-\u30ff\u4e00-\u9fff]の[\u3040-\u30ff\u4e00-\u9fff]/, desc: 'の (no): sở hữu ngược (A の B = B của A)' },
    { char: 'も', test: /[\u3040-\u30ff\u4e00-\u9fff](?<!て|で)も/, desc: 'も (mo): cũng' },
    { char: 'と', test: /[\u3040-\u30ff\u4e00-\u9fff]と/, desc: 'と (to): và / cùng với' },
    { char: 'か', test: /か(?:？|\?|\s*$)/, desc: 'か (ka): câu hỏi' },
  ];

  const foundParticles = particleDescriptions
    .filter((p) => p.test.test(text))
    .map((p) => p.desc);

  if (foundParticles.length > 0) {
    notes.push(`Trợ từ xuất hiện: ${foundParticles.join(' · ')}.`);
  }

  if (/ませんでした/.test(text)) {
    notes.push('Đuôi 〜ませんでした: thể lịch sự, quá khứ phủ định ("đã không làm...").');
  } else if (/ました/.test(text)) {
    notes.push('Đuôi 〜ました: động từ thể lịch sự ở thì quá khứ ("đã làm...").');
  } else if (/ませんか/.test(text)) {
    notes.push('Đuôi 〜ませんか: thường là lời rủ rê lịch sự ("Bạn cùng làm ... nhé?"), không chỉ là hỏi phủ định.');
  } else if (/ません/.test(text)) {
    notes.push('Đuôi 〜ません: thể lịch sự phủ định hiện tại/tương lai ("không làm...").');
  } else if (/ます/.test(text)) {
    notes.push('Đuôi 〜ます: động từ thể lịch sự (Desu/Masu) dùng chuẩn trong giao tiếp hằng ngày.');
  } else if (/です/.test(text)) {
    notes.push('Đuôi 〜です: khẳng định lịch sự cho danh từ hoặc tính từ.');
  }

  if (/たい(?:です|ですか)?/.test(text)) {
    notes.push('Mẫu 〜たい: diễn đạt mong muốn của bản thân ("tôi muốn làm...").');
  }

  if (foundParticles.length > 0 && /(ます|ません|ました|たい|ください|いただけます)/.test(text)) {
    notes.push(
      'Mẹo đọc trật tự SOV: Tiếng Nhật đặt động từ ở cuối câu — hãy nhìn đuôi động từ trước rồi ghép ngược lên tân ngữ trước trợ từ.'
    );
  }

  return notes.slice(0, 4);
}

function analyzeVietnameseHints(text: string): { grammarNotes: string[]; traps: TranslationTrap[] } {
  const lower = text.toLowerCase();
  const grammarNotes: string[] = [];
  const traps: TranslationTrap[] = [];

  if (/\bđã quen\b|\bquen với\b/.test(lower)) {
    traps.push({
      title: 'Dịch "đã quen với" sang Anh & Nhật',
      wrongIdea: 'Dùng "I used to..." (sai — nghĩa là trước đây từng, giờ bỏ rồi)',
      rightMeaning: 'Tiếng Anh dùng "be used to + V-ing/N"; tiếng Nhật dùng "〜に慣れています"',
      explanation: 'Luôn kiểm tra có động từ "be" (am/is/are) trước "used to" khi diễn đạt sự quen thuộc.',
    });
  } else if (/\bđã từng\b|\btrước đây từng\b/.test(lower)) {
    grammarNotes.push(
      'Diễn tả thói quen quá khứ đã bỏ: Tiếng Anh dùng "used to + V nguyên mẫu"; tiếng Nhật dùng "以前は〜していました".'
    );
  }

  if (/\bsắp\b|\bchuẩn bị\b/.test(lower)) {
    grammarNotes.push(
      'Hành động sắp xảy ra ngay: Tiếng Anh dùng "be about to + V" (tự nhiên hơn "will"); tiếng Nhật dùng "ちょうど〜するところです".'
    );
  }

  if (/\bxin lỗi\b/.test(lower)) {
    grammarNotes.push(
      'Tiếng Anh phân biệt "Excuse me" (mở lời hỏi/nhờ vả) và "Sorry" (khi đã gây lỗi); còn tiếng Nhật dùng chung "すみません" rất tiện.'
    );
  }

  if (/\bcó thể\b.+\bkhông\b/.test(lower)) {
    grammarNotes.push(
      'Câu nhờ vả lịch sự: "Could you...?" mềm mại hơn "Can you...?"; trong tiếng Nhật dùng "〜ていただけますか？" hoặc "〜てください".'
    );
  }

  if (/\bhầu như không\b/.test(lower)) {
    grammarNotes.push(
      'Dịch "hầu như không": Tiếng Anh dùng "hardly" (không thêm not); tiếng Nhật dùng "ほとんど〜ません".'
    );
  }

  return { grammarNotes, traps };
}

function analyzePolyglotStructureAndTraps(
  text: string,
  lang: StudyLanguageId
): { grammarNotes: string[]; traps: TranslationTrap[]; tokens: TranslationToken[] } {
  const grammarNotes: string[] = [];
  const traps: TranslationTrap[] = [];
  const tokens: TranslationToken[] = [];

  if (lang === 'zh') {
    if (/没有|没/.test(text)) {
      grammarNotes.push(
        'Phủ định tiếng Trung với 没 / 没有: dùng cho động từ sở hữu 有 ("không có") hoặc hành động đã không xảy ra trong quá khứ (tuyệt đối không dùng *不有).'
      );
    } else if (/不/.test(text)) {
      grammarNotes.push(
        'Phủ định với 不 (bù): dùng cho hiện tại, tương lai, thói quen và tính từ. Chú ý biến điệu thành "bú" khi đứng trước thanh 4 (như 不是 bú shì).'
      );
    }
    if (/吗[？?\s]*$/.test(text)) {
      grammarNotes.push('Trợ từ nghi vấn 吗 (ma) đặt cuối câu trần thuật để tạo câu hỏi Có/Không mà không cần đảo ngữ.');
    }
    if (/走/.test(text) && !/奔走/.test(text)) {
      traps.push({
        title: 'Bẫy Hán-Việt giả hiệu: 走 (Tẩu)',
        wrongIdea: 'Dịch theo âm Hán-Việt "tẩu" là chạy trốn / chạy bộ',
        rightMeaning: 'Trong tiếng Trung hiện đại, 走 (zǒu) là "đi bộ" hoặc "rời đi" (chạy là 跑 pǎo)',
        explanation: 'Ví dụ: "我们走吧" = Chúng mình đi thôi!',
      });
    }
    if (/爱人/.test(text)) {
      traps.push({
        title: 'Bẫy Hán-Việt: 爱人 (Ái nhân)',
        wrongIdea: 'Hiểu nhầm là nhân tình lén lút',
        rightMeaning: 'Vợ hoặc chồng hợp pháp (cách gọi lịch sự ở Trung Quốc đại lục)',
        explanation: 'Đây là danh từ trang nhã dùng để giới thiệu người bạn đời chính thức.',
      });
    }
    if (/小心/.test(text)) {
      traps.push({
        title: 'Bẫy Hán-Việt: 小心 (Tiểu tâm)',
        wrongIdea: 'Lòng dạ nhỏ nhen, hẹp hòi',
        rightMeaning: 'Cẩn thận, coi chừng!',
        explanation: 'Thường gặp trên biển báo như 小心地滑 (Cẩn thận sàn trơn).',
      });
    }
    if (/意思/.test(text)) {
      grammarNotes.push('Từ đa nghĩa 意思 (yìsi): 有意思 = thú vị; 不好意思 = ngại quá / xin lỗi làm phiền một chút.');
    }
  } else if (lang === 'ko') {
    const foundParticles: string[] = [];
    if (/[은는]/.test(text)) foundParticles.push('은/는 (tiểu từ chủ đề)');
    if (/[이가]/.test(text)) foundParticles.push('이/가 (tiểu từ chủ ngữ)');
    if (/[을를]/.test(text)) foundParticles.push('을/를 (tiểu từ tân ngữ)');
    if (/에서/.test(text)) foundParticles.push('에서 (nơi diễn ra hành động)');
    if (foundParticles.length > 0) {
      grammarNotes.push(`Khung câu S–O–V Tiếng Hàn (Động từ đứng cuối): phát hiện ${foundParticles.join(' · ')}.`);
    }
    if (/(습니다|습니까)[.?!\s]*$/.test(text)) {
      grammarNotes.push('Đuôi kính ngữ trang trọng -습니다/-습니까 (chú ý biến âm mũi ㅂ + ㄴ đọc thành [ㅁ+ㄴ], ví dụ 감사합니다 đọc gamsahamnida).');
    } else if (/요[.?!\s]*$/.test(text)) {
      grammarNotes.push('Đuôi lịch sự chuẩn giao tiếp hằng ngày -아요/-어요/해요.');
    }
    if (/안녕히\s*계세요/.test(text) || /안녕히\s*가세요/.test(text)) {
      traps.push({
        title: 'Phân biệt chào tạm biệt Hàn Quốc: 계세요 vs 가세요',
        wrongIdea: 'Dùng lẫn lộn một câu chào cho mọi trường hợp ra về',
        rightMeaning: '안녕히 계세요 nói với người Ở LẠI; 안녕히 가세요 nói với người RỜI ĐI',
        explanation: '계시다 = ở lại (kính ngữ); 가다 = đi.',
      });
    }
  } else if (lang === 'de') {
    grammarNotes.push(
      'Quy tắc cốt lõi Tiếng Đức: Động từ đã chia luôn khóa ở vị trí số 2 (Luật V2) trong mệnh đề chính, và mọi Danh từ luôn viết hoa chữ cái đầu.'
    );
    if (/\bbekomm(e|st|t|en)\b/i.test(text)) {
      traps.push({
        title: 'Bẫy từ đồng dạng Anh – Đức: bekommen ≠ become!',
        wrongIdea: 'Dịch "bekommen" là trở thành (become)',
        rightMeaning: 'Nhận được, gọi dùng món (tương đương to receive / to get; "trở thành" là werden)',
        explanation: 'Ví dụ: "Ich bekomme ein Paket" = Tôi nhận được một kiện hàng.',
      });
    }
    if (/\bGift\b/.test(text)) {
      traps.push({
        title: 'Bẫy nguy hiểm Anh – Đức: das Gift ≠ món quà!',
        wrongIdea: 'Tưởng "Gift" là quà tặng giống tiếng Anh',
        rightMeaning: 'Chất độc / thuốc độc! (Món quà trong tiếng Đức là das Geschenk)',
        explanation: 'Tuyệt đối không dùng chữ Gift khi tặng quà bằng tiếng Đức.',
      });
    }
  } else if (lang === 'fr') {
    if (/\b(ne|n['’])\s*\w+\s+pas\b/i.test(text)) {
      grammarNotes.push('Cấu trúc phủ định kẹp đôi "ne (n’) + Động từ đã chia + pas" trong tiếng Pháp.');
    }
    if (/\bj['’]ai\s+(\w+\s+ans|faim|soif|froid|chaud|peur)\b/i.test(text)) {
      traps.push({
        title: 'Cấu trúc tiếng Pháp dùng AVOIR (có) thay vì ÊTRE (là)',
        wrongIdea: 'Dùng "Je suis..." theo thói quen "I am..." của tiếng Anh',
        rightMeaning: 'Tuổi tác và cảm giác đói, khát, nóng, lạnh trong tiếng Pháp bắt buộc đi với động từ avoir (J’ai...)',
        explanation: 'Ví dụ: J’ai vingt ans (Tôi 20 tuổi), J’ai faim (Tôi đói bụng).',
      });
    }
    if (/\bactuellement\b/i.test(text)) {
      traps.push({
        title: 'Faux ami (Bạn giả Anh – Pháp): actuellement ≠ actually!',
        wrongIdea: 'Dịch là "thực ra thì" theo chữ actually tiếng Anh',
        rightMeaning: 'Hiện tại, ngay lúc này (= currently; còn "thực ra" là en fait)',
        explanation: 'Một trong những bẫy từ vựng phổ biến nhất khi học tiếng Pháp từ nền tiếng Anh.',
      });
    }
    if (/\blibrairie\b/i.test(text)) {
      traps.push({
        title: 'Faux ami (Bạn giả Anh – Pháp): la librairie ≠ library!',
        wrongIdea: 'Dịch là thư viện mượn sách',
        rightMeaning: 'Hiệu bán sách (= bookstore; còn thư viện là la bibliothèque)',
        explanation: 'Đừng hẹn bạn đi mượn sách ở la librairie!',
      });
    }
    if (/\battend(s|ons|ez|ent|re)\b/i.test(text)) {
      traps.push({
        title: 'Faux ami: attendre ≠ attend!',
        wrongIdea: 'Dịch là tham dự (attend a meeting)',
        rightMeaning: 'Chờ đợi (= to wait for; còn tham dự là assister à)',
        explanation: 'J’attends le bus = Tôi đang đợi xe buýt.',
      });
    }
  }

  // Lightweight word/character chunking for token strip
  const rawParts =
    lang === 'zh'
      ? text.split(/([，。！？、\s]+)/).filter((s) => s.trim() && !/^[，。！？、\s]+$/.test(s))
      : text
          .split(/\s+/)
          .map((w) => w.replace(/^[.,!?;:«»"()]+|[.,!?;:«»"()]+$/g, ''))
          .filter(Boolean);

  for (const part of rawParts.slice(0, 10)) {
    tokens.push({
      surface: part,
      role: lang === 'zh' ? 'Vế / Cụm Hán tự' : lang === 'ko' ? 'Cụm 어절 (Eojeol)' : 'Từ thành phần',
      glossVi: `thành phần trong câu`,
    });
  }

  return { grammarNotes, traps, tokens };
}

function tokenizeEnglish(text: string, matchedEntries: EnNuanceEntry[]): TranslationToken[] {
  const tokens: TranslationToken[] = [];
  const usedSpans: Array<{ start: number; end: number; token: TranslationToken }> = [];

  // First extract matched multi-word nuance spans so idioms/phrasal verbs stay together
  for (const entry of matchedEntries) {
    for (const pattern of entry.patterns) {
      const m = text.match(pattern);
      if (m && typeof m.index === 'number') {
        const start = m.index;
        const end = start + m[0].length;
        const overlaps = usedSpans.some((s) => !(end <= s.start || start >= s.end));
        if (!overlaps) {
          usedSpans.push({
            start,
            end,
            token: {
              surface: m[0].trim(),
              reading: entry.ipa,
              role:
                entry.category === 'phrasal'
                  ? 'Phrasal Verb'
                  : entry.category === 'polysemy'
                    ? 'Từ đa nghĩa'
                    : entry.category === 'false-friend'
                      ? 'Dễ dịch sai'
                      : 'Cấu trúc lõi',
              glossVi: entry.naturalVi,
              nuance: entry.explanation,
            },
          });
        }
        break;
      }
    }
  }

  usedSpans.sort((a, b) => a.start - b.start);

  let cursor = 0;
  const pushPlainWords = (slice: string) => {
    const words = slice.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g);
    if (!words) return;
    for (const w of words) {
      const lower = w.toLowerCase();
      const dict = OFFLINE_EN_WORDS[lower];
      if (dict) {
        tokens.push({
          surface: w,
          reading: dict.ipa,
          role: dict.role,
          glossVi: dict.glossVi,
        });
      } else if (lower.endsWith('ing') && lower.length > 5) {
        tokens.push({
          surface: w,
          role: 'V-ing / Danh động từ',
          glossVi: `hành động "${w}"`,
        });
      } else if (lower.endsWith('ed') && lower.length > 4) {
        tokens.push({
          surface: w,
          role: 'Quá khứ / V3',
          glossVi: `dạng quá khứ / phân từ của "${w}"`,
        });
      } else if (lower.endsWith('ly') && lower.length > 4) {
        tokens.push({
          surface: w,
          role: 'Trạng từ',
          glossVi: `trạng từ bổ nghĩa "${w}"`,
        });
      } else {
        tokens.push({
          surface: w,
          role: 'Từ vựng',
          glossVi: `từ khóa "${w}"`,
        });
      }
    }
  };

  for (const span of usedSpans) {
    if (span.start > cursor) {
      pushPlainWords(text.slice(cursor, span.start));
    }
    tokens.push(span.token);
    cursor = span.end;
  }
  if (cursor < text.length) {
    pushPlainWords(text.slice(cursor));
  }

  return tokens.slice(0, 14);
}

const SORTED_JP_CHUNKS = [...OFFLINE_JP_CHUNKS].sort((a, b) => b.surface.length - a.surface.length);

function tokenizeJapanese(text: string): TranslationToken[] {
  const clean = text.trim();
  const tokens: TranslationToken[] = [];
  let i = 0;
  let unknownBuffer = '';

  const flushUnknown = () => {
    const trimmed = unknownBuffer.trim();
    if (trimmed) {
      const isKatakana = /^[\u30A0-\u30FFー]+$/.test(trimmed);
      tokens.push({
        surface: trimmed,
        role: isKatakana ? 'Từ vay mượn (Katakana)' : 'Cụm từ Nhật',
        glossVi: isKatakana ? 'từ mượn ngoại lai viết bằng Katakana' : 'thành phần câu tiếng Nhật',
      });
    }
    unknownBuffer = '';
  };

  while (i < clean.length) {
    const ch = clean[i];
    if (/[\s、。！？…,.!?「」『』]/.test(ch)) {
      flushUnknown();
      i += 1;
      continue;
    }

    let matched = false;
    for (const chunk of SORTED_JP_CHUNKS) {
      if (clean.startsWith(chunk.surface, i)) {
        // Avoid mis-classifying single-char particles inside katakana loanwords
        if (chunk.surface.length === 1 && /[\u30A0-\u30FF]/.test(clean[i - 1] ?? '') && /[\u30A0-\u30FF]/.test(clean[i + 1] ?? '')) {
          continue;
        }
        flushUnknown();
        tokens.push({
          surface: chunk.surface,
          reading: chunk.reading,
          role: chunk.role,
          glossVi: chunk.glossVi,
          nuance: chunk.nuance,
        });
        i += chunk.surface.length;
        matched = true;
        break;
      }
    }

    if (!matched) {
      unknownBuffer += ch;
      i += 1;
    }
  }

  flushUnknown();
  return tokens.slice(0, 16);
}

function tokenizeVietnamese(text: string): TranslationToken[] {
  const clauses = text
    .split(/[,;.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return clauses.slice(0, 6).map((clause, idx) => ({
    surface: clause,
    role: clauses.length > 1 ? `Vế ${idx + 1}` : 'Câu gốc tiếng Việt',
    glossVi: 'Đối chiếu cách diễn đạt tự nhiên ở khung Tiếng Anh và Tiếng Nhật bên trên.',
  }));
}

function buildSensesDictionary(
  enMatches: EnNuanceEntry[],
  jpMatches: JpNuanceEntry[],
  proxyDict: TranslationDictionaryGroup[]
): TranslationDictionaryGroup[] {
  const groups: TranslationDictionaryGroup[] = [];
  const seenKeys = new Set<string>();

  const pushGroup = (pos: string, terms: string[], backTranslations?: string[]) => {
    const normalizedPos = normalizePosLabel(pos);
    const cleaned = terms.filter(Boolean);
    if (!cleaned.length) return;
    const key = `${normalizedPos}:${cleaned.join('|').toLowerCase()}`;
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    groups.push({ pos: normalizedPos, terms: cleaned, backTranslations });
  };

  for (const entry of enMatches) {
    if (entry.senses && entry.senses.length > 0) {
      for (const s of entry.senses) {
        pushGroup(s.pos, [`${s.context} → ${s.meaningVi}`], [s.example]);
      }
    }
  }

  for (const entry of jpMatches) {
    if (entry.senses && entry.senses.length > 0) {
      for (const s of entry.senses) {
        pushGroup(s.pos, [`${s.context} → ${s.meaningVi}`], [s.example]);
      }
    }
  }

  for (const d of proxyDict) {
    pushGroup(d.pos, d.terms, d.backTranslations);
  }

  return groups.slice(0, 8);
}

function normalizePosLabel(pos: string): string {
  const map: Record<string, string> = {
    noun: 'Danh từ',
    verb: 'Động từ',
    adjective: 'Tính từ',
    adverb: 'Trạng từ',
    preposition: 'Giới từ',
    conjunction: 'Liên từ',
    pronoun: 'Đại từ',
    interjection: 'Thán từ',
    auxiliary: 'Trợ động từ',
    exclamation: 'Thán từ',
    'danh từ': 'Danh từ',
    'động từ': 'Động từ',
    'tính từ': 'Tính từ',
    'trạng từ': 'Trạng từ',
    'giới từ': 'Giới từ',
    'liên từ': 'Liên từ',
    'đại từ': 'Đại từ',
    'thán từ': 'Thán từ',
  };
  const lower = pos.trim().toLowerCase();
  return map[lower] ?? (pos.trim() ? pos.trim()[0].toUpperCase() + pos.trim().slice(1) : 'Khác');
}

function dedupeTraps(traps: TranslationTrap[]): TranslationTrap[] {
  const seen = new Set<string>();
  const out: TranslationTrap[] = [];
  for (const t of traps) {
    const key = t.title.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(t);
    }
  }
  return out;
}

async function callTranslateProxy(
  text: string,
  sl: LangCode,
  tl: LangCode
): Promise<ProxyTranslateResponse | null> {
  if (typeof fetch === 'undefined') return null;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        sl: toProxyLangCode(sl),
        tl: toProxyLangCode(tl),
      }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<ProxyTranslateResponse>;
    if (typeof data.translated !== 'string' || !data.translated.trim()) {
      return null;
    }
    return {
      translated: data.translated.trim(),
      detectedLang: typeof data.detectedLang === 'string' ? data.detectedLang : sl,
      sourceReading: typeof data.sourceReading === 'string' ? data.sourceReading.trim() : '',
      targetReading: typeof data.targetReading === 'string' ? data.targetReading.trim() : '',
      dictionary: Array.isArray(data.dictionary) ? data.dictionary : [],
      engine: typeof data.engine === 'string' ? data.engine : 'proxy',
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

export function loadTranslationHistory(): TranslationHistoryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TranslationHistoryItem[]).slice(0, MAX_HISTORY_ITEMS) : [];
  } catch {
    return [];
  }
}

export function saveTranslationHistoryItem(result: RichTranslationResult): TranslationHistoryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const current = loadTranslationHistory();
    const normText = result.sourceText.trim().toLowerCase();
    const filtered = current.filter(
      (item) =>
        !(
          item.result.sourceLang === result.sourceLang &&
          item.result.sourceText.trim().toLowerCase() === normText
        )
    );
    const next: TranslationHistoryItem[] = [
      {
        id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: Date.now(),
        result,
      },
      ...filtered,
    ].slice(0, MAX_HISTORY_ITEMS);
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

export function removeTranslationHistoryItem(id: string): TranslationHistoryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const next = loadTranslationHistory().filter((item) => item.id !== id);
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

export function clearTranslationHistory(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

function resolvePreferredStudyTargets(
  preferredTargets?: readonly StudyLanguageId[]
): StudyLanguageId[] {
  if (preferredTargets && preferredTargets.length > 0) {
    return [...new Set(preferredTargets)];
  }
  const prefs = getPreferences() as { activeLanguages?: StudyLanguageId[] };
  if (prefs.activeLanguages && prefs.activeLanguages.length > 0) {
    return [...new Set(prefs.activeLanguages)];
  }
  return ['en', 'ja'];
}

export async function translateWithNuance(
  text: string,
  sourceLang: LangCode | 'auto',
  preferredTargets?: readonly StudyLanguageId[]
): Promise<RichTranslationResult> {
  const trimmed = text.trim();
  const resolvedLang: LangCode = sourceLang === 'auto' ? detectLanguage(trimmed) : sourceLang;
  const studyTargets = resolvePreferredStudyTargets(preferredTargets);

  const pickCompanionTarget = (src: LangCode): StudyLanguageId => {
    if (src === 'vi') {
      return studyTargets[0] ?? 'en';
    }
    const otherActive = studyTargets.find((l) => l !== src);
    if (otherActive) return otherActive;
    return src === 'en' ? 'ja' : 'en';
  };

  if (!trimmed) {
    return {
      sourceLang: resolvedLang,
      sourceText: '',
      viNatural: '',
      altLang: pickCompanionTarget(resolvedLang),
      altText: '',
      dictionary: [],
      tokens: [],
      traps: [],
      grammarNotes: [],
      provider: 'offline-curated',
    };
  }

  // 1. Always run local curated & structural analyzers across all 7 languages
  const curatedExact = findCuratedSentence(trimmed);
  const enMatches = resolvedLang === 'en' ? matchEnglishNuances(trimmed) : [];
  const jpMatches = resolvedLang === 'ja' ? matchJapaneseNuances(trimmed) : [];
  const viHints =
    resolvedLang === 'vi' ? analyzeVietnameseHints(trimmed) : { grammarNotes: [], traps: [] };
  const polyHints =
    resolvedLang !== 'en' && resolvedLang !== 'ja' && resolvedLang !== 'vi'
      ? analyzePolyglotStructureAndTraps(trimmed, resolvedLang)
      : { grammarNotes: [], traps: [], tokens: [] };

  const localGrammarNotes =
    resolvedLang === 'en'
      ? analyzeEnglishGrammar(trimmed, enMatches)
      : resolvedLang === 'ja'
        ? analyzeJapaneseStructure(trimmed)
        : resolvedLang === 'vi'
          ? viHints.grammarNotes
          : polyHints.grammarNotes;

  const localTraps: TranslationTrap[] = [
    ...enMatches.map((e) => ({
      title: e.title,
      wrongIdea: e.wrongIdea,
      rightMeaning: e.rightMeaning,
      explanation: e.explanation,
    })),
    ...jpMatches.map((j) => ({
      title: j.title,
      wrongIdea: j.wrongIdea,
      rightMeaning: j.rightMeaning,
      explanation: j.explanation,
    })),
    ...viHints.traps,
    ...polyHints.traps,
  ];

  // 2. Determine companion target languages according to user's active study languages
  const primaryCompanion: StudyLanguageId = pickCompanionTarget(resolvedLang);
  const secondaryCompanion: StudyLanguageId | undefined =
    resolvedLang === 'vi' && studyTargets.length >= 2 ? studyTargets[1] : undefined;

  let primaryProxy: ProxyTranslateResponse | null = null;
  let secondaryProxy: ProxyTranslateResponse | null = null;

  if (resolvedLang === 'vi') {
    const [firstRes, secondRes] = await Promise.allSettled([
      callTranslateProxy(trimmed, 'vi', primaryCompanion),
      secondaryCompanion
        ? callTranslateProxy(trimmed, 'vi', secondaryCompanion)
        : Promise.resolve(null),
    ]);
    primaryProxy = firstRes.status === 'fulfilled' ? firstRes.value : null;
    secondaryProxy = secondRes.status === 'fulfilled' ? secondRes.value : null;
  } else {
    const [viRes, compRes] = await Promise.allSettled([
      callTranslateProxy(trimmed, resolvedLang, 'vi'),
      callTranslateProxy(trimmed, resolvedLang, primaryCompanion),
    ]);
    primaryProxy = viRes.status === 'fulfilled' ? viRes.value : null;
    secondaryProxy = compRes.status === 'fulfilled' ? compRes.value : null;
  }

  const onlineSucceeded = Boolean(primaryProxy || secondaryProxy);
  const proxyDict = primaryProxy?.dictionary ?? [];

  // 3. Merge exact curated sentence if available AND target languages match default EN/JA pair
  const defaultEnJaPair =
    (resolvedLang === 'en' && primaryCompanion === 'ja') ||
    (resolvedLang === 'ja' && primaryCompanion === 'en') ||
    (resolvedLang === 'vi' &&
      primaryCompanion === 'en' &&
      (!secondaryCompanion || secondaryCompanion === 'ja'));

  if (curatedExact && curatedExact.sourceLang === resolvedLang && defaultEnJaPair) {
    const mergedDict = buildSensesDictionary(enMatches, jpMatches, [
      ...(curatedExact.dictionary ?? []),
      ...proxyDict,
    ]);
    const mergedTraps =
      curatedExact.traps.length > 0 ? dedupeTraps(curatedExact.traps) : dedupeTraps(localTraps);
    const mergedNotes =
      curatedExact.grammarNotes.length > 0
        ? curatedExact.grammarNotes
        : localGrammarNotes;

    const exactResult: RichTranslationResult = {
      sourceLang: resolvedLang,
      sourceText: trimmed,
      sourceReading:
        curatedExact.sourceReading ??
        (resolvedLang === 'ja'
          ? primaryProxy?.sourceReading || secondaryProxy?.sourceReading || undefined
          : undefined),
      sourceFurigana: curatedExact.sourceFurigana,
      viNatural: curatedExact.viNatural,
      viLiteral: curatedExact.viLiteral,
      altLang: curatedExact.altLang,
      altText:
        curatedExact.altText ||
        (resolvedLang === 'vi' ? primaryProxy?.translated ?? '' : secondaryProxy?.translated ?? ''),
      altReading:
        curatedExact.altReading ||
        (resolvedLang === 'en' ? secondaryProxy?.targetReading || undefined : undefined),
      secondAltLang: resolvedLang === 'vi' ? secondaryCompanion : undefined,
      secondAltText:
        resolvedLang === 'vi' && secondaryCompanion
          ? curatedExact.secondAltText ?? (secondaryProxy?.translated || undefined)
          : undefined,
      secondAltReading:
        resolvedLang === 'vi' && secondaryCompanion
          ? curatedExact.secondAltReading ?? (secondaryProxy?.targetReading || undefined)
          : undefined,
      dictionary: mergedDict,
      tokens: curatedExact.tokens,
      traps: mergedTraps,
      grammarNotes: mergedNotes,
      provider: onlineSucceeded ? 'hybrid' : 'offline-curated',
    };

    saveTranslationHistoryItem(exactResult);
    return exactResult;
  }

  // 4. Build result by blending online proxy + curated lexicon nuances across all 7 languages
  const isShortPhraseLookup =
    (resolvedLang === 'en' &&
      enMatches.length === 1 &&
      trimmed.split(/\s+/).length <= 4 &&
      normalizeLookupKey(trimmed).includes(enMatches[0].key.replace(/ \+.*$/, '').toLowerCase())) ||
    (resolvedLang === 'ja' &&
      jpMatches.length >= 1 &&
      jpMatches.some((j) => normalizeLookupKey(trimmed) === normalizeLookupKey(j.key)));

  const exactJpMatch =
    resolvedLang === 'ja'
      ? jpMatches.find((j) => normalizeLookupKey(trimmed) === normalizeLookupKey(j.key))
      : undefined;

  const tokens =
    resolvedLang === 'en'
      ? tokenizeEnglish(trimmed, enMatches)
      : resolvedLang === 'ja'
        ? tokenizeJapanese(trimmed)
        : resolvedLang === 'vi'
          ? tokenizeVietnamese(trimmed)
          : polyHints.tokens;

  const dictionary = buildSensesDictionary(enMatches, jpMatches, proxyDict);
  const traps = dedupeTraps(localTraps);
  const grammarNotes = [...localGrammarNotes];

  let viNatural = '';
  let viLiteral: string | undefined;
  const altLang: StudyLanguageId = primaryCompanion;
  let altText = '';
  let altReading: string | undefined;
  let secondAltLang: StudyLanguageId | undefined;
  let secondAltText: string | undefined;
  let secondAltReading: string | undefined;
  let sourceReading: string | undefined;
  let sourceFurigana: RubySegment[] | undefined;

  if (resolvedLang === 'en') {
    if (isShortPhraseLookup && enMatches[0]) {
      viNatural = enMatches[0].naturalVi;
      viLiteral = `Dịch từng chữ dễ hiểu sai: "${enMatches[0].literalVi}"`;
      sourceReading = enMatches[0].ipa;
      altText =
        secondaryProxy?.translated ||
        (altLang === 'ja' ? enMatches[0].jpEquivalent : '');
      altReading =
        secondaryProxy?.targetReading ||
        (altLang === 'ja' ? enMatches[0].jpReading : undefined);
    } else {
      viNatural = curatedExact?.viNatural || primaryProxy?.translated || '';
      if (enMatches.length > 0) {
        const primaryTrap = enMatches[0];
        viLiteral = `Tránh dịch từng chữ "${primaryTrap.key}" thành "${primaryTrap.literalVi}" — trong câu này mang nghĩa "${primaryTrap.naturalVi}".`;
        if (!sourceReading && trimmed.split(/\s+/).length <= 3) {
          sourceReading = primaryTrap.ipa;
        }
      }
      altText =
        secondaryProxy?.translated ||
        (altLang === 'ja' ? enMatches[0]?.jpEquivalent || '' : '');
      altReading =
        secondaryProxy?.targetReading ||
        (altLang === 'ja' && altText === enMatches[0]?.jpEquivalent
          ? enMatches[0]?.jpReading
          : undefined);
    }

    if (!viNatural) {
      if (enMatches.length > 0) {
        viNatural = `Cụm trọng tâm "${enMatches[0].key}": ${enMatches[0].naturalVi}`;
      } else {
        const glossSummary = tokens
          .filter((t) => !t.glossVi.startsWith('từ khóa'))
          .map((t) => `${t.surface} (${t.glossVi})`)
          .join(' · ');
        viNatural = glossSummary
          ? `Nghĩa gợi ý ngoại tuyến theo từ khóa: ${glossSummary}`
          : 'Đang ở chế độ ngoại tuyến — chưa có trong kho câu mẫu cục bộ. Hãy kết nối mạng rồi bấm Dịch lại để nhận bản dịch đầy đủ.';
      }
      if (!altText && altLang === 'ja' && enMatches[0]) {
        altText = enMatches[0].jpEquivalent;
        altReading = enMatches[0].jpReading;
      }
      grammarNotes.push(
        'Máy chủ dịch trực tuyến tạm thời không phản hồi — đang chạy bộ phân tích ngữ pháp & bẫy đọc hiểu ngoại tuyến.'
      );
    }
  } else if (resolvedLang === 'ja') {
    sourceReading =
      primaryProxy?.sourceReading ||
      secondaryProxy?.sourceReading ||
      exactJpMatch?.reading ||
      tokens
        .map((t) => t.reading)
        .filter(Boolean)
        .join(' ') ||
      undefined;
    sourceFurigana = exactJpMatch?.furigana;

    if (exactJpMatch) {
      viNatural = exactJpMatch.naturalVi;
      viLiteral = `Dịch sát chữ: "${exactJpMatch.literalVi}"`;
      altText =
        secondaryProxy?.translated ||
        (altLang === 'en' ? exactJpMatch.enEquivalent : '');
      altReading =
        secondaryProxy?.targetReading ||
        (altLang === 'en' ? exactJpMatch.enIpa : undefined);
    } else {
      viNatural = curatedExact?.viNatural || primaryProxy?.translated || '';
      const pragmaticTrap = jpMatches.find(
        (j) => j.category === 'pragmatic' || j.category === 'politeness'
      );
      if (pragmaticTrap) {
        viLiteral = `Sắc thái gốc của "${pragmaticTrap.key}" (dịch đen: "${pragmaticTrap.literalVi}") thực chất mang ý: ${pragmaticTrap.naturalVi}.`;
      }
      altText =
        secondaryProxy?.translated ||
        (altLang === 'en' ? jpMatches[0]?.enEquivalent || '' : '');
      altReading = secondaryProxy?.targetReading || undefined;
    }

    if (!viNatural) {
      const bestMatch =
        jpMatches.find((j) => j.category === 'pragmatic') ??
        jpMatches.find((j) => j.category === 'politeness') ??
        jpMatches.find((j) => j.category === 'grammar') ??
        jpMatches[0];
      if (bestMatch) {
        viNatural = `Gợi ý sát ngữ cảnh (${bestMatch.key}): ${bestMatch.naturalVi}`;
      } else {
        const glossSummary = tokens
          .filter((t) => !t.glossVi.startsWith('thành phần'))
          .map((t) => `${t.surface} (${t.glossVi})`)
          .join(' · ');
        viNatural = glossSummary
          ? `Tách nghĩa ngoại tuyến: ${glossSummary}`
          : 'Đang ở chế độ ngoại tuyến — hãy kiểm tra kết nối mạng và thử dịch lại để xem bản dịch tiếng Việt hoàn chỉnh.';
      }
      grammarNotes.push(
        'Không kết nối được máy chủ dịch trực tuyến — đang tách trợ từ và phân tích cấu trúc câu tiếng Nhật ngoại tuyến.'
      );
    }
  } else if (resolvedLang === 'vi') {
    viNatural = trimmed;
    altText = primaryProxy?.translated || '';
    altReading = primaryProxy?.targetReading || undefined;
    if (secondaryCompanion) {
      secondAltLang = secondaryCompanion;
      secondAltText = secondaryProxy?.translated || undefined;
      secondAltReading = secondaryProxy?.targetReading || undefined;
    }

    if (!altText && !secondAltText) {
      grammarNotes.push(
        'Không kết nối được máy chủ dịch trực tuyến — hãy thử một trong các câu mẫu bên trên hoặc kiểm tra kết nối mạng rồi dịch lại.'
      );
    }
  } else {
    // Chinese ('zh'), Korean ('ko'), German ('de'), French ('fr') -> Vietnamese + companion language
    sourceReading =
      primaryProxy?.sourceReading || secondaryProxy?.sourceReading || undefined;
    viNatural = primaryProxy?.translated || '';
    altText = secondaryProxy?.translated || '';
    altReading = secondaryProxy?.targetReading || undefined;

    if (polyHints.traps[0]) {
      viLiteral = `Coi chừng bẫy dịch sai: ${polyHints.traps[0].wrongIdea} → Nghĩa đúng: ${polyHints.traps[0].rightMeaning}.`;
    }

    if (!viNatural) {
      viNatural =
        'Đang ở chế độ ngoại tuyến — hãy kiểm tra kết nối mạng và bấm Dịch lại để nhận bản dịch tiếng Việt đầy đủ.';
    }
  }

  const hasCuratedEnrichment =
    enMatches.length > 0 ||
    jpMatches.length > 0 ||
    viHints.traps.length > 0 ||
    polyHints.traps.length > 0;
  const provider: TranslationResult['provider'] = !onlineSucceeded
    ? 'offline-curated'
    : hasCuratedEnrichment
      ? 'hybrid'
      : 'online-proxy';

  const result: RichTranslationResult = {
    sourceLang: resolvedLang,
    sourceText: trimmed,
    sourceReading,
    sourceFurigana,
    viNatural,
    viLiteral,
    altLang,
    altText,
    altReading,
    secondAltLang,
    secondAltText,
    secondAltReading,
    dictionary,
    tokens,
    traps,
    grammarNotes,
    provider,
  };

  saveTranslationHistoryItem(result);
  return result;
}

export type QuickTargetMode =
  | 'vi'
  | StudyLanguageId
  | 'vi+alt'
  | 'en+ja';

export interface QuickSelectionTranslation {
  sourceLang: LangCode;
  sourceText: string;
  sourceReading?: string;
  effectiveTarget: QuickTargetMode;
  primaryLang: LangCode;
  primaryText: string;
  primaryReading?: string;
  secondaryLang?: LangCode;
  secondaryText?: string;
  secondaryReading?: string;
  literalVi?: string;
  dictionary: TranslationDictionaryGroup[];
  traps: TranslationTrap[];
  contextHint?: string;
  provider: 'hybrid' | 'offline-curated' | 'online-proxy';
}

const quickCache = new Map<string, QuickSelectionTranslation>();

function resolveEffectiveTarget(sourceLang: LangCode, requested: QuickTargetMode): QuickTargetMode {
  if (requested === sourceLang) {
    return sourceLang === 'vi' ? 'en+ja' : 'vi';
  }
  return requested;
}

/**
 * Fast, context-aware translation for the floating text-selection popover.
 * Supports explicit Source (auto/en/ja/vi) & Target (vi/en/ja/vi+alt/en+ja) switching,
 * enriches with curated nuance traps (checking both selection and enclosing sentence),
 * and caches repeated lookups for instant 0ms language switching.
 */
export async function quickTranslateSelection(
  rawText: string,
  sourceLang: LangCode | 'auto' = 'auto',
  targetMode: QuickTargetMode = 'vi',
  contextSentence?: string
): Promise<QuickSelectionTranslation> {
  const trimmed = rawText.trim().replace(/\s+/g, ' ');
  const resolvedSource: LangCode = sourceLang === 'auto' ? detectLanguage(trimmed) : sourceLang;
  const effectiveTarget = resolveEffectiveTarget(resolvedSource, targetMode);
  const contextClean = contextSentence?.trim() || '';

  const cacheKey = `${resolvedSource}|${effectiveTarget}|${trimmed.toLowerCase()}|${contextClean.slice(0, 80).toLowerCase()}`;
  const cached = quickCache.get(cacheKey);
  if (cached) return cached;

  // Curated exact & pattern nuance lookups (check selection AND surrounding sentence for hidden idioms)
  const curated = findCuratedSentence(trimmed);
  const enMatches = resolvedSource === 'en' ? matchEnglishNuances(trimmed) : [];
  const jpMatches = resolvedSource === 'ja' ? matchJapaneseNuances(trimmed) : [];

  const contextEnMatches =
    resolvedSource === 'en' && contextClean && contextClean.length > trimmed.length
      ? matchEnglishNuances(contextClean).filter(
          (entry) =>
            !enMatches.some((m) => m.id === entry.id) &&
            trimmed
              .toLowerCase()
              .split(/\s+/)
              .some((w) => w.length >= 3 && entry.key.toLowerCase().includes(w))
        )
      : [];

  const contextJpMatches =
    resolvedSource === 'ja' && contextClean && contextClean.length > trimmed.length
      ? matchJapaneseNuances(contextClean).filter(
          (entry) => !jpMatches.some((m) => m.id === entry.id) && entry.key.includes(trimmed)
        )
      : [];

  const allEnMatches = [...contextEnMatches, ...enMatches];
  const allJpMatches = [...contextJpMatches, ...jpMatches];

  const polySelectionHints =
    resolvedSource !== 'en' && resolvedSource !== 'ja' && resolvedSource !== 'vi'
      ? analyzePolyglotStructureAndTraps(contextClean || trimmed, resolvedSource)
      : null;

  const traps: TranslationTrap[] = [];
  if (curated?.traps?.length) traps.push(...curated.traps);
  if (polySelectionHints?.traps?.length) traps.push(...polySelectionHints.traps);
  for (const e of allEnMatches) {
    traps.push({
      title: e.title,
      wrongIdea: e.wrongIdea,
      rightMeaning: e.rightMeaning || e.naturalVi,
      explanation: e.explanation,
    });
  }
  for (const j of allJpMatches) {
    traps.push({
      title: j.title,
      wrongIdea: j.wrongIdea,
      rightMeaning: j.rightMeaning || j.naturalVi,
      explanation: j.explanation,
    });
  }
  const dedupedTraps = dedupeTraps(traps).slice(0, 2);

  // Determine exact proxy calls needed for the chosen target mode
  const activeStudyTargets = resolvePreferredStudyTargets();
  let primaryTargetLang: LangCode = 'vi';
  let secondaryTargetLang: LangCode | null = null;

  if (effectiveTarget === 'vi') {
    primaryTargetLang = 'vi';
  } else if (effectiveTarget === 'en+ja') {
    primaryTargetLang = activeStudyTargets[0] ?? 'en';
    secondaryTargetLang = activeStudyTargets[1] ?? (primaryTargetLang === 'en' ? 'ja' : 'en');
  } else if (effectiveTarget === 'vi+alt') {
    primaryTargetLang = 'vi';
    secondaryTargetLang =
      activeStudyTargets.find((l) => l !== resolvedSource) ??
      (resolvedSource === 'en' ? 'ja' : 'en');
  } else {
    primaryTargetLang = effectiveTarget;
  }

  const [primaryRes, secondaryRes] = await Promise.all([
    primaryTargetLang === resolvedSource
      ? Promise.resolve(null)
      : callTranslateProxy(trimmed, resolvedSource, primaryTargetLang),
    secondaryTargetLang && secondaryTargetLang !== resolvedSource
      ? callTranslateProxy(trimmed, resolvedSource, secondaryTargetLang)
      : Promise.resolve(null),
  ]);

  const onlineOk = Boolean(primaryRes?.translated || secondaryRes?.translated);

  // Build primary output text
  let primaryText = primaryRes?.translated || '';
  let primaryReading =
    primaryTargetLang === 'ja' || primaryTargetLang === 'zh' || primaryTargetLang === 'ko'
      ? primaryRes?.targetReading || undefined
      : undefined;
  let sourceReading =
    curated?.sourceReading ||
    primaryRes?.sourceReading ||
    secondaryRes?.sourceReading ||
    (allEnMatches[0]?.ipa ?? allJpMatches[0]?.reading) ||
    undefined;

  // Curated Vietnamese override when exact curated sentence or exact lexicon entry matches
  const exactEnEntry =
    resolvedSource === 'en'
      ? enMatches.find((e) => normalizeLookupKey(e.key) === normalizeLookupKey(trimmed))
      : undefined;
  const exactJpEntry =
    resolvedSource === 'ja'
      ? jpMatches.find((j) => normalizeLookupKey(j.key) === normalizeLookupKey(trimmed))
      : undefined;

  if (primaryTargetLang === 'vi') {
    if (curated) {
      primaryText = curated.viNatural;
    } else if (exactEnEntry) {
      primaryText = exactEnEntry.naturalVi;
    } else if (exactJpEntry) {
      primaryText = exactJpEntry.naturalVi;
    } else if (!primaryText) {
      // Offline single-word fallback
      const lowerKey = normalizeLookupKey(trimmed);
      const jpChunk =
        resolvedSource === 'ja'
          ? OFFLINE_JP_CHUNKS.find((c) => c.surface === trimmed)
          : undefined;
      if (resolvedSource === 'en' && OFFLINE_EN_WORDS[lowerKey]) {
        primaryText = OFFLINE_EN_WORDS[lowerKey].glossVi;
      } else if (jpChunk) {
        primaryText = jpChunk.glossVi;
        sourceReading = sourceReading || jpChunk.reading;
      } else if (enMatches[0]) {
        primaryText = enMatches[0].naturalVi;
      } else if (jpMatches[0]) {
        primaryText = jpMatches[0].naturalVi;
      }
    }
  } else if (primaryTargetLang === 'ja') {
    if (curated && resolvedSource === 'en') {
      primaryText = curated.altText;
      primaryReading = primaryReading || curated.altReading;
    } else if (exactEnEntry && !primaryText) {
      primaryText = exactEnEntry.jpEquivalent;
      primaryReading = exactEnEntry.jpReading;
    }
  } else if (primaryTargetLang === 'en') {
    if (curated && resolvedSource === 'ja') {
      primaryText = curated.altText;
    } else if (exactJpEntry && !primaryText) {
      primaryText = exactJpEntry.enEquivalent;
    }
  }

  let secondaryText = secondaryRes?.translated || undefined;
  let secondaryReading =
    secondaryTargetLang === 'ja' || secondaryTargetLang === 'zh' || secondaryTargetLang === 'ko'
      ? secondaryRes?.targetReading || undefined
      : undefined;

  if (secondaryTargetLang === 'ja' && !secondaryText) {
    if (curated && resolvedSource === 'en') {
      secondaryText = curated.altText;
      secondaryReading = curated.altReading;
    } else if (curated?.secondAltText && resolvedSource === 'vi') {
      secondaryText = curated.secondAltText;
      secondaryReading = curated.secondAltReading;
    } else if (exactEnEntry) {
      secondaryText = exactEnEntry.jpEquivalent;
      secondaryReading = exactEnEntry.jpReading;
    }
  } else if (secondaryTargetLang === 'en' && !secondaryText) {
    if (curated && resolvedSource === 'ja') {
      secondaryText = curated.altText;
    } else if (exactJpEntry) {
      secondaryText = exactJpEntry.enEquivalent;
    }
  }

  const dictionary = buildSensesDictionary(
    allEnMatches,
    allJpMatches,
    primaryRes?.dictionary ?? secondaryRes?.dictionary ?? []
  ).slice(0, 4);

  const literalVi =
    primaryTargetLang === 'vi'
      ? curated?.viLiteral || exactEnEntry?.literalVi || exactJpEntry?.literalVi
      : undefined;

  const contextHint =
    contextEnMatches[0]
      ? `Trong câu này có cụm "${contextEnMatches[0].key}" → hiểu là: ${contextEnMatches[0].naturalVi}`
      : contextJpMatches[0]
        ? `Trong câu có biểu đạt "${contextJpMatches[0].key}" → hiểu là: ${contextJpMatches[0].naturalVi}`
        : undefined;

  if (!primaryText) {
    primaryText =
      'Không kết nối được máy chủ dịch — hãy bấm "Phân tích sâu" hoặc kiểm tra mạng để dịch cụm này.';
  }

  const hasCurated = Boolean(curated || allEnMatches.length > 0 || allJpMatches.length > 0);
  const result: QuickSelectionTranslation = {
    sourceLang: resolvedSource,
    sourceText: trimmed,
    sourceReading,
    effectiveTarget,
    primaryLang: primaryTargetLang,
    primaryText,
    primaryReading,
    secondaryLang: secondaryTargetLang ?? undefined,
    secondaryText,
    secondaryReading,
    literalVi,
    dictionary,
    traps: dedupedTraps,
    contextHint,
    provider: !onlineOk ? 'offline-curated' : hasCurated ? 'hybrid' : 'online-proxy',
  };

  if (quickCache.size > 80) {
    const firstKey = quickCache.keys().next().value;
    if (firstKey) quickCache.delete(firstKey);
  }
  quickCache.set(cacheKey, result);
  return result;
}
