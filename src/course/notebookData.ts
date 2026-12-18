import type { LangCode, StudyLanguageId } from '../types/learning';
import type { StageId } from './types';

export interface NotebookTableColumnSet {
  title?: string;
  headers: string[];
  rows: {
    cells: string[];
    highlightCol?: number;
    note?: string;
  }[];
}

export interface NotebookTrapItem {
  wrong: string;
  right: string;
  why: string;
}

export interface NotebookQuickExample {
  text: string;
  lang: LangCode;
  reading?: string;
  vi: string;
}

export interface NotebookSheetPage {
  id: string;
  pageNumber: string;
  title: string;
  subtitle: string;
  stageIds?: StageId[];
  languages: StudyLanguageId[];
  topRuleVi: string;
  columns?: NotebookTableColumnSet;
  secondaryColumns?: NotebookTableColumnSet;
  traps: NotebookTrapItem[];
  quickExamples?: NotebookQuickExample[];
}

export const NOTEBOOK_PAGES: readonly NotebookSheetPage[] = [
  {
    id: 'nb-01-frame',
    pageNumber: 'Trang 01',
    title: 'Khung câu S–V–O (Anh) & S–O–V (Nhật)',
    subtitle: 'Phân biệt động từ chỉ tính chất (am/is/are) với hành động (do/does/did) và chốt đuôi câu Nhật',
    stageIds: ['s1', 's2'],
    languages: ['en', 'ja'],
    topRuleVi:
      'Tiếng Anh đặt hành động ở giữa (Ai → Làm → Gì) và không bao giờ trộn am/is/are với động từ thường. Tiếng Nhật đặt động từ hoặc です ở cuối câu, thêm か là thành câu hỏi.',
    columns: {
      title: 'Khung câu Tiếng Anh: Nhánh To Be vs Nhánh Hành động',
      headers: ['Loại câu', 'Tính chất / Tên / Nơi chốn (Be)', 'Hành động (work, eat, go)'],
      rows: [
        {
          cells: ['Khẳng định (+)', 'I am tired. / She is a nurse.', 'I work here. / She works here.'],
          highlightCol: 2,
          note: 'Ngôi ít (he/she/it) thêm -s/-es',
        },
        {
          cells: ['Phủ định (-)', 'I am not tired. / She is not here.', 'I do not work. / She does not work.'],
          highlightCol: 2,
          note: 'Mượn do/does rồi động từ về gốc',
        },
        {
          cells: ['Câu hỏi (?)', 'Are you tired? / Is she a nurse?', 'Do you work? / Does she work?'],
          highlightCol: 2,
          note: 'Đảo am/is/are hoặc do/does lên đầu',
        },
        {
          cells: ['Quá khứ', 'I was busy yesterday.', 'I worked. / Did you work?'],
          highlightCol: 2,
          note: 'Đã mượn did thì động từ không chia',
        },
      ],
    },
    secondaryColumns: {
      title: 'Khung câu Tiếng Nhật: Danh từ です vs Động từ ます',
      headers: ['Mốc thời gian', 'Câu Danh từ / Tính từ -na (A は B です)', 'Câu Động từ lịch sự (N を V-ます)'],
      rows: [
        {
          cells: ['Hiện tại / Tương lai (+)', '私は 会社員 です。', '私は コーヒーを 飲みます。'],
          highlightCol: 2,
          note: 'です / ます chốt lịch sự cuối câu',
        },
        {
          cells: ['Phủ định (-)', '私は 学生 じゃありません。', '私は コーヒーを 飲みません。'],
          highlightCol: 2,
          note: 'Đổi đuôi です → じゃありません, ます → ません',
        },
        {
          cells: ['Quá khứ (+)', '昨日は 休み でした。', '今朝 コーヒーを 飲みました。'],
          highlightCol: 2,
          note: 'Đã xảy ra: でした / ました',
        },
        {
          cells: ['Câu hỏi (?)', '田中さんは 先生 ですか。', '毎日 コーヒーを 飲みますか。'],
          highlightCol: 2,
          note: 'Chỉ cần gắn thêm か ở cuối, giữ nguyên trật tự',
        },
      ],
    },
    traps: [
      {
        wrong: 'I am not work today.',
        right: 'I do not work today.',
        why: 'work là hành động nên bắt buộc mượn do/does khi phủ định hoặc đặt câu hỏi; không gắn am/is/are trước động từ thường.',
      },
      {
        wrong: '私は 飲みます コーヒーを。',
        right: '私は コーヒーを 飲みます。',
        why: 'Tiếng Nhật luôn cất động từ xuống cuối câu; tân ngữ (コーヒー) kèm trợ từ を đứng trước động từ.',
      },
      {
        wrong: 'My desk has a book. (ý tả vị trí)',
        right: 'There is a book on my desk. / 机の上に 本が あります。',
        why: 'Tiếng Việt nói "Trên bàn có sách", nhưng Anh dùng There is/are và Nhật dùng あります (vật) / います (người, động vật).',
      },
    ],
    quickExamples: [
      {
        text: 'Does she live near the station?',
        lang: 'en',
        reading: '/dʌz ʃiː lɪv nɪr ðə ˈsteɪ.ʃən/',
        vi: 'Cô ấy có sống gần nhà ga không?',
      },
      {
        text: '私は 毎日 日本語を 勉強します。',
        lang: 'ja',
        reading: 'わたしは まいにち にほんごを べんきょうします',
        vi: 'Tôi học tiếng Nhật mỗi ngày.',
      },
    ],
  },

  {
    id: 'nb-02-particles',
    pageNumber: 'Trang 02',
    title: '5 Trợ từ Nhật & Mạo từ / Giới từ Anh',
    subtitle: 'Dán đúng biển tên trợ từ sau danh từ Nhật và chọn chuẩn a / an / the cùng in / on / at',
    stageIds: ['s2', 's3'],
    languages: ['en', 'ja'],
    topRuleVi:
      'Trợ từ Nhật luôn đứng SAU danh từ để đánh dấu vai trò, nên đổi chỗ cụm danh từ không làm sai nghĩa. Giới từ Anh (in / on / at) xếp theo độ thu hẹp từ rộng (in) → bề mặt/ngày (on) → điểm/giờ chính xác (at).',
    columns: {
      title: 'Bảng tra nhanh 5 Trợ từ cốt lõi tiếng Nhật',
      headers: ['Trợ từ', 'Chức năng cốt lõi', 'Câu mẫu ngắn & Nghĩa'],
      rows: [
        {
          cells: ['は (wa)', 'Đánh dấu chủ đề đang nói tới', '私は ベトナム人 です (Tôi là người Việt)'],
          highlightCol: 0,
          note: 'Viết は nhưng luôn đọc là "wa"',
        },
        {
          cells: ['が (ga)', 'Chủ thể tồn tại / đối tượng thích – giỏi – hiểu', '日本語が わかります (Hiểu tiếng Nhật)'],
          highlightCol: 0,
          note: 'Đi với あります/います, 好き, 上手, ほしい',
        },
        {
          cells: ['を (o)', 'Đối tượng chịu tác động trực tiếp của hành động', 'パンを 食べます (Ăn bánh mì)'],
          highlightCol: 0,
          note: 'Viết を nhưng đọc là "o"',
        },
        {
          cells: ['に (ni)', 'Mốc giờ có con số · Đích đến · Nơi tồn tại', '７時に 駅に 着きます (Đến ga lúc 7 giờ)'],
          highlightCol: 0,
          note: 'Từ như 今日, 明日 (hôm nay, ngày mai) bỏ に',
        },
        {
          cells: ['で (de) · の (no)', 'で: nơi hành động xảy ra / phương tiện · の: của', '駅で 電車に 乗ります · 日本の 本'],
          highlightCol: 0,
          note: 'Phân biệt で (làm gì ở đó) với に (chỉ ở/có mặt)',
        },
      ],
    },
    secondaryColumns: {
      title: 'Bảng quyết định nhanh Mạo từ & Giới từ (in / on / at)',
      headers: ['Nhóm từ', 'Quy tắc chọn', 'Ví dụ chuẩn'],
      rows: [
        {
          cells: ['a / an vs the', 'Mới nhắc chưa xác định dùng a/an; hai bên đều biết dùng the', 'I bought a book. The book is easy.'],
          highlightCol: 1,
        },
        {
          cells: ['in (rộng nhất)', 'Tháng, năm, mùa, buổi, thành phố, không gian kín', 'in May · in 2026 · in Tokyo · in the room'],
          highlightCol: 1,
        },
        {
          cells: ['on (bề mặt / ngày)', 'Thứ trong tuần, ngày tháng cụ thể, bề mặt phẳng', 'on Monday · on May 5th · on the table'],
          highlightCol: 1,
        },
        {
          cells: ['at (điểm cụ thể)', 'Giờ chính xác và điểm hẹn cụ thể', 'at 7:30 · at the station · at home'],
          highlightCol: 1,
          note: 'Không dùng giới từ trước today, tomorrow, yesterday',
        },
      ],
    },
    traps: [
      {
        wrong: '私は 日本語を 好きです。',
        right: '私は 日本語が 好きです。',
        why: '好き (thích), 上手 (giỏi), わかります (hiểu), ほしい (muốn) không dùng を mà luôn đi với trợ từ が.',
      },
      {
        wrong: '駅に パンを 食べます。',
        right: '駅で パンを 食べます。',
        why: 'Ăn bánh mì là hành động diễn ra tại ga nên phải dùng で; に chỉ dùng cho nơi tồn tại tĩnh (います/あります) hoặc điểm đến.',
      },
      {
        wrong: 'I will meet you at Monday on 8 a.m.',
        right: 'I will meet you on Monday at 8 a.m.',
        why: 'Thứ và ngày dùng on (on Monday), giờ chính xác dùng at (at 8 a.m.).',
      },
    ],
    quickExamples: [
      {
        text: 'I usually study at a cafe near my office on Sundays.',
        lang: 'en',
        reading: '/aɪ ˈjuː.ʒu.ə.li ˈstʌd.i æt ə kæˈfeɪ nɪr maɪ ˈɒf.ɪs ɒn ˈsʌn.deɪz/',
        vi: 'Chủ nhật tôi thường học ở một quán cà phê gần công ty.',
      },
      {
        text: '電車で 会社へ 行きます。',
        lang: 'ja',
        reading: 'でんしゃで かいしゃへ いきます',
        vi: 'Tôi đi đến công ty bằng tàu điện.',
      },
    ],
  },

  {
    id: 'nb-03-verbs',
    pageNumber: 'Trang 03',
    title: '4 Thể Động từ N5 & 6 Thì cốt lõi Anh',
    subtitle: 'Bài vè chia 3 nhóm động từ Nhật (Te / Nai / Ru / Ta) đối chiếu với trục thời gian 6 thì tiếng Anh',
    stageIds: ['s4'],
    languages: ['en', 'ja'],
    topRuleVi:
      'Chia được thể て là mở khóa đồng thời thể た (chỉ đổi て→た, で→だ). Với Tiếng Anh, chỉ cần chốt hai câu hỏi: mốc thời gian nào (quá khứ / hiện tại / tương lai) và tính chất (thói quen / đang diễn ra / đã tích lũy).',
    columns: {
      title: 'Quy tắc 3 Nhóm Động từ Nhật & Bài vè Thể て / た',
      headers: ['Nhóm / Đuôi trước ます', 'Đổi sang Thể て (て-form)', 'Thể ない (Phủ định) & Thể Từ điển (V-る)'],
      rows: [
        {
          cells: ['Nhóm I: い · ち · り', '→ って (会います → 会って)', 'ない: い→わ (会わない) · V-る: cột う (会う)'],
          highlightCol: 1,
          note: 'Ngoại lệ duy nhất: 行きます → 行って',
        },
        {
          cells: ['Nhóm I: み · び · に', '→ んで (飲みます → 飲んで)', 'ない: cột あ + ない (飲まない) · V-る: 飲む'],
          highlightCol: 1,
          note: 'Cả thể て và た đều dùng âm đục (飲んで / 飲んだ)',
        },
        {
          cells: ['Nhóm I: き / ぎ / し', 'き→いて · ぎ→いで · し→して', '書かない / 書く · 急がない / 急ぐ · 話さない / 話す'],
          highlightCol: 1,
        },
        {
          cells: ['Nhóm II (cột え + ngoại lệ い)', 'Bỏ ます + て (食べます → 食べて)', 'ない: 食べない · V-る: 食べる · た: 食べた'],
          highlightCol: 1,
          note: 'Nhóm dễ nhất: giữ gốc + て / ない / る / た',
        },
        {
          cells: ['Nhóm III (Bất quy tắc)', 'します → して · 来ます → 来て (きて)', 'しない / する · 来ない (こない) / 来る (くる)'],
          highlightCol: 1,
        },
      ],
    },
    secondaryColumns: {
      title: 'Trục 6 Thì cốt lõi Tiếng Anh (cùng động từ "study")',
      headers: ['Thì cốt lõi', 'Công thức', 'Khi nào dùng & Dấu hiệu'],
      rows: [
        {
          cells: ['Hiện tại đơn', 'study / studies', 'Thói quen lặp lại, sự thật (every day, usually)'],
          highlightCol: 1,
        },
        {
          cells: ['Hiện tại tiếp diễn', 'am/is/are + studying', 'Đang làm ngay lúc nói (now, at the moment)'],
          highlightCol: 1,
        },
        {
          cells: ['Quá khứ đơn', 'studied (hoặc V2)', 'Đã xong hẳn tại mốc cũ (yesterday, last week)'],
          highlightCol: 1,
        },
        {
          cells: ['Hiện tại hoàn thành', 'have/has + studied (V3)', 'Kinh nghiệm đã từng / kéo dài đến nay (ever, since, for)'],
          highlightCol: 1,
          note: 'Tương đương cấu trúc V-た ことが あります của Nhật',
        },
        {
          cells: ['Tương lai (will / going to)', 'will study / am going to study', 'Quyết định tức thì (will) vs dự định có sẵn (going to)'],
          highlightCol: 1,
        },
      ],
    },
    traps: [
      {
        wrong: 'V-なくても いいです = Không được phép làm (cấm)',
        right: 'V-なくても いいです = Không cần làm cũng được (= don’t have to)',
        why: 'Cấm làm là V-ては いけません (= must not). Rất nhiều người học nhầm nghĩa giữa "không cần" và "cấm".',
      },
      {
        wrong: '結婚します = Tôi đang có gia đình.',
        right: '結婚して います = Tôi đã kết hôn (đang ở trạng thái đã cưới).',
        why: 'Với trạng thái kết quả (kết hôn, sống ở đâu, mang kính), tiếng Nhật bắt buộc dùng 〜て います.',
      },
      {
        wrong: 'I have been to Japan last year.',
        right: 'I went to Japan last year. / I have been to Japan.',
        why: 'Đã có mốc thời gian đóng kín (last year, yesterday) phải dùng Quá khứ đơn, không dùng Hiện tại hoàn thành.',
      },
    ],
    quickExamples: [
      {
        text: '明日は 日曜日ですから、早く 起きなくても いいです。',
        lang: 'ja',
        reading: 'あしたは にちようびですから、はやく おきなくても いいです',
        vi: 'Vì mai là Chủ Nhật nên không cần dậy sớm cũng được.',
      },
      {
        text: 'I have visited Kyoto twice, and I went there last autumn.',
        lang: 'en',
        reading: '/aɪ hæv ˈvɪz.ɪt.ɪd kiˈəʊ.təʊ twaɪs ænd aɪ went ðeər lɑːst ˈɔː.təm/',
        vi: 'Tôi đã đi Kyoto hai lần, và lần gần nhất là mùa thu năm ngoái.',
      },
    ],
  },

  {
    id: 'nb-04-clauses',
    pageNumber: 'Trang 04',
    title: 'Mổ câu dài 180° & Bẫy đọc hiểu',
    subtitle: 'Cách đọc ngược chiều cụm bổ nghĩa Anh ↔ Nhật, câu điều kiện và các bẫy từ quen nhiều nghĩa',
    stageIds: ['s4', 's5'],
    languages: ['en', 'ja'],
    topRuleVi:
      'Mệnh đề bổ nghĩa tiếng Nhật đứng TRƯỚC danh từ ([Cụm thông thường] + Danh từ), còn tiếng Anh đứng SAU danh từ (Danh từ + [who/which/that ...]). Khi gặp câu dài: gạch chân Chủ ngữ (は/が), nhảy xuống Động từ cuối câu trước rồi mới dịch phần giữa.',
    columns: {
      title: 'Đối chiếu 180° Mệnh đề bổ nghĩa & Câu điều kiện',
      headers: ['Cấu trúc', 'Tiếng Nhật (Bổ nghĩa ĐỨNG TRƯỚC)', 'Tiếng Anh (Bổ nghĩa ĐỨNG SAU)'],
      rows: [
        {
          cells: ['Bổ nghĩa danh từ', '[私が 昨日 買った] 本', 'the book [that I bought yesterday]'],
          highlightCol: 1,
          note: 'Cụm trước danh từ Nhật luôn chia Thể thông thường (普通形)',
        },
        {
          cells: ['Suy nghĩ / Trích dẫn', '明日は 雨が 降る と 思います。', 'I think that it will rain tomorrow.'],
          highlightCol: 1,
        },
        {
          cells: ['Khi (とき)', '日本へ 行く とき、お土産を 買います。', 'When I go to Japan, I will buy souvenirs.'],
          highlightCol: 1,
          note: 'Mệnh đề when/if tiếng Anh không chia will',
        },
        {
          cells: ['Nếu / Sau khi (〜たら)', '時間が あったら、連絡します。', 'If I have time, I will contact you.'],
          highlightCol: 1,
        },
        {
          cells: ['Mặc dù (〜ても)', '雨が 降っても、出かけます。', 'Although it rains, I will go out.'],
          highlightCol: 1,
          note: 'Đã có although/though thì cấm thêm "but" ở vế sau',
        },
      ],
    },
    traps: [
      {
        wrong: 'Although it rained heavily, but we still arrived on time.',
        right: 'Although it rained heavily, we still arrived on time.',
        why: 'Tiếng Việt nói "Mặc dù ... nhưng ...", nhưng tiếng Anh chỉ giữ một từ nối (either Although hoặc but).',
      },
      {
        wrong: 'He turned down the job = Anh ấy vặn nhỏ công việc.',
        right: 'He turned down the job = Anh ấy đã từ chối công việc.',
        why: 'turn down đi với âm thanh là vặn nhỏ, nhưng đi với lời mời/công việc nghĩa là từ chối thẳng thắn.',
      },
      {
        wrong: 'Tôi dùng để dậy sớm (I am used to waking up early).',
        right: 'Tôi đã quen với việc dậy sớm rồi.',
        why: 'used to + V (từng làm trước đây) khác hẳn be used to + V-ing (đã quen với việc gì).',
      },
    ],
    quickExamples: [
      {
        text: 'これは 田中さんが 作った 料理です。',
        lang: 'ja',
        reading: 'これは たなかさんが つくった りょうりです',
        vi: 'Đây là món ăn mà anh Tanaka đã nấu.',
      },
      {
        text: 'The colleague who helped me yesterday works in the Osaka branch.',
        lang: 'en',
        reading: '/ðə ˈkɒl.iːɡ huː helpt miː ˈjes.tə.deɪ wɜːrks ɪn ði əʊˈsɑː.kə brɑːntʃ/',
        vi: 'Người đồng nghiệp đã giúp tôi hôm qua làm việc tại chi nhánh Osaka.',
      },
    ],
  },

  {
    id: 'nb-05-polyglot',
    pageNumber: 'Trang 05',
    title: 'Sổ tay 4 ngôn ngữ mở rộng (Trung · Hàn · Đức · Pháp)',
    subtitle: 'Quy tắc xương sống của từng ngôn ngữ mở rộng và các bẫy dịch sai kinh điển',
    stageIds: ['s1', 's2', 's3'],
    languages: ['zh', 'ko', 'de', 'fr'],
    topRuleVi:
      'Mỗi ngôn ngữ có một "xương sống" cần khóa chặt ngay tuần đầu: Tiếng Trung là 4 thanh điệu + lượng từ; Tiếng Hàn là ô vuông Hangul + tiểu từ/kính ngữ; Tiếng Đức là 3 giống der/die/das + động từ vị trí V2; Tiếng Pháp là âm mũi/Liaison + phủ định kẹp đôi ne...pas.',
    columns: {
      title: 'Bảng đối chiếu nhanh 4 Ngôn ngữ mở rộng',
      headers: ['Ngôn ngữ', 'Khung câu & Ngữ pháp lõi', 'Ví dụ chuẩn & Nghĩa'],
      rows: [
        {
          cells: ['Tiếng Trung (ZH)', 'S + Thời gian + 在 + V + O · Số + Lượng từ + N · 不 vs 没', '我今天在家喝一杯茶 (Hôm nay tôi uống một tách trà ở nhà)'],
          highlightCol: 1,
          note: 'Hai thanh 3 liền nhau đọc thành 2 + 3 (nǐ hǎo → ní hǎo)',
        },
        {
          cells: ['Tiếng Hàn (KO)', 'S + 은/는 · O + 을/를 · Động từ chốt cuối -아요/-어요', '저는 매일 커피를 마셔요 (Mỗi ngày tôi uống cà phê)'],
          highlightCol: 1,
          note: 'Có Batchim dùng 은/이/을; không Batchim dùng 는/가/를',
        },
        {
          cells: ['Tiếng Đức (DE)', 'Luật V2: Động từ chia luôn ở ô số 2 · 3 giống der/die/das', 'Heute lerne ich Deutsch (Hôm nay tôi học tiếng Đức)'],
          highlightCol: 1,
          note: 'Danh từ viết hoa; ei đọc /aɪ/, ie đọc /iː/',
        },
        {
          cells: ['Tiếng Pháp (FR)', '2 giống le/la · Phủ định kẹp đôi ne + V + pas · Liaison', 'Je ne parle pas français (Tôi không nói tiếng Pháp)'],
          highlightCol: 1,
          note: 'Phụ âm cuối thường câm trừ khi nối sang nguyên âm sau',
        },
      ],
    },
    traps: [
      {
        wrong: 'ZH: 走 = Chạy · 爱人 = Người tình',
        right: 'ZH: 走 (zǒu) = Đi bộ · 爱人 (àirén) = Vợ hoặc chồng',
        why: 'Chữ Hán hiện đại có nhiều từ Hán Việt đã đổi nghĩa; chạy là 跑 (pǎo).',
      },
      {
        wrong: 'DE: Ich bekomme müde = Tôi trở nên mệt.',
        right: 'DE: Ich bekomme ein Wasser = Tôi nhận/gọi một ly nước.',
        why: 'bekommen trong tiếng Đức nghĩa là nhận được (như receive), còn "trở nên" là werden.',
      },
      {
        wrong: 'FR: Actuellement, je vais à la librairie = Thực ra tôi đi thư viện.',
        right: 'FR: Hiện tại, tôi đi đến hiệu sách.',
        why: 'actuellement = hiện tại (không phải actually); librairie = hiệu sách (thư viện là bibliothèque).',
      },
    ],
    quickExamples: [
      {
        text: '请问，一杯咖啡多少钱？',
        lang: 'zh',
        reading: 'Qǐngwèn, yì bēi kāfēi duōshao qián?',
        vi: 'Xin hỏi, một ly cà phê bao nhiêu tiền ạ?',
      },
      {
        text: '한국어 공부가 정말 재미있어요.',
        lang: 'ko',
        reading: 'Hangugeo gongbuga jeongmal jaemiisseoyo.',
        vi: 'Việc học tiếng Hàn thật sự rất thú vị.',
      },
      {
        text: 'Morgen fahre ich mit dem Zug nach Berlin.',
        lang: 'de',
        reading: '/ˈmɔʁɡn̩ ˈfaːʁə ɪç mɪt deːm tsuːk naːx bɛʁˈliːn/',
        vi: 'Ngày mai tôi đi tàu đến Berlin.',
      },
      {
        text: 'Les amis arrivent à huit heures.',
        lang: 'fr',
        reading: '/le.za.mi a.ʁiv a ɥi.tœʁ/',
        vi: 'Các bạn sẽ đến lúc tám giờ.',
      },
    ],
  },
];

