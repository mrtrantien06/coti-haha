import { LANGUAGE_BY_ID } from './languages';
import type { StageId, StudyFocusMode, StudyLanguageId } from './types';

export interface GoldenRuleCard {
  id: string;
  number: number;
  badge: string;
  title: string;
  formulaEn?: string;
  formulaJp?: string;
  ruleVi: string;
  exampleVi: string;
}

export interface StageNewbieMeta {
  stageId: StageId;
  shortGoal: string;
  memoryRule: string;
  outcomeVi: string;
  weeksLabel: string;
  quantTargetVi: string;
  passGateVi: string;
}

export interface FirstStepCard {
  step: 1 | 2 | 3;
  lessonId: string;
  badge: string;
  title: string;
  whyFirst: string;
}

export interface DisciplineRule {
  id: string;
  number: 1 | 2 | 3 | 4;
  badge: string;
  title: string;
  ruleVi: string;
  actionTipVi: string;
}

export interface WeekMilestone {
  week: number;
  stageId: StageId;
  title: string;
  taskVi: string;
  kanjiTarget: string;
  lessonIds: string[];
}

export interface RoutineStep {
  order: 1 | 2 | 3 | 4;
  steadyMinutes: string;
  intensiveMinutes: string;
  title: string;
  howVi: string;
}

export interface SundayReviewRule {
  title: string;
  steadyMinutes: string;
  intensiveMinutes: string;
  ruleVi: string;
}

export const NEWBIE_GOLDEN_RULES: GoldenRuleCard[] = [
  {
    id: 'rule-word-order',
    number: 1,
    badge: 'Quy tắc 1 · Ráp câu',
    title: 'Thứ tự câu 3 mảnh',
    formulaEn: 'EN: Ai → Làm → Gì',
    formulaJp: 'JP: Ai [は] → Gì [を] → Làm',
    ruleVi:
      'Tiếng Anh xếp xuôi giống Tiếng Việt; Tiếng Nhật luôn đưa hành động xuống cuối câu.',
    exampleVi:
      'I drink coffee ↔ 私は コーヒーを 飲みます (Tôi [は] cà phê [を] uống).',
  },
  {
    id: 'rule-be-vs-do',
    number: 2,
    badge: 'Quy tắc 2 · Tiếng Anh',
    title: 'Khi nào dùng am/is/are vs do/does',
    formulaEn: 'Không hành động → am/is/are · Có hành động → do/does/did',
    ruleVi:
      'Câu KHÔNG có hành động (tên, tính chất, nơi chốn) mới dùng am/is/are; câu CÓ hành động (work, eat, go) phải mượn do/does/did khi hỏi hoặc nói không.',
    exampleVi:
      'I am tired (tính chất) · I do not work today (hành động — không nói "I am not work").',
  },
  {
    id: 'rule-five-particles',
    number: 3,
    badge: 'Quy tắc 3 · Tiếng Nhật',
    title: '5 trợ từ Nhật nhớ trong 1 dòng',
    formulaJp: 'Danh từ + は · を · に · で · の',
    ruleVi:
      'Trợ từ luôn dán SAU danh từ: は (đang nói về ai), を (làm gì lên vật nào), に (đến đâu / lúc mấy giờ), で (làm ở đâu / bằng gì), の (của).',
    exampleVi:
      '７時に 駅で パンを 食べます = Lúc 7 giờ [に], ở ga [で], ăn bánh mì [を].',
  },
  {
    id: 'rule-chunk-reading',
    number: 4,
    badge: 'Quy tắc 4 · Đọc hiểu',
    title: 'Cấm dịch ghép từng chữ rời',
    formulaEn: 'EN: be used to V-ing = đã quen rồi',
    formulaJp: 'JP: 大丈夫です (thu ngân) = không cần đâu ạ',
    ruleVi:
      'Gặp cụm cố định hoặc câu giao tiếp phải đọc cả cụm theo tình huống, không ghép từng chữ rời rồi đoán mò.',
    exampleVi:
      '"I am used to getting up early" = Tôi đã quen dậy sớm (không phải "được dùng để").',
  },
];

export const STAGE_NEWBIE_META: Record<StageId, StageNewbieMeta> = {
  s1: {
    stageId: 's1',
    shortGoal: 'Đọc chuẩn mặt chữ và âm gốc',
    memoryRule:
      'Tiếng Anh nhìn IPA giữ âm cuối; Tiếng Nhật đọc đều từng nhịp chữ Kana.',
    outcomeVi:
      'Xong chặng này: Tự đánh vần được chữ Kana Nhật, đọc đúng phiên âm IPA Anh và biết 10 Kanji số đầu tiên.',
    weeksLabel: 'Tuần 1 – 3',
    quantTargetVi: '92 chữ Kana + biến âm · 44 âm chuẩn IPA · 10 Kanji số đầu tiên',
    passGateVi:
      'Đọc chữ Kana dưới 1 giây/chữ, bật rõ âm cuối tiếng Anh & tắt sạch Romaji',
  },
  s2: {
    stageId: 's2',
    shortGoal: 'Ráp đúng khung câu ba mảnh',
    memoryRule:
      'Anh xếp xuôi Ai làm gì; Nhật gắn trợ từ rồi đặt hành động cuối câu.',
    outcomeVi:
      'Xong chặng này: Tự ráp câu khẳng định, phủ định, tồn tại, so sánh và đặt câu hỏi không sợ ngược.',
    weeksLabel: 'Tuần 4 – 10',
    quantTargetVi: '~400 từ vựng gốc · ~60 Kanji nền tảng · Khung câu S–V–O & S–O–V',
    passGateVi:
      'Ráp câu khẳng định – phủ định – câu hỏi không nhìn công thức trong 5 giây',
  },
  s3: {
    stageId: 's3',
    shortGoal: 'Mở miệng nói câu dùng mỗi ngày',
    memoryRule:
      'Học nguyên câu theo tình huống thật, không ghép từng chữ rời trong đầu.',
    outcomeVi:
      'Xong chặng này: Tự giới thiệu, nói sở thích – mong muốn, gọi món, hỏi tàu và mua đồ tự nhiên.',
    weeksLabel: 'Tuần 11 – 14',
    quantTargetVi: '~650 từ vựng · ~84 Kanji · 8 chủ đề giao tiếp & hội thoại thực tế',
    passGateVi:
      'Nghe – đáp tự nhiên câu giao tiếp hằng ngày không dịch ghép từng chữ',
  },
  s4: {
    stageId: 's4',
    shortGoal: 'Chia 4 thể Nhật & đọc câu dài',
    memoryRule:
      'Nắm 4 thể động từ Nhật, đóng ngoặc cụm giải thích phụ để thấy ngay ý chính.',
    outcomeVi:
      'Xong chặng này: Làm chủ thể Te/Nai/Ru/Ta, mệnh đề bổ nghĩa và hết dịch ngược câu dài tiếng Anh.',
    weeksLabel: 'Tuần 15 – 20',
    quantTargetVi:
      '~900 từ vựng · ~115 Kanji · 4 thể động từ Nhật (Te/Nai/Ru/Ta) & 6 thì Anh',
    passGateVi:
      'Phản xạ chia 3 nhóm động từ sang thể Te dưới 2 giây & đọc câu dài không ngược',
  },
  s5: {
    stageId: 's5',
    shortGoal: 'Đọc Kanji, làm đề nhanh, đi làm',
    memoryRule:
      'Mượn âm Hán Việt nhớ Kanji, nhìn đuôi đoán từ, thuộc sẵn câu lễ nghi.',
    outcomeVi:
      'Xong chặng này: Nắm 130+ Kanji N5, giải nhanh đề A2–B1 / N5 và giao tiếp chuẩn nơi làm việc.',
    weeksLabel: 'Tuần 21 – 24',
    quantTargetVi: '1.000+ từ vựng · 130+ Kanji N5 · Đề chuẩn N5 / B1 & lễ nghi công sở',
    passGateVi:
      'Chốt Chủ ngữ & Động từ cuối câu trước khi dịch đoạn 200 chữ, đạt ≥75% bài kiểm tra',
  },
};

export const FIRST_THREE_STEPS: FirstStepCard[] = [
  {
    step: 1,
    lessonId: 'ba-bang-chu',
    badge: 'Bước 1 · Xóa mù chữ Nhật',
    title: 'Hiểu 3 bảng chữ Nhật trong 8 phút',
    whyFirst:
      'Phân biệt ngay chữ mềm, chữ cứng và chữ Hán để nhìn câu tiếng Nhật hết thấy rối mắt.',
  },
  {
    step: 2,
    lessonId: 'nguyen-am-don',
    badge: 'Bước 2 · Chuẩn âm Anh',
    title: 'Đọc chuẩn âm ngắn – dài IPA Tiếng Anh',
    whyFirst:
      'Chữ Anh viết một đằng đọc một nẻo; nắm dấu hai chấm (ː) là hết nhầm ship với sheep.',
  },
  {
    step: 3,
    lessonId: 'trat-tu-cau',
    badge: 'Bước 3 · Ráp khung câu',
    title: 'Nắm công thức ráp câu Anh S–V–O ↔ Nhật S–O–V',
    whyFirst:
      'Thấy rõ quy luật đổi chỗ 3 mảnh câu để từ ngày đầu không bao giờ dịch ngược.',
  },
];

export const DISCIPLINE_PRINCIPLES: DisciplineRule[] = [
  {
    id: 'discipline-no-romaji',
    number: 1,
    badge: 'Kỷ luật 1 · Mắt đọc chữ',
    title: 'Cai hẳn Romaji từ Tuần 4 (xong Chặng 1)',
    ruleVi:
      'Hết Chặng 1 là tắt sạch phiên âm Romaji. Chấp nhận đọc chậm trong tháng đầu để ép não nhìn thẳng mặt chữ Kana.',
    actionTipVi:
      'Bấm "Tắt Romaji" ngay khi sang Chặng 2; với Tiếng Anh, luôn nhìn ký hiệu IPA thay vì đoán âm theo chữ cái.',
  },
  {
    id: 'discipline-one-roadmap-kanji',
    number: 2,
    badge: 'Kỷ luật 2 · Không dàn trải',
    title: 'Một lộ trình xuyên suốt & Kanji gắn liền từ vựng',
    ruleVi:
      'Không ôm nhiều sách dàn trải hay học Kanji rời rạc từng nét khô khan. Tích lũy Kanji ngay trong từ vựng từng tuần (0 → 10 → 60 → 130+ chữ).',
    actionTipVi:
      'Mỗi chữ Kanji luôn học kèm âm Hán Việt và ít nhất một từ ghép thật xuất hiện ngay trong bài đang học.',
  },
  {
    id: 'discipline-audio-progression',
    number: 3,
    badge: 'Kỷ luật 3 · Tai & Cơ miệng',
    title: 'Nghe nhại đúng cấp độ từng chặng',
    ruleVi:
      'Chặng 1–2 luyện Listen & Repeat (nghe hết câu → dừng → nhại chuẩn âm cuối và nhịp phách). Từ Chặng 3 nâng lên Shadowing và Nghe chép chính tả.',
    actionTipVi:
      'Đừng vội nói đuổi tốc độ nhanh khi chưa tròn âm; mở miệng đọc to 3 lần hiệu quả hơn đọc thầm 10 lần.',
  },
  {
    id: 'discipline-closed-loop-sunday',
    number: 4,
    badge: 'Kỷ luật 4 · Chống học dồn',
    title: 'Quy trình 4 bước khép kín & Chủ Nhật Tổng Ôn (0 bài mới)',
    ruleVi:
      'Học đều mỗi ngày thắng xa nhồi nhét cuối tuần. Chủ Nhật tuyệt đối không nạp bài mới, chỉ duyệt sạch thẻ SRS và đọc to câu đã học.',
    actionTipVi:
      'Giữ trọn vòng lặp 4 bước mỗi phiên học: Ôn thẻ cũ đọc to → Nạp bài mới → Luyện tai & miệng → Làm bài tập bắt lỗi.',
  },
];

