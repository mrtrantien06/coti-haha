export type IpaCategory = 'vowel' | 'diphthong' | 'consonant';

export interface IpaExtraWord {
  word: string;
  ipa: string;
  vi: string;
}

export interface IpaSound {
  id: string;
  symbol: string;
  category: IpaCategory;
  groupLabelVi: string;
  voiced?: boolean;
  sampleWord: string;
  sampleIpa: string;
  sampleVi: string;
  mouthTipVi: string;
  commonMistakeVi: string;
  extraWords: [IpaExtraWord, IpaExtraWord, IpaExtraWord];
}

export interface MinimalPairWord {
  word: string;
  ipa: string;
  vi: string;
  exampleEn: string;
  exampleVi: string;
}

export interface MinimalPair {
  id: string;
  soundContrast: string;
  titleVi: string;
  tipVi: string;
  left: MinimalPairWord;
  right: MinimalPairWord;
}

export interface GrammarFormulaPart {
  label: string;
  detail: string;
  role: 'subject' | 'verb' | 'object' | 'aux' | 'modifier' | 'time';
}

export interface GrammarComparisonRow {
  tag: string;
  en: string;
  ipa: string;
  jp: string;
  jpReading: string;
  viAccurate: string;
  viLiteralContrast: string;
  noteVi?: string;
}

export interface GrammarCheckQuestion {
  id: string;
  promptVi: string;
  sentenceWithBlank?: string;
  options: string[];
  correctIndex: number;
  explanationVi: string;
}

export interface EnglishGrammarLesson {
  id: string;
  step: number;
  shortTitle: string;
  title: string;
  durationMin: number;
  goalVi: string;
  whyLearnersStruggleVi: string;
  visualFormulaTitle: string;
  visualFormulaParts: GrammarFormulaPart[];
  visualFormulaNoteVi: string;
  mentalModelItems?: { badge: string; title: string; detail: string }[];
  comparisonRows: GrammarComparisonRow[];
  keyRules: string[];
  sampleSentenceForTranslator: string;
  questions: [GrammarCheckQuestion, GrammarCheckQuestion, GrammarCheckQuestion];
}

export type MisreadingTrapCategory =
  | 'polysemy'
  | 'structure'
  | 'phrasal'
  | 'tense-passive';

export interface MisreadingTrap {
  id: string;
  category: MisreadingTrapCategory;
  categoryLabel: string;
  sentenceEn: string;
  sentenceIpa: string;
  highlightPhrase: string;
  wrongReadingVi: string;
  rightMeaningVi: string;
  whyExplanationVi: string;
  jpEquivalent: string;
  jpReading: string;
  memoryTipVi: string;
}

/* ============================================================================
 * 1. ALL 44 ENGLISH IPA SOUNDS (12 Monophthongs + 8 Diphthongs + 24 Consonants)
 * ============================================================================ */

export const IPA_VOWELS: IpaSound[] = [
  {
    id: 'ipa-i-long',
    symbol: '/iː/',
    category: 'vowel',
    groupLabelVi: 'Nguyên âm dài',
    sampleWord: 'sheep',
    sampleIpa: '/ʃiːp/',
    sampleVi: 'con cừu',
    mouthTipVi:
      'Kéo nhẹ hai khóe miệng sang ngang như đang mỉm cười, lưỡi nâng cao sát vòm miệng và kéo dài hơi khoảng 1 nhịp.',
    commonMistakeVi:
      'Đọc quá ngắn làm lẫn sang /ɪ/ (nói "sheep" nghe thành "ship", nói "leave" nghe thành "live").',
    extraWords: [
      { word: 'see', ipa: '/siː/', vi: 'nhìn thấy' },
      { word: 'leave', ipa: '/liːv/', vi: 'rời đi' },
      { word: 'coffee', ipa: '/ˈkɒfi/', vi: 'cà phê' },
    ],
  },
  {
    id: 'ipa-i-short',
    symbol: '/ɪ/',
    category: 'vowel',
    groupLabelVi: 'Nguyên âm ngắn',
    sampleWord: 'ship',
    sampleIpa: '/ʃɪp/',
    sampleVi: 'con tàu',
    mouthTipVi:
      'Thả lỏng hoàn toàn môi và má (không kéo căng như cười), phát âm dứt khoát một hơi rất ngắn nằm giữa "i" và "ê" nhẹ.',
    commonMistakeVi:
      'Căng miệng đọc thành chữ "i" rõ như tiếng Việt khiến người bản xứ nghe "sit" thành "seat" hoặc "live" thành "leave".',
    extraWords: [
      { word: 'sit', ipa: '/sɪt/', vi: 'ngồi' },
      { word: 'live', ipa: '/lɪv/', vi: 'sống' },
      { word: 'busy', ipa: '/ˈbɪzi/', vi: 'bận rộn' },
    ],
  },
  {
    id: 'ipa-u-short',
    symbol: '/ʊ/',
    category: 'vowel',
    groupLabelVi: 'Nguyên âm ngắn',
    sampleWord: 'book',
    sampleIpa: '/bʊk/',
    sampleVi: 'quyển sách',
    mouthTipVi:
      'Môi chỉ hơi tròn và thả lỏng (không chu nhọn về trước), bật âm ngắn gọn hơi nghiêng giữa "u" và "ư/ơ" rất nhẹ.',
    commonMistakeVi:
      'Chu môi kéo dài thành "bu-úc", dễ làm lẫn "full" (đầy) thành "fool" (kẻ ngốc) hoặc "pull" thành "pool".',
    extraWords: [
      { word: 'good', ipa: '/ɡʊd/', vi: 'tốt' },
      { word: 'full', ipa: '/fʊl/', vi: 'đầy, no' },
      { word: 'put', ipa: '/pʊt/', vi: 'đặt, để' },
    ],
  },
  {
    id: 'ipa-u-long',
    symbol: '/uː/',
    category: 'vowel',
    groupLabelVi: 'Nguyên âm dài',
    sampleWord: 'food',
    sampleIpa: '/fuːd/',
    sampleVi: 'đồ ăn',
    mouthTipVi:
      'Chu tròn môi rõ về phía trước như đang huýt sáo, đẩy cuống lưỡi lùi nhẹ và kéo dài âm "u" êm và chắc.',
    commonMistakeVi:
      'Không chu môi đủ tròn hoặc ngắt âm quá sớm làm câu mất nhịp trọng âm.',
    extraWords: [
      { word: 'blue', ipa: '/bluː/', vi: 'màu xanh dương' },
      { word: 'fool', ipa: '/fuːl/', vi: 'kẻ ngốc' },
      { word: 'soon', ipa: '/suːn/', vi: 'sớm thôi' },
    ],
  },
  {
    id: 'ipa-e',
    symbol: '/e/',
    category: 'vowel',
    groupLabelVi: 'Nguyên âm ngắn',
    sampleWord: 'bed',
    sampleIpa: '/bed/',
    sampleVi: 'cái giường',
    mouthTipVi:
      'Mở miệng vừa phải (hẹp hơn /æ/), đầu lưỡi chạm nhẹ răng cửa dưới, phát âm "e" ngắn và gọn.',
    commonMistakeVi:
      'Mở cằm quá rộng khiến "bed" giống "bad", hoặc kéo dài âm khiến từ mất độ gọn gàng.',
    extraWords: [
      { word: 'pen', ipa: '/pen/', vi: 'cây bút' },
      { word: 'check', ipa: '/tʃek/', vi: 'kiểm tra' },
      { word: 'friend', ipa: '/frend/', vi: 'bạn bè' },
    ],
  },
  {
    id: 'ipa-schwa',
    symbol: '/ə/',
    category: 'vowel',
    groupLabelVi: 'Nguyên âm yếu (Schwa)',
    sampleWord: 'about',
    sampleIpa: '/əˈbaʊt/',
    sampleVi: 'về, khoảng',
    mouthTipVi:
      'Đây là âm phổ biến nhất tiếng Anh! Thả lỏng hoàn toàn lưỡi, hàm và môi, phát ra tiếng "ơ" cực nhẹ, nhỏ và lướt nhanh ở âm tiết không nhấn.',
    commonMistakeVi:
      'Đọc rõ từng chữ cái ("a-bao", "tơ-mô-râu") thay vì lướt nhẹ /ə/, khiến giọng nói cứng và khó nghe kịp người bản xứ.',
    extraWords: [
      { word: 'teacher', ipa: '/ˈtiːtʃə/', vi: 'giáo viên' },
      { word: 'today', ipa: '/təˈdeɪ/', vi: 'hôm nay' },
      { word: 'banana', ipa: '/bəˈnɑːnə/', vi: 'quả chuối' },
    ],
  },
  {
    id: 'ipa-er-long',
    symbol: '/ɜː/',
    category: 'vowel',
    groupLabelVi: 'Nguyên âm dài',
    sampleWord: 'work',
    sampleIpa: '/wɜːk/',
    sampleVi: 'làm việc',
    mouthTipVi:
      'Môi hơi mở tự nhiên, kéo dài âm "ơ" trầm có lực (giọng Mỹ hơi cong nhẹ đầu lưỡi về sau tạo sắc /ɜːr/).',
    commonMistakeVi:
      'Nhìn mặt chữ "o" trong "work / word / world" rồi đọc thành "uốc / uốt" thay vì âm "ơ" dài /ɜː/.',
    extraWords: [
      { word: 'bird', ipa: '/bɜːd/', vi: 'con chim' },
      { word: 'learn', ipa: '/lɜːn/', vi: 'học hỏi' },
      { word: 'first', ipa: '/fɜːst/', vi: 'đầu tiên' },
    ],
  },
  {
    id: 'ipa-o-long',
    symbol: '/ɔː/',
    category: 'vowel',
    groupLabelVi: 'Nguyên âm dài',
    sampleWord: 'door',
    sampleIpa: '/dɔː/',
    sampleVi: 'cánh cửa',
    mouthTipVi:
      'Mở miệng theo chiều dọc, tròn môi vừa phải và hạ cuống lưỡi sâu trong họng, kéo dài âm "o" ấm và dày.',
    commonMistakeVi:
      'Đọc bẹt như chữ "o" ngắn tiếng Việt hoặc bỏ mất độ dài nên lẫn "walk" với "work".',
    extraWords: [
      { word: 'walk', ipa: '/wɔːk/', vi: 'đi bộ' },
      { word: 'call', ipa: '/kɔːl/', vi: 'gọi điện' },
      { word: 'morning', ipa: '/ˈmɔːnɪŋ/', vi: 'buổi sáng' },
    ],
  },
  {
    id: 'ipa-ae',
    symbol: '/æ/',
    category: 'vowel',
    groupLabelVi: 'Nguyên âm ngắn (e bẹt)',
    sampleWord: 'cat',
    sampleIpa: '/kæt/',
    sampleVi: 'con mèo',
    mouthTipVi:
      'Miệng mở rộng theo cả chiều ngang lẫn hạ cằm sâu như định nói "a", nhưng thân lưỡi đẩy về phía trước như nói "e" — tạo âm lai "e-a" bẹt rất đặc trưng.',
    commonMistakeVi:
      'Đọc thẳng thành "e" (làm "bad" thành "bed", "man" thành "men") hoặc thành "a" tròn (làm "hat" gần như "heart").',
    extraWords: [
      { word: 'bad', ipa: '/bæd/', vi: 'tệ, xấu' },
      { word: 'hat', ipa: '/hæt/', vi: 'cái mũ' },
      { word: 'plan', ipa: '/plæn/', vi: 'kế hoạch' },
    ],
  },
  {
    id: 'ipa-uh',
    symbol: '/ʌ/',
    category: 'vowel',
    groupLabelVi: 'Nguyên âm ngắn',
    sampleWord: 'cup',
    sampleIpa: '/kʌp/',
    sampleVi: 'cái cốc',
    mouthTipVi:
      'Mở miệng vừa phải, thả lỏng lưỡi ở giữa khoang miệng, bật âm ngắn dứt khoát nằm giữa "ă" và "ơ" tiếng Việt.',
    commonMistakeVi:
      'Nhìn chữ "u" hoặc "o" (trong "love", "money", "bus") rồi đọc thành "u" hoặc "ô" thay vì âm /ʌ/ gọn.',
    extraWords: [
      { word: 'bus', ipa: '/bʌs/', vi: 'xe buýt' },
      { word: 'love', ipa: '/lʌv/', vi: 'yêu thích' },
      { word: 'money', ipa: '/ˈmʌni/', vi: 'tiền bạc' },
    ],
  },
  {
    id: 'ipa-a-long',
    symbol: '/ɑː/',
    category: 'vowel',
    groupLabelVi: 'Nguyên âm dài',
    sampleWord: 'car',
    sampleIpa: '/kɑː/',
    sampleVi: 'xe ô tô',
    mouthTipVi:
      'Há miệng rộng thoải mái như khi bác sĩ khám họng, hạ thấp cuống lưỡi và kéo dài âm "a" sâu từ trong cổ họng.',
    commonMistakeVi:
      'Mở miệng quá nhỏ khiến "heart" nghe gần giống "hat" hoặc "hot".',
    extraWords: [
      { word: 'heart', ipa: '/hɑːt/', vi: 'trái tim' },
      { word: 'start', ipa: '/stɑːt/', vi: 'bắt đầu' },
      { word: 'father', ipa: '/ˈfɑːðə/', vi: 'bố, cha' },
    ],
  },
  {
    id: 'ipa-o-short',
    symbol: '/ɒ/',
    category: 'vowel',
    groupLabelVi: 'Nguyên âm ngắn',
    sampleWord: 'hot',
    sampleIpa: '/hɒt/',
    sampleVi: 'nóng',
    mouthTipVi:
      'Há miệng rộng rồi hơi khép tròn môi ở viền, phát âm "o" ngắn dứt khoát (trong giọng Mỹ âm này mở thoáng gần sang /ɑː/).',
    commonMistakeVi:
      'Đọc thành âm "ô" tròn môi quá mức khiến "not" nghe giống "note" hoặc "cost" giống "coast".',
    extraWords: [
      { word: 'job', ipa: '/dʒɒb/', vi: 'công việc' },
      { word: 'stop', ipa: '/stɒp/', vi: 'dừng lại' },
      { word: 'clock', ipa: '/klɒk/', vi: 'đồng hồ treo tường' },
    ],
  },
];