function scoreNotebookPage(
  page: NotebookSheetPage,
  activeLangSet: Set<StudyLanguageId>,
  stageId?: StageId,
  currentLessonId?: string
): number {
  let score = 0;

  // Language relevance
  const langHits = page.languages.filter((l) => activeLangSet.has(l)).length;
  score += langHits * 10;

  // Stage relevance
  if (stageId && page.stageIds?.includes(stageId)) {
    score += 20;
  }

  // Fine-grained lesson hint
  if (currentLessonId) {
    if (
      (currentLessonId.includes('tro-tu') || currentLessonId.includes('mao-tu-gioi-tu')) &&
      page.id === 'nb-02-particles'
    ) {
      score += 35;
    } else if (
      (currentLessonId.includes('the-te') ||
        currentLessonId.includes('the-nai') ||
        currentLessonId.includes('the-ru') ||
        currentLessonId.includes('sau-thi') ||
        currentLessonId.includes('khuyet-thieu')) &&
      page.id === 'nb-03-verbs'
    ) {
      score += 35;
    } else if (
      (currentLessonId.includes('menh-de') ||
        currentLessonId.includes('bay-') ||
        currentLessonId.includes('thong-thuong')) &&
      page.id === 'nb-04-clauses'
    ) {
      score += 35;
    } else if (
      (currentLessonId.startsWith('zh-') ||
        currentLessonId.startsWith('ko-') ||
        currentLessonId.startsWith('de-') ||
        currentLessonId.startsWith('fr-')) &&
      page.id === 'nb-05-polyglot'
    ) {
      score += 40;
    }
  }

  return score;
}

export function getNotebookPagesForContext(
  activeLanguages: readonly StudyLanguageId[],
  stageId?: StageId,
  currentLessonId?: string
): {
  pages: NotebookSheetPage[];
  defaultPageId: string;
} {
  const activeSet = new Set<StudyLanguageId>(
    activeLanguages.length > 0 ? activeLanguages : ['en', 'ja']
  );

  // Filter pages matching at least one active language; keep fallback to all if empty
  const matching = NOTEBOOK_PAGES.filter((page) =>
    page.languages.some((lang) => activeSet.has(lang))
  );
  const pages = matching.length > 0 ? matching : [...NOTEBOOK_PAGES];

  let bestPage = pages[0];
  let bestScore = -1;
  for (const page of pages) {
    const s = scoreNotebookPage(page, activeSet, stageId, currentLessonId);
    if (s > bestScore) {
      bestScore = s;
      bestPage = page;
    }
  }

  return {
    pages,
    defaultPageId: bestPage.id,
  };
}