export const DAILY_CLOSED_LOOP_STEPS: RoutineStep[] = [
  {
    order: 1,
    steadyMinutes: '5 phút',
    intensiveMinutes: '15 phút',
    title: 'Ôn thẻ SRS & Đọc to thành tiếng',
    howVi:
      'Duyệt sạch thẻ đến hạn trong hộp ôn tập; bắt buộc mở miệng đọc to từng từ và câu mẫu thay vì chỉ lướt mắt.',
  },
  {
    order: 2,
    steadyMinutes: '10 phút',
    intensiveMinutes: '40 phút',
    title: 'Nạp bài mới & Kanji trong từ vựng',
    howVi:
      'Nắm công thức nhớ 1 dòng, xem bảng đối chiếu ngôn ngữ và ghi nhớ mặt chữ gắn liền từ thực tế của bài.',
  },
  {
    order: 3,
    steadyMinutes: '6 phút',
    intensiveMinutes: '20 phút',
    title: 'Kích hoạt Tai & Cơ miệng',
    howVi:
      'Chặng 1–2 nghe hết câu rồi dừng nhại chuẩn; từ Chặng 3 kết hợp nói đuổi (Shadowing) và gõ lại chính tả.',
  },
  {
    order: 4,
    steadyMinutes: '4 phút',
    intensiveMinutes: '15 phút',
    title: 'Bài tập bắt lỗi tức thì',
    howVi:
      'Làm ngay câu hỏi kiểm tra cuối bài và đọc kỹ lời giải tại sao phương án bẫy lại sai để khóa chặt trí nhớ.',
  },
];

export const SUNDAY_REVIEW_RULE: SundayReviewRule = {
  title: 'Chủ Nhật Tổng Ôn — Quy tắc 0 Bài Mới',
  steadyMinutes: '20 – 30 phút',
  intensiveMinutes: '60 – 90 phút',
  ruleVi:
    'Chủ Nhật tuyệt đối không mở bài mới: duyệt sạch 100% thẻ SRS đến hạn, làm lại câu từng sai và đọc to 10 câu tâm đắc nhất tuần.',
};

export const WEEKLY_24_BLUEPRINT: WeekMilestone[] = [
  /* ---- Chặng 1: Tuần 1 – 3 ---- */
  {
    week: 1,
    stageId: 's1',
    title: '3 bảng chữ Nhật, 35 Hiragana đầu & Nguyên âm IPA',
    taskVi:
      'Nhận diện mặt chữ Hiragana hàng あ→ま và phân biệt rõ các cặp nguyên âm ngắn – dài tiếng Anh.',
    kanjiTarget: '0',
    lessonIds: [
      'ba-bang-chu',
      'nguyen-am-don',
      'hiragana-a-ka-sa',
      'nguyen-am-doi',
      'hiragana-ta-na-ha-ma',
    ],
  },
  {
    week: 2,
    stageId: 's1',
    title: 'Trọn bộ 46 Hiragana, Biến âm, Katakana & Âm cuối Anh',
    taskVi:
      'Đọc trơn bảng Hiragana + Katakana từ mượn và bật rõ âm cuối /s/, /t/, /d/ không nuốt chữ.',
    kanjiTarget: '0',
    lessonIds: [
      'phu-am-am-cuoi',
      'hiragana-ya-ra-wa-bien-am',
      'katakana-tu-muon',
    ],
  },
  {
    week: 3,
    stageId: 's1',
    title: 'Nhịp phách Nhật, Cai hẳn Romaji & 10 Kanji số',
    taskVi:
      'Đọc chữ Kana dưới 1 giây/chữ không cần Romaji, nhớ 10 Kanji số – giờ giấc và vượt Kiểm tra Chặng 1.',
    kanjiTarget: '10',
    lessonIds: ['nhip-am-tieng-nhat', 'cai-romaji-kanji-so', 'kiem-tra-1'],
  },

  /* ---- Chặng 2: Tuần 4 – 10 ---- */
  {
    week: 4,
    stageId: 's2',
    title: 'Đổi trục câu Anh S–V–O ↔ Nhật S–O–V & Khung To Be',
    taskVi:
      'Tự ráp 10 câu 3 mảnh song ngữ đầu tiên mà không nhầm am/is/are với động từ chỉ hành động.',
    kanjiTarget: '18',
    lessonIds: ['trat-tu-cau', 'to-be'],
  },
  {
    week: 5,
    stageId: 's2',
    title: 'Mẫu câu A は B です & Nghi vấn lịch sự',
    taskVi:
      'Tự giới thiệu tên, nghề nghiệp, quốc tịch bằng câu danh từ Nhật ở chế độ tắt hoàn toàn Romaji.',
    kanjiTarget: '26',
    lessonIds: ['cau-danh-tu'],
  },
  {
    week: 6,
    stageId: 's2',
    title: 'Chỉ định これ・この & Câu tồn tại あります・います',
    taskVi:
      'Tả vị trí đồ vật và người xung quanh bằng There is/are và cấu trúc に〜があります/います.',
    kanjiTarget: '34',
    lessonIds: ['chi-dinh-ton-tai'],
  },
  {
    week: 7,
    stageId: 's2',
    title: 'Động từ lịch sự 〜ます qua 3 mốc thời gian',
    taskVi:
      'Nói trôi chảy hành động hằng ngày (〜ます), phủ định (〜ません) và chuyện đã làm (〜ました).',
    kanjiTarget: '42',
    lessonIds: ['dong-tu-masu'],
  },
  {
    week: 8,
    stageId: 's2',
    title: 'Câu hỏi & Phủ định tiếng Anh với Do / Does / Did',
    taskVi:
      'Phản xạ đặt câu hỏi tiếng Anh và trả động từ chính về nguyên mẫu không chia thừa.',
    kanjiTarget: '48',
    lessonIds: ['cau-hoi-phu-dinh'],
  },
  {
    week: 9,
    stageId: 's2',
    title: 'Bản đồ các Trợ từ cốt lõi tiếng Nhật',
    taskVi:
      'Gắn chuẩn は・を・に・で・へ・と・の sau danh từ để nói rõ làm gì, ở đâu, lúc nào, bằng phương tiện gì.',
    kanjiTarget: '54',
    lessonIds: ['tro-tu'],
  },
  {
    week: 10,
    stageId: 's2',
    title: 'Tính từ -i / -na, So sánh hơn & Chốt Chặng 2',
    taskVi:
      'Chia đúng phủ định tính từ Nhật (tránh bẫy きれい, 有名), nói câu so sánh và qua Kiểm tra Chặng 2.',
    kanjiTarget: '60',
    lessonIds: ['tinh-tu-so-sanh', 'kiem-tra-2'],
  },

  /* ---- Chặng 3: Tuần 11 – 14 ---- */
  {
    week: 11,
    stageId: 's3',
    title: 'Phản xạ Chào hỏi lễ nghi & Tự giới thiệu 1 phút',
    taskVi:
      'Nói trơn bài tự giới thiệu 4 câu Anh – Nhật và dùng đúng câu mở lời, cảm ơn, xin lỗi theo ngữ cảnh.',
    kanjiTarget: '65',
    lessonIds: ['chao-hoi', 'gioi-thieu'],
  },
  {
    week: 12,
    stageId: 's3',
    title: 'Nhịp sinh hoạt, Sở thích (が) & Mong muốn (ほしい・〜たい)',
    taskVi:
      'Kể lịch trình một ngày, nói sở thích – năng lực với trợ từ が và điều muốn làm với 〜たい / want to.',
    kanjiTarget: '72',
    lessonIds: ['sinh-hoat', 'so-thich-mong-muon'],
  },
  {
    week: 13,
    stageId: 's3',
    title: 'Thực chiến Gọi món quán ăn & Hỏi đường đi tàu',
    taskVi:
      'Luyện Shadowing hội thoại quán ramen và mở lời bằng すみません xác nhận đúng ga tàu dừng.',
    kanjiTarget: '78',
    lessonIds: ['an-uong', 'hoi-duong'],
  },
  {
    week: 14,
    stageId: 's3',
    title: 'Giao tiếp quầy thu ngân Konbini & Chốt Chặng 3',
    taskVi:
      'Phản xạ ngay câu trả lời túi/hâm nóng ở cửa hàng tiện lợi và hoàn thành Kiểm tra Chặng 3.',
    kanjiTarget: '84',
    lessonIds: ['cua-hang-tien-loi', 'kiem-tra-3'],
  },

  /* ---- Chặng 4: Tuần 15 – 20 ---- */
  {
    week: 15,
    stageId: 's4',
    title: 'Trục 6 thì Tiếng Anh & Chia 3 nhóm Động từ sang Thể Te',
    taskVi:
      'Phản xạ chia 3 nhóm động từ Nhật sang thể て dưới 2 giây và chọn đúng 6 thì tiếng Anh.',
    kanjiTarget: '90',
    lessonIds: ['sau-thi', 'phan-nhom-the-te'],
  },
  {
    week: 16,
    stageId: 's4',
    title: 'Mạo từ a/an/the, Giới từ in/on/at & Câu bị động Anh',
    taskVi:
      'Dùng đúng in/on/at theo độ rộng không gian – thời gian và đọc câu bị động be + V3 không dịch ngược.',
    kanjiTarget: '95',
    lessonIds: ['mao-tu-gioi-tu', 'khuyet-thieu-bi-dong'],
  },
  {
    week: 17,
    stageId: 's4',
    title: 'Thể phủ định Nai (ない) & Bẫy Phải làm vs Không cần',
    taskVi:
      'Phân biệt dứt điểm must / なければなりません (phải làm) với don’t have to / なくてもいい (không cần làm).',
    kanjiTarget: '100',
    lessonIds: ['the-nai-bat-buoc'],
  },
  {
    week: 18,
    stageId: 's4',
    title: 'Thể Từ điển (V-る) & Thể Ta (た): Khả năng & Trải nghiệm',
    taskVi:
      'Diễn đạt khả năng với 〜ことができます và kể trải nghiệm đã từng bằng 〜たことがあります ↔ have ever + V3.',
    kanjiTarget: '105',
    lessonIds: ['the-ru-the-ta-trai-nghiem'],
  },
  {
    week: 19,
    stageId: 's4',
    title: 'Mệnh đề bổ nghĩa đối xứng Anh – Nhật & Thể thông thường',
    taskVi:
      'Đóng ngoặc cụm bổ nghĩa đứng TRƯỚC danh từ Nhật và đứng SAU danh từ Anh (who/which/that).',
    kanjiTarget: '110',
    lessonIds: ['cum-dong-tu-menh-de', 'the-thong-thuong-menh-de-bo-nghia'],
  },
  {
    week: 20,
    stageId: 's4',
    title: 'Phá bẫy đọc hiểu câu dài Tiếng Anh & Chốt Chặng 4',
    taskVi:
      'Bắt gọn các bẫy từ quen nhiều nghĩa, cụm động từ dễ nhầm thì và vượt Kiểm tra Chặng 4.',
    kanjiTarget: '115',
    lessonIds: ['bay-nhieu-nghia', 'bay-cum-dong-tu', 'kiem-tra-4'],
  },

  /* ---- Chặng 5: Tuần 21 – 24 ---- */
  {
    week: 21,
    stageId: 's5',
    title: 'Tăng tốc Kanji N5: Thiên nhiên, Con người & Đời sống',
    taskVi:
      'Đọc hiểu từ vựng biển báo và đề N5 không cần Furigana nhờ cầu nối âm Hán Việt.',
    kanjiTarget: '122',
    lessonIds: ['kanji-1', 'kanji-2'],
  },
  {
    week: 22,
    stageId: 's5',
    title: 'Mẹo giải nhanh Từ loại Tiếng Anh (Word Form) 5 giây',
    taskVi:
      'Nhìn hai bên chỗ trống khóa chặt danh – tính – trạng từ qua đuôi -tion, -al, -ly trong 5 giây.',
    kanjiTarget: '126',
    lessonIds: ['word-form'],
  },
  {
    week: 23,
    stageId: 's5',
    title: 'Tiếng Nhật nơi làm việc & Quy tắc Báo – Liên – Thảo',
    taskVi:
      'Dùng đúng câu chào công sở Nhật theo khung giờ và nguyên tắc Báo cáo – Liên lạc – Trao đổi.',
    kanjiTarget: '130',
    lessonIds: ['cong-so'],
  },
  {
    week: 24,
    stageId: 's5',
    title: 'Phỏng vấn, Hồ sơ xin việc & Tổng duyệt về đích N5 – B1',
    taskVi:
      'Trả lời trôi chảy câu hỏi phỏng vấn song ngữ, đọc mục hồ sơ Nhật và đạt ≥75% Kiểm tra Chặng 5.',
    kanjiTarget: '130+',
    lessonIds: ['phong-van', 'kiem-tra-5'],
  },
];