export const IPA_DIPHTHONGS: IpaSound[] = [
  {
    id: 'ipa-ia',
    symbol: '/ɪə/',
    category: 'diphthong',
    groupLabelVi: 'Nguyên âm đôi',
    sampleWord: 'near',
    sampleIpa: '/nɪə/',
    sampleVi: 'ở gần',
    mouthTipVi:
      'Bắt đầu từ /ɪ/ rõ rồi thả lỏng hàm trượt mượt sang /ə/ nhẹ ("i-ơ" liền một hơi, giọng Mỹ cong lưỡi nhẹ ở cuối).',
    commonMistakeVi:
      'Tách thành 2 âm tiết rời rạc hoặc bỏ mất đoạn lướt /ə/ làm "here" nghe như "hi".',
    extraWords: [
      { word: 'here', ipa: '/hɪə/', vi: 'ở đây' },
      { word: 'clear', ipa: '/klɪə/', vi: 'rõ ràng' },
      { word: 'idea', ipa: '/aɪˈdɪə/', vi: 'ý tưởng' },
    ],
  },
  {
    id: 'ipa-ei',
    symbol: '/eɪ/',
    category: 'diphthong',
    groupLabelVi: 'Nguyên âm đôi',
    sampleWord: 'day',
    sampleIpa: '/deɪ/',
    sampleVi: 'ngày',
    mouthTipVi:
      'Bắt đầu ở /e/ rồi nhanh chóng khép nhẹ hàm nâng lưỡi trượt lên /ɪ/ ("ê-i" liền mạch trong một nhịp).',
    commonMistakeVi:
      'Đọc phẳng thành "đê / mê / phết" như chữ "ê" tiếng Việt — thiếu phần trượt /ɪ/ khiến "late" giống "let".',
    extraWords: [
      { word: 'make', ipa: '/meɪk/', vi: 'làm, tạo ra' },
      { word: 'late', ipa: '/leɪt/', vi: 'muộn, trễ' },
      { word: 'train', ipa: '/treɪn/', vi: 'tàu hỏa' },
    ],
  },
  {
    id: 'ipa-ua',
    symbol: '/ʊə/',
    category: 'diphthong',
    groupLabelVi: 'Nguyên âm đôi',
    sampleWord: 'tour',
    sampleIpa: '/tʊə/',
    sampleVi: 'chuyến du lịch',
    mouthTipVi:
      'Khởi đầu với môi hơi tròn /ʊ/ rồi mở lỏng hàm trượt tự nhiên sang /ə/ ("u-ơ" mềm mại).',
    commonMistakeVi:
      'Đọc thành "tua" cứng kiểu tiếng Việt hoặc không thả lỏng hàm ở cuối âm.',
    extraWords: [
      { word: 'sure', ipa: '/ʃʊə/', vi: 'chắc chắn' },
      { word: 'pure', ipa: '/pjʊə/', vi: 'tinh khiết' },
      { word: 'poor', ipa: '/pʊə/', vi: 'nghèo, đáng thương' },
    ],
  },
  {
    id: 'ipa-oi',
    symbol: '/ɔɪ/',
    category: 'diphthong',
    groupLabelVi: 'Nguyên âm đôi',
    sampleWord: 'boy',
    sampleIpa: '/bɔɪ/',
    sampleVi: 'cậu bé',
    mouthTipVi:
      'Mở môi tròn ở /ɔ/ rồi thu khóe miệng lướt nhanh lên /ɪ/ ("o-i" có độ sâu hơn vần "oi" tiếng Việt).',
    commonMistakeVi:
      'Nuốt mất âm đuôi sau nguyên âm đôi như /s/ trong "voice" hay /z/ trong "noise".',
    extraWords: [
      { word: 'voice', ipa: '/vɔɪs/', vi: 'giọng nói' },
      { word: 'choice', ipa: '/tʃɔɪs/', vi: 'lựa chọn' },
      { word: 'enjoy', ipa: '/ɪnˈdʒɔɪ/', vi: 'tận hưởng' },
    ],
  },
  {
    id: 'ipa-ou',
    symbol: '/əʊ/',
    category: 'diphthong',
    groupLabelVi: 'Nguyên âm đôi',
    sampleWord: 'go',
    sampleIpa: '/ɡəʊ/',
    sampleVi: 'đi',
    mouthTipVi:
      'Bắt đầu bằng /ə/ thả lỏng (giọng Mỹ hơi nghiêng /oʊ/) rồi chu tròn môi rõ ở cuối thành /ʊ/ ("ơ-u" / "ô-u").',
    commonMistakeVi:
      'Đọc thành chữ "ô" đứng yên một chỗ ("gô", "nô", "hôm") mà không chu môi khép lại ở cuối.',
    extraWords: [
      { word: 'home', ipa: '/həʊm/', vi: 'nhà' },
      { word: 'know', ipa: '/nəʊ/', vi: 'biết' },
      { word: 'phone', ipa: '/fəʊn/', vi: 'điện thoại' },
    ],
  },
  {
    id: 'ipa-ea',
    symbol: '/eə/',
    category: 'diphthong',
    groupLabelVi: 'Nguyên âm đôi',
    sampleWord: 'hair',
    sampleIpa: '/heə/',
    sampleVi: 'mái tóc',
    mouthTipVi:
      'Bắt đầu từ /e/ hơi mở rồi thả lỏng dần về /ə/ ở giữa miệng ("e-ơ" mượt, giọng Mỹ hơi cong nhẹ đầu lưỡi).',
    commonMistakeVi:
      'Đọc thành "he" cụt hoặc "hia", làm lẫn "hair" (tóc) với "here" (ở đây).',
    extraWords: [
      { word: 'where', ipa: '/weə/', vi: 'ở đâu' },
      { word: 'care', ipa: '/keə/', vi: 'quan tâm' },
      { word: 'share', ipa: '/ʃeə/', vi: 'chia sẻ' },
    ],
  },
  {
    id: 'ipa-ai',
    symbol: '/aɪ/',
    category: 'diphthong',
    groupLabelVi: 'Nguyên âm đôi',
    sampleWord: 'time',
    sampleIpa: '/taɪm/',
    sampleVi: 'thời gian',
    mouthTipVi:
      'Hạ cằm mở rõ âm /a/ trước rồi nâng hàm khép lên /ɪ/ ("a-i" đầy đặn); nhớ giữ đủ phụ âm cuối như /m/ hoặc /t/.',
    commonMistakeVi:
      'Quên khép môi ở cuối (đọc "time" thành "thai") hoặc bỏ âm cuối trong "like", "night".',
    extraWords: [
      { word: 'like', ipa: '/laɪk/', vi: 'thích' },
      { word: 'night', ipa: '/naɪt/', vi: 'buổi tối' },
      { word: 'try', ipa: '/traɪ/', vi: 'cố gắng, thử' },
    ],
  },
  {
    id: 'ipa-au',
    symbol: '/aʊ/',
    category: 'diphthong',
    groupLabelVi: 'Nguyên âm đôi',
    sampleWord: 'now',
    sampleIpa: '/naʊ/',
    sampleVi: 'bây giờ',
    mouthTipVi:
      'Há miệng rộng nói /a/ rồi nhanh chóng chu môi tròn gọn lại thành /ʊ/ ("a-u" chuyển khẩu hình rõ rệt).',
    commonMistakeVi:
      'Mở miệng quá nhỏ hoặc bỏ phụ âm đuôi trong "house" (/s/) và "found" (/nd/).',
    extraWords: [
      { word: 'house', ipa: '/haʊs/', vi: 'ngôi nhà' },
      { word: 'sound', ipa: '/saʊnd/', vi: 'âm thanh' },
      { word: 'out', ipa: '/aʊt/', vi: 'ra ngoài' },
    ],
  },
];

