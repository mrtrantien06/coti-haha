import type { LearnerProgress, NewFlashcardInput, SrsCard } from '../types/learning';

const CARDS_KEY = 'kotobridge.srs.cards.v1';
const PROGRESS_KEY = 'kotobridge.progress.v1';
const DAY_MS = 24 * 60 * 60 * 1000;

export const STARTER_CARDS: SrsCard[] = [
  {
    id: 'starter-1',
    type: 'trap',
    front: 'I am used to waking up early.',
    frontReading: '/aɪ æm juːst tuː ˈweɪ.kɪŋ ʌp ˈɜːr.li/',
    frontLang: 'en',
    backVi: 'Tôi đã quen với việc dậy sớm rồi.',
    backSub: '早起きに慣れています (Hayaoki ni narete imasu)',
    nuanceNote:
      'Cẩn thận hiểu nhầm với "I used to wake up early" (= Trước đây tôi TỪNG dậy sớm, giờ không còn nữa). Có "be + used to + V-ing" nghĩa là ĐÃ QUEN.',
    exampleEn: 'I used to live in Hue, and now I am used to Tokyo traffic.',
    exampleJp: '以前はフエに住んでいましたが、今は東京の交通に慣れています。',
    source: 'Bẫy đọc hiểu',
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    nextReview: 0,
    createdAt: 1,
  },
  {
    id: 'starter-2',
    type: 'trap',
    front: 'I can hardly hear you.',
    frontReading: '/aɪ kæn ˈhɑːrd.li hɪr juː/',
    frontLang: 'en',
    backVi: 'Tôi hầu như không nghe thấy bạn nói gì.',
    backSub: 'あなたの声がほとんど聞こえません (Anata no koe ga hotondo kikoemasen)',
    nuanceNote:
      'Rất dễ dịch nhầm "hardly" = "chăm chỉ / vất vả". Thực tế "hardly" mang nghĩa PHỦ ĐỊNH = hầu như không.',
    exampleEn: 'He works hard, so he hardly has free time.',
    exampleJp: '彼は一生懸命働くので、ほとんど暇な時間がありません。',
    source: 'Bẫy đọc hiểu',
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    nextReview: 0,
    createdAt: 2,
  },
  {
    id: 'starter-3',
    type: 'jp',
    front: 'すみません',
    frontReading: 'sumimasen',
    frontLang: 'ja',
    backVi: 'Xin lỗi / Cho tôi hỏi / Cảm ơn nhiều (khi làm phiền)',
    backSub: 'Excuse me / I am sorry / Thank you (polite)',
    nuanceNote:
      'Từ "vạn năng" quan trọng nhất cho người mới học tiếng Nhật: dùng khi gọi nhân viên, xin đường, xin lỗi nhẹ, hoặc cảm ơn khi ai đó giúp mình.',
    exampleEn: 'Excuse me, could you speak a little slower?',
    exampleJp: 'すみません、もう少しゆっくり話していただけますか？',
    source: 'Tiếng Nhật số 0',
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    nextReview: 0,
    createdAt: 3,
  },
  {
    id: 'starter-4',
    type: 'trap',
    front: '大丈夫です',
    frontReading: 'だいじょうぶです · daijoubu desu',
    frontLang: 'ja',
    backVi: 'Không sao đâu / Ổn rồi / Hoặc: Không cần đâu (từ chối lịch sự)',
    backSub: "I'm fine / It's okay / No, thank you (depending on context)",
    nuanceNote:
      'Khi thu ngân hỏi "Có lấy túi không?" và người Nhật nói "Daijoubu desu" kèm lắc tay nhẹ = "Không cần đâu, cảm ơn". Khi bạn vấp ngã = "Tôi ổn".',
    exampleEn: 'No bag needed, thank you — I am fine.',
    exampleJp: '袋は大丈夫です、ありがとうございます。',
    source: 'Bẫy giao tiếp Nhật',
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    nextReview: 0,
    createdAt: 4,
  },
  {
    id: 'starter-5',
    type: 'bilingual',
    front: 'I drink coffee every morning.',
    frontReading: '/aɪ drɪŋk ˈkɔː.fi ˈev.ri ˈmɔːr.nɪŋ/',
    frontLang: 'en',
    backVi: 'Tôi uống cà phê mỗi sáng.',
    backSub: '私は毎朝コーヒーを飲みます (Watashi wa maiasa kōhī o nomimasu)',
    nuanceNote:
      'So sánh trật tự câu gốc: Anh & Việt là S–V–O (Tôi uống cà phê), còn Nhật đảo động từ xuống cuối thành S–O–V (Tôi · cà phê · uống).',
    exampleEn: 'I drink coffee every morning.',
    exampleJp: '私は毎朝コーヒーを飲みます。',
    source: 'Cầu cú pháp SVO ↔ SOV',
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    nextReview: 0,
    createdAt: 5,
  },
  {
    id: 'starter-6',
    type: 'en',
    front: 'Could you say that again, please?',
    frontReading: '/kʊd juː seɪ ðæt əˈɡen pliːz/',
    frontLang: 'en',
    backVi: 'Bạn có thể nói lại câu đó được không?',
    backSub: 'もう一度言っていただけますか？ (Mō ichido itte itadakemasu ka?)',
    nuanceNote:
      '"Could you..." lịch sự và mềm mại hơn "Can you..." rất nhiều. Câu cứu cánh số 1 khi kỹ năng nghe chưa vững.',
    exampleEn: 'Sorry, I missed that. Could you say that again, please?',
    exampleJp: 'すみません、聞き取れませんでした。もう一度言っていただけますか？',
    source: 'Sinh tồn Nghe–Nói',
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    nextReview: 0,
    createdAt: 6,
  },
  {
    id: 'starter-7',
    type: 'jp',
    front: 'よろしくお願いします',
    frontReading: 'よろしくおねがいします · yoroshiku onegaishimasu',
    frontLang: 'ja',
    backVi: 'Rất mong được giúp đỡ / Rất vui được làm quen / Nhờ bạn nhé',
    backSub: 'Nice to meet you / Please take care of this / Thank you in advance',
    nuanceNote:
      'Không có 1 từ tiếng Việt cố định — tùy tình huống mà mang nghĩa "Rất hân hạnh làm quen", "Nhờ anh/chị hỗ trợ", hoặc lời kết khi giới thiệu bản thân.',
    exampleEn: 'My name is Minh. Nice to meet you.',
    exampleJp: '私の名前はミンです。よろしくお願いします。',
    source: 'Tiếng Nhật số 0',
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    nextReview: 0,
    createdAt: 7,
  },
  {
    id: 'starter-8',
    type: 'trap',
    front: 'She turned down the job offer.',
    frontReading: '/ʃiː tɜːrnd daʊn ðə dʒɑːb ˈɔː.fər/',
    frontLang: 'en',
    backVi: 'Cô ấy đã từ chối lời mời làm việc.',
    backSub: '彼女はその仕事のオファーを断りました (Kanojo wa sono shigoto no ofā o kotowarimashita)',
    nuanceNote:
      '"turn down" có 2 nghĩa phổ biến: (1) vặn nhỏ âm lượng, (2) TỪ CHỐI một lời đề nghị. Đừng dịch từng chữ là "quay xuống"!',
    exampleEn: 'Please turn down the music, or the neighbors will complain.',
    exampleJp: '音楽の音量を下げてください。',
    source: 'Bẫy Phrasal Verb',
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    nextReview: 0,
    createdAt: 8,
  },
];