export const LESSON_MEMORY_HOOKS: Record<string, string> = {
  /* ---- Chặng 1: Âm và chữ ---- */
  'ba-bang-chu':
    'Hiragana viết ngữ pháp, Katakana ghi từ mượn Anh, Kanji giữ nghĩa gốc.',
  'nguyen-am-don':
    'Thấy dấu hai chấm nhớ ngân dài hơi: ship đọc ngắn, sheep kéo dài.',
  'hiragana-a-ka-sa':
    'Thuộc năm chữ a-i-u-e-o làm gốc, ghép thêm hàng ka và sa rất nhanh.',
  'nguyen-am-doi':
    'Trượt mượt từ âm đầu sang âm cuối trong một nhịp, đừng đọc phẳng.',
  'hiragana-ta-na-ha-ma':
    'Bốn hàng hai mươi chữ, nhớ riêng ba chữ đặc biệt: chi, tsu, fu.',
  'phu-am-am-cuoi':
    'Bật nhẹ nhưng rõ âm cuối s, t, d để không đọc thiếu chữ.',
  'hiragana-ya-ra-wa-bien-am':
    'Xong 46 chữ: thêm hai phẩy đọc đục, thêm khuyên tròn đọc âm p.',
  'katakana-tu-muon':
    'Katakana là chữ nét cứng ghi từ tiếng Anh đọc theo nhịp Nhật.',
  'nhip-am-tieng-nhat':
    'Trường âm kéo dài, chữ っ nín nhịp, chữ nhỏ ghép gọn.',
  'cai-romaji-kanji-so':
    'Che hẳn chữ Romaji đọc thẳng Kana, dùng Hán Việt nhớ mười Kanji số.',
  'kiem-tra-1':
    'Kiểm tra nhanh chữ Kana và âm IPA trước khi sang học câu.',

  /* ---- Chặng 2: Khung câu ---- */
  'trat-tu-cau':
    'Tiếng Anh xếp xuôi Ai–Làm–Gì, Tiếng Nhật luôn cất hành động xuống cuối câu.',
  'to-be':
    'Tả tên hay tính chất dùng am/is/are; có hành động thì không dùng be.',
  'cau-danh-tu':
    'Mẫu A は B です: chốt lịch sự cuối câu, thêm か để hỏi.',
  'chi-dinh-ton-tai':
    'これ đứng riêng, この kèm danh từ; đồ vật dùng あります, người dùng います.',
  'dong-tu-masu':
    'Động từ chốt cuối câu: 〜ます sẽ làm, 〜ません không làm, 〜ました đã làm.',
  'cau-hoi-phu-dinh':
    'Đã mượn do/does/did để hỏi hay nói không, động từ chính giữ nguyên gốc.',
  'tro-tu':
    'Trợ từ luôn dán sau danh từ để chỉ rõ người, vật, nơi chốn.',
  'tinh-tu-so-sanh':
    'Đuôi -i đổi くない, -na đổi じゃない; so sánh hơn dùng より hoặc than.',
  'bo-sung-so-dem-gio-giac':
    'Giờ có số gắn at và に; gặp today hay 今日 thì đứng trơn.',
  'kiem-tra-2':
    'Ôn gọn khung câu ba mảnh, trợ từ Nhật và câu hỏi tiếng Anh.',

  /* ---- Chặng 3: Đời sống hằng ngày ---- */
  'chao-hoi':
    'Học nguyên câu mở lời, cảm ơn và từ chối khéo theo tình huống.',
  'gioi-thieu':
    'Gói gọn bản thân trong bốn câu: tên, quê quán, công việc và mục tiêu.',
  'sinh-hoat':
    'Kể việc mỗi ngày thật gọn: giờ giấc trước, hành động quen thuộc sau.',
  'so-thich-mong-muon':
    'Thích hay giỏi gắn が; muốn vật dùng ほしい, muốn làm đổi đuôi 〜たい.',
  'an-uong':
    'Gọi món dùng I’d like và お願いします; thanh toán dùng check please và お会計.',
  'hoi-duong':
    'Luôn mở lời bằng すみません và hỏi chắc tàu có dừng đúng ga không.',
  'cua-hang-tien-loi':
    'Ở quầy thu ngân, đáp 大丈夫です nghĩa là không cần túi, không hâm nóng.',
  'bo-sung-hieu-thuoc':
    'Uống thuốc dùng take medicine và 薬を飲む; chữ 食後 nghĩa là sau bữa ăn.',
  'kiem-tra-3':
    'Kiểm tra phản xạ thực tế: chào hỏi, gọi món, đi tàu, thu ngân.',

  /* ---- Chặng 4: Hiểu đúng câu dài ---- */
  'sau-thi':
    'Bám trục thời gian bốn mốc: thường ngày, đang làm, đã xong, sắp tới.',
  'phan-nhom-the-te':
    'Thuộc vè chia thể て để nhờ vả, nối câu và tả đang làm.',
  'mao-tu-gioi-tu':
    'Mới nhắc dùng a/an, đã rõ dùng the; rộng in, mặt on, điểm at.',
  'khuyet-thieu-bi-dong':
    'Sau can/must giữ nguyên động từ; thấy be V3 dịch là bị hoặc được.',
  'the-nai-bat-buoc':
    'Phân biệt rõ phải làm với không cần làm: don’t have to là なくてもいい.',
  'the-ru-the-ta-trai-nghiem':
    'V-る nói khả năng làm được; V-た ことがあります giống have V3 kể trải nghiệm.',
  'cum-dong-tu-menh-de':
    'Học nguyên cụm như give up; gặp who/which/that nhớ đóng ngoặc phần giải thích.',
  'the-thong-thuong-menh-de-bo-nghia':
    'Cụm phụ Nhật đứng trước danh từ, Anh đứng sau; chốt động từ cuối.',
  'bay-nhieu-nghia':
    'Cảnh giác từ quen nhiều nghĩa: xem cấu trúc cả câu trước khi dịch.',
  'bay-cum-dong-tu':
    'Đọc liền cụm động từ cùng chữ be/have phía trước để không hiểu ngược.',
  'kiem-tra-4':
    'Kiểm tra nhanh sáu thì, giới từ và các bẫy câu dài tiếng Anh.',

  /* ---- Chặng 5: Thi và đi làm ---- */
  'kanji-1':
    'Gắn chữ Kanji với âm Hán Việt quen thuộc để nhớ ngay nghĩa gốc.',
  'kanji-2':
    'Nhớ nhanh 15 Kanji thời gian và biển báo N5 qua âm Hán Việt.',
  'word-form':
    'Nhìn trước sau chỗ trống đoán từ, khớp đuôi -tion/-al/-ly trong năm giây.',
  'cong-so':
    'Nhớ câu chào đúng giờ công sở và quy tắc Báo cáo–Liên lạc–Trao đổi.',
  'phong-van':
    'Luyện mượt ba câu giới thiệu phỏng vấn và hiểu mục hồ sơ Nhật.',
  'bo-sung-tin-nhan-cong-viec':
    'Báo trễ nhắn running late và 遅れます; nghỉ ốm dùng 体調不良 xin phép gọn.',
  'kiem-tra-5':
    'Chốt gọn chặng cuối: Kanji N5, mẹo đuôi từ và lễ nghi công sở.',

  /* ---- Ngôn ngữ mở rộng: Tiếng Trung (ZH) ---- */
  'zh-pinyin-thanh-dieu':
    'Bốn thanh điệu quyết định nghĩa; hai thanh ba đi liền đổi thành hai–ba.',
  'zh-khung-cau-luong-tu':
    'Xếp câu giống Việt, giữa số và danh từ phải có lượng từ.',
  'zh-giao-tiep-bay-han-viet':
    'Đừng đoán mò Hán Việt: 走 là đi bộ, 爱人 là vợ hoặc chồng.',

  /* ---- Ngôn ngữ mở rộng: Tiếng Hàn (KO) ---- */
  'ko-hangul-ghep-chu':
    'Chữ Hangul ghép thành ô vuông: phụ âm đầu, nguyên âm giữa, Batchim đáy.',
  'ko-khung-cau-tieu-tu':
    'Động từ Hàn đứng cuối câu, luôn dán tiểu từ ngay sau danh từ.',
  'ko-giao-tiep-kinh-ngu':
    'Giao tiếp Hàn luôn chọn đúng đuôi kính ngữ lịch sự -아요/-어요 hoặc -습니다.',

  /* ---- Ngôn ngữ mở rộng: Tiếng Đức (DE) ---- */
  'de-phat-am-ba-giong':
    'Tiếng Đức viết sao đọc vậy; học danh từ nào phải nhớ luôn der/die/das.',
  'de-dong-tu-v2':
    'Luật vàng V2: động từ Đức luôn khóa cứng ở vị trí số hai.',
  'de-giao-tiep-tu-ghep':
    'Nói lịch sự dùng Sie; gặp từ ghép dài nhớ chốt danh từ cuối.',

  /* ---- Ngôn ngữ mở rộng: Tiếng Pháp (FR) ---- */
  'fr-am-mui-noi-am':
    'Lược phụ âm câm cuối từ, ngân êm âm mũi và nối mượt Liaison.',
  'fr-giong-danh-tu-chia-dong-tu':
    'Nhớ giống le/la kèm danh từ; phủ định tiếng Pháp luôn kẹp đôi ne...pas.',
  'fr-giao-tiep-bay-nghia':
    'Coi chừng bẫy giống tiếng Anh: actuellement là hiện tại, librairie là hiệu sách.',
};