export const IPA_CONSONANTS: IpaSound[] = [
  {
    id: 'ipa-p',
    symbol: '/p/',
    category: 'consonant',
    groupLabelVi: 'Phụ âm vô thanh',
    voiced: false,
    sampleWord: 'pen',
    sampleIpa: '/pen/',
    sampleVi: 'cây bút',
    mouthTipVi:
      'Mím chặt hai môi, nén hơi bên trong rồi bật mạnh ra ngoài (không rung cổ họng). Đặt tờ giấy trước miệng, giấy phải bay nhẹ!',
    commonMistakeVi:
      'Đọc không bật hơi giống chữ "p" tiếng Việt khiến "pen" nghe thành "ben" và "pig" thành "big".',
    extraWords: [
      { word: 'paper', ipa: '/ˈpeɪpə/', vi: 'giấy' },
      { word: 'stop', ipa: '/stɒp/', vi: 'dừng lại' },
      { word: 'open', ipa: '/ˈəʊpən/', vi: 'mở ra' },
    ],
  },
  {
    id: 'ipa-b',
    symbol: '/b/',
    category: 'consonant',
    groupLabelVi: 'Phụ âm hữu thanh',
    voiced: true,
    sampleWord: 'book',
    sampleIpa: '/bʊk/',
    sampleVi: 'quyển sách',
    mouthTipVi:
      'Mím hai môi giống /p/ nhưng bật nhẹ hơn kèm rung dây thanh quản (đặt tay lên cổ họng sẽ thấy rung).',
    commonMistakeVi:
      'Bỏ mất âm /b/ ở cuối từ như "job", "club", làm câu nghe bị hụt.',
    extraWords: [
      { word: 'back', ipa: '/bæk/', vi: 'quay lại / lưng' },
      { word: 'job', ipa: '/dʒɒb/', vi: 'công việc' },
      { word: 'table', ipa: '/ˈteɪbəl/', vi: 'cái bàn' },
    ],
  },
  {
    id: 'ipa-t',
    symbol: '/t/',
    category: 'consonant',
    groupLabelVi: 'Phụ âm vô thanh',
    voiced: false,
    sampleWord: 'time',
    sampleIpa: '/taɪm/',
    sampleVi: 'thời gian',
    mouthTipVi:
      'Đặt đầu lưỡi chạm vào gờ lợi ngay sau răng cửa trên (KHÔNG áp vào mặt răng), nén hơi rồi bật sắc gọn không rung cổ.',
    commonMistakeVi:
      'Đọc bẹt như chữ "t" tiếng Việt hoặc nuốt sạch âm /t/ ở cuối từ ("what", "eat", "start").',
    extraWords: [
      { word: 'tea', ipa: '/tiː/', vi: 'trà' },
      { word: 'water', ipa: '/ˈwɔːtə/', vi: 'nước' },
      { word: 'night', ipa: '/naɪt/', vi: 'ban đêm' },
    ],
  },
  {
    id: 'ipa-d',
    symbol: '/d/',
    category: 'consonant',
    groupLabelVi: 'Phụ âm hữu thanh',
    voiced: true,
    sampleWord: 'day',
    sampleIpa: '/deɪ/',
    sampleVi: 'ngày',
    mouthTipVi:
      'Đầu lưỡi đặt ở gờ lợi trên y hệt /t/, bật ra nhẹ hơn và có rung cổ họng rõ ràng.',
    commonMistakeVi:
      'Bỏ mất âm cuối /d/ trong quá khứ đơn ("played", "worked" /t/, "needed") khiến người nghe không nhận ra thì quá khứ.',
    extraWords: [
      { word: 'door', ipa: '/dɔː/', vi: 'cánh cửa' },
      { word: 'read', ipa: '/riːd/', vi: 'đọc' },
      { word: 'good', ipa: '/ɡʊd/', vi: 'tốt' },
    ],
  },
  {
    id: 'ipa-ch',
    symbol: '/tʃ/',
    category: 'consonant',
    groupLabelVi: 'Phụ âm vô thanh',
    voiced: false,
    sampleWord: 'chair',
    sampleIpa: '/tʃeə/',
    sampleVi: 'cái ghế',
    mouthTipVi:
      'Chu tròn môi ra phía trước, chặn hơi bằng mặt lưỡi áp gờ lợi rồi bật mạnh luồng hơi gió "ch" dứt khoát, không rung cổ.',
    commonMistakeVi:
      'Đọc nhẹ hều như "ch" tiếng Việt không chu môi, làm "cheap" nghe mờ sang "sheep".',
    extraWords: [
      { word: 'cheap', ipa: '/tʃiːp/', vi: 'rẻ tiền' },
      { word: 'watch', ipa: '/wɒtʃ/', vi: 'xem / đồng hồ đeo tay' },
      { word: 'lunch', ipa: '/lʌntʃ/', vi: 'bữa trưa' },
    ],
  },
  {
    id: 'ipa-dj',
    symbol: '/dʒ/',
    category: 'consonant',
    groupLabelVi: 'Phụ âm hữu thanh',
    voiced: true,
    sampleWord: 'job',
    sampleIpa: '/dʒɒb/',
    sampleVi: 'công việc',
    mouthTipVi:
      'Khẩu hình chu môi và đặt lưỡi giống hệt /tʃ/, nhưng khi bật ra phải rung cổ họng mạnh — nghe như "gi" bật chắc có lực.',
    commonMistakeVi:
      'Đọc thành "zờ" hay "dờ" bẹt (đọc "Japan" thành "Da-pan", "language" mất âm cuối /dʒ/).',
    extraWords: [
      { word: 'Japan', ipa: '/dʒəˈpæn/', vi: 'Nhật Bản' },
      { word: 'orange', ipa: '/ˈɒrɪndʒ/', vi: 'quả cam' },
      { word: 'bridge', ipa: '/brɪdʒ/', vi: 'cây cầu' },
    ],
  },
  {
    id: 'ipa-k',
    symbol: '/k/',
    category: 'consonant',
    groupLabelVi: 'Phụ âm vô thanh',
    voiced: false,
    sampleWord: 'key',
    sampleIpa: '/kiː/',
    sampleVi: 'chìa khóa',
    mouthTipVi:
      'Nâng phần cuống lưỡi chạm lên vòm miệng mềm phía sau, chặn hơi rồi bật mạnh ra ngoài (không rung họng).',
    commonMistakeVi:
      'Nuốt mất âm /k/ ở cuối từ ("like", "work", "book", "speak") khiến người bản xứ không nhận ra từ.',
    extraWords: [
      { word: 'coffee', ipa: '/ˈkɒfi/', vi: 'cà phê' },
      { word: 'speak', ipa: '/spiːk/', vi: 'nói' },
      { word: 'check', ipa: '/tʃek/', vi: 'kiểm tra' },
    ],
  },
  {
    id: 'ipa-g',
    symbol: '/ɡ/',
    category: 'consonant',
    groupLabelVi: 'Phụ âm hữu thanh',
    voiced: true,
    sampleWord: 'go',
    sampleIpa: '/ɡəʊ/',
    sampleVi: 'đi',
    mouthTipVi:
      'Cuống lưỡi nâng chạm vòm mềm giống /k/, nhưng bật êm hơn kèm rung dây thanh quản.',
    commonMistakeVi:
      'Đọc âm /ɡ/ cuối từ quá gắt như thêm "gờ" hoặc bỏ hẳn không phát âm (như trong "big", "bag").',
    extraWords: [
      { word: 'good', ipa: '/ɡʊd/', vi: 'tốt' },
      { word: 'big', ipa: '/bɪɡ/', vi: 'to lớn' },
      { word: 'again', ipa: '/əˈɡen/', vi: 'lại lần nữa' },
    ],
  },
  {
    id: 'ipa-f',
    symbol: '/f/',
    category: 'consonant',
    groupLabelVi: 'Phụ âm vô thanh',
    voiced: false,
    sampleWord: 'fan',
    sampleIpa: '/fæn/',
    sampleVi: 'cái quạt / người hâm mộ',
    mouthTipVi:
      'Đặt nhẹ hàm răng cửa trên lên mặt trong môi dưới, thổi hơi đi qua khe răng-môi liên tục (KHÔNG rung cổ họng).',
    commonMistakeVi:
      'Mím hai môi đọc thành "ph" tiếng Việt hoặc bỏ rơi /f/ ở cuối từ ("life", "enough", "off").',
    extraWords: [
      { word: 'fine', ipa: '/faɪn/', vi: 'ổn / tiền phạt' },
      { word: 'coffee', ipa: '/ˈkɒfi/', vi: 'cà phê' },
      { word: 'enough', ipa: '/ɪˈnʌf/', vi: 'đủ' },
    ],
  },
  {
    id: 'ipa-v',
    symbol: '/v/',
    category: 'consonant',
    groupLabelVi: 'Phụ âm hữu thanh',
    voiced: true,
    sampleWord: 'van',
    sampleIpa: '/væn/',
    sampleVi: 'xe tải nhỏ',
    mouthTipVi:
      'Răng cửa trên chạm nhẹ môi dưới y như /f/, thổi hơi đồng thời rung cổ họng rõ ràng sao cho môi dưới hơi tê nhẹ.',
    commonMistakeVi:
      'Đọc lẫn sang /f/ (làm "van" thành "fan") hoặc đọc thành "vờ" không chạm răng, hay bỏ hẳn /v/ cuối từ ("have", "five", "live").',
    extraWords: [
      { word: 'very', ipa: '/ˈveri/', vi: 'rất' },
      { word: 'have', ipa: '/hæv/', vi: 'có' },
      { word: 'move', ipa: '/muːv/', vi: 'di chuyển' },
    ],
  },
  {
    id: 'ipa-theta',
    symbol: '/θ/',
    category: 'consonant',
    groupLabelVi: 'Phụ âm vô thanh',
    voiced: false,
    sampleWord: 'think',
    sampleIpa: '/θɪŋk/',
    sampleVi: 'suy nghĩ',
    mouthTipVi:
      'Đặt đầu lưỡi nhẹ ra giữa hai hàm răng (hơi hé nhìn thấy đầu lưỡi), thổi luồng hơi mảnh qua khe răng-lưỡi, KHÔNG rung cổ và KHÔNG đọc thành "thờ" tiếng Việt!',
    commonMistakeVi:
      'Đọc thành "thinh / thin" kiểu "thờ" tiếng Việt hoặc xì thành "sink" (/s/), làm "three" nghe thành "tree" hoặc "thank" thành "tank".',
    extraWords: [
      { word: 'three', ipa: '/θriː/', vi: 'số ba' },
      { word: 'thank', ipa: '/θæŋk/', vi: 'cảm ơn' },
      { word: 'month', ipa: '/mʌnθ/', vi: 'tháng' },
    ],
  },
  {
    id: 'ipa-eth',
    symbol: '/ð/',
    category: 'consonant',
    groupLabelVi: 'Phụ âm hữu thanh',
    voiced: true,
    sampleWord: 'this',
    sampleIpa: '/ðɪs/',
    sampleVi: 'cái này',
    mouthTipVi:
      'Đặt đầu lưỡi giữa hai hàm răng y hệt âm /θ/, nhưng thổi hơi kèm rung cổ họng mạnh — đầu lưỡi sẽ cảm thấy hơi rung nhẹ.',
    commonMistakeVi:
      'Đọc thành "dít / đít / dơ" kiểu tiếng Việt trong các từ cực phổ biến như "the, this, that, they, with".',
    extraWords: [
      { word: 'they', ipa: '/ðeɪ/', vi: 'họ' },
      { word: 'mother', ipa: '/ˈmʌðə/', vi: 'mẹ' },
      { word: 'with', ipa: '/wɪð/', vi: 'cùng với' },
    ],
  },
  {
    id: 'ipa-s',
    symbol: '/s/',
    category: 'consonant',
    groupLabelVi: 'Phụ âm vô thanh',
    voiced: false,
    sampleWord: 'sun',
    sampleIpa: '/sʌn/',
    sampleVi: 'mặt trời',
    mouthTipVi:
      'Khép hờ hai hàm răng, đầu lưỡi hướng gần gờ lợi trên (không chạm hẳn), thổi luồng hơi mảnh "xì" nhẹ không rung họng.',
    commonMistakeVi:
      'Quên đọc đuôi /s/ ở số nhiều ("books"), sở hữu ("Tom\'s") hoặc ngôi thứ 3 ("works"), khiến câu sai ngữ pháp khi nói.',
    extraWords: [
      { word: 'sink', ipa: '/sɪŋk/', vi: 'bồn rửa / chìm' },
      { word: 'bus', ipa: '/bʌs/', vi: 'xe buýt' },
      { word: 'nice', ipa: '/naɪs/', vi: 'tốt đẹp, dễ chịu' },
    ],
  },
  {
    id: 'ipa-z',
    symbol: '/z/',
    category: 'consonant',
    groupLabelVi: 'Phụ âm hữu thanh',
    voiced: true,
    sampleWord: 'zoo',
    sampleIpa: '/zuː/',
    sampleVi: 'sở thú',
    mouthTipVi:
      'Khẩu hình y hệt /s/, nhưng rung dây thanh quản rõ như tiếng ong bay "zzz".',
    commonMistakeVi:
      'Đọc tất cả chữ "s" cuối từ thành /s/ vô thanh, quên rằng "is, has, was, plays, days, easy" đều kết thúc bằng /z/ rung!',
    extraWords: [
      { word: 'easy', ipa: '/ˈiːzi/', vi: 'dễ dàng' },
      { word: 'please', ipa: '/pliːz/', vi: 'làm ơn' },
      { word: 'busy', ipa: '/ˈbɪzi/', vi: 'bận rộn' },
    ],
  },
  {
    id: 'ipa-sh',
    symbol: '/ʃ/',
    category: 'consonant',
    groupLabelVi: 'Phụ âm vô thanh',
    voiced: false,
    sampleWord: 'sheep',
    sampleIpa: '/ʃiːp/',
    sampleVi: 'con cừu',
    mouthTipVi:
      'Chu tròn hai môi về phía trước, nâng nhẹ mặt lưỡi về phía vòm miệng và thổi luồng hơi dày "shhh" (giống động tác ra hiệu giữ im lặng).',
    commonMistakeVi:
      'Không chu môi nên đọc "she" thành "see", "short" thành "sort", hoặc đọc thành /s/ bẹt.',
    extraWords: [
      { word: 'she', ipa: '/ʃiː/', vi: 'cô ấy' },
      { word: 'English', ipa: '/ˈɪŋɡlɪʃ/', vi: 'tiếng Anh' },
      { word: 'finish', ipa: '/ˈfɪnɪʃ/', vi: 'hoàn thành' },
    ],
  },
  {
    id: 'ipa-zh',
    symbol: '/ʒ/',
    category: 'consonant',
    groupLabelVi: 'Phụ âm hữu thanh',
    voiced: true,
    sampleWord: 'vision',
    sampleIpa: '/ˈvɪʒən/',
    sampleVi: 'tầm nhìn',
    mouthTipVi:
      'Chu tròn môi và nâng lưỡi giống /ʃ/, nhưng rung cổ họng liên tục tạo âm mượt và trầm (không bật gắt như /dʒ/).',
    commonMistakeVi:
      'Đọc chữ "s" trong "usually, television, decision" thành "sờ" hoặc "dờ" cứng thay vì /ʒ/ mềm.',
    extraWords: [
      { word: 'usually', ipa: '/ˈjuːʒuəli/', vi: 'thường xuyên' },
      { word: 'decision', ipa: '/dɪˈsɪʒən/', vi: 'quyết định' },
      { word: 'measure', ipa: '/ˈmeʒə/', vi: 'đo lường' },
    ],
  },
  {
    id: 'ipa-m',
    symbol: '/m/',
    category: 'consonant',
    groupLabelVi: 'Phụ âm mũi (hữu thanh)',
    voiced: true,
    sampleWord: 'man',
    sampleIpa: '/mæn/',
    sampleVi: 'người đàn ông',
    mouthTipVi:
      'Mím nhẹ hai môi lại và đẩy hơi rung đi qua đường mũi. Khi ở cuối từ ("time", "home"), nhớ khép kín môi ở cuối nhịp!',
    commonMistakeVi:
      'Bỏ quên bước khép môi ở cuối từ làm "time" nghe thành "tie" và "come" nghe gần như "cơ".',
    extraWords: [
      { word: 'morning', ipa: '/ˈmɔːnɪŋ/', vi: 'buổi sáng' },
      { word: 'home', ipa: '/həʊm/', vi: 'nhà' },
      { word: 'come', ipa: '/kʌm/', vi: 'đến' },
    ],
  },
  {
    id: 'ipa-n',
    symbol: '/n/',
    category: 'consonant',
    groupLabelVi: 'Phụ âm mũi (hữu thanh)',
    voiced: true,
    sampleWord: 'name',
    sampleIpa: '/neɪm/',
    sampleVi: 'tên',
    mouthTipVi:
      'Áp đầu lưỡi lên gờ lợi sau răng cửa trên, giữ hơi rung thoát ra bằng đường mũi.',
    commonMistakeVi:
      'Nhầm lẫn giữa /n/ và /l/ ở đầu từ (một số vùng miền Việt Nam) hoặc nuốt mất /n/ cuối từ ("fine", "plan").',
    extraWords: [
      { word: 'now', ipa: '/naʊ/', vi: 'bây giờ' },
      { word: 'plan', ipa: '/plæn/', vi: 'kế hoạch' },
      { word: 'listen', ipa: '/ˈlɪsən/', vi: 'lắng nghe' },
    ],
  },
  {
    id: 'ipa-ng',
    symbol: '/ŋ/',
    category: 'consonant',
    groupLabelVi: 'Phụ âm mũi (hữu thanh)',
    voiced: true,
    sampleWord: 'sing',
    sampleIpa: '/sɪŋ/',
    sampleVi: 'hát',
    mouthTipVi:
      'Nâng cuống lưỡi chạm lên vòm mềm phía sau (như chữ "ng" cuối từ tiếng Việt), hơi thoát qua mũi; KHÔNG bật thêm tiếng "gờ" ở cuối từ "sing / song / doing".',
    commonMistakeVi:
      'Đọc đuôi "-ing" thành "-in" (thiếu sâu) hoặc bật dư chữ "gờ" rõ thành "sing-gờ".',
    extraWords: [
      { word: 'thing', ipa: '/θɪŋ/', vi: 'đồ vật, điều' },
      { word: 'long', ipa: '/lɒŋ/', vi: 'dài, lâu' },
      { word: 'morning', ipa: '/ˈmɔːnɪŋ/', vi: 'buổi sáng' },
    ],
  },
  {
    id: 'ipa-h',
    symbol: '/h/',
    category: 'consonant',
    groupLabelVi: 'Phụ âm vô thanh',
    voiced: false,
    sampleWord: 'hat',
    sampleIpa: '/hæt/',
    sampleVi: 'cái mũ',
    mouthTipVi:
      'Mở thoáng cổ họng và thở nhẹ một làn hơi ấm ra (như hà hơi lên mặt kính), không gằn cổ hay khè mạnh.',
    commonMistakeVi:
      'Đọc quá nặng cổ họng hoặc nhầm sang đọc chữ "h" câm trong các từ như "hour" (/aʊə/) và "honest" (/ˈɒnɪst/).',
    extraWords: [
      { word: 'hello', ipa: '/həˈləʊ/', vi: 'xin chào' },
      { word: 'help', ipa: '/help/', vi: 'giúp đỡ' },
      { word: 'behind', ipa: '/bɪˈhaɪnd/', vi: 'ở phía sau' },
    ],
  },
  {
    id: 'ipa-l',
    symbol: '/l/',
    category: 'consonant',
    groupLabelVi: 'Phụ âm hữu thanh',
    voiced: true,
    sampleWord: 'light',
    sampleIpa: '/laɪt/',
    sampleVi: 'ánh sáng / nhẹ',
    mouthTipVi:
      'Đầu từ (Light L): đầu lưỡi chạm gờ lợi trên rồi thả nhanh. Cuối từ (Dark L như "feel, call"): giữ đầu lưỡi nâng chạm lợi trên và đẩy nhẹ cuống lưỡi ra sau tạo âm "ồ" trầm nhỏ.',
    commonMistakeVi:
      'Bỏ mất Dark L ở cuối từ ("feel" đọc thành "phiu", "call" thành "co", "people" thành "pi-pồ" thiếu chạm lưỡi).',
    extraWords: [
      { word: 'learn', ipa: '/lɜːn/', vi: 'học' },
      { word: 'feel', ipa: '/fiːl/', vi: 'cảm thấy' },
      { word: 'small', ipa: '/smɔːl/', vi: 'nhỏ bé' },
    ],
  },
  {
    id: 'ipa-r',
    symbol: '/r/',
    category: 'consonant',
    groupLabelVi: 'Phụ âm hữu thanh',
    voiced: true,
    sampleWord: 'right',
    sampleIpa: '/raɪt/',
    sampleVi: 'bên phải / đúng',
    mouthTipVi:
      'Chu tròn nhẹ hai môi, cuộn đầu lưỡi lùi về phía sau sao cho đầu lưỡi KHÔNG chạm vào vòm miệng hay răng — tuyệt đối không rung rờ!',
    commonMistakeVi:
      'Rung đầu lưỡi kiểu "rờ" tiếng Việt hoặc đọc thành "dờ/gờ" làm "right" lẫn sang "light" hoặc "write" bị mờ.',
    extraWords: [
      { word: 'read', ipa: '/riːd/', vi: 'đọc' },
      { word: 'try', ipa: '/traɪ/', vi: 'thử, cố gắng' },
      { word: 'sorry', ipa: '/ˈsɒri/', vi: 'xin lỗi' },
    ],
  },
  {
    id: 'ipa-w',
    symbol: '/w/',
    category: 'consonant',
    groupLabelVi: 'Bán nguyên âm (hữu thanh)',
    voiced: true,
    sampleWord: 'water',
    sampleIpa: '/ˈwɔːtə/',
    sampleVi: 'nước',
    mouthTipVi:
      'Chu tròn môi nhỏ như sắp nói chữ "u" rồi bung nhanh sang nguyên âm đứng sau ("u-o-tơ" thật nhanh, không chạm răng vào môi).',
    commonMistakeVi:
      'Đặt răng chạm môi dưới làm /w/ biến thành /v/ (nói "west" thành "vest", "wine" thành "vine").',
    extraWords: [
      { word: 'week', ipa: '/wiːk/', vi: 'tuần lễ' },
      { word: 'wait', ipa: '/weɪt/', vi: 'chờ đợi' },
      { word: 'always', ipa: '/ˈɔːlweɪz/', vi: 'luôn luôn' },
    ],
  },
  {
    id: 'ipa-j',
    symbol: '/j/',
    category: 'consonant',
    groupLabelVi: 'Bán nguyên âm (hữu thanh)',
    voiced: true,
    sampleWord: 'yes',
    sampleIpa: '/jes/',
    sampleVi: 'vâng, đúng vậy',
    mouthTipVi:
      'Nâng phần giữa lưỡi sát vòm miệng cứng rồi trượt nhanh xuống nguyên âm kế tiếp — giống tiếng "i" lướt cực nhanh, KHÔNG phải chữ "j" đọc là "dờ".',
    commonMistakeVi:
      'Nhầm ký hiệu IPA /j/ với chữ cái J (đọc "yes" thành "dét" hoặc "dét-sờ" nặng nề). Lưu ý: trong IPA, /j/ là âm "y" trong "yes", còn âm "j" trong "job" viết là /dʒ/!',
    extraWords: [
      { word: 'you', ipa: '/juː/', vi: 'bạn' },
      { word: 'year', ipa: '/jɪə/', vi: 'năm' },
      { word: 'use', ipa: '/juːz/', vi: 'sử dụng' },
    ],
  },
];

export const ALL_IPA_SOUNDS: IpaSound[] = [
  ...IPA_VOWELS,
  ...IPA_DIPHTHONGS,
  ...IPA_CONSONANTS,
];

/* ============================================================================
 * 2. MINIMAL PAIRS (10 Classic Pairs Confused by Vietnamese Learners)
 * ============================================================================ */