function cardsStorageKey(accountId?: string | null): string {
  return accountId ? `kotobridge.account.${accountId}.cards.v1` : CARDS_KEY;
}

function progressStorageKey(accountId?: string | null): string {
  return accountId ? `kotobridge.account.${accountId}.progress.v1` : PROGRESS_KEY;
}

export function loadCards(accountId?: string | null): SrsCard[] {
  const key = cardsStorageKey(accountId);
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(STARTER_CARDS));
      return STARTER_CARDS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : STARTER_CARDS;
  } catch {
    return STARTER_CARDS;
  }
}

export function saveCards(cards: SrsCard[], accountId?: string | null): void {
  try {
    localStorage.setItem(cardsStorageKey(accountId), JSON.stringify(cards));
  } catch {
    // storage quota ignored safely
  }
}

export function createSrsCard(input: NewFlashcardInput): SrsCard {
  return {
    id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    ...input,
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    nextReview: 0,
    createdAt: Date.now(),
  };
}

/**
 * SM-2 Spaced Repetition review update.
 * quality: 0 (Quên), 2 (Khó), 3 (Tốt), 5 (Dễ)
 */
export function reviewCard(card: SrsCard, quality: 0 | 2 | 3 | 5): SrsCard {
  const now = Date.now();
  let { easeFactor, interval, repetitions } = card;

  if (quality < 2) {
    repetitions = 0;
    interval = 1; // 1 day (or immediate re-queue in session)
  } else {
    if (repetitions === 0) {
      interval = quality === 5 ? 3 : 1;
    } else if (repetitions === 1) {
      interval = quality === 2 ? 3 : quality === 5 ? 7 : 6;
    } else {
      const mult = quality === 2 ? 1.2 : quality === 5 ? easeFactor * 1.3 : easeFactor;
      interval = Math.max(1, Math.round(interval * mult));
    }
    repetitions += 1;
  }

  easeFactor = Math.max(
    1.3,
    Number((easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))).toFixed(2))
  );

  return {
    ...card,
    easeFactor,
    interval,
    repetitions,
    nextReview: quality === 0 ? now + 5 * 60 * 1000 : now + interval * DAY_MS,
  };
}