export function getLessonHook(lessonId: string, fallbackSummary: string): string {
  const hook = LESSON_MEMORY_HOOKS[lessonId];
  return hook && hook.trim().length > 0 ? hook : fallbackSummary;
}

/* ---------- Language-Scoped Pedagogy Helpers ---------- */

const SINGLE_LANGUAGE_STEPS: Record<StudyLanguageId, FirstStepCard[]> = {
  en: [
    {
      step: 1,
      lessonId: 'nguyen-am-don',
      badge: 'Bước 1 · Chuẩn nguyên âm IPA',
      title: 'Đọc chuẩn âm ngắn – dài IPA Tiếng Anh',
      whyFirst:
        'Chữ Anh viết một đằng đọc một nẻo; nắm dấu hai chấm (ː) là hết nhầm ship với sheep.',
    },
    {
      step: 2,
      lessonId: 'phu-am-am-cuoi',
      badge: 'Bước 2 · Bật rõ âm cuối',
      title: 'Phát âm 24 phụ âm & không nuốt âm cuối',
      whyFirst:
        'Bật nhẹ nhưng rõ /s/, /t/, /d/ cuối từ để người nghe hiểu đúng ngay lần đầu.',
    },
    {
      step: 3,
      lessonId: 'to-be',
      badge: 'Bước 3 · Khung câu gốc',
      title: 'Khung câu tiếng Anh & tránh bẫy "to be"',
      whyFirst:
        'Phân biệt dứt điểm câu tả tính chất (am/is/are) với câu hành động (do/does) trong 10 phút.',
    },
  ],
  ja: [
    {
      step: 1,
      lessonId: 'ba-bang-chu',
      badge: 'Bước 1 · Xóa mù chữ Nhật',
      title: 'Hiểu 3 bảng chữ Nhật trong 8 phút',
      whyFirst:
        'Phân biệt ngay chữ mềm Hiragana, chữ cứng Katakana và chữ Hán để hết thấy rối mắt.',
    },
    {
      step: 2,
      lessonId: 'hiragana-a-ka-sa',
      badge: 'Bước 2 · 15 chữ đầu tiên',
      title: 'Đọc và viết Hiragana hàng あ, か, さ',
      whyFirst:
        'Thuộc 5 nguyên âm gốc a-i-u-e-o rồi ghép phụ âm theo hàng cực nhanh và dễ nhớ.',
    },
    {
      step: 3,
      lessonId: 'cau-danh-tu',
      badge: 'Bước 3 · Ráp câu Nhật đầu tiên',
      title: 'Mẫu câu "A là B": A は B です',
      whyFirst:
        'Ráp ngay câu tự giới thiệu tên, nghề nghiệp và đặt câu hỏi lịch sự với か ở cuối.',
    },
  ],
  zh: [
    {
      step: 1,
      lessonId: 'zh-pinyin-thanh-dieu',
      badge: 'Bước 1 · Pinyin & 4 Thanh',
      title: 'Đọc chuẩn Pinyin & quy tắc biến điệu',
      whyFirst:
        'Bắt chuẩn độ cao 4 thanh điệu và quy tắc biến âm 你好 (ní hǎo) ngay từ ngày đầu.',
    },
    {
      step: 2,
      lessonId: 'zh-khung-cau-luong-tu',
      badge: 'Bước 2 · Khung câu & Lượng từ',
      title: 'Khung câu S–V–O, lượng từ & câu hỏi 吗',
      whyFirst:
        'Thứ tự câu xuôi giống tiếng Việt, chỉ cần gắn đúng lượng từ và phân biệt 不 với 没.',
    },
    {
      step: 3,
      lessonId: 'zh-giao-tiep-bay-han-viet',
      badge: 'Bước 3 · Giao tiếp & Bẫy nghĩa',
      title: 'Giao tiếp hằng ngày & bẫy Hán Việt giả hiệu',
      whyFirst:
        'Mở miệng nói câu đời sống tự nhiên và tránh những chữ Hán khác hẳn nghĩa tiếng Việt.',
    },
  ],
  ko: [
    {
      step: 1,
      lessonId: 'ko-hangul-ghep-chu',
      badge: 'Bước 1 · Giải mã Hangul',
      title: 'Ghép ô vuông Hangul đọc được sau 14 phút',
      whyFirst:
        'Hiểu quy luật Phụ âm đầu + Nguyên âm + Batchim đáy là tự đánh vần được chữ Hàn.',
    },
    {
      step: 2,
      lessonId: 'ko-khung-cau-tieu-tu',
      badge: 'Bước 2 · Khung S–O–V & Tiểu từ',
      title: 'Ráp khung câu Hàn & tiểu từ 은/는 · 을/를',
      whyFirst:
        'Đưa động từ xuống cuối câu và dán đúng tiểu từ sau danh từ để không bao giờ nói ngược.',
    },
    {
      step: 3,
      lessonId: 'ko-giao-tiep-kinh-ngu',
      badge: 'Bước 3 · Giao tiếp kính ngữ',
      title: 'Chào hỏi, gọi món & đuôi lịch sự Hàn Quốc',
      whyFirst:
        'Dùng chuẩn đuôi lịch sự -아요/-어요 trong đời sống mà không lo phạm lỗi thất lễ.',
    },
  ],
  de: [
    {
      step: 1,
      lessonId: 'de-phat-am-ba-giong',
      badge: 'Bước 1 · Đọc chuẩn & 3 Giống',
      title: 'Phát âm Umlaut (ä, ö, ü, ß) & der / die / das',
      whyFirst:
        'Tiếng Đức viết sao đọc vậy; tạo thói quen học mọi danh từ kèm mạo từ giống ngay từ đầu.',
    },
    {
      step: 2,
      lessonId: 'de-dong-tu-v2',
      badge: 'Bước 2 · Luật vàng V2',
      title: 'Khóa động từ ở vị trí số 2 & chia ngôi',
      whyFirst:
        'Nắm quy luật V2 bất di bất dịch để đọc và ráp mọi câu tiếng Đức không bao giờ lạc hướng.',
    },
    {
      step: 3,
      lessonId: 'de-giao-tiep-tu-ghep',
      badge: 'Bước 3 · Giao tiếp & Từ ghép',
      title: 'Xưng hô Sie / du, mổ từ ghép dài & tránh bẫy',
      whyFirst:
        'Biết cách giải mã từ ghép dài từ chữ cuối cùng và không nhầm bekommen với become.',
    },
  ],
  fr: [
    {
      step: 1,
      lessonId: 'fr-am-mui-noi-am',
      badge: 'Bước 1 · Âm mũi & Liaison',
      title: 'Nguyên âm mũi, âm câm cuối & nối âm Pháp',
      whyFirst:
        'Hiểu vì sao từ tiếng Pháp viết nhiều chữ cái nhưng đọc rất gọn và nối mượt với nhau.',
    },
    {
      step: 2,
      lessonId: 'fr-giong-danh-tu-chia-dong-tu',
      badge: 'Bước 2 · Hai giống & Kẹp phủ định',
      title: 'Giống đực/cái (le/la), être/avoir & ne...pas',
      whyFirst:
        'Làm chủ hai động từ xương sống être/avoir và khung phủ định kẹp đôi đặc trưng của Pháp.',
    },
    {
      step: 3,
      lessonId: 'fr-giao-tiep-bay-nghia',
      badge: 'Bước 3 · Giao tiếp & Bẫy từ',
      title: 'Giao tiếp đời sống & bẫy từ đồng dạng tiếng Anh',
      whyFirst:
        'Chào hỏi, gọi món thanh lịch và tránh dịch nhầm các từ Pháp trông giống hệt tiếng Anh.',
    },
  ],
};