export const MINIMAL_PAIRS: MinimalPair[] = [
  {
    id: 'mp-ship-sheep',
    soundContrast: '/ɪ/ vs /iː/',
    titleVi: 'Âm i ngắn thả lỏng vs i dài căng miệng',
    tipVi:
      'Nghe độ dài và độ thả lỏng: "ship" ngắn, gọn, hơi trầm; "sheep" kéo dài rõ và sáng hơn.',
    left: {
      word: 'ship',
      ipa: '/ʃɪp/',
      vi: 'con tàu thủy',
      exampleEn: 'The ship arrives at noon.',
      exampleVi: 'Con tàu cập bến vào buổi trưa.',
    },
    right: {
      word: 'sheep',
      ipa: '/ʃiːp/',
      vi: 'con cừu',
      exampleEn: 'There are white sheep on the hill.',
      exampleVi: 'Có những chú cừu trắng trên đồi.',
    },
  },
  {
    id: 'mp-live-leave',
    soundContrast: '/ɪ/ vs /iː/',
    titleVi: 'Sống (ngắn) vs Rời đi (dài)',
    tipVi:
      'Người Việt hay nói "I live here" nghe thành "I leave here" (tôi rời khỏi đây). Thả lỏng môi, ngắt nhanh khi nói "live"!',
    left: {
      word: 'live',
      ipa: '/lɪv/',
      vi: 'sống, sinh sống',
      exampleEn: 'I live in Da Nang.',
      exampleVi: 'Tôi sống ở Đà Nẵng.',
    },
    right: {
      word: 'leave',
      ipa: '/liːv/',
      vi: 'rời đi, để lại',
      exampleEn: 'We leave at seven tomorrow.',
      exampleVi: 'Ngày mai chúng tôi rời đi lúc 7 giờ.',
    },
  },
  {
    id: 'mp-bad-bed',
    soundContrast: '/æ/ vs /e/',
    titleVi: 'Âm e-a bẹt rộng miệng vs âm e gọn',
    tipVi:
      'Hạ cằm mở rộng khi nói "bad" (nghe có độ mở của chữ "a"); "bed" miệng khép vừa phải và gọn hơn nhiều.',
    left: {
      word: 'bad',
      ipa: '/bæd/',
      vi: 'tệ, xấu',
      exampleEn: 'I had a bad headache today.',
      exampleVi: 'Hôm nay tôi bị đau đầu khá tệ.',
    },
    right: {
      word: 'bed',
      ipa: '/bed/',
      vi: 'cái giường',
      exampleEn: 'Go to bed early tonight.',
      exampleVi: 'Tối nay đi ngủ sớm nhé.',
    },
  },
  {
    id: 'mp-think-sink',
    soundContrast: '/θ/ vs /s/',
    titleVi: 'Lưỡi giữa hai răng /θ/ vs xì hơi /s/',
    tipVi:
      '"Think" có luồng hơi mềm, dày hơn do lưỡi chạm khe răng; "sink" có tiếng xì sắc và mảnh rõ rệt ở răng.',
    left: {
      word: 'think',
      ipa: '/θɪŋk/',
      vi: 'suy nghĩ, cho rằng',
      exampleEn: 'Let me think for a second.',
      exampleVi: 'Để tôi nghĩ một chút nhé.',
    },
    right: {
      word: 'sink',
      ipa: '/sɪŋk/',
      vi: 'bồn rửa / chìm xuống',
      exampleEn: 'Put the cups in the sink.',
      exampleVi: 'Hãy đặt mấy cái cốc vào bồn rửa.',
    },
  },
  {
    id: 'mp-three-tree',
    soundContrast: '/θ/ vs /t/',
    titleVi: 'Thổi hơi /θ/ vs bật hơi gờ lợi /t/',
    tipVi:
      '"Three" bắt đầu bằng làn hơi thổi êm qua đầu lưỡi giữa hai răng; "tree" bắt đầu bằng tiếng bật chắc /t/ rồi nối sang /r/.',
    left: {
      word: 'three',
      ipa: '/θriː/',
      vi: 'số ba',
      exampleEn: 'I need three tickets, please.',
      exampleVi: 'Cho tôi ba tấm vé nhé.',
    },
    right: {
      word: 'tree',
      ipa: '/triː/',
      vi: 'cái cây',
      exampleEn: 'We sat under a big tree.',
      exampleVi: 'Chúng tôi ngồi dưới một tán cây lớn.',
    },
  },
  {
    id: 'mp-light-right',
    soundContrast: '/l/ vs /r/',
    titleVi: 'Lưỡi chạm lợi /l/ vs lưỡi cuộn không chạm /r/',
    tipVi:
      'Khi nói "light", đầu lưỡi gõ nhẹ lên lợi trên, âm sáng; khi nói "right", môi hơi chu và lưỡi cuộn lùi vào trong, âm trầm tròn.',
    left: {
      word: 'light',
      ipa: '/laɪt/',
      vi: 'ánh sáng / nhẹ',
      exampleEn: 'Please turn on the light.',
      exampleVi: 'Làm ơn bật đèn lên giúp tôi.',
    },
    right: {
      word: 'right',
      ipa: '/raɪt/',
      vi: 'bên phải / đúng',
      exampleEn: 'Turn right at the next corner.',
      exampleVi: 'Rẽ phải ở góc đường tiếp theo.',
    },
  },
  {
    id: 'mp-fan-van',
    soundContrast: '/f/ vs /v/',
    titleVi: 'Vô thanh chỉ có hơi /f/ vs hữu thanh rung họng /v/',
    tipVi:
      'Khẩu hình răng trên chạm môi dưới giống hệt nhau; chỉ khác "van" có tiếng rung trầm ở cổ họng ngay từ khoảnh khắc đầu tiên.',
    left: {
      word: 'fan',
      ipa: '/fæn/',
      vi: 'cái quạt / người hâm mộ',
      exampleEn: 'Turn on the fan, it is warm.',
      exampleVi: 'Bật quạt lên đi, trời hơi nóng.',
    },
    right: {
      word: 'van',
      ipa: '/væn/',
      vi: 'xe tải nhỏ',
      exampleEn: 'The delivery van is outside.',
      exampleVi: 'Xe giao hàng đang đỗ bên ngoài.',
    },
  },
  {
    id: 'mp-cheap-sheep',
    soundContrast: '/tʃ/ vs /ʃ/',
    titleVi: 'Bật dứt khoát /tʃ/ vs thổi trượt dài /ʃ/',
    tipVi:
      '"Cheap" có điểm chặn rồi bật "ch" rất sắc ở đầu; "sheep" là luồng hơi xì mượt "shhh" liền mạch không có tiếng bật.',
    left: {
      word: 'cheap',
      ipa: '/tʃiːp/',
      vi: 'rẻ tiền',
      exampleEn: 'This ramen shop is really cheap.',
      exampleVi: 'Quán mì ramen này rẻ thật đấy.',
    },
    right: {
      word: 'sheep',
      ipa: '/ʃiːp/',
      vi: 'con cừu',
      exampleEn: 'Count sheep if you cannot sleep.',
      exampleVi: 'Hãy đếm cừu nếu bạn không ngủ được.',
    },
  },
  {
    id: 'mp-hat-heart',
    soundContrast: '/æ/ vs /ɑː/',
    titleVi: 'Âm e bẹt ngắn /æ/ vs âm a sâu dài /ɑː/',
    tipVi:
      '"Hat" ngắn và bẹt ngang về phía trước miệng; "heart" mở sâu trong họng và kéo dài rõ (giọng Mỹ có thêm âm /r/ cuối).',
    left: {
      word: 'hat',
      ipa: '/hæt/',
      vi: 'cái mũ',
      exampleEn: 'Don’t forget your sun hat.',
      exampleVi: 'Đừng quên chiếc mũ che nắng nhé.',
    },
    right: {
      word: 'heart',
      ipa: '/hɑːt/',
      vi: 'trái tim',
      exampleEn: 'My heart was beating so fast.',
      exampleVi: 'Tim tôi lúc đó đập nhanh lắm.',
    },
  },
  {
    id: 'mp-full-fool',
    soundContrast: '/ʊ/ vs /uː/',
    titleVi: 'Âm u ngắn thả lỏng /ʊ/ vs u dài chu môi /uː/',
    tipVi:
      '"Full" ngắn gọn, môi gần như giữ nguyên (nhiều người nghe thoáng gần như "phơ-ồ"); "fool" chu môi tròn rõ và kéo dài âm "u".',
    left: {
      word: 'full',
      ipa: '/fʊl/',
      vi: 'đầy, no bụng',
      exampleEn: 'Thanks, I am completely full.',
      exampleVi: 'Cảm ơn nhé, tôi ăn no căng rồi.',
    },
    right: {
      word: 'fool',
      ipa: '/fuːl/',
      vi: 'kẻ ngốc / đánh lừa',
      exampleEn: 'Do not let the low price fool you.',
      exampleVi: 'Đừng để mức giá rẻ đánh lừa bạn.',
    },
  },
];

/* ============================================================================
 * 3. 6 FOUNDATIONAL ENGLISH GRAMMAR LESSONS (Rebuilding English from Zero)
 * ============================================================================ */