export function getDueCards(cards: SrsCard[], now = Date.now()): SrsCard[] {
  return cards.filter((c) => c.nextReview <= now);
}

export function formatIntervalLabel(card: SrsCard, quality: 0 | 2 | 3 | 5): string {
  if (quality === 0) return '5 phút';
  const next = reviewCard(card, quality);
  if (next.interval <= 1) return '1 ngày';
  if (next.interval < 30) return `${next.interval} ngày`;
  const months = Math.round(next.interval / 30);
  return `${months} tháng`;
}

export function getDefaultProgress(): LearnerProgress {
  const today = new Date().toISOString().slice(0, 10);
  return {
    streakDays: 1,
    lastStudyDate: today,
    masteredKana: [],
    completedEnLessons: [],
    completedJpLessons: [],
    completedTraps: [],
    dailyMinutes: 0,
    totalReviews: 0,
  };
}

export function loadProgress(accountId?: string | null): LearnerProgress {
  const key = progressStorageKey(accountId);
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const initial = getDefaultProgress();
      localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as LearnerProgress;
    const today = new Date().toISOString().slice(0, 10);
    if (parsed.lastStudyDate !== today) {
      const yesterday = new Date(Date.now() - DAY_MS).toISOString().slice(0, 10);
      parsed.streakDays = parsed.lastStudyDate === yesterday ? parsed.streakDays + 1 : 1;
      parsed.lastStudyDate = today;
      parsed.dailyMinutes = 0;
    }
    return { ...getDefaultProgress(), ...parsed };
  } catch {
    return getDefaultProgress();
  }
}

export function saveProgress(progress: LearnerProgress, accountId?: string | null): void {
  try {
    localStorage.setItem(progressStorageKey(accountId), JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }
}

/**
 * On first login to an account, merge guest cards & progress so nothing studied as guest is lost.
 */
export function loadOrMergeAccountData(accountId: string): {
  cards: SrsCard[];
  progress: LearnerProgress;
  mergedFromGuest: boolean;
} {
  const acctCardsKey = cardsStorageKey(accountId);
  const acctProgKey = progressStorageKey(accountId);
  const alreadyInitialized = Boolean(
    localStorage.getItem(acctCardsKey) || localStorage.getItem(acctProgKey)
  );

  if (alreadyInitialized) {
    return {
      cards: loadCards(accountId),
      progress: loadProgress(accountId),
      mergedFromGuest: false,
    };
  }

  const guestCards = loadCards(null);
  const guestProgress = loadProgress(null);
  saveCards(guestCards, accountId);
  saveProgress(guestProgress, accountId);
  return {
    cards: guestCards,
    progress: guestProgress,
    mergedFromGuest: true,
  };
}