const SINGLE_LANGUAGE_RULES: Record<StudyLanguageId, GoldenRuleCard[]> = {
  en: [
    {
      id: 'en-rule-svo',
      number: 1,
      badge: 'Quy tắc 1 · Khung câu Anh',
      title: 'Mỗi câu luôn đủ Ai → Làm → Gì',
      formulaEn: 'EN: Ai (S) → Hành động / To Be (V) → Gì (O)',
      ruleVi:
        'Tiếng Anh xếp xuôi giống Tiếng Việt nhưng bắt buộc mỗi câu phải có mặt một động từ (không nói "She very busy").',
      exampleVi: 'She is very busy today · I drink coffee every morning.',
    },
    {
      id: 'en-rule-be-vs-do',
      number: 2,
      badge: 'Quy tắc 2 · Tránh bẫy số 1',
      title: 'Khi nào dùng am/is/are vs do/does',
      formulaEn: 'Không hành động → am/is/are · Có hành động → do/does/did',
      ruleVi:
        'Câu tả tên, tính chất, nơi chốn mới dùng am/is/are; câu có hành động (work, eat, go) phải mượn do/does/did khi hỏi hoặc nói không.',
      exampleVi: 'I am tired · I do not work on Sunday (không nói "I am not work").',
    },
    {
      id: 'en-rule-ipa-ending',
      number: 3,
      badge: 'Quy tắc 3 · Phát âm IPA',
      title: 'Ngân đủ âm dài (ː) & bật rõ âm cuối',
      formulaEn: '/ɪ/ ≠ /iː/ · Luôn giữ /s/, /z/, /t/, /d/ cuối từ',
      ruleVi:
        'Chữ tiếng Anh không đọc theo mặt chữ: luôn nhìn ký hiệu IPA, kéo dài âm có dấu ː và không nuốt phụ âm cuối.',
      exampleVi: 'ship /ʃɪp/ (tàu) ≠ sheep /ʃiːp/ (cừu) · nice /naɪs/ phải có /s/.',
    },
    {
      id: 'en-rule-chunks-clauses',
      number: 4,
      badge: 'Quy tắc 4 · Đọc câu dài',
      title: 'Đọc theo cụm & đóng ngoặc who/which/that',
      formulaEn: 'be used to V-ing = đã quen · Danh từ + [who/which/that ...]',
      ruleVi:
        'Gặp cụm cố định phải đọc trọn cụm; gặp câu dài có who/which/that hãy đóng ngoặc phần giải thích phụ để thấy ngay ý chính.',
      exampleVi: '"The book [that I bought yesterday] is great" → Quyển sách đó rất hay.',
    },
  ],
  ja: [
    {
      id: 'ja-rule-sov',
      number: 1,
      badge: 'Quy tắc 1 · Khung câu Nhật',
      title: 'Động từ hoặc です luôn chốt cuối câu',
      formulaJp: 'JP: Ai [は] → Gì [を] → Hành động [ます / です]',
      ruleVi:
        'Tiếng Nhật luôn cất hành động xuống cuối cùng; thêm か ở cuối biến thành câu hỏi mà không cần đảo ngữ.',
      exampleVi: '私は コーヒーを 飲みます (Tôi uống cà phê) → 飲みますか (Có uống không?).',
    },
    {
      id: 'ja-rule-particles',
      number: 2,
      badge: 'Quy tắc 2 · Trợ từ cốt lõi',
      title: '5 trợ từ Nhật nhớ trong 1 dòng',
      formulaJp: 'Danh từ + は · を · に · で · の',
      ruleVi:
        'Trợ từ luôn dán SAU danh từ: は (chủ đề), を (vật bị tác động), に (đích đến / mốc giờ), で (nơi làm / bằng gì), の (của).',
      exampleVi: '７時に 駅で パンを 食べます = Lúc 7 giờ [に], ở ga [で], ăn bánh mì [を].',
    },
    {
      id: 'ja-rule-verb-forms',
      number: 3,
      badge: 'Quy tắc 3 · Xương sống động từ',
      title: '3 nhóm động từ & 4 thể mở khóa cả N5',
      formulaJp: '〜ます (lịch sự) → て (nối/nhờ) · ない (không) · た (đã)',
      ruleVi:
        'Thuộc bài vè chia nhóm I sang thể て là tự động chia được thể た, câu nhờ vả, đang diễn ra và kể trải nghiệm.',
      exampleVi: '食べて ください (Xin hãy ăn) · 日本へ 行った ことが あります (Đã từng đi Nhật).',
    },
    {
      id: 'ja-rule-modifier-etiquette',
      number: 4,
      badge: 'Quy tắc 4 · Đọc & Giao tiếp',
      title: 'Cụm bổ nghĩa đứng TRƯỚC danh từ & Câu lễ nghi',
      formulaJp: '[Cụm giải thích] + Danh từ · 大丈夫です = không cần đâu ạ',
      ruleVi:
        'Tiếng Nhật đặt cả cụm giải thích đứng trước danh từ chính; gặp câu giao tiếp thu ngân hay công sở phải hiểu theo tình huống.',
      exampleVi: '[昨日 買った] 本 = Quyển sách [hôm qua đã mua].',
    },
  ],
  zh: [
    {
      id: 'zh-rule-order',
      number: 1,
      badge: 'Quy tắc 1 · Khung câu Trung',
      title: 'Ai → Thời gian → Ở đâu → Làm gì',
      formulaJp: 'ZH: Chủ ngữ + Thời gian + 在 (ở đâu) + Động từ + Tân ngữ',
      ruleVi:
        'Động từ và tân ngữ xếp xuôi giống tiếng Việt, nhưng thời gian và nơi chốn luôn phải đưa lên TRƯỚC động từ.',
      exampleVi: '我 明天 在家 学习 (Wǒ míngtiān zài jiā xuéxí = Tôi ngày mai ở nhà học).',
    },
    {
      id: 'zh-rule-measure',
      number: 2,
      badge: 'Quy tắc 2 · Lượng từ & Hỏi',
      title: 'Số đếm bắt buộc kẹp Lượng từ; hỏi thêm 吗',
      formulaJp: 'Số + Lượng từ (个/杯/本) + Danh từ · Câu trần thuật + 吗？',
      ruleVi:
        'Giữa con số (hoặc 这/那) và danh từ bắt buộc phải có lượng từ; gắn 吗 vào cuối câu khẳng định là thành câu hỏi.',
      exampleVi: '一杯茶 (yì bēi chá = một tách trà) · 你喝茶吗？ (Bạn uống trà không?).',
    },
    {
      id: 'zh-rule-tones',
      number: 3,
      badge: 'Quy tắc 3 · Thanh điệu',
      title: '4 thanh điệu & Biến điệu hai thanh 3',
      formulaJp: 'mā (1) · má (2) · mǎ (3) · mà (4) · 3 + 3 → 2 + 3',
      ruleVi:
        'Đọc sai thanh điệu là biến thành chữ khác; khi hai thanh 3 đi liền nhau, âm đầu đọc nâng lên như thanh 2.',
      exampleVi: '你好 viết nǐ hǎo nhưng luôn đọc là ní hǎo; 不 trước thanh 4 đọc thành bú (不是 bú shì).',
    },
    {
      id: 'zh-rule-false-friends',
      number: 4,
      badge: 'Quy tắc 4 · Chống bẫy nghĩa',
      title: 'Cảnh giác bẫy Hán Việt giả hiệu & 不 vs 没',
      formulaJp: '不 (hiện tại/ý muốn) ≠ 没 (đã xảy ra) · 走 = đi bộ',
      ruleVi:
        'Nhiều chữ Hán có âm Hán Việt quen tai nhưng nghĩa hiện đại đã đổi hẳn; tuyệt đối không đoán mò từng chữ.',
      exampleVi: '走 (Tẩu) = đi bộ (chạy là 跑) · 爱人 (Ái nhân) = vợ hoặc chồng.',
    },
  ],
  ko: [
    {
      id: 'ko-rule-sov',
      number: 1,
      badge: 'Quy tắc 1 · Khung câu Hàn',
      title: 'Động từ và tính từ luôn khóa cuối câu',
      formulaJp: 'KO: Ai [은/는] → Gì [을/를] → Làm [-아요 / -어요]',
      ruleVi:
        'Giống hệt tiếng Nhật, tiếng Hàn đưa hành động xuống cuối cùng và biến đổi đuôi câu để thể hiện mức độ lịch sự.',
      exampleVi: '저는 커피를 마셔요 (Jeoneun keopireul masyeoyo = Tôi uống cà phê).',
    },
    {
      id: 'ko-rule-particles',
      number: 2,
      badge: 'Quy tắc 2 · Tiểu từ theo Batchim',
      title: 'Có Batchim hay không quyết định tiểu từ',
      formulaJp: 'Chủ đề: 은/는 · Chủ ngữ: 이/가 · Tân ngữ: 을/를 · Nơi làm: 에서',
      ruleVi:
        'Danh từ có phụ âm đáy (Batchim) đi với 은 / 이 / 을; danh từ kết thúc bằng nguyên âm đi với 는 / 가 / 를 cho êm miệng.',
      exampleVi: '책 + 을 → 책을 (đọc nối chae-geul) · 커피 + 를 → 커피를.',
    },
    {
      id: 'ko-rule-hangul',
      number: 3,
      badge: 'Quy tắc 3 · Ô vuông Hangul',
      title: 'Ghép ô vuông & nối phụ âm đáy sang ㅇ',
      formulaJp: '[Phụ âm đầu + Nguyên âm + Batchim] · Batchim + ㅇ → nối âm',
      ruleVi:
        'Mỗi âm tiết gói gọn trong 1 ô vuông; khi phụ âm đáy gặp ô sau mở đầu bằng ㅇ câm, phụ âm đáy nhảy sang đọc nối mượt.',
      exampleVi: '한국어 viết Han-guk-eo nhưng luôn đọc nối là 한구거 (Han-gu-geo).',
    },
    {
      id: 'ko-rule-honorifics',
      number: 4,
      badge: 'Quy tắc 4 · Kính ngữ sống còn',
      title: 'Giao tiếp người mới luôn dùng đuôi lịch sự -요 / -습니다',
      formulaJp: 'Thân thiện lịch sự: -아요/-어요 · Trang trọng: -습니다/-습니까',
      ruleVi:
        'Người mới tuyệt đối không nói trống không (Banmal) với người lạ hay lớn tuổi; cứ chốt đuôi -요 là an toàn và thiện cảm.',
      exampleVi: '감사합니다 (Cảm ơn trang trọng) · 이거 주세요 (Cho tôi cái này ạ).',
    },
  ],
  de: [
    {
      id: 'de-rule-v2',
      number: 1,
      badge: 'Quy tắc 1 · Luật vàng V2',
      title: 'Động từ chia luôn đứng cứng ở vị trí số 2',
      formulaEn: 'DE: [Thành phần 1] + ĐỘNG TỪ (V2) + Chủ ngữ / Phần còn lại',
      ruleVi:
        'Dù bạn đưa thời gian hay nơi chốn lên đầu câu, động từ chia vẫn khóa chặt ở ô số 2, đẩy chủ ngữ lùi sang ô số 3.',
      exampleVi: 'Ich lerne heute Deutsch ↔ Heute lerne ich Deutsch (Hôm nay tôi học tiếng Đức).',
    },
    {
      id: 'de-rule-gender',
      number: 2,
      badge: 'Quy tắc 2 · Ba giống danh từ',
      title: 'Học danh từ nào bắt buộc thuộc luôn der / die / das',
      formulaEn: 'der (đực) · die (cái / số nhiều) · das (trung) + Danh từ viết HOA',
      ruleVi:
        'Mọi danh từ tiếng Đức đều viết hoa chữ cái đầu và mang 1 trong 3 giống; không thuộc giống sẽ không chia được câu sau này.',
      exampleVi: 'der Tisch (cái bàn) · die Tasche (cái túi) · das Buch (quyển sách).',
    },
    {
      id: 'de-rule-phonetics',
      number: 3,
      badge: 'Quy tắc 3 · Đánh vần chuẩn',
      title: 'Viết sao đọc vậy & Cặp sinh tử ei (/aɪ/) vs ie (/iː/)',
      formulaEn: 'ei = "ai" · ie = "iː" · eu/äu = "oi" · sch = "sh" · w = /v/',
      ruleVi:
        'Tiếng Đức đọc cực kỳ nhất quán theo mặt chữ: chỉ cần nhìn chữ cái thứ hai trong cặp ei/ie là không bao giờ đọc lộn.',
      exampleVi: 'mein /maɪn/ (của tôi) ≠ Wien /viːn/ (thủ đô Viên).',
    },
    {
      id: 'de-rule-compounds',
      number: 4,
      badge: 'Quy tắc 4 · Từ ghép & Xưng hô',
      title: 'Mổ từ ghép dài từ chữ cuối & tránh bẫy giống Anh',
      formulaEn: '[Phần phụ + Danh từ CHÍNH ở cuối] · Sie (ngài/bạn lịch sự)',
      ruleVi:
        'Từ ghép dài tiếng Đức luôn lấy danh từ cuối cùng làm nghĩa chính và quyết định giống; cẩn thận từ giống mặt chữ Anh.',
      exampleVi: 'der Kühlschrank = tủ (der Schrank) lạnh · bekommen = nhận được (không phải become!).',
    },
  ],
  fr: [
    {
      id: 'fr-rule-gender',
      number: 1,
      badge: 'Quy tắc 1 · Hai giống danh từ',
      title: 'Mọi danh từ luôn mang giống đực hoặc cái',
      formulaEn: 'Đực: le / un · Cái: la / une · Trước nguyên âm: l’ · Số nhiều: les / des',
      ruleVi:
        'Không học danh từ trơn một mình; luôn đọc liền mạo từ un/le hoặc une/la vì tính từ theo sau phải biến đổi khớp giống.',
      exampleVi: 'un petit café (một ly cà phê nhỏ) · une petite table (một cái bàn nhỏ).',
    },
    {
      id: 'fr-rule-negation',
      number: 2,
      badge: 'Quy tắc 2 · Khung kẹp phủ định',
      title: 'Nói "không" bằng gọng kìm đôi ne ... pas',
      formulaEn: 'Chủ ngữ + ne (n’) + ĐỘNG TỪ CHIA + pas',
      ruleVi:
        'Trong tiếng Pháp chuẩn, phủ định luôn kẹp hai bên động từ đã chia; trước nguyên âm, ne rút gọn thành n’.',
      exampleVi: 'Je parle français → Je ne parle pas français · Ce n’est pas cher.',
    },
    {
      id: 'fr-rule-liaison',
      number: 3,
      badge: 'Quy tắc 3 · Nhạc điệu Pháp',
      title: 'Lược phụ âm câm cuối & nối mượt Liaison',
      formulaEn: 'Phụ âm cuối câm (-s, -t, -d, -x) · Nối sang nguyên âm từ sau',
      ruleVi:
        'Đừng đọc bật các chữ -s, -t, -d ở cuối từ đơn lẻ, nhưng hãy nối mượt chúng sang nguyên âm mở đầu của từ đứng ngay sau.',
      exampleVi: 'Paris đọc /pa.ʁi/ (bỏ -s) · vous avez đọc nối /vu.za.ve/.',
    },
    {
      id: 'fr-rule-false-friends',
      number: 4,
      badge: 'Quy tắc 4 · Chống bẫy giống Anh',
      title: 'Cảnh giác các từ đồng dạng khác nghĩa với tiếng Anh',
      formulaEn: 'actuellement = hiện tại · librairie = hiệu sách · rester = ở lại',
      ruleVi:
        'Tiếng Pháp và Anh dùng chung hàng nghìn gốc từ Latinh nhưng nhiều từ thông dụng nhất lại mang nghĩa hoàn toàn khác nhau.',
      exampleVi: 'J’achète un livre à la librairie = Tôi mua sách ở hiệu sách (thư viện là bibliothèque).',
    },
  ],
};