export const ENGLISH_GRAMMAR_LESSONS: EnglishGrammarLesson[] = [
  {
    id: 'en-g1',
    step: 1,
    shortTitle: 'Khung S–V–O & Bẫy "to be"',
    title: 'Khung xương S–V–O & Bẫy động từ "to be" vs động từ thường',
    durationMin: 6,
    goalVi:
      'Nắm chắc xương sống mọi câu tiếng Anh (Chủ ngữ – Động từ – Tân ngữ) và chữa dứt điểm hai lỗi kinh điển: quên "to be" trước tính từ ("I tired") và nhét thừa "to be" trước động từ thường ("I am go").',
    whyLearnersStruggleVi:
      'Trong tiếng Việt, tính từ đứng một mình làm vị ngữ được ngay ("Tôi mệt", "Cô ấy vui") nên ta hay dịch thẳng thành "I tired". Ngược lại, khi nhớ mang máng phải có "am/is/are", người học lại ghép luôn vào động từ hành động thành "I am go to work" — đây là lỗi gốc khiến câu bị gãy ngay từ đầu.',
    visualFormulaTitle: 'Hai nhánh động từ không bao giờ đi lẫn nhau (ở thì hiện tại đơn)',
    visualFormulaParts: [
      { label: 'Chủ ngữ (S)', detail: 'I / You / She / The train', role: 'subject' },
      {
        label: 'Nhánh 1: to be (am/is/are)',
        detail: 'Đi với Tính từ · Danh từ · Nơi chốn',
        role: 'aux',
      },
      {
        label: 'HOẶC Nhánh 2: Động từ thường',
        detail: 'work / eat / study (chia -s/es với he/she/it)',
        role: 'verb',
      },
      { label: 'Phần bổ sung (O / Nơi chốn)', detail: 'happy · a student · English', role: 'object' },
    ],
    visualFormulaNoteVi:
      'Mỗi câu tiếng Anh chuẩn BẮT BUỘC có đúng 1 động từ chính: nếu mô tả trạng thái/nghề nghiệp/vị trí → dùng "am/is/are". Nếu diễn tả hành động → dùng động từ thường, KHÔNG kẹp "am/is/are" ở trước (trừ khi động từ có đuôi -ing).',
    mentalModelItems: [
      {
        badge: 'Nhánh A · Trạng thái',
        title: 'S + am / is / are + Tính từ / Danh từ / Vị trí',
        detail: 'Ví dụ: I am tired. · She is a nurse. · We are at home.',
      },
      {
        badge: 'Nhánh B · Hành động',
        title: 'S + V (hoặc V-s/es) + Tân ngữ',
        detail: 'Ví dụ: I drink coffee. · He works in Tokyo. (Tuyệt đối KHÔNG nói "He is work").',
      },
    ],
    comparisonRows: [
      {
        tag: 'Trạng thái (to be + tính từ)',
        en: 'I am tired today.',
        ipa: '/aɪ æm ˈtaɪəd təˈdeɪ/',
        jp: '今日は疲れています。',
        jpReading: 'Kyō wa tsukarete imasu.',
        viAccurate: 'Hôm nay tôi thấy mệt.',
        viLiteralContrast: 'Sai hay gặp: "I tired today" (thiếu động từ "am").',
      },
      {
        tag: 'Nghề nghiệp (to be + danh từ)',
        en: 'She is a designer.',
        ipa: '/ʃiː ɪz ə dɪˈzaɪnə/',
        jp: '彼女はデザイナーです。',
        jpReading: 'Kanojo wa dezainā desu.',
        viAccurate: 'Cô ấy là nhà thiết kế.',
        viLiteralContrast: 'Nhớ cả "is" lẫn mạo từ "a" trước danh từ nghề nghiệp số ít.',
      },
      {
        tag: 'Hành động (động từ thường)',
        en: 'I go to work by bus.',
        ipa: '/aɪ ɡəʊ tə wɜːk baɪ bʌs/',
        jp: 'バスで仕事に行きます。',
        jpReading: 'Basu de shigoto ni ikimasu.',
        viAccurate: 'Tôi đi làm bằng xe buýt.',
        viLiteralContrast: 'Sai hay gặp: "I am go to work" (nhét thừa "am" trước "go").',
      },
      {
        tag: 'Ngôi thứ 3 số ít (+s/es)',
        en: 'He drinks green tea every morning.',
        ipa: '/hiː drɪŋks ɡriːn tiː ˈevri ˈmɔːnɪŋ/',
        jp: '彼は毎朝緑茶を飲みます。',
        jpReading: 'Kare wa maiasa ryokucha o nomimasu.',
        viAccurate: 'Mỗi sáng anh ấy đều uống trà xanh.',
        viLiteralContrast: 'Với he / she / it / 1 người, động từ thường phải thêm -s/-es.',
      },
    ],
    keyRules: [
      'Không có câu tiếng Anh hoàn chỉnh nào thiếu động từ. Tính từ (tired, busy, ready) KHÔNG tự làm động từ được — phải nhờ am/is/are đứng trước.',
      'Không đặt "am / is / are" trước động từ nguyên mẫu ("I am agree" là sai → đúng là "I agree").',
      'Tiếng Anh xếp theo trật tự S – V – O (Tôi uống trà), giống tiếng Việt nhưng ngược với tiếng Nhật S – O – V (Tôi trà uống).',
      'Với chủ ngữ số ít ngôi 3 (he, she, it, my friend), nhớ bật rõ đuôi -s/-es ở động từ thường.',
    ],
    sampleSentenceForTranslator: 'She works in Tokyo and she is very busy.',
    questions: [
      {
        id: 'en-g1-q1',
        promptVi: 'Câu nào dưới đây viết ĐÚNG ngữ pháp cho ý "Tôi đồng ý với bạn"?',
        options: ['I am agree with you.', 'I agree with you.', 'I agreeing with you.', 'I is agree with you.'],
        correctIndex: 1,
        explanationVi:
          '"Agree" là động từ thường (đồng ý), nên đứng ngay sau chủ ngữ "I" → "I agree with you." Tuyệt đối không chèn "am" vào trước "agree".',
      },
      {
        id: 'en-g1-q2',
        promptVi: 'Điền phần đúng cho câu "Cà phê này rất ngon":',
        sentenceWithBlank: 'This coffee ___ really good.',
        options: ['are', 'does', 'is', 'không cần điền gì'],
        correctIndex: 2,
        explanationVi:
          '"Good" là tính từ, không phải động từ; chủ ngữ "This coffee" là danh từ không đếm được (số ít) nên bắt buộc dùng "is".',
      },
      {
        id: 'en-g1-q3',
        promptVi: 'Chọn câu đúng cho ý "Anh trai tôi sống ở Hà Nội":',
        options: [
          'My brother is live in Hanoi.',
          'My brother live in Hanoi.',
          'My brother lives in Hanoi.',
          'My brother living in Hanoi.',
        ],
        correctIndex: 2,
        explanationVi:
          '"My brother" tương đương ngôi "he" (số ít) và "live" là động từ thường → phải chia thành "lives", không thêm "is".',
      },
    ],
  },
  {
    id: 'en-g2',
    step: 2,
    shortTitle: '6 Thì cốt lõi giao tiếp',
    title: '6 Thì cốt lõi dùng trong 90% giao tiếp hằng ngày',
    durationMin: 8,
    goalVi:
      'Thay vì học vẹt 12 thì rối rắm, làm chủ dứt điểm 6 thì xuất hiện trong 90% cuộc hội thoại, email và bài đọc tiếng Anh — hiểu rõ trục thời gian của từng thì.',
    whyLearnersStruggleVi:
      'Tiếng Việt không đổi dạng động từ theo thời gian mà chỉ thêm "đang / đã / sẽ". Vì thế người học hay nhầm Past Simple ("đã xảy ra và chấm dứt") với Present Perfect ("đã xảy ra nhưng còn nối sang hiện tại"), và hay lẫn "will" với "be going to".',
    visualFormulaTitle: 'Trục thời gian 6 thì cốt lõi cùng động từ "study" (học)',
    visualFormulaParts: [
      { label: 'Quá khứ chốt xong', detail: 'studied (Past Simple)', role: 'time' },
      { label: 'Quá khứ → Hiện tại', detail: 'have studied (Present Perfect)', role: 'aux' },
      { label: 'Thói quen / Sự thật', detail: 'study / studies (Present Simple)', role: 'verb' },
      { label: 'Đang diễn ra lúc nói', detail: 'am studying (Present Cont.)', role: 'object' },
      { label: 'Tương lai & Kế hoạch', detail: 'will study / am going to study', role: 'modifier' },
    ],
    visualFormulaNoteVi:
      'Mẹo đọc hiểu nhanh: vừa thấy dạng động từ, hãy đặt nó lên trục thời gian trước khi dịch nghĩa — bạn sẽ không còn nhầm "đang làm", "đã làm xong" với "đã làm từ trước tới giờ".',
    mentalModelItems: [
      {
        badge: 'Quá khứ · Đã khép lại',
        title: 'Past Simple (V-ed / V2) — có mốc thời gian cụ thể',
        detail: 'yesterday, last week, in 2022 → Chuyện xong hẳn rồi, không nối sang hiện tại.',
      },
      {
        badge: 'Cầu nối · Quá khứ → Nay',
        title: 'Present Perfect (have/has + V3) — trải nghiệm & kết quả hiện tại',
        detail: 'since, for, already, yet, ever → Nhấn mạnh kết quả còn lưu lại ngay lúc này.',
      },
      {
        badge: 'Tương lai · Tức thì vs Dự định',
        title: 'will (nảy ra lúc nói / hứa) vs be going to (đã lên kế hoạch sẵn)',
        detail: '"I\'ll call you now" (vừa quyết) khác "I\'m going to visit Kyoto next month" (đã lên lịch).',
      },
    ],
    comparisonRows: [
      {
        tag: '1. Hiện tại đơn (Thói quen)',
        en: 'I study English every night.',
        ipa: '/aɪ ˈstʌdi ˈɪŋɡlɪʃ ˈevri naɪt/',
        jp: '毎晩英語を勉強します。',
        jpReading: 'Maiban eigo o benkyō shimasu.',
        viAccurate: 'Tối nào tôi cũng học tiếng Anh.',
        viLiteralContrast: 'Dùng cho lịch lặp lại, sự thật — không phải việc đang làm ngay giây này.',
      },
      {
        tag: '2. Hiện tại tiếp diễn (Ngay lúc này)',
        en: 'I am studying English right now.',
        ipa: '/aɪ æm ˈstʌdiɪŋ ˈɪŋɡlɪʃ raɪt naʊ/',
        jp: '今、英語を勉強しています。',
        jpReading: 'Ima, eigo o benkyō shite imasu.',
        viAccurate: 'Ngay lúc này tôi đang học tiếng Anh.',
        viLiteralContrast: 'Bắt buộc có đủ cặp "am/is/are + V-ing" (thiếu 1 trong 2 đều sai).',
      },
      {
        tag: '3. Quá khứ đơn (Đã xong hẳn)',
        en: 'I studied for two hours yesterday.',
        ipa: '/aɪ ˈstʌdid fə tuː aʊəz ˈjestədeɪ/',
        jp: '昨日2時間勉強しました。',
        jpReading: 'Kinō ni-jikan benkyō shimashita.',
        viAccurate: 'Hôm qua tôi đã học 2 tiếng.',
        viLiteralContrast: 'Có "yesterday" (mốc quá khứ đóng) → chỉ dùng Quá khứ đơn, KHÔNG dùng "have studied".',
      },
      {
        tag: '4. Tương lai "will" (Quyết ngay lúc nói)',
        en: 'It is raining. I will take a taxi.',
        ipa: '/ɪt ɪz ˈreɪnɪŋ aɪ wɪl teɪk ə ˈtæksi/',
        jp: '雨が降っています。タクシーに乗ります。',
        jpReading: 'Ame ga futte imasu. Takushī ni norimasu.',
        viAccurate: 'Trời đang mưa rồi. Để tôi bắt taxi luôn.',
        viLiteralContrast: 'Quyết định phát sinh tức thì ngay khi nhìn thấy trời mưa.',
      },
      {
        tag: '5. Tương lai "be going to" (Kế hoạch sẵn)',
        en: 'I am going to take the JLPT next year.',
        ipa: '/aɪ æm ˈɡəʊɪŋ tə teɪk ðə dʒeɪ el piː tiː nekst jɪə/',
        jp: '来年JLPTを受けるつもりです。',
        jpReading: 'Rainen JLPT o ukeru tsumori desu.',
        viAccurate: 'Năm sau tôi dự định sẽ thi JLPT.',
        viLiteralContrast: 'Đã có kế hoạch từ trước — dịch tự nhiên là "dự định sẽ / sắp".',
      },
      {
        tag: '6. Hiện tại hoàn thành (Nối tới hiện tại)',
        en: 'I have lived here for five years.',
        ipa: '/aɪ hæv lɪvd hɪə fə faɪv jɪəz/',
        jp: 'ここに5年間住んでいます。',
        jpReading: 'Koko ni go-nenkan sunde imasu.',
        viAccurate: 'Tôi đã sống ở đây được 5 năm rồi (và hiện vẫn đang sống).',
        viLiteralContrast: 'Không dịch là "đã từng sống xong rồi" — hành động vẫn kéo tới bây giờ!',
      },
    ],
    keyRules: [
      'Thấy mốc thời gian đã đóng (yesterday, last night, 2 days ago, in 2020) → dùng ngay Quá khứ đơn (V-ed/V2).',
      'Thấy "for + khoảng thời gian", "since + mốc bắt đầu", "already / yet / ever" → ưu tiên Hiện tại hoàn thành (have/has + V3).',
      'Hiện tại tiếp diễn luôn cần đủ 2 mảnh: be (am/is/are) + V-ing. Thiếu "be" hay thiếu "-ing" đều sai.',
      '"Will" dùng cho quyết định nảy ra tức thì, lời hứa, dự đoán chung; "be going to" dùng cho kế hoạch đã định sẵn.',
    ],
    sampleSentenceForTranslator: 'I have studied Japanese for two months and I am going to visit Osaka next spring.',
    questions: [
      {
        id: 'en-g2-q1',
        promptVi: 'Điền thì đúng cho câu: "Hôm qua tôi đã gặp thầy giáo cũ ở nhà ga."',
        sentenceWithBlank: 'I ___ my old teacher at the station yesterday.',
        options: ['meet', 'have met', 'met', 'am meeting'],
        correctIndex: 2,
        explanationVi:
          'Có mốc thời gian đã khép lại "yesterday" nên dùng Quá khứ đơn "met", không dùng Hiện tại hoàn thành "have met".',
      },
      {
        id: 'en-g2-q2',
        promptVi: 'Câu "She has lost her keys" cho người nghe biết điều gì ở hiện tại?',
        options: [
          'Cô ấy mất chìa khóa tuần trước nhưng đã tìm lại được.',
          'Cô ấy làm mất chìa khóa và HIỆN TẠI vẫn chưa có chìa khóa.',
          'Cô ấy sắp làm mất chìa khóa.',
          'Cô ấy thường xuyên mất chìa khóa mỗi ngày.',
        ],
        correctIndex: 1,
        explanationVi:
          'Hiện tại hoàn thành ("has lost") nhấn mạnh kết quả đang ảnh hưởng trực tiếp tới lúc nói: bây giờ cô ấy vẫn đang không vào nhà được.',
      },
      {
        id: 'en-g2-q3',
        promptVi: 'Bạn nghe điện thoại rung và nói ngay "Để tôi nghe máy cho!" — chọn câu tự nhiên nhất:',
        options: [
          'I answer it!',
          'I am going to answer it!',
          'I will answer it!',
          'I have answered it!',
        ],
        correctIndex: 2,
        explanationVi:
          'Quyết định tức thì nảy ra ngay tại thời điểm nói luôn dùng "will" ("I\'ll answer it!").',
      },
    ],
  },
  {
    id: 'en-g3',
    step: 3,
    shortTitle: 'Hỏi & Phủ định (do/does/did + Wh-)',
    title: 'Hỏi & Phủ định chuẩn (`do / does / did` + 6 từ hỏi Wh-)',
    durationMin: 6,
    goalVi:
      'Đặt câu hỏi và nói câu phủ định phản xạ tức thì mà không bị sai thì kép (như "Did you went?" hay "She doesn\'t likes").',
    whyLearnersStruggleVi:
      'Tiếng Việt chỉ cần thêm chữ "không" vào trước động từ ("Tôi không biết") hoặc thêm "phải không / à" ở cuối câu. Trong khi đó tiếng Anh dùng trợ động từ gác cổng (do / does / did) gánh toàn bộ dấu hiệu thì và ngôi — nếu không nắm quy tắc "trả động từ về nguyên mẫu", ta rất hay chia 2 lần.',
    visualFormulaTitle: 'Công thức vàng: Trợ động từ gánh thì → Động từ chính về nguyên mẫu',
    visualFormulaParts: [
      { label: 'Từ hỏi Wh- (tùy chọn)', detail: 'What / Where / When / Who / Why / How', role: 'modifier' },
      { label: 'Trợ động từ gác cổng', detail: 'do / does (hiện tại) · did (quá khứ)', role: 'aux' },
      { label: 'Chủ ngữ (S)', detail: 'you / she / they', role: 'subject' },
      { label: 'Động từ NGUYÊN MẪU', detail: 'go · work · eat (KHÔNG -s, KHÔNG -ed)', role: 'verb' },
    ],
    visualFormulaNoteVi:
      'Quy tắc không bao giờ phá vỡ: hễ trong câu đã có "do / does / did" (hoặc "don\'t / doesn\'t / didn\'t"), động từ chính phía sau BẮT BUỘC trở về nguyên mẫu gốc!',
    mentalModelItems: [
      {
        badge: '6 Từ hỏi Wh-',
        title: 'What (cái gì) · Where (ở đâu) · When (khi nào) · Who (ai) · Why (tại sao) · How (như thế nào)',
        detail: 'Luôn đứng đầu câu hỏi, theo ngay sau là trợ động từ (do/does/did) hoặc to be (am/is/are).',
      },
      {
        badge: 'Ngoại lệ "to be"',
        title: 'Câu có "am / is / are / was / were" tự đảo ra trước, KHÔNG mượn "do/does/did"',
        detail: 'Đúng: "Are you ready?" / "She isn\'t tired." — Sai: "Do you are ready?".',
      },
    ],
    comparisonRows: [
      {
        tag: 'Phủ định hiện tại (doesn\'t)',
        en: 'He does not eat spicy food.',
        ipa: '/hiː dʌz nɒt iːt ˈspaɪsi fuːd/',
        jp: '彼は辛い食べ物を食べません。',
        jpReading: 'Kare wa karai tabemono o tabemasen.',
        viAccurate: 'Anh ấy không ăn đồ cay.',
        viLiteralContrast: 'Sai hay gặp: "He no eat" hoặc "He doesn\'t eats" (dư -s).',
      },
      {
        tag: 'Câu hỏi Có/Không quá khứ (Did)',
        en: 'Did you sleep well last night?',
        ipa: '/dɪd juː sliːp wel lɑːst naɪt/',
        jp: '昨夜よく眠れましたか。',
        jpReading: 'Sakuya yoku nemuremashita ka.',
        viAccurate: 'Tối qua bạn ngủ có ngon không?',
        viLiteralContrast: 'Sai hay gặp: "Did you slept well?" — "Did" đã mang thì quá khứ nên dùng "sleep" nguyên mẫu!',
      },
      {
        tag: 'Câu hỏi Wh- + do',
        en: 'Where do you usually buy groceries?',
        ipa: '/weə duː juː ˈjuːʒuəli baɪ ˈɡrəʊsəriz/',
        jp: '普段どこで食料品を買いますか。',
        jpReading: 'Fudan doko de shokuryōhin o kaimasu ka.',
        viAccurate: 'Bạn thường mua thực phẩm ở đâu?',
        viLiteralContrast: 'Tiếng Việt để "ở đâu" ở cuối câu, tiếng Anh đưa "Where" lên đầu + mượn "do".',
      },
      {
        tag: 'Câu hỏi với "to be" (tự đảo)',
        en: 'Why are you late today?',
        ipa: '/waɪ ɑː juː leɪt təˈdeɪ/',
        jp: '今日はなぜ遅れたのですか。',
        jpReading: 'Kyō wa naze okureta no desu ka.',
        viAccurate: 'Hôm nay sao bạn đến muộn vậy?',
        viLiteralContrast: 'Vì "late" là tính từ nên đảo thẳng "are" ra trước "you", không dùng "do".',
      },
    ],
    keyRules: [
      'Với động từ thường: phủ định dùng "don\'t / doesn\'t / didn\'t + V nguyên mẫu", câu hỏi đảo "Do / Does / Did" lên trước chủ ngữ.',
      'Một khi đã có "does" hoặc "did" làm người gác cổng, động từ chính lập tức cởi bỏ đuôi -s/-ed để về dạng nguyên mẫu.',
      'Với câu dùng "to be" (am/is/are/was/were), chỉ cần thêm "not" sau to be để phủ định và đảo to be lên trước chủ ngữ để hỏi.',
      'Từ hỏi Wh- luôn đứng đầu câu tiếng Anh, kể cả khi tiếng Việt đặt ở cuối câu ("Bạn thích gì?" → "What do you like?").',
    ],
    sampleSentenceForTranslator: 'Why did you not tell me where the station is?',
    questions: [
      {
        id: 'en-g3-q1',
        promptVi: 'Chọn câu hỏi ĐÚNG cho ý "Hôm qua bạn đi đâu vậy?"',
        options: [
          'Where you went yesterday?',
          'Where did you went yesterday?',
          'Where did you go yesterday?',
          'Where do you went yesterday?',
        ],
        correctIndex: 2,
        explanationVi:
          'Câu hỏi quá khứ với động từ thường cần cấu trúc "Where + did + S + V nguyên mẫu" → "Where did you go yesterday?".',
      },
      {
        id: 'en-g3-q2',
        promptVi: 'Sửa câu sai "She doesn\'t likes coffee" thành câu đúng:',
        options: [
          'She no likes coffee.',
          'She don\'t like coffee.',
          'She isn\'t like coffee.',
          'She doesn\'t like coffee.',
        ],
        correctIndex: 3,
        explanationVi:
          'Ngôi "she" mượn "doesn\'t", và "like" trở về nguyên mẫu không thêm -s → "She doesn\'t like coffee."',
      },
      {
        id: 'en-g3-q3',
        promptVi: 'Điền từ đúng để hỏi: "Bạn có rảnh vào chiều mai không?"',
        sentenceWithBlank: '___ you free tomorrow afternoon?',
        options: ['Do', 'Are', 'Does', 'Did'],
        correctIndex: 1,
        explanationVi:
          '"Free" (rảnh rỗi) là tính từ, không phải động từ thường, nên ta dùng động từ to be đảo lên đầu → "Are you free...?".',
      },
    ],
  },
  {
    id: 'en-g4',
    step: 4,
    shortTitle: 'Mạo từ a/an/the & in/on/at',
    title: 'Mạo từ `a / an / the` & Kim tự tháp giới từ `in / on / at`',
    durationMin: 7,
    goalVi:
      'Hết cảnh đoán mò khi nào thêm "a/an/the" và dùng chuẩn giới từ thời gian – không gian "in / on / at" chỉ với một mô hình kim tự tháp 3 tầng.',
    whyLearnersStruggleVi:
      'Tiếng Việt không có mạo từ "a/an/the" nên ta hay viết trần "I bought book". Đồng thời cả "in", "on", "at" khi dịch sang tiếng Việt đều hay nói chung là "ở" hoặc "vào" ("vào năm 2026", "vào thứ Hai", "vào lúc 8 giờ") nên cực kỳ dễ dùng lẫn.',
    visualFormulaTitle: 'Kim tự tháp 3 tầng: Từ rộng nhất (IN) → bề mặt (ON) → điểm chính xác (AT)',
    visualFormulaParts: [
      { label: 'IN (Bao rộng / Bên trong)', detail: 'Năm · Tháng · Mùa · Quốc gia · Phòng kín', role: 'time' },
      { label: 'ON (Bề mặt / Ngày cụ thể)', detail: 'Thứ · Ngày tháng · Mặt bàn · Tên đường', role: 'modifier' },
      { label: 'AT (Điểm chính xác)', detail: 'Giờ cụ thể · Số nhà · Điểm mốc (at home)', role: 'verb' },
    ],
    visualFormulaNoteVi:
      'Còn với mạo từ: Danh từ đếm được số ít KHÔNG ĐƯỢC đi một mình — nhắc lần đầu / 1 cái bất kỳ dùng "a/an" ("an" trước âm nguyên âm: an hour, an apple); cả hai người đều đã biết rõ cái nào dùng "the".',
    mentalModelItems: [
      {
        badge: 'Tầng đáy · IN',
        title: 'Khung bao lớn: in 2026 · in May · in the morning · in Vietnam · in the bag',
        detail: 'Cứ hình dung bạn nằm lọt BÊN TRONG một khoảng thời gian dài hoặc một không gian có ranh giới.',
      },
      {
        badge: 'Tầng giữa · ON',
        title: 'Bề mặt / 1 ngày cụ thể: on Monday · on May 5th · on the table · on the bus',
        detail: 'Chạm lên bề mặt phẳng, hoặc gắn với đúng 1 ngày/thứ cụ thể trên lịch.',
      },
      {
        badge: 'Đỉnh chóp · AT',
        title: 'Điểm chấm chính xác: at 7:30 · at noon · at the station · at work',
        detail: 'Một chấm kim đồng hồ cụ thể hoặc một tọa độ điểm hẹn trên bản đồ.',
      },
    ],
    comparisonRows: [
      {
        tag: 'a / an → lần đầu · the → đã xác định',
        en: 'I bought a notebook. The notebook is blue.',
        ipa: '/aɪ bɔːt ə ˈnəʊtbʊk ðə ˈnəʊtbʊk ɪz bluː/',
        jp: 'ノートを買いました。そのノートは青いです。',
        jpReading: 'Nōto o kaimashita. Sono nōto wa aoi desu.',
        viAccurate: 'Tôi mới mua một quyển sổ. Quyển sổ đó màu xanh dương.',
        viLiteralContrast: 'Lần 1 người nghe chưa biết quyển nào → "a". Lần 2 đã biết chính quyển vừa mua → "the".',
      },
      {
        tag: 'IN (tháng / thành phố)',
        en: 'We moved to Tokyo in April.',
        ipa: '/wiː muːvd tə ˈtəʊkjəʊ ɪn ˈeɪprəl/',
        jp: '4月に東京へ引っ越しました。',
        jpReading: 'Shigatsu ni Tōkyō e hikkoshimashita.',
        viAccurate: 'Chúng tôi chuyển tới Tokyo vào tháng Tư.',
        viLiteralContrast: 'Tháng là khoảng thời gian rộng (30 ngày) → luôn dùng "in April", không dùng "on".',
      },
      {
        tag: 'ON (thứ / ngày cụ thể)',
        en: 'The class starts on Monday morning.',
        ipa: '/ðə klɑːs stɑːts ɒn ˈmʌndeɪ ˈmɔːnɪŋ/',
        jp: '授業は月曜日の朝に始まります。',
        jpReading: 'Jugyō wa getsuyōbi no asa ni hajimarimasu.',
        viAccurate: 'Lớp học bắt đầu vào sáng thứ Hai.',
        viLiteralContrast: 'Bình thường là "in the morning", nhưng hễ gắn thêm thứ ("Monday") → phải chuyển thành "on"!',
      },
      {
        tag: 'AT (giờ & điểm hẹn)',
        en: 'Let’s meet at the station at 6 p.m.',
        ipa: '/lets miːt æt ðə ˈsteɪʃən æt sɪks piː em/',
        jp: '午後6時に駅で会いましょう。',
        jpReading: 'Gogo roku-ji ni eki de aimashō.',
        viAccurate: 'Mình gặp nhau ở nhà ga lúc 6 giờ chiều nhé.',
        viLiteralContrast: 'Cả "the station" (điểm hẹn) và "6 p.m." (điểm giờ) đều nằm ở đỉnh kim tự tháp → dùng "at".',
      },
    ],
    keyRules: [
      'Dùng "an" dựa trên ÂM ĐỌC chứ không phải chữ cái viết: "an hour" (/aʊə/, h câm → dùng an), nhưng "a university" (/juː.../, bắt đầu bằng phụ âm /j/ → dùng a).',
      'Không dùng "the" khi nói chung chung về danh từ số nhiều hoặc không đếm được ("I like coffee", "Cats are cute").',
      'Ghi nhớ chuỗi thu hẹp thời gian: in 2026 (năm) → in May (tháng) → on Monday (thứ/ngày) → at 8:00 (giờ).',
      'Một số cụm cố định đáng thuộc lòng: at night, at home, at work, in the morning/afternoon/evening, on the weekend (Anh-Mỹ).',
    ],
    sampleSentenceForTranslator: 'I have an important meeting at the office on Friday at 9 a.m.',
    questions: [
      {
        id: 'en-g4-q1',
        promptVi: 'Chọn cụm từ đúng cho ý "Tôi phải đợi khoảng một tiếng đồng hồ":',
        sentenceWithBlank: 'I had to wait for about ___ hour.',
        options: ['a', 'an', 'the', 'không cần mạo từ'],
        correctIndex: 1,
        explanationVi:
          'Chữ "h" trong "hour" (/aʊə/) là âm câm, nên từ bắt đầu bằng nguyên âm /aʊ/ → phải dùng "an hour".',
      },
      {
        id: 'en-g4-q2',
        promptVi: 'Điền hai giới từ đúng: "Sinh nhật tôi rơi vào ngày 12 tháng 10, buổi tiệc bắt đầu lúc 7 giờ tối."',
        sentenceWithBlank: 'My birthday is ___ October 12th, and the party starts ___ 7 p.m.',
        options: ['in ... on', 'on ... at', 'at ... in', 'in ... at'],
        correctIndex: 1,
        explanationVi:
          'Có ngày cụ thể ("October 12th") → dùng "on". Giờ chính xác ("7 p.m.") → dùng "at".',
      },
      {
        id: 'en-g4-q3',
        promptVi: 'Tại sao câu "Can you close the window?" dùng "the" thay vì "a"?',
        options: [
          'Vì "window" là danh từ không đếm được.',
          'Vì cả người nói và người nghe đều thấy rõ đang nói tới chiếc cửa sổ nào trong phòng.',
          'Vì "window" bắt đầu bằng phụ âm.',
          'Vì mọi câu hỏi đều phải dùng "the".',
        ],
        correctIndex: 1,
        explanationVi:
          '"The" dùng khi vật thể đã xác định rõ trong ngữ cảnh chung giữa người nói và người nghe.',
      },
    ],
  },
  {
    id: 'en-g5',
    step: 5,
    shortTitle: 'Động từ khuyết thiếu & Bị động',
    title: 'Động từ khuyết thiếu (`can, could, should, must, might, would`) & Câu bị động (`be + V3`)',
    durationMin: 7,
    goalVi:
      'Diễn đạt đúng sắc thái lịch sự, lời khuyên, phỏng đoán bằng 6 động từ khuyết thiếu cốt lõi — và nhận diện ngay câu bị động (`be + V3`) để không bao giờ dịch ngược chủ thể hành động.',
    whyLearnersStruggleVi:
      'Khi đọc câu bị động như "The flight was canceled", người mất gốc thường chỉ nhìn chữ "flight" + "canceled" rồi dịch mơ hồ mà không nhận ra cấu trúc "be + V3" mang nghĩa BỊ / ĐƯỢC. Còn với động từ khuyết thiếu, lỗi phổ biến nhất là chèn thừa "to" ("I must to go") hoặc chia "-s" ("She can speaks").',
    visualFormulaTitle: 'Hai công thức gọn nhưng cực mạnh trong giao tiếp & đọc hiểu',
    visualFormulaParts: [
      { label: 'Chủ ngữ (S)', detail: 'I / She / The report', role: 'subject' },
      { label: 'Khuyết thiếu (Modal)', detail: 'can · could · should · must · might · would', role: 'aux' },
      { label: 'V NGUYÊN MẪU', detail: 'go · check · help (không "to", không "-s")', role: 'verb' },
      { label: 'Bị động: be + V3/ed', detail: 'is made · was sent · will be fixed', role: 'object' },
    ],
    visualFormulaNoteVi:
      'Muốn nhận ra câu bị động trong 1 giây: hãy tìm dấu hiệu "be (am/is/are/was/were/been/be) + V3/ed". Nếu có cặp này, chủ ngữ đứng đầu câu là đối tượng CHỊU tác động chứ không phải người gây ra hành động!',
    mentalModelItems: [
      {
        badge: 'Thang sắc thái Modal',
        title: 'can (có thể) → could/would (lịch sự) → might (có lẽ 40%) → should (nên) → must (phải / chắc chắn)',
        detail: 'Dùng "Could you...?" hoặc "I would like..." giúp tiếng Anh lịch sự ngay lập tức như khi dùng "〜いただけますか" trong tiếng Nhật.',
      },
      {
        badge: 'Công tắc Bị động',
        title: 'Chủ động: Tom fixed the laptop. → Bị động: The laptop was fixed (by Tom).',
        detail: 'Đảo vật chịu tác động lên đầu câu + thêm "be" đúng thì + đổi động từ thành V3/ed.',
      },
    ],
    comparisonRows: [
      {
        tag: 'Khả năng & Lời khuyên (can / should)',
        en: 'You should back up your files before updating.',
        ipa: '/juː ʃʊd bæk ʌp jɔː faɪlz bɪˈfɔː ʌpˈdeɪtɪŋ/',
        jp: '更新する前にファイルをバックアップすべきです。',
        jpReading: 'Kōshin suru mae ni fairu o bakkuappu subeki desu.',
        viAccurate: 'Bạn nên sao lưu tệp trước khi cập nhật.',
        viLiteralContrast: 'Sau "should" dùng thẳng "back up" nguyên mẫu — không dùng "should to back up".',
      },
      {
        tag: 'Yêu cầu lịch sự (Could / Would)',
        en: 'Could you speak a little more slowly?',
        ipa: '/kʊd juː spiːk ə ˈlɪtəl mɔː ˈsləʊli/',
        jp: 'もう少しゆっくり話していただけますか。',
        jpReading: 'Mō sukoshi yukkuri hanashite itadakemasu ka.',
        viAccurate: 'Bạn có thể nói chậm hơn một chút giúp tôi được không?',
        viLiteralContrast: '"Could" ở đây KHÔNG phải quá khứ — nó là cách nói lịch sự, mềm mại hơn "Can".',
      },
      {
        tag: 'Phỏng đoán nhẹ (might) vs Bắt buộc (must)',
        en: 'It might rain later, so you must bring an umbrella.',
        ipa: '/ɪt maɪt reɪn ˈleɪtə səʊ juː mʌst brɪŋ ən ʌmˈbrelə/',
        jp: '後で雨が降るかもしれないので、傘を持たなければなりません。',
        jpReading: 'Ato de ame ga furu kamo shirenai node, kasa o motanakereba narimasen.',
        viAccurate: 'Lát nữa có thể sẽ mưa đấy, nên bạn nhất định phải mang ô theo.',
        viLiteralContrast: '"might" chỉ khả năng chưa chắc (~30–50%), còn "must" nhấn mạnh mức độ cần thiết cao.',
      },
      {
        tag: 'Câu bị động (be + V3)',
        en: 'This camera was made in Japan.',
        ipa: '/ðɪs ˈkæmrə wɒz meɪd ɪn dʒəˈpæn/',
        jp: 'このカメラは日本で作られました。',
        jpReading: 'Kono kamera wa Nihon de tsukuraremashita.',
        viAccurate: 'Chiếc máy ảnh này được sản xuất tại Nhật Bản.',
        viLiteralContrast: 'Cặp "was made" cho thấy chiếc máy ảnh ĐƯỢC làm ra — không bao giờ dịch là "chiếc máy ảnh đã làm".',
      },
    ],
    keyRules: [
      'Động từ khuyết thiếu (can, could, should, must, might, would) KHÔNG BAO GIỜ chia -s cho he/she/it và theo sau luôn là V nguyên mẫu (không có "to").',
      '"Could you...?" và "I would like..." là bộ đôi lịch sự dùng ở hiện tại/tương lai, không phải thì quá khứ.',
      'Mọi câu bị động đều có bộ khung lõi "be + V3/ed". Thì của câu nằm hoàn toàn ở động từ "be" (is/was/will be/has been).',
      'Khi thấy "modal + be + V3" (ví dụ: "The package will be delivered tomorrow"), dịch ngay là "sẽ ĐƯỢC giao vào ngày mai".',
    ],
    sampleSentenceForTranslator: 'The email must be sent before five, or the order might be canceled.',
    questions: [
      {
        id: 'en-g5-q1',
        promptVi: 'Câu nào dưới đây viết ĐÚNG ngữ pháp?',
        options: [
          'She musts finish the report today.',
          'She must to finish the report today.',
          'She must finish the report today.',
          'She must finished the report today.',
        ],
        correctIndex: 2,
        explanationVi:
          'Sau động từ khuyết thiếu "must" luôn là động từ nguyên mẫu không "to", và bản thân "must" không bao giờ thêm -s.',
      },
      {
        id: 'en-g5-q2',
        promptVi: 'Câu "The meeting was moved to Friday" có nghĩa chính xác là gì?',
        options: [
          'Cuộc họp đã tự di chuyển tới thứ Sáu.',
          'Cuộc họp đã được dời sang thứ Sáu.',
          'Chúng tôi sẽ dời cuộc họp vào thứ Sáu.',
          'Cuộc họp từng diễn ra vào thứ Sáu.',
        ],
        correctIndex: 1,
        explanationVi:
          '"was moved" là cấu trúc bị động quá khứ (was + V3) → diễn tả cuộc họp ĐÃ ĐƯỢC dời lịch sang thứ Sáu.',
      },
      {
        id: 'en-g5-q3',
        promptVi: 'Điền dạng đúng: "Đơn hàng của bạn sẽ được giao vào ngày mai."',
        sentenceWithBlank: 'Your order will ___ tomorrow.',
        options: ['deliver', 'delivered', 'be delivered', 'delivering'],
        correctIndex: 2,
        explanationVi:
          'Đơn hàng là vật ĐƯỢC giao → dùng bị động tương lai: "will + be + V3" → "will be delivered".',
      },
    ],
  },
  {
    id: 'en-g6',
    step: 6,
    shortTitle: 'Cụm động từ & Mệnh đề quan hệ',
    title: 'Cụm động từ sống còn (Phrasal Verbs) & Mệnh đề quan hệ (`who / which / that`)',
    durationMin: 8,
    goalVi:
      'Gỡ hai nút thắt lớn nhất khiến người học đọc câu dài bị rối: hiểu cụm động từ như một từ đơn duy nhất và biết cách "đóng ngoặc" mệnh đề quan hệ để không mất dấu động từ chính.',
    whyLearnersStruggleVi:
      'Người Việt hay dịch tách từng chữ trong cụm động từ ("give" = cho, "up" = lên → không hiểu "give up" là bỏ cuộc!). Khi gặp câu có mệnh đề quan hệ như "The man I met yesterday is my boss", vì chữ "that" bị lược đi, nhiều bạn thấy 2 động từ ("met" và "is") liền bị rối không biết câu nói về việc gì.',
    visualFormulaTitle: 'Cách "đóng ngoặc" mệnh đề quan hệ để đọc câu dài trong 2 giây',
    visualFormulaParts: [
      { label: 'Danh từ chính', detail: 'The book · The person', role: 'subject' },
      { label: '[Mệnh đề phụ bổ nghĩa]', detail: '[who / which / that + giải thích thêm]', role: 'modifier' },
      { label: 'Động từ CHÍNH của câu', detail: 'is very helpful · works here', role: 'verb' },
      { label: 'Cụm động từ = 1 khối nghĩa', detail: 'give up · figure out · look forward to', role: 'object' },
    ],
    visualFormulaNoteVi:
      'Bí kíp đọc câu dài không bao giờ loạn: hễ thấy "who / which / that" (hoặc 1 cặp "Danh từ + Chủ ngữ + Động từ" dính liền nhau), hãy đặt nó vào trong ngoặc vuông [ ... ] như lời chú thích cho danh từ đứng ngay trước nó — động từ CHÍNH luôn chờ ngay sau dấu đóng ngoặc!',
    mentalModelItems: [
      {
        badge: 'Mệnh đề quan hệ',
        title: 'who (cho người) · which (cho vật) · that (dùng được cho cả người & vật)',
        detail: 'Khác tiếng Nhật (đặt phần bổ nghĩa TRƯỚC danh từ), tiếng Anh đặt phần bổ nghĩa SAU danh từ — thực ra lại rất gần cách nói "người mà... / cuốn sách mà..." trong tiếng Việt!',
      },
      {
        badge: '6 Cụm động từ sống còn',
        title: 'give up (bỏ cuộc) · figure out (tìm ra) · put off (trì hoãn) · turn down (từ chối) · run out of (hết sạch) · look forward to (mong chờ)',
        detail: 'Luôn học cả cụm kèm giới từ phía sau, tuyệt đối không dịch nghĩa đen từng chữ lẻ.',
      },
    ],
    comparisonRows: [
      {
        tag: 'Mệnh đề quan hệ với "who" (người)',
        en: 'The teacher who helped me lives in Kyoto.',
        ipa: '/ðə ˈtiːtʃə huː helpt miː lɪvz ɪn ˈkjəʊtəʊ/',
        jp: '私を助けてくれた先生は京都に住んでいます。',
        jpReading: 'Watashi o tasukete kureta sensei wa Kyōto ni sunde imasu.',
        viAccurate: 'Cô giáo [người đã giúp tôi] sống ở Kyoto.',
        viLiteralContrast: 'Đóng ngoặc [who helped me] → khung xương lộ ngay ra: "The teacher lives in Kyoto."',
      },
      {
        tag: 'Lược bỏ "that" (bẫy hay gây rối đọc hiểu)',
        en: 'The book I bought yesterday is really clear.',
        ipa: '/ðə bʊk aɪ bɔːt ˈjestədeɪ ɪz ˈrɪəli klɪə/',
        jp: '昨日買った本はとても分かりやすいです。',
        jpReading: 'Kinō katta hon wa totemo wakariyasui desu.',
        viAccurate: 'Cuốn sách [mà tôi mua hôm qua] viết rất dễ hiểu.',
        viLiteralContrast: 'Giữa "The book" và "I bought" đã lược mất chữ "that" — động từ chính là "is", không phải "bought"!',
      },
      {
        tag: 'Cụm động từ (figure out)',
        en: 'We need to figure out how this system works.',
        ipa: '/wiː niːd tə ˈfɪɡər aʊt haʊ ðɪs ˈsɪstəm wɜːks/',
        jp: 'この仕組みがどう動くか解明する必要があります。',
        jpReading: 'Kono shikumi ga dō ugoku ka kaimei suru hitsuyō ga arimasu.',
        viAccurate: 'Chúng ta cần tìm ra cách hệ thống này hoạt động.',
        viLiteralContrast: 'Không dịch "figure" = con số + "out" = ngoài; cả cụm "figure out" = tìm ra / hiểu thấu.',
      },
      {
        tag: 'Cụm động từ (give up)',
        en: 'Don’t give up even when pronunciation feels hard.',
        ipa: '/dəʊnt ɡɪv ʌp ˈiːvən wen prəˌnʌnsiˈeɪʃən fiːlz hɑːd/',
        jp: '発音が難しく感じても諦めないでください。',
        jpReading: 'Hatsuon ga muzukashiku kanjitemo akiramenaide kudasai.',
        viAccurate: 'Đừng bỏ cuộc ngay cả khi thấy phần phát âm có vẻ khó.',
        viLiteralContrast: 'Không dịch tách "give" = cho + "up" = lên; cả cụm "give up" = bỏ cuộc.',
      },
    ],
    keyRules: [
      'Coi mỗi cụm động từ (Phrasal Verb) như một từ vựng hoàn toàn mới: nghĩa thật nằm ở CẢ CỤM (động từ + tiểu từ), không ghép nghĩa đen.',
      'Trong câu dài có mệnh đề quan hệ, hãy khoanh tròn cụm [who/which/that + ...] để tìm ra cặp Chủ ngữ chính – Động từ chính.',
      'Khi sau danh từ xuất hiện ngay một chủ ngữ mới ("the movie I watched", "the café we visited"), tiếng Anh đang lược ngầm chữ "that" — hiểu như "mà..." trong tiếng Việt.',
      'Gặp "look forward to" hay "be used to", nhớ rằng "to" ở đây là giới từ nên theo sau là Danh từ hoặc V-ing ("look forward to meeting you").',
    ],
    sampleSentenceForTranslator: 'The person who turned down the offer is looking forward to starting a new project.',
    questions: [
      {
        id: 'en-g6-q1',
        promptVi: 'Trong câu "The coffee shop we visited last week is closed now", đâu là ĐỘNG TỪ CHÍNH của câu?',
        options: ['visited', 'is', 'last week', 'coffee shop'],
        correctIndex: 1,
        explanationVi:
          '"[that] we visited last week" chỉ là mệnh đề quan hệ bổ nghĩa cho "The coffee shop". Khung chính của câu là: "The coffee shop is closed now."',
      },
      {
        id: 'en-g6-q2',
        promptVi: 'Chọn đại từ quan hệ phù hợp: "Người phụ nữ đang ngồi cạnh cửa sổ là quản lý của tôi."',
        sentenceWithBlank: 'The woman ___ is sitting by the window is my manager.',
        options: ['which', 'who', 'where', 'what'],
        correctIndex: 1,
        explanationVi:
          '"The woman" là chỉ người làm chủ ngữ cho động từ "is sitting" → dùng "who" (hoặc "that"), không dùng "which".',
      },
      {
        id: 'en-g6-q3',
        promptVi: 'Cụm từ "put off" trong "Never put off today’s work until tomorrow" có nghĩa là gì?',
        options: ['Tắt đi', 'Cởi ra', 'Trì hoãn, dời lại', 'Đặt lên bàn'],
        correctIndex: 2,
        explanationVi:
          '"Put off" là cụm động từ mang nghĩa trì hoãn, để dành sang lúc khác (đồng nghĩa với "postpone").',
      },
    ],
  },
];