export function getFirstStepsForLanguages(
  langs: readonly StudyLanguageId[],
  mode?: StudyFocusMode
): FirstStepCard[] {
  const active = langs.filter((id) => Boolean(LANGUAGE_BY_ID[id]));
  const resolvedMode: StudyFocusMode =
    mode ?? (active.length <= 1 ? 'single' : 'bilingual');

  if (resolvedMode === 'single' || active.length <= 1) {
    const lang = active[0] ?? 'en';
    return SINGLE_LANGUAGE_STEPS[lang];
  }

  if (active.includes('en') && active.includes('ja') && active.length === 2) {
    return FIRST_THREE_STEPS;
  }

  if (active.includes('en') && active.includes('ja') && active[0] === 'en' && active[1] === 'ja') {
    const thirdLang = active[2];
    if (!thirdLang) return FIRST_THREE_STEPS;
    const thirdStep = SINGLE_LANGUAGE_STEPS[thirdLang][0];
    return [
      FIRST_THREE_STEPS[0],
      FIRST_THREE_STEPS[1],
      {
        ...thirdStep,
        step: 3,
        badge: `Bước 3 · Khởi động ${LANGUAGE_BY_ID[thirdLang].shortVi}`,
      },
    ];
  }

  const first = active[0] ?? 'en';
  const second = active[1] ?? 'ja';
  const third = active[2];

  const card1 = SINGLE_LANGUAGE_STEPS[first][0];
  const card2 = SINGLE_LANGUAGE_STEPS[second][0];
  const card3 = third ? SINGLE_LANGUAGE_STEPS[third][0] : SINGLE_LANGUAGE_STEPS[first][1];

  return [
    {
      ...card1,
      step: 1,
      badge: `Bước 1 · ${LANGUAGE_BY_ID[first].nameVi}`,
    },
    {
      ...card2,
      step: 2,
      badge: `Bước 2 · ${LANGUAGE_BY_ID[second].nameVi}`,
    },
    {
      ...card3,
      step: 3,
      badge: `Bước 3 · ${LANGUAGE_BY_ID[third ?? first].nameVi}`,
    },
  ];
}

export function getGoldenRulesForLanguages(
  langs: readonly StudyLanguageId[]
): GoldenRuleCard[] {
  const active = langs.filter((id) => Boolean(LANGUAGE_BY_ID[id]));
  if (active.length <= 1) {
    return SINGLE_LANGUAGE_RULES[active[0] ?? 'en'];
  }

  if (active.includes('en') && active.includes('ja') && active.length === 2) {
    return NEWBIE_GOLDEN_RULES;
  }

  // Combine crisp rules from the selected languages (up to 4 cards, renumbered 1..4)
  const picked: GoldenRuleCard[] = [];
  if (active.length === 2) {
    const [l1, l2] = active;
    picked.push(
      SINGLE_LANGUAGE_RULES[l1][0],
      SINGLE_LANGUAGE_RULES[l2][0],
      SINGLE_LANGUAGE_RULES[l1][1],
      SINGLE_LANGUAGE_RULES[l2][1]
    );
  } else {
    for (const lang of active.slice(0, 4)) {
      picked.push(SINGLE_LANGUAGE_RULES[lang][0]);
    }
    let idx = 0;
    while (picked.length < 4) {
      const lang = active[idx % active.length];
      picked.push(SINGLE_LANGUAGE_RULES[lang][1]);
      idx++;
    }
  }

  return picked.slice(0, 4).map((rule, i) => ({
    ...rule,
    number: i + 1,
  }));
}

export function getDisciplineRulesForLanguages(
  langs: readonly StudyLanguageId[]
): DisciplineRule[] {
  const active = langs.filter((id) => Boolean(LANGUAGE_BY_ID[id]));
  const hasEn = active.includes('en');
  const hasJa = active.includes('ja');

  if (hasEn && hasJa && active.length === 2) {
    return DISCIPLINE_PRINCIPLES;
  }

  // Pure English-only discipline (zero Romaji or Kanji mentions!)
  if (active.length === 1 && active[0] === 'en') {
    return [
      {
        id: 'discipline-en-ipa',
        number: 1,
        badge: 'Kỷ luật 1 · Mắt nhìn IPA',
        title: 'Nhìn phiên âm IPA từ ngày đầu — cấm đoán âm qua mặt chữ',
        ruleVi:
          'Chữ tiếng Anh viết một đằng đọc một nẻo (bread ≠ bead). Luôn liếc ký hiệu IPA, ngân đủ âm dài có dấu (ː) và bật rõ phụ âm cuối.',
        actionTipVi:
          'Mỗi khi học từ mới, bấm nghe loa mẫu và phát âm to rõ phụ âm cuối /s/, /z/, /t/, /d/ ít nhất 3 lần.',
      },
      {
        id: 'discipline-en-chunks',
        number: 2,
        badge: 'Kỷ luật 2 · Học theo cụm',
        title: 'Một lộ trình xuyên suốt & Nạp từ theo cụm câu thật',
        ruleVi:
          'Không học vẹt danh sách từ đơn lẻ rời rạc. Luôn học từ đi kèm giới từ và khung câu thực tế (take the day off, be used to V-ing).',
        actionTipVi:
          'Lưu cả câu mẫu vào hộp thẻ SRS thay vì chỉ lưu một từ trơn để chống dịch ghép từng chữ từ tiếng Việt sang.',
      },
      {
        id: 'discipline-en-audio',
        number: 3,
        badge: 'Kỷ luật 3 · Tai & Cơ miệng',
        title: 'Nghe nhại đúng cấp độ: Listen & Repeat → Shadowing',
        ruleVi:
          'Chặng 1–2 nghe hết câu rồi dừng để nhại chuẩn trọng âm và nối âm; từ Chặng 3 nâng lên nói đuổi (Shadowing) và nghe gõ lại chính tả.',
        actionTipVi:
          'Đừng cố nói nhanh khi âm cuối còn rơi rụng; đọc to rõ ràng 3 lần hiệu quả hơn đọc thầm bằng mắt 10 lần.',
      },
      {
        id: 'discipline-en-loop',
        number: 4,
        badge: 'Kỷ luật 4 · Chống học dồn',
        title: 'Quy trình 4 bước khép kín & Chủ Nhật Tổng Ôn (0 bài mới)',
        ruleVi:
          'Học đều 25–90 phút mỗi ngày thắng xa nhồi nhét cuối tuần. Chủ Nhật tuyệt đối không mở bài mới, chỉ duyệt sạch thẻ SRS và đọc to câu đã học.',
        actionTipVi:
          'Giữ trọn vòng lặp mỗi ngày: Ôn thẻ SRS đọc to → Nạp bài mới → Luyện tai & miệng → Làm quiz bắt lỗi tức thì.',
      },
    ];
  }

  // Pure Japanese-only discipline (zero English mentions!)
  if (active.length === 1 && active[0] === 'ja') {
    return [
      {
        id: 'discipline-ja-no-romaji',
        number: 1,
        badge: 'Kỷ luật 1 · Mắt đọc Kana',
        title: 'Cai hẳn Romaji ngay từ Tuần 4 (xong Chặng 1)',
        ruleVi:
          'Hết Chặng 1 là tắt sạch phiên âm Romaji. Chấp nhận đánh vần chậm trong tháng đầu để ép não nhận diện thẳng mặt chữ Hiragana và Katakana.',
        actionTipVi:
          'Bấm nút "Tắt Romaji" ngay khi bước sang Chặng 2 để tốc độ đọc chữ Nhật tăng vọt từ tuần thứ 5.',
      },
      {
        id: 'discipline-ja-kanji',
        number: 2,
        badge: 'Kỷ luật 2 · Kanji trong từ',
        title: 'Một lộ trình xuyên suốt & Kanji gắn liền từ vựng',
        ruleVi:
          'Không ôm nhiều giáo trình hay chép Kanji rời rạc từng nét khô khan. Tích lũy Kanji ngay trong từ vựng từng tuần (0 → 10 → 60 → 130+ chữ).',
        actionTipVi:
          'Luôn kết nối mỗi chữ Kanji với âm Hán Việt quen thuộc và ít nhất 1 từ ghép xuất hiện ngay trong câu ví dụ.',
      },
      {
        id: 'discipline-ja-audio',
        number: 3,
        badge: 'Kỷ luật 3 · Nhịp phách Nhật',
        title: 'Nghe nhại giữ chuẩn trường âm & âm ngắt っ',
        ruleVi:
          'Chặng 1–2 nghe hết câu rồi dừng nhại đúng từng phách Kana; từ Chặng 3 luyện nói đuổi (Shadowing) hội thoại và gõ chính tả tiếng Nhật.',
        actionTipVi:
          'Giữ đều nhịp trường âm và khoảng nghỉ 1 phách ở chữ っ nhỏ để người Nhật nghe hiểu tự nhiên ngay lập tức.',
      },
      {
        id: 'discipline-ja-loop',
        number: 4,
        badge: 'Kỷ luật 4 · Chống học dồn',
        title: 'Quy trình 4 bước khép kín & Chủ Nhật Tổng Ôn (0 bài mới)',
        ruleVi:
          'Học đều mỗi ngày thắng xa học dồn cuối tuần. Chủ Nhật tuyệt đối không mở bài mới, chỉ duyệt sạch thẻ SRS và đọc to câu đã học.',
        actionTipVi:
          'Khép kín 4 bước mỗi buổi: Ôn thẻ cũ đọc to → Nạp bài mới & Kanji → Luyện nghe mở miệng → Làm quiz bắt lỗi.',
      },
    ];
  }

  // Adaptive discipline for Chinese / Korean / German / French (single or multi-language combos)
  const labelNames = active.map((id) => LANGUAGE_BY_ID[id].nameVi).join(' + ');
  const hasCjkOrHangul = active.some((id) => id === 'ja' || id === 'zh' || id === 'ko');
  const hasGenderedEuro = active.some((id) => id === 'de' || id === 'fr');

  const rule1: DisciplineRule = hasJa
    ? DISCIPLINE_PRINCIPLES[0]
    : active.includes('ko')
      ? {
          id: 'discipline-poly-script',
          number: 1,
          badge: 'Kỷ luật 1 · Đọc thẳng mặt chữ',
          title: 'Đọc thẳng ô vuông Hangul & âm chuẩn — không dựa chữ phiên âm Việt',
          ruleVi:
            'Sau bài ghép vần Chặng 1, hãy nhìn trực tiếp mặt chữ gốc (Hangul / Pinyin chuẩn / IPA) thay vì ghi chú cách đọc bồi bằng tiếng Việt.',
          actionTipVi:
            'Bấm loa nghe âm mẫu rồi nhìn thẳng mặt chữ gốc đọc theo để khóa liên kết Mắt – Tai – Miệng.',
        }
      : active.includes('zh')
        ? {
            id: 'discipline-poly-tones',
            number: 1,
            badge: 'Kỷ luật 1 · Thanh điệu & Mặt chữ',
            title: 'Khóa chuẩn 4 thanh điệu Pinyin & nhìn quen mặt chữ Hán từ đầu',
            ruleVi:
              'Không đọc tiếng Trung phẳng không dấu hay bồi tiếng Việt; mỗi từ mới phải đọc chuẩn thanh điệu gắn liền mặt chữ Hán giản thể.',
            actionTipVi:
              'Luôn đọc to cả cụm 2–3 chữ để luyện phản xạ biến điệu tự nhiên (như nǐ hǎo → ní hǎo).',
          }
        : {
            id: 'discipline-poly-phonetics',
            number: 1,
            badge: 'Kỷ luật 1 · Âm chuẩn từ gốc',
            title: 'Nắm quy tắc phát âm gốc — tuyệt đối không đọc bồi kiểu tiếng Việt',
            ruleVi: `Xây nền phát âm chuẩn cho ${labelNames} ngay ở Chặng 1 (nguyên âm mũi, Umlaut, nối âm Liaison, phụ âm cuối) trước khi học câu dài.`,
            actionTipVi:
              'Nghe loa mẫu chậm 0.85x ở từng ví dụ và nhại to thành tiếng cho đúng khẩu hình môi – lưỡi.',
          };

  const rule2: DisciplineRule = hasGenderedEuro
    ? {
        id: 'discipline-poly-chunks-gender',
        number: 2,
        badge: 'Kỷ luật 2 · Học nguyên cụm',
        title: 'Luôn học danh từ kèm giống (der/die/das · le/la) & cụm câu thật',
        ruleVi:
          'Không bao giờ học từ đơn lẻ trơn trụi: với Đức/Pháp phải gắn chặt mạo từ giống vào danh từ; với mọi ngôn ngữ phải nhớ cả cụm theo tình huống.',
        actionTipVi:
          'Lưu từ mới vào thẻ ôn SRS dưới dạng "mạo từ + danh từ" hoặc nguyên câu giao tiếp hoàn chỉnh.',
      }
    : hasCjkOrHangul
      ? {
          id: 'discipline-poly-han-bridge',
          number: 2,
          badge: 'Kỷ luật 2 · Cầu nối từ vựng',
          title: 'Tận dụng cầu nối Hán Việt nhưng luôn kiểm chứng trong câu thật',
          ruleVi:
            'Học chữ và từ vựng gắn liền câu giao tiếp thực tế từng bài; dùng âm Hán Việt để nhớ nhanh nhưng luôn cảnh giác các từ đã đổi nghĩa.',
          actionTipVi:
            'Đặt mỗi từ mới vào ít nhất 1 câu hoàn chỉnh có đủ lượng từ / tiểu từ / trợ từ đi kèm.',
        }
      : DISCIPLINE_PRINCIPLES[1];

  return [
    rule1,
    rule2,
    {
      id: 'discipline-poly-audio',
      number: 3,
      badge: 'Kỷ luật 3 · Tai & Cơ miệng',
      title: 'Nghe nhại đúng cấp độ: Listen & Repeat → Shadowing & Chính tả',
      ruleVi:
        'Chặng 1–2 nghe hết câu rồi dừng để nhại chuẩn từng âm tiết; từ Chặng 3 kết hợp nói đuổi theo băng và nghe gõ lại chính tả.',
      actionTipVi:
        'Mở miệng nói to 3 lần mỗi câu mẫu để tạo phản xạ cơ miệng thật sự thay vì chỉ hiểu bằng mắt.',
    },
    {
      id: 'discipline-poly-loop',
      number: 4,
      badge: 'Kỷ luật 4 · Chống học dồn',
      title: 'Quy trình 4 bước khép kín & Chủ Nhật Tổng Ôn (0 bài mới)',
      ruleVi:
        'Đều đặn mỗi ngày thắng xa học dồn cuối tuần. Chủ Nhật không mở bài mới, chỉ quét sạch thẻ SRS đến hạn và đọc to các câu tâm đắc.',
      actionTipVi:
        'Mỗi buổi học luôn khép kín: Ôn thẻ SRS đọc to → Học bài mới → Luyện nghe nói → Làm quiz bắt lỗi.',
    },
  ];
}

const SINGLE_EN_STAGE_META: Record<StageId, StageNewbieMeta> = {
  s1: {
    stageId: 's1',
    shortGoal: 'Đọc chuẩn 44 âm IPA & âm cuối',
    memoryRule: 'Không đoán âm theo mặt chữ: nhìn IPA, ngân đủ âm dài và bật rõ âm cuối.',
    outcomeVi:
      'Xong chặng này: Tự đọc chuẩn phiên âm IPA mọi từ tiếng Anh mới trong từ điển.',
    weeksLabel: 'Tuần 1 – 3',
    quantTargetVi: '44 âm chuẩn IPA · Cặp nguyên âm ngắn – dài · Phản xạ phụ âm cuối',
    passGateVi: 'Phân biệt chuẩn âm ngắn/dài (ː) và bật rõ /s/, /t/, /d/ cuối từ khi nói',
  },
  s2: {
    stageId: 's2',
    shortGoal: 'Ráp chắc khung câu S–V–O tiếng Anh',
    memoryRule:
      'Không hành động dùng am/is/are; có hành động phải mượn do/does/did khi hỏi và phủ định.',
    outcomeVi:
      'Xong chặng này: Hết nhầm "to be" với động từ thường, tự tin hỏi – đáp đúng ngữ pháp.',
    weeksLabel: 'Tuần 4 – 8',
    quantTargetVi: '~300 từ cốt lõi · Khung S–V–O · Câu hỏi & phủ định với Do/Does/Did',
    passGateVi:
      'Ráp câu khẳng định – phủ định – câu hỏi tiếng Anh trong 5 giây không sai trợ động từ',
  },
  s3: {
    stageId: 's3',
    shortGoal: 'Giao tiếp phản xạ đời sống mỗi ngày',
    memoryRule: 'Học nguyên câu theo tình huống thật, không dịch ghép từng từ tiếng Việt sang.',
    outcomeVi:
      'Xong chặng này: Tự giới thiệu, gọi món, hỏi đường, mua đồ và mô tả sức khỏe tự nhiên.',
    weeksLabel: 'Tuần 9 – 13',
    quantTargetVi: '~550 từ & cụm giao tiếp · 7 tình huống sống còn · Luyện nghe & nói đuổi',
    passGateVi: 'Nghe hiểu và đáp lại trọn câu giao tiếp hằng ngày không khựng dịch từng chữ',
  },
  s4: {
    stageId: 's4',
    shortGoal: 'Làm chủ 6 thì & đọc hiểu câu dài B1',
    memoryRule:
      'Bám mốc giờ chọn thì, đóng ngoặc mệnh đề who/which/that để thấy ngay khung câu chính.',
    outcomeVi:
      'Xong chặng này: Nắm chắc 6 thì, câu bị động, mạo từ, cụm động từ và phá các bẫy đọc hiểu.',
    weeksLabel: 'Tuần 14 – 20',
    quantTargetVi:
      '~850 từ & cụm động từ · 6 thì cốt lõi · Bị động, mệnh đề quan hệ & phá bẫy dịch sai',
    passGateVi:
      'Đọc hiểu câu dài A2–B1 trong một lượt mắt không dịch ngược bị động hay thì hoàn thành',
  },
  s5: {
    stageId: 's5',
    shortGoal: 'Giải nhanh từ loại & phỏng vấn đi làm',
    memoryRule: 'Nhìn hai bên chỗ trống trước, khớp đuôi -tion/-al/-ly chốt đáp án trong 5 giây.',
    outcomeVi:
      'Xong chặng này: Giải nhanh bài từ loại A2–B1, nhắn tin công sở và trả lời phỏng vấn.',
    weeksLabel: 'Tuần 21 – 24',
    quantTargetVi: '1.000+ từ vựng A1–B1 · Mẹo Word Form 5 giây · Giao tiếp & phỏng vấn đi làm',
    passGateVi:
      'Chọn đúng danh – tính – trạng từ dưới 5 giây/câu và đạt ≥75% bài kiểm tra tổng kết',
  },
};