/* ============================================================================
 * 4. 20 REAL ENGLISH MISREADING TRAPS (4 Categories × 5 Cards)
 * ============================================================================ */

export const MISREADING_TRAP_CATEGORIES: {
  id: MisreadingTrapCategory;
  label: string;
  descriptionVi: string;
}[] = [
  {
    id: 'polysemy',
    label: 'Từ đa nghĩa',
    descriptionVi: 'Những từ rất quen mặt nhưng đổi hoàn toàn nghĩa theo ngữ cảnh.',
  },
  {
    id: 'structure',
    label: 'Cấu trúc dễ nhầm',
    descriptionVi: 'Cụm từ nhìn giống nhau nhưng khác nghĩa 180 độ.',
  },
  {
    id: 'phrasal',
    label: 'Cụm động từ',
    descriptionVi: 'Dịch từng chữ đen là sai ngay lập tức.',
  },
  {
    id: 'tense-passive',
    label: 'Thì & Bị động',
    descriptionVi: 'Bẫy thời gian, tiếc nuối quá khứ và đảo ngược chủ thể.',
  },
];

export const MISREADING_TRAPS: MisreadingTrap[] = [
  // --- Category 1: polysemy (5) ---
  {
    id: 'trap-charge',
    category: 'polysemy',
    categoryLabel: 'Từ đa nghĩa',
    sentenceEn: 'Delivery is free of charge, so they will not charge your card.',
    sentenceIpa: '/dɪˈlɪvəri ɪz friː əv tʃɑːdʒ səʊ ðeɪ wɪl nɒt tʃɑːdʒ jɔː kɑːd/',
    highlightPhrase: 'free of charge / charge your card',
    wrongReadingVi: 'Giao hàng không cần sạc pin, nên họ sẽ không sạc thẻ của bạn.',
    rightMeaningVi: 'Giao hàng miễn phí, nên họ sẽ không trừ tiền vào thẻ của bạn.',
    whyExplanationVi:
      'Nhiều bạn chỉ nhớ "charge" = sạc điện thoại. Nhưng trong mua sắm và dịch vụ, "charge" (danh từ) là khoản phí, "free of charge" là miễn phí, còn "charge + thẻ/người" là tính tiền / thu phí.',
    jpEquivalent: '配達は無料なので、カードに請求されません。',
    jpReading: 'Haitatsu wa muryō nanode, kādo ni seikyū saremasen.',
    memoryTipVi: 'Gặp tiền bạc/hóa đơn → charge = tính phí; gặp pin/điện thoại → charge = sạc pin.',
  },
  {
    id: 'trap-run',
    category: 'polysemy',
    categoryLabel: 'Từ đa nghĩa',
    sentenceEn: 'She runs a small bakery near the train station.',
    sentenceIpa: '/ʃiː rʌnz ə smɔːl ˈbeɪkəri nɪə ðə treɪn ˈsteɪʃən/',
    highlightPhrase: 'runs a small bakery',
    wrongReadingVi: 'Cô ấy chạy bộ ngang qua một tiệm bánh nhỏ gần nhà ga.',
    rightMeaningVi: 'Cô ấy điều hành / làm chủ một tiệm bánh nhỏ gần nhà ga.',
    whyExplanationVi:
      'Khi "run" đứng ngay trước một danh từ doanh nghiệp, cửa hàng, phần mềm hay dự án (không có giới từ "to/in"), "run" mang nghĩa vận hành, quản lý, điều hành.',
    jpEquivalent: '彼女は駅の近くで小さなパン屋を経営しています。',
    jpReading: 'Kanojo wa eki no chikaku de chiisana pan-ya o keiei shite imasu.',
    memoryTipVi: 'Run + địa điểm/doanh nghiệp/app = điều hành hoặc chạy chương trình.',
  },
  {
    id: 'trap-fine',
    category: 'polysemy',
    categoryLabel: 'Từ đa nghĩa',
    sentenceEn: 'He had to pay a heavy fine for parking in the wrong zone.',
    sentenceIpa: '/hiː hæd tə peɪ ə ˈhevi faɪn fə ˈpɑːkɪŋ ɪn ðə rɒŋ zəʊn/',
    highlightPhrase: 'pay a heavy fine',
    wrongReadingVi: 'Anh ấy phải trả một cái gì đó rất ổn/tốt đẹp vì đỗ xe sai khu vực.',
    rightMeaningVi: 'Anh ấy phải đóng một khoản tiền phạt nặng vì đỗ xe sai khu vực.',
    whyExplanationVi:
      'Khi là tính từ ("I\'m fine"), "fine" nghĩa là ổn, khỏe. Nhưng khi có mạo từ "a" hoặc đi với động từ "pay / get", "a fine" là danh từ mang nghĩa TIỀN PHẠT.',
    jpEquivalent: '彼は禁止区域に駐車したため、高額な罰金を払わなければなりませんでした。',
    jpReading: 'Kare wa kinshi kuiki ni chūsha shita tame, kōgaku na bakkin o harawanakereba narimasen deshita.',
    memoryTipVi: 'Thấy "a fine" hoặc "pay a fine" → 100% là tiền phạt hành chính.',
  },
  {
    id: 'trap-actually',
    category: 'polysemy',
    categoryLabel: 'Từ đa nghĩa',
    sentenceEn: 'Actually, I have never visited Hokkaido before.',
    sentenceIpa: '/ˈæktʃuəli aɪ hæv ˈnevə ˈvɪzɪtɪd hɒˈkaɪdəʊ bɪˈfɔː/',
    highlightPhrase: 'Actually',
    wrongReadingVi: 'Hiện tại lúc này, tôi chưa từng đến Hokkaido trước đây.',
    rightMeaningVi: 'Thực ra thì tôi chưa từng đến Hokkaido bao giờ đâu.',
    whyExplanationVi:
      'Nhiều người hay nhầm "actually" nghĩa là "hiện tại" (đó là "currently"). "Actually" dùng để nói "thực ra là / sự thật là", thường để đính chính nhẹ nhàng một suy đoán của người đối diện.',
    jpEquivalent: '実は、まだ北海道に行ったことがないんです。',
    jpReading: 'Jitsu wa, mada Hokkaidō ni itta koto ga nain desu.',
    memoryTipVi: 'Actually = Thực ra là (giống "実は Jitsu wa" trong tiếng Nhật); Hiện tại = Currently.',
  },
  {
    id: 'trap-hardly',
    category: 'polysemy',
    categoryLabel: 'Từ đa nghĩa',
    sentenceEn: 'The room was so noisy that I could hardly hear him.',
    sentenceIpa: '/ðə ruːm wɒz səʊ ˈnɔɪzi ðæt aɪ kʊd ˈhɑːdli hɪə hɪm/',
    highlightPhrase: 'could hardly hear',
    wrongReadingVi: 'Căn phòng ồn đến mức tôi phải cố gắng nghe anh ấy rất chăm chỉ.',
    rightMeaningVi: 'Căn phòng ồn đến mức tôi hầu như KHÔNG nghe thấy anh ấy nói gì.',
    whyExplanationVi:
      'Đây là cái bẫy lớn bậc nhất: "hard" là chăm chỉ/vất vả, nhưng thêm "-ly" thành "hardly" lại đổi hẳn thành nghĩa PHỦ ĐỊNH: "hầu như không" (gần bằng "almost not").',
    jpEquivalent: '部屋があまりにうるさくて、彼の声がほとんど聞こえませんでした。',
    jpReading: 'Heya ga amari ni urusakute, kare no koe ga hotondo kikoemasen deshita.',
    memoryTipVi: 'Work hard = làm chăm chỉ; Hardly work = hầu như không làm gì cả!',
  },

  // --- Category 2: structure (5) ---
  {
    id: 'trap-be-used-to',
    category: 'structure',
    categoryLabel: 'Cấu trúc dễ nhầm',
    sentenceEn: 'I am used to waking up at six every morning now.',
    sentenceIpa: '/aɪ æm juːst tə ˈweɪkɪŋ ʌp æt sɪks ˈevri ˈmɔːnɪŋ naʊ/',
    highlightPhrase: 'am used to waking up',
    wrongReadingVi: 'Trước đây tôi từng dậy lúc 6 giờ sáng, nhưng giờ thì không nữa.',
    rightMeaningVi: 'Bây giờ tôi đã QUEN với việc dậy lúc 6 giờ mỗi sáng rồi.',
    whyExplanationVi:
      'Chỉ khác nhau có chữ "be" (am/is/are/get) và đuôi "-ing"! "used to + V" là ĐÃ TỪNG làm (nay bỏ rồi); còn "be/get used to + V-ing/Danh từ" nghĩa là ĐÃ QUEN VỚI việc gì đó ở hiện tại.',
    jpEquivalent: '今は毎朝6時に起きることに慣れています。',
    jpReading: 'Ima wa maiasa roku-ji ni okiru koto ni narete imasu.',
    memoryTipVi: 'Thấy "am/is/are/get + used to + V-ing" → dịch ngay là "đã quen với".',
  },
  {
    id: 'trap-stop-to-do',
    category: 'structure',
    categoryLabel: 'Cấu trúc dễ nhầm',
    sentenceEn: 'On the way home, he stopped to buy some hot coffee.',
    sentenceIpa: '/ɒn ðə weɪ həʊm hiː stɒpt tə baɪ sʌm hɒt ˈkɒfi/',
    highlightPhrase: 'stopped to buy',
    wrongReadingVi: 'Trên đường về nhà, anh ấy đã ngừng/cai mua cà phê nóng.',
    rightMeaningVi: 'Trên đường về nhà, anh ấy dừng chân LẠI ĐỂ mua chút cà phê nóng.',
    whyExplanationVi:
      '"Stop + V-ing" mới là dừng hẳn thói quen (stop smoking = bỏ thuốc). Còn "stop + to V" nghĩa là tạm dừng việc đang đi/đang làm LẠI ĐỂ làm một việc khác.',
    jpEquivalent: '帰り道に、彼は温かいコーヒーを買うために立ち寄りました。',
    jpReading: 'Kaerimichi ni, kare wa atatakai kōhī o kau tame ni tachiyorimashita.',
    memoryTipVi: 'Stop + V-ing = bỏ hẳn; Stop + to V = dừng chân lại để làm việc khác.',
  },
  {
    id: 'trap-cant-help',
    category: 'structure',
    categoryLabel: 'Cấu trúc dễ nhầm',
    sentenceEn: 'I could not help smiling when I read her message.',
    sentenceIpa: '/aɪ kʊd nɒt help ˈsmaɪlɪŋ wen aɪ red hɜː ˈmesɪdʒ/',
    highlightPhrase: 'could not help smiling',
    wrongReadingVi: 'Tôi không thể giúp đỡ việc mỉm cười khi đọc tin nhắn của cô ấy.',
    rightMeaningVi: 'Tôi không nhịn được cười / bất giác mỉm cười khi đọc tin nhắn của cô ấy.',
    whyExplanationVi:
      'Cấu trúc cố định "can\'t / couldn\'t help + V-ing" không liên quan đến "giúp đỡ" mà diễn tả một phản xạ cảm xúc tự nhiên không kìm chế được.',
    jpEquivalent: '彼女のメッセージを読んだとき、思わず笑顔になってしまいました。',
    jpReading: 'Kanojo no messēji o yonda toki, omowazu egao ni natte shimaimashita.',
    memoryTipVi: 'Can\'t help + V-ing = không kìm được / không nhịn được chuyện gì.',
  },
  {
    id: 'trap-too-to',
    category: 'structure',
    categoryLabel: 'Cấu trúc dễ nhầm',
    sentenceEn: 'This suitcase is too heavy to carry up the stairs alone.',
    sentenceIpa: '/ðɪs ˈsuːtkeɪs ɪz tuː ˈhevi tə ˈkæri ʌp ðə steəz əˈləʊn/',
    highlightPhrase: 'too heavy to carry',
    wrongReadingVi: 'Chiếc vali này quá nặng để mang lên cầu thang (nhưng nghe như vẫn mang được).',
    rightMeaningVi: 'Chiếc vali này nặng ĐẾN MỨC KHÔNG THỂ tự bê lên cầu thang một mình.',
    whyExplanationVi:
      'Dù không có chữ "not" nào trong câu, cấu trúc "too + tính từ + to V" luôn mang hàm ý PHỦ ĐỊNH hoàn toàn: quá mức đến nỗi không làm nổi việc phía sau.',
    jpEquivalent: 'このスーツケースは重すぎて、一人では階段を運べません。',
    jpReading: 'Kono sūtsukēsu wa omosugite, hitori de wa kaidan o hakobemasen.',
    memoryTipVi: 'Thấy "too ... to ..." → tự động chèn chữ "đến mức KHÔNG THỂ" khi hiểu nghĩa.',
  },
  {
    id: 'trap-no-longer',
    category: 'structure',
    categoryLabel: 'Cấu trúc dễ nhầm',
    sentenceEn: 'That old bookstore no longer opens on Sundays.',
    sentenceIpa: '/ðæt əʊld ˈbʊkstɔː nəʊ ˈlɒŋɡə ˈəʊpənz ɒn ˈsʌndeɪz/',
    highlightPhrase: 'no longer opens',
    wrongReadingVi: 'Hiệu sách cũ đó không mở cửa dài hơn vào ngày Chủ nhật.',
    rightMeaningVi: 'Hiệu sách cũ đó KHÔNG CÒN mở cửa vào các ngày Chủ nhật nữa.',
    whyExplanationVi:
      '"No longer" không nói về chiều dài mà là trạng từ phủ định tương đương "not ... anymore" (trước kia từng có, nay đã chấm dứt).',
    jpEquivalent: 'その古い本屋はもう日曜日には開いていません。',
    jpReading: 'Sono furui hon-ya wa mō nichiyōbi ni wa aite imasen.',
    memoryTipVi: 'No longer = không còn ... nữa (bằng "not ... anymore").',
  },

  // --- Category 3: phrasal (5) ---
  {
    id: 'trap-turn-down',
    category: 'phrasal',
    categoryLabel: 'Cụm động từ',
    sentenceEn: 'He turned down the job offer because the commute was too long.',
    sentenceIpa: '/hiː tɜːnd daʊn ðə dʒɒb ˈɒfə bɪˈkɒz ðə kəˈmjuːt wɒz tuː lɒŋ/',
    highlightPhrase: 'turned down the job offer',
    wrongReadingVi: 'Anh ấy vặn nhỏ / quay xuống lời mời làm việc vì đi lại quá xa.',
    rightMeaningVi: 'Anh ấy đã từ chối lời mời làm việc vì quãng đường đi làm quá xa.',
    whyExplanationVi:
      '"Turn down" có 2 nghĩa thông dụng: với âm lượng/nhiệt độ thì là vặn nhỏ lại; còn với lời mời, đề nghị, yêu cầu thì nghĩa là TỪ CHỐI thẳng thắn.',
    jpEquivalent: '通勤時間が長すぎるため、彼はその内定を断りました。',
    jpReading: 'Tsūkin jikan ga nagasugiru tame, kare wa sono naitei o kotowarimashita.',
    memoryTipVi: 'Turn down + volume = vặn nhỏ; Turn down + offer/invitation = từ chối.',
  },
  {
    id: 'trap-put-off',
    category: 'phrasal',
    categoryLabel: 'Cụm động từ',
    sentenceEn: 'Let’s not put off the dentist appointment any longer.',
    sentenceIpa: '/lets nɒt pʊt ɒf ðə ˈdentɪst əˈpɔɪntmənt ˈeni ˈlɒŋɡə/',
    highlightPhrase: 'put off',
    wrongReadingVi: 'Đừng cởi bỏ hay tắt buổi hẹn nha sĩ lâu hơn nữa.',
    rightMeaningVi: 'Đừng trì hoãn buổi hẹn khám răng thêm nữa nhé.',
    whyExplanationVi:
      'Nhiều người nhầm "put off" với "take off" (cởi ra) hoặc "turn off" (tắt đi). "Put off" nghĩa là trì hoãn, dời lịch sang lúc sau.',
    jpEquivalent: '歯医者の予約をこれ以上先延ばしにするのはやめましょう。',
    jpReading: 'Haisha no yoyaku o kore ijō sakinobashi ni suru no wa yamemashō.',
    memoryTipVi: 'Put off = đẩy lịch ra xa (trì hoãn = postpone).',
  },
  {
    id: 'trap-look-forward-to',
    category: 'phrasal',
    categoryLabel: 'Cụm động từ',
    sentenceEn: 'I am really looking forward to hearing from you soon.',
    sentenceIpa: '/aɪ æm ˈrɪəli ˈlʊkɪŋ ˈfɔːwəd tə ˈhɪərɪŋ frəm juː suːn/',
    highlightPhrase: 'looking forward to hearing',
    wrongReadingVi: 'Tôi đang thực sự nhìn thẳng về phía trước để nghe từ bạn.',
    rightMeaningVi: 'Tôi rất mong sớm nhận được phản hồi từ bạn.',
    whyExplanationVi:
      'Cụm kết thư cực phổ biến trong email công việc và đời sống: "look forward to + Danh từ / V-ing" nghĩa là háo hức mong chờ. Chú ý sau "to" là "hearing" (V-ing), không phải "hear".',
    jpEquivalent: '近いうちにお返事をいただけるのを楽しみにしています。',
    jpReading: 'Chikai uchi ni o-henji o itadakeru no o tanoshimi ni shite imasu.',
    memoryTipVi: 'Look forward to + V-ing = rất mong chờ (tương đương 楽しみにしています).',
  },
  {
    id: 'trap-figure-out',
    category: 'phrasal',
    categoryLabel: 'Cụm động từ',
    sentenceEn: 'It took me an hour to figure out how to transfer trains here.',
    sentenceIpa: '/ɪt tʊk miː ən aʊə tə ˈfɪɡər aʊt haʊ tə trænsˈfɜː treɪnz hɪə/',
    highlightPhrase: 'figure out',
    wrongReadingVi: 'Tôi mất một tiếng để tính con số ra bên ngoài cách đổi tàu ở đây.',
    rightMeaningVi: 'Tôi mất cả tiếng đồng hồ mới tìm ra / hiểu được cách chuyển tuyến tàu ở đây.',
    whyExplanationVi:
      '"Figure out" là cụm động từ siêu tần suất trong tiếng Anh hiện đại, nghĩa là suy nghĩ rồi tìm ra lời giải, hiểu ra cách làm hoặc nguyên nhân vấn đề.',
    jpEquivalent: 'ここでどう乗り換えるのか理解するのに1時間かかりました。',
    jpReading: 'Koko de dō norikaeru no ka rikai suru noni ichi-jikan kakarimashita.',
    memoryTipVi: 'Figure out = giải mã ra, vỡ lẽ ra, tìm ra cách giải quyết.',
  },
  {
    id: 'trap-run-out-of',
    category: 'phrasal',
    categoryLabel: 'Cụm động từ',
    sentenceEn: 'We ran out of coffee beans this morning, so I bought tea.',
    sentenceIpa: '/wiː ræn aʊt əv ˈkɒfi biːnz ðɪs ˈmɔːnɪŋ səʊ aɪ bɔːt tiː/',
    highlightPhrase: 'ran out of coffee beans',
    wrongReadingVi: 'Sáng nay chúng tôi chạy ra khỏi hạt cà phê nên tôi mua trà.',
    rightMeaningVi: 'Sáng nay nhà hết sạch hạt cà phê rồi nên tôi mua trà.',
    whyExplanationVi:
      'Cụm "run out of + thứ gì" diễn tả việc dùng cạn kiệt nguồn dự trữ (tiền, thời gian, pin, đồ ăn) — không hề liên quan tới chạy bộ.',
    jpEquivalent: '今朝コーヒー豆が切れてしまったので、お茶を買いました。',
    jpReading: 'Kesa kōhī mame ga kirete shimatta node, ocha o kaimashita.',
    memoryTipVi: 'Run out of time / money / battery = hết sạch thời gian / tiền / pin.',
  },

  // --- Category 4: tense-passive (5) ---
  {
    id: 'trap-should-have',
    category: 'tense-passive',
    categoryLabel: 'Thì & Bị động',
    sentenceEn: 'You should have checked the weather before leaving home.',
    sentenceIpa: '/juː ʃʊd həv tʃekt ðə ˈweðə bɪˈfɔː ˈliːvɪŋ həʊm/',
    highlightPhrase: 'should have checked',
    wrongReadingVi: 'Bạn nên kiểm tra thời tiết trước khi ra khỏi nhà (lời khuyên cho tương lai).',
    rightMeaningVi: 'Lẽ ra bạn nên xem thời tiết trước khi đi (nhưng thực tế bạn đã KHÔNG xem).',
    whyExplanationVi:
      '"Should + V" là lời khuyên hiện tại/tương lai. Còn "should have + V3" quay ngược về quá khứ với sắc thái tiếc nuối hoặc trách nhẹ: việc đó đáng ra nên làm nhưng đã không xảy ra.',
    jpEquivalent: '家を出る前に天気を確認しておくべきでした。',
    jpReading: 'Ie o deru mae ni tenki o kakunin shite oku beki deshita.',
    memoryTipVi: 'Should have + V3 = Lẽ ra đã nên làm (nhưng thực tế thì không).',
  },
  {
    id: 'trap-passive-delayed',
    category: 'tense-passive',
    categoryLabel: 'Thì & Bị động',
    sentenceEn: 'The express train was delayed by twenty minutes due to heavy snow.',
    sentenceIpa: '/ði ɪkˈspres treɪn wɒz dɪˈleɪd baɪ ˈtwenti ˈmɪnɪts djuː tuː ˈhevi snəʊ/',
    highlightPhrase: 'was delayed',
    wrongReadingVi: 'Chuyến tàu tốc hành đã tự làm trì hoãn 20 phút vì tuyết rơi dày.',
    rightMeaningVi: 'Chuyến tàu tốc hành BỊ trễ 20 phút do tuyết rơi dày.',
    whyExplanationVi:
      'Người mất gốc hay đọc lướt bỏ qua chữ "was" rồi hiểu thành chủ động. Luôn ghép cặp "was + delayed" (be + V3) để nhận ra chuyến tàu là đối tượng BỊ ảnh hưởng.',
    jpEquivalent: '特急列車は大雪のため20分遅れました。',
    jpReading: 'Tokkyū ressha wa ōyuki no tame ni-juppun okuremashita.',
    memoryTipVi: 'Thấy "was/is/been + V-ed" → dịch ngay chữ BỊ hoặc ĐƯỢC.',
  },
  {
    id: 'trap-have-something-done',
    category: 'tense-passive',
    categoryLabel: 'Thì & Bị động',
    sentenceEn: 'I had my laptop repaired at a shop downtown yesterday.',
    sentenceIpa: '/aɪ hæd maɪ ˈlæptɒp rɪˈpeəd æt ə ʃɒp ˌdaʊnˈtaʊn ˈjestədeɪ/',
    highlightPhrase: 'had my laptop repaired',
    wrongReadingVi: 'Hôm qua tôi đã tự tay sửa chiếc máy tính xách tay của mình ở cửa hàng.',
    rightMeaningVi: 'Hôm qua tôi mang máy tính ra tiệm NHỜ THỢ sửa giúp.',
    whyExplanationVi:
      'Cấu trúc cầu khiến bị động "have + Vật + V3/ed" cho biết bạn thuê hoặc nhờ người khác làm dịch vụ đó cho mình (cắt tóc, sửa xe, sửa máy), không phải bạn tự làm!',
    jpEquivalent: '昨日、街の店でノートパソコンを修理してもらいました。',
    jpReading: 'Kinō, machi no mise de nōto pasokon o shūri shite moraimashita.',
    memoryTipVi: 'Have + đồ vật + V3 = mang đi nhờ thợ/dịch vụ làm giúp (ví dụ: get my hair cut).',
  },
  {
    id: 'trap-present-perfect-continuous',
    category: 'tense-passive',
    categoryLabel: 'Thì & Bị động',
    sentenceEn: 'She has been practicing English pronunciation for three months.',
    sentenceIpa: '/ʃiː hæz biːn ˈpræktɪsɪŋ ˈɪŋɡlɪʃ prəˌnʌnsiˈeɪʃən fə θriː mʌnθs/',
    highlightPhrase: 'has been practicing ... for three months',
    wrongReadingVi: 'Cô ấy đã luyện phát âm tiếng Anh xong xuôi trong 3 tháng rồi.',
    rightMeaningVi: 'Cô ấy đã luyện phát âm được 3 tháng liền và HIỆN TẠI VẪN ĐANG tiếp tục.',
    whyExplanationVi:
      'Thì Hiện tại hoàn thành tiếp diễn ("has/have been + V-ing") nhấn mạnh quá trình kéo dài liên tục từ quá khứ tới ngay lúc nói và chưa hề dừng lại.',
    jpEquivalent: '彼女は3か月間ずっと英語の発音を練習し続けています。',
    jpReading: 'Kanojo wa san-kagetsukan zutto eigo no hatsuon o renshū shi tsuzukete imasu.',
    memoryTipVi: 'Have/has been + V-ing = làm suốt từ lúc đó tới tận bây giờ vẫn đang làm.',
  },
  {
    id: 'trap-used-to-past',
    category: 'tense-passive',
    categoryLabel: 'Thì & Bị động',
    sentenceEn: 'There used to be a quiet café on this street corner.',
    sentenceIpa: '/ðeə juːst tə biː ə ˈkwaɪət ˈkæfeɪ ɒn ðɪs striːt ˈkɔːnə/',
    highlightPhrase: 'used to be',
    wrongReadingVi: 'Ở góc phố này dùng để làm một quán cà phê yên tĩnh.',
    rightMeaningVi: 'Trước đây ở góc phố này TỪNG có một quán cà phê yên tĩnh (giờ đóng cửa rồi).',
    whyExplanationVi:
      'Đừng dịch chữ "used" ở đây là "sử dụng"! Cấu trúc "used to + V nguyên mẫu" luôn nói về một thói quen hoặc sự việc TỪNG tồn tại trong quá khứ nhưng nay không còn nữa.',
    jpEquivalent: 'かつてこの通りの角には静かなカフェがありました。',
    jpReading: 'Katsute kono tōri no kado ni wa shizuka na kafe ga arimashita.',
    memoryTipVi: 'Used to + V nguyên mẫu = Trước kia từng... (bây giờ không còn nữa).',
  },
];