const SINGLE_JA_STAGE_META: Record<StageId, StageNewbieMeta> = {
  s1: {
    stageId: 's1',
    shortGoal: 'Thuộc 2 bảng Kana, nhịp âm & 10 Kanji số',
    memoryRule: 'Đọc đều từng phách chữ Kana, giữ chuẩn trường âm và tắt sạch Romaji cuối chặng.',
    outcomeVi:
      'Xong chặng này: Đọc trơn Hiragana, Katakana từ mượn và 10 chữ Kanji số – thời gian đầu tiên.',
    weeksLabel: 'Tuần 1 – 3',
    quantTargetVi: '92 chữ Hiragana & Katakana + biến âm · Nhịp phách Nhật · 10 Kanji số',
    passGateVi: 'Đọc mặt chữ Kana dưới 1 giây/chữ & tắt hoàn toàn hỗ trợ Romaji',
  },
  s2: {
    stageId: 's2',
    shortGoal: 'Khung câu S–O–V, 10 trợ từ & tính từ',
    memoryRule: 'Dán trợ từ ngay sau danh từ rồi cất động từ 〜ます hoặc です xuống cuối câu.',
    outcomeVi:
      'Xong chặng này: Tự ráp câu giới thiệu, tồn tại あります/います, hành động và so sánh.',
    weeksLabel: 'Tuần 4 – 10',
    quantTargetVi: '~350 từ vựng N5 · ~55 Kanji · Khung S–O–V, 10 trợ từ & tính từ -i/-na',
    passGateVi: 'Ráp đúng trợ từ は・を・に・で・が và chốt đuôi lịch sự trong 5 giây',
  },
  s3: {
    stageId: 's3',
    shortGoal: 'Hội thoại đời sống Nhật & mong muốn 〜たい',
    memoryRule: 'Thuộc nguyên câu lễ nghi theo ngữ cảnh thật ở quán ăn, nhà ga và konbini.',
    outcomeVi:
      'Xong chặng này: Nói được sở thích (が), mong muốn (〜たい), gọi món, đi tàu và mua đồ.',
    weeksLabel: 'Tuần 11 – 14',
    quantTargetVi: '~600 từ vựng · ~84 Kanji · 8 tình huống giao tiếp đời sống tại Nhật',
    passGateVi: 'Phản xạ tự nhiên câu hỏi ở quầy thu ngân, nhà ga và quán ăn không dịch từng chữ',
  },
  s4: {
    stageId: 's4',
    shortGoal: 'Làm chủ 4 thể động từ & mệnh đề bổ nghĩa',
    memoryRule: 'Thuộc vè chia thể て/ない/る/た; nhớ cụm giải thích luôn đứng TRƯỚC danh từ chính.',
    outcomeVi:
      'Xong chặng này: Chia mượt 3 nhóm động từ Nhật và đọc hiểu câu phức có mệnh đề bổ nghĩa.',
    weeksLabel: 'Tuần 15 – 20',
    quantTargetVi: '~850 từ vựng · ~115 Kanji · 4 thể Te/Nai/Ru/Ta, thể thông thường & điều kiện',
    passGateVi: 'Phản xạ chia 3 nhóm động từ sang thể Te dưới 2 giây & đọc câu phức không ngược',
  },
  s5: {
    stageId: 's5',
    shortGoal: 'Kanji N5 thực chiến, công sở & phỏng vấn',
    memoryRule: 'Mượn âm Hán Việt mở khóa nhanh Kanji, dùng chuẩn lễ nghi Báo–Liên–Thảo nơi làm việc.',
    outcomeVi:
      'Xong chặng này: Đọc biển báo N5 không cần Furigana, chào hỏi công sở và phỏng vấn tiếng Nhật.',
    weeksLabel: 'Tuần 21 – 24',
    quantTargetVi: '1.000+ từ vựng · 130+ Kanji N5 · Tiếng Nhật công sở & hồ sơ phỏng vấn',
    passGateVi: 'Chốt Chủ ngữ & Động từ cuối câu trước khi dịch đoạn 200 chữ, đạt ≥75% kiểm tra N5',
  },
};

export function getStageMetaForLanguages(
  stageId: StageId,
  langs: readonly StudyLanguageId[]
): StageNewbieMeta {
  const active = langs.filter((id) => Boolean(LANGUAGE_BY_ID[id]));
  const hasEn = active.includes('en');
  const hasJa = active.includes('ja');

  if (hasEn && hasJa) {
    return STAGE_NEWBIE_META[stageId];
  }
  if (active.length === 1 && active[0] === 'en') {
    return SINGLE_EN_STAGE_META[stageId];
  }
  if (active.length === 1 && active[0] === 'ja') {
    return SINGLE_JA_STAGE_META[stageId];
  }

  // Starter languages (ZH, KO, DE, FR) alone or paired with EN / JA
  if (hasEn && !hasJa) {
    const extraNames = active
      .filter((id) => id !== 'en')
      .map((id) => LANGUAGE_BY_ID[id].shortVi)
      .join(' + ');
    const base = SINGLE_EN_STAGE_META[stageId];
    if (stageId === 's1' || stageId === 's2' || stageId === 's3') {
      return {
        ...base,
        quantTargetVi: `${base.quantTargetVi} · Nền tảng ${extraNames}`,
      };
    }
    return base;
  }

  if (hasJa && !hasEn) {
    const extraNames = active
      .filter((id) => id !== 'ja')
      .map((id) => LANGUAGE_BY_ID[id].shortVi)
      .join(' + ');
    const base = SINGLE_JA_STAGE_META[stageId];
    if (stageId === 's1' || stageId === 's2' || stageId === 's3') {
      return {
        ...base,
        quantTargetVi: `${base.quantTargetVi} · Nền tảng ${extraNames}`,
      };
    }
    return base;
  }

  // Pure starter language(s) without EN or JA (Stages s1..s3 starter foundation)
  const names = active.map((id) => LANGUAGE_BY_ID[id].nameVi).join(' + ');
  const starterMeta: Record<StageId, StageNewbieMeta> = {
    s1: {
      stageId: 's1',
      shortGoal: 'Chuẩn hóa phát âm & hệ thống chữ viết',
      memoryRule: `Nắm chắc quy tắc đánh vần, dấu giọng và âm đặc trưng của ${names} ngay buổi đầu.`,
      outcomeVi: `Xong chặng này: Tự nhìn mặt chữ và phát âm chuẩn các từ cốt lõi trong ${names}.`,
      weeksLabel: 'Chặng khởi động 1',
      quantTargetVi: `${names} · Quy tắc âm gốc, thanh điệu / nối âm & chữ viết nền tảng`,
      passGateVi: 'Đọc to rõ ràng các từ mẫu không cần nhìn phiên âm bồi tiếng Việt',
    },
    s2: {
      stageId: 's2',
      shortGoal: 'Ráp khung câu cốt lõi & đặt câu hỏi',
      memoryRule: 'Nắm vị trí động từ, tiểu từ / lượng từ / giống danh từ và cách nói phủ định.',
      outcomeVi: `Xong chặng này: Tự ráp câu khẳng định, phủ định và đặt câu hỏi cơ bản bằng ${names}.`,
      weeksLabel: 'Chặng khởi động 2',
      quantTargetVi: `${names} · Khung trật tự câu, từ chức năng cốt lõi & mẫu hỏi – đáp`,
      passGateVi: 'Tự ráp đúng trật tự 5 mẫu câu nền tảng không nhầm vị trí động từ',
    },
    s3: {
      stageId: 's3',
      shortGoal: 'Giao tiếp thực tế & tránh bẫy dịch sai',
      memoryRule: 'Học nguyên câu giao tiếp lịch sự và nhận diện sớm các từ đồng dạng dễ nhầm nghĩa.',
      outcomeVi: `Xong chặng này: Chào hỏi, tự giới thiệu, gọi món lịch sự và tránh bẫy nghĩa trong ${names}.`,
      weeksLabel: 'Chặng khởi động 3',
      quantTargetVi: `${names} · Hội thoại đời sống thiết yếu & bộ bẫy nghĩa hay gặp nhất`,
      passGateVi: 'Phản xạ đúng câu giao tiếp lịch sự và vượt ≥80% câu hỏi kiểm tra chặng',
    },
    s4: {
      stageId: 's4',
      shortGoal: 'Mở rộng câu phức & tự thêm bài cá nhân',
      memoryRule: 'Kết hợp kho tự bổ sung bài học và phòng dịch thông minh để mở rộng mẫu câu dài.',
      outcomeVi: `Xong chặng này: Mở rộng vốn câu ${names} theo chủ đề cá nhân cùng hộp ôn SRS.`,
      weeksLabel: 'Mở rộng nâng cao',
      quantTargetVi: `${names} · Mở rộng mẫu câu qua Phòng Dịch & Kho bài tự thêm`,
      passGateVi: 'Duy trì chuỗi ôn tập thẻ SRS hằng ngày với độ chính xác trên 80%',
    },
    s5: {
      stageId: 's5',
      shortGoal: 'Ứng dụng thực tế trong học tập & công việc',
      memoryRule: 'Ôn tập ngắt quãng SRS kết hợp luyện nghe – nói thành tiếng đều đặn mỗi ngày.',
      outcomeVi: `Xong chặng này: Vận dụng vững vàng nền tảng ${names} vào giao tiếp thực tế.`,
      weeksLabel: 'Ứng dụng thực chiến',
      quantTargetVi: `${names} · Ôn tập chuyên sâu SRS & hội thoại ứng dụng`,
      passGateVi: 'Hoàn thành trọn vẹn các bài học đã chọn và giữ sạch hộp ôn tập SRS',
    },
  };
  return starterMeta[stageId];
}
