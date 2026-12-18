import type { Lesson } from './types';

type LessonDraft = Omit<Lesson, 'number'>;

/* ============================================================================
 * TIẾNG TRUNG (ZH · 中文 · 0 -> HSK 1/2)
 * ========================================================================== */

export const ZH_PINYIN_THANH_DIEU: LessonDraft = {
  id: 'zh-pinyin-thanh-dieu',
  stage: 's1',
  track: 'zh',
  languages: ['zh'],
  level: ['HSK1'],
  title: 'Pinyin, 4 Thanh điệu & Quy tắc biến điệu',
  summary:
    'Nắm vững bảng phiên âm Pinyin, 4 thanh điệu cốt tử (mā · má · mǎ · mà) và ba luật biến điệu dùng mỗi ngày (你好 · 不 · 一).',
  minutes: 14,
  goals: [
    'Phân biệt và phát âm chuẩn 4 thanh điệu tiếng Trung cùng thanh nhẹ (khinh thanh).',
    'Không đọc nhầm nhóm âm bật hơi (p, t, k, q, ch) và nhóm âm mặt lưỡi / cong lưỡi (j, q, x vs zh, ch, sh).',
    'Áp dụng tự động quy tắc biến điệu khi hai thanh 3 đi liền nhau (你好 nǐ hǎo → ní hǎo) và chữ 不 (bù → bú).',
  ],
  blocks: [
    {
      kind: 'prose',
      heading: 'Lợi thế lớn của người Việt khi học phát âm tiếng Trung',
      body: 'Tiếng Việt có 6 thanh nên tai người Việt cực nhạy với độ cao thấp của âm thanh. Tiếng Trung phổ thông chỉ có 4 thanh chính cộng 1 thanh nhẹ. Pinyin là hệ chữ cái Latinh ghi cách đọc của chữ Hán — hãy học chuẩn giá trị âm của Pinyin thay vì đọc đại theo thói quen chữ Quốc ngữ.',
      bullets: [
        'Thanh 1 (mā — ngang cao, đều hơi như không dấu nhưng ngân cao): 妈 (mẹ).',
        'Thanh 2 (má — vút lên giống dấu sắc tiếng Việt): 麻 (cây gai / tê).',
        'Thanh 3 (mǎ — trầm xuống rồi nhấc nhẹ lên giống dấu hỏi trầm): 马 (con ngựa).',
        'Thanh 4 (mà — chém mạnh, dứt khoát từ cao xuống thấp): 骂 (mắng). Sai thanh là đổi hẳn từ "mẹ" (妈 mā) sang "ngựa" (马 mǎ)!',
      ],
    },
    {
      kind: 'rules',
      heading: 'Ba quy tắc biến điệu & cặp phụ âm Pinyin cần khóa chặt',
      items: [
        'Hai thanh 3 đứng sát nhau (3 + 3 → 2 + 3): Chữ đầu tự động đọc thành thanh 2 để khỏi nghẹn cổ, nhưng mặt chữ Pinyin vẫn viết dấu thanh 3! Ví dụ: 你好 viết là nǐ hǎo nhưng miệng đọc "ní hǎo".',
        'Biến điệu của 不 (bù = không): Đứng trước thanh 1, 2, 3 đọc giữ nguyên thanh 4 (不喝 bù hē); nhưng đứng trước một thanh 4 khác thì bật lên thanh 2 cho xuôi hơi (不是 bú shì, 不对 bú duì).',
        'Biến điệu của 一 (yī = một): Đếm số đọc thanh 1 (yī); đứng trước thanh 4 đổi sang thanh 2 (一个 yí gè); đứng trước thanh 1, 2, 3 đổi sang thanh 4 (一杯茶 yì bēi chá).',
        'Âm bật hơi vs không bật hơi: b, d, g, j, zh KHÔNG bật hơi (b đọc gần p nhẹ, d đọc như t tiếng Việt); còn p, t, k, q, ch phải BẬT LUỒNG HƠI mạnh ra đầu môi (t đọc như "th" tiếng Việt: 他 tā = anh ấy).',
      ],
    },
    {
      kind: 'vocab',
      heading: 'Từ vựng nền tảng đầu tiên (Chữ Hán + Pinyin)',
      items: [
        { term: '你好', lang: 'zh', reading: 'nǐ hǎo (đọc: ní hǎo)', vi: 'xin chào', example: 'Chào hỏi lịch sự phổ biến nhất' },
        { term: '谢谢', lang: 'zh', reading: 'xièxie', vi: 'cảm ơn', example: 'Chữ 谢 thứ hai đọc thanh nhẹ (khinh thanh)' },
        { term: '不客气', lang: 'zh', reading: 'bú kèqi', vi: 'đừng khách sáo / không có chi', example: '客 (kè) là thanh 4 nên 不 đọc thành bú' },
        { term: '对不起', lang: 'zh', reading: 'duìbuqǐ', vi: 'xin lỗi', example: 'Đáp lại: 没关系 (méi guānxi — không sao đâu)' },
        { term: '老师', lang: 'zh', reading: 'lǎoshī', vi: 'giáo viên, thầy/cô', example: 'Hán-Việt: Lão sư' },
      ],
    },
    {
      kind: 'examples',
      heading: 'Câu mẫu luyện thanh điệu & biến điệu thực tế',
      items: [
        {
          targetLang: 'zh',
          targetText: '你好！你身体好吗？',
          targetReading: 'Nǐ hǎo! Nǐ shēntǐ hǎo ma?',
          vi: 'Xin chào! Sức khỏe của bạn có tốt không?',
          note: '你好 đọc "ní hǎo"; 吗 (ma) là trợ từ hỏi ở cuối câu đọc thanh nhẹ.',
        },
        {
          targetLang: 'zh',
          targetText: '我很好，谢谢你！',
          targetReading: 'Wǒ hěn hǎo, xièxie nǐ!',
          vi: 'Tôi rất khỏe, cảm ơn bạn!',
          note: '我很好 (wǒ hěn hǎo) có 3 thanh 3 liên tiếp → đọc trơn là "wó hén hǎo".',
        },
        {
          targetLang: 'zh',
          targetText: '我不是老师，我是学生。',
          targetReading: 'Wǒ bú shì lǎoshī, wǒ shì xuésheng.',
          vi: 'Tôi không phải là giáo viên, tôi là học sinh.',
          note: '是 (shì = là) mang thanh 4 nên 不 đổi giọng thành "bú shì".',
        },
      ],
    },
    {
      kind: 'trap',
      heading: 'Bẫy đọc Pinyin bằng mắt tiếng Việt: "q" và "x" không phải "qu" và "x" thường!',
      source: '请坐，谢谢！(Qǐng zuò, xièxie!)',
      sourceLang: 'zh',
      reading: 'Qǐng zuò, xièxie! (mặt lưỡi chạm sau răng dưới)',
      literal: 'Đọc sai thành *"Quỉnh chua, xía xìa" theo chữ cái tiếng Việt',
      meaning: 'Mời ngồi, cảm ơn! (q bật hơi mạnh gần "ch-" mặt lưỡi; x xát êm mặt lưỡi; z đọc nhẹ như "ch" không bật hơi)',
      why: 'Trong Pinyin, bộ ba j · q · x luôn đi với nguyên âm i hoặc ü (khi ü đi sau j, q, x thì bỏ hai chấm trên đầu viết thành u: 去 qù đọc tròn môi!). Nhớ tách hẳn mắt khỏi thói quen đánh vần tiếng Việt.',
    },
    {
      kind: 'dictation',
      heading: 'Nghe và gõ lại chữ Hán (Gõ Pinyin trên bàn phím)',
      items: [
        {
          id: 'dic-zh1-1',
          lang: 'zh',
          target: '你好',
          reading: 'nǐ hǎo (đọc ní hǎo)',
          vi: 'Xin chào',
          hint: 'Bật bộ gõ tiếng Trung Pinyin, gõ "nihao" để chọn 你好.',
        },
        {
          id: 'dic-zh1-2',
          lang: 'zh',
          target: '谢谢',
          reading: 'xièxie',
          vi: 'Cảm ơn',
          hint: 'Gõ Pinyin "xiexie" → 谢谢.',
        },
      ],
    },
  ],
  takeaway:
    'Sai thanh điệu là đổi hẳn nghĩa chữ Hán. Nhớ hai luật biến điệu cửa miệng: hai thanh 3 đi liền thì chữ đầu nâng lên thanh 2 (你好 → ní hǎo), và 不 trước thanh 4 đọc thành bú (不是 → bú shì).',
  quiz: [
    {
      id: 'zh1-q1',
      lang: 'zh',
      prompt: 'Khi nói câu chào 「你好」(viết Pinyin: nǐ hǎo), người bản xứ phát âm thực tế thế nào?',
      options: [
        'Giữ nguyên cả hai chữ ở thanh 3 trầm nặng',
        'Đổi chữ đầu sang thanh 2, đọc trơn là "ní hǎo"',
        'Đổi chữ sau sang thanh 4, đọc là "nǐ hào"',
      ],
      correctIndex: 1,
      explanation: 'Hai thanh 3 đứng cạnh nhau thì âm tiết đầu biến thành thanh 2 (3 + 3 → 2 + 3), nên nǐ hǎo đọc là "ní hǎo".',
    },
    {
      id: 'zh1-q2',
      lang: 'zh',
      prompt: 'Trong cụm 「不是」(không phải là) và 「不客气」(đừng khách sáo), chữ 不 được đọc là gì?',
      options: ['Đọc thanh 4: bù', 'Đọc thanh 2: bú', 'Đọc thanh 1: bū'],
      correctIndex: 1,
      explanation: 'Vì 是 (shì) và 客 (kè) đều mang thanh 4, chữ 不 đứng ngay trước tự động biến điệu lên thanh 2: bú shì, bú kèqi.',
    },
    {
      id: 'zh1-q3',
      lang: 'zh',
      prompt: 'Bốn chữ 「妈 mā · 麻 má · 马 mǎ · 骂 mà」 khác nhau ở thanh điệu. Chữ nào có nghĩa là "con ngựa"?',
      options: ['妈 (mā — thanh 1)', '马 (mǎ — thanh 3)', '骂 (mà — thanh 4)'],
      correctIndex: 1,
      explanation: '马 (mǎ, Hán-Việt: Mã) mang thanh 3 có nghĩa là con ngựa; 妈 (mā) là mẹ, 骂 (mà) là mắng.',
    },
  ],
};

export const ZH_KHUNG_CAU_LUONG_TU: LessonDraft = {
  id: 'zh-khung-cau-luong-tu',
  stage: 's2',
  track: 'zh',
  languages: ['zh'],
  level: ['HSK1'],
  title: 'Khung câu S–V–O, Lượng từ & Phủ định 不 vs 没',
  summary:
    'Ráp câu tiếng Trung nhanh nhờ trật tự S–V–O gần tiếng Việt, nắm luật lượng từ bắt buộc giữa Số và Danh từ (一个人 · 一杯茶), và phân biệt dứt điểm hai chữ "không": 不 vs 没.',
  minutes: 15,
  goals: [
    'Đặt câu chuẩn khung [Chủ ngữ + Thời gian/Nơi chốn + Động từ + Tân ngữ] và biến thành câu hỏi chỉ bằng chữ 吗 cuối câu.',
    'Không bao giờ quên Lượng từ (个, 本, 杯...) đứng giữa Số đếm / Từ chỉ định (这, 那) và Danh từ.',
    'Tách rõ 不 (phủ định hiện tại, tương lai, thói quen, tính từ) và 没 (phủ định chữ 有 → 没有, hoặc việc chưa/không xảy ra trong quá khứ).',
  ],
  blocks: [
    {
      kind: 'prose',
      heading: 'Khung câu tiếng Trung: Ngược vị trí Nơi chốn & Định ngữ so với tiếng Việt!',
      body: 'Khung xương chính của tiếng Trung là S–V–O giống tiếng Việt và tiếng Anh: 我喝茶 (Wǒ hē chá = Tôi uống trà). Tuy nhiên có 2 chỗ người Việt rất dễ xếp ngược nếu dịch từng chữ:',
      bullets: [
        'Thời gian & Nơi chốn (在 + địa điểm) phải đưa lên TRƯỚC động từ: 我在家工作 (Tôi ở nhà làm việc — không nói *我工作在家!).',
        'Cụm bổ nghĩa đứng TRƯỚC chữ 的 (de) rồi mới tới Danh từ chính: 我的书 (sách của tôi), 好喝的茶 (trà ngon).',
        'Biến câu trần thuật thành câu hỏi Có/Không cực dễ: giữ nguyên trật tự câu, chỉ cần gắn 吗 (ma) vào cuối câu!',
      ],
    },
    {
      kind: 'textFormula',
      heading: 'Công thức Lượng từ & Hai chữ Phủ định (不 vs 没)',
      formula: 'Số / 这(này) / 那(kia) + [Lượng từ: 个 · 本 · 杯] + Danh từ  |  不 + V/Adj (hiện tại/tương lai)  ≠  没 + 有 / V(quá khứ)',
      note: 'Luật sắt: Động từ 有 (yǒu = có) CHỈ đi với 没 → 没有 (méiyǒu = không có), tuyệt đối trên đời không tồn tại cụm *不有!',
    },
    {
      kind: 'vocab',
      heading: 'Bốn lượng từ cốt lõi & từ khóa khung câu HSK 1',
      items: [
        { term: '个', lang: 'zh', reading: 'gè (thanh nhẹ khi ghép)', vi: 'cái, người (lượng từ vạn năng nhất)', example: '一个人 (yí gè rén) — một người' },
        { term: '本', lang: 'zh', reading: 'běn', vi: 'quyển, cuốn (dùng cho sách, từ điển)', example: '这本书 (zhè běn shū) — quyển sách này' },
        { term: '杯', lang: 'zh', reading: 'bēi', vi: 'cốc, ly, tách', example: '一杯咖啡 (yì bēi kāfēi) — một ly cà phê' },
        { term: '没有', lang: 'zh', reading: 'méiyǒu', vi: 'không có / đã chưa làm', example: '我没有钱 (Wǒ méiyǒu qián) — Tôi không có tiền' },
      ],
    },
    {
      kind: 'examples',
      heading: 'Câu mẫu thực chiến khung câu & phủ định',
      items: [
        {
          targetLang: 'zh',
          targetText: '我想买那本书。',
          targetReading: 'Wǒ xiǎng mǎi nà běn shū.',
          vi: 'Tôi muốn mua quyển sách kia.',
          note: '那 (kia) + 本 (lượng từ cho sách) + 书 (sách). Nếu quên lượng từ nói *那书 là sai ngữ pháp!',
        },
        {
          targetLang: 'zh',
          targetText: '今天我在家工作，不去公司。',
          targetReading: 'Jīntiān wǒ zài jiā gōngzuò, bú qù gōngsī.',
          vi: 'Hôm nay tôi làm việc ở nhà, không đi công ty.',
          note: '在家 (ở nhà) đứng trước động từ 工作 (làm việc); phủ định dự định hôm nay dùng 不去 (bú qù).',
        },
        {
          targetLang: 'zh',
          targetText: '昨天我没去公司。',
          targetReading: 'Zuótiān wǒ méi qù gōngsī.',
          vi: 'Hôm qua tôi đã không đến công ty.',
          note: 'Chuyện hôm qua (昨天) thực tế đã không diễn ra → bắt buộc dùng 没去 (méi qù), không dùng *不去!',
        },
      ],
    },
    {
      kind: 'trap',
      heading: 'Bẫy dịch từ tiếng Việt: Ghép thẳng "không có" thành *不有 hoặc quên lượng từ!',
      source: '我没有时间，也没有钱。',
      sourceLang: 'zh',
      reading: 'Wǒ méiyǒu shíjiān, yě méiyǒu qián.',
      literal: '*我不有时间 (Dịch từng chữ "không" = 不, "có" = 有 → SAI TUYỆT ĐỐI!)',
      meaning: 'Tôi không có thời gian, cũng không có tiền.',
      why: 'Chữ 不 phủ định ý chí, thói quen và tính chất (不忙 = không bận, 不喝 = không uống). Riêng động từ sở hữu 有 (có) và sự việc đã qua trong quá khứ thì tiếng Trung bắt buộc khóa chặt với chữ 没 (没有)!',
    },
    {
      kind: 'dictation',
      heading: 'Nghe và gõ lại câu tiếng Trung',
      items: [
        {
          id: 'dic-zh2-1',
          lang: 'zh',
          target: '一杯咖啡',
          reading: 'yì bēi kāfēi',
          vi: 'Một ly cà phê',
          hint: 'Gõ Pinyin "yibeikafei" → 一杯咖啡.',
        },
        {
          id: 'dic-zh2-2',
          lang: 'zh',
          target: '我没有时间',
          reading: 'wǒ méiyǒu shíjiān',
          vi: 'Tôi không có thời gian',
          hint: 'Gõ Pinyin "womeiyoushijian" → 我没有时间.',
        },
      ],
    },
  ],
  takeaway:
    'Giữa Số/这/那 và Danh từ luôn kẹp Lượng từ (一个人, 这本书). Đặt "ở đâu" (在...) lên trước động từ. Nhớ luật vàng: phủ định 有 luôn là 没有; quá khứ đã không xảy ra dùng 没, hiện tại/tương lai/tính từ dùng 不.',
  quiz: [
    {
      id: 'zh2-q1',
      lang: 'zh',
      prompt: 'Muốn nói "Tôi không có anh trai", câu tiếng Trung nào đúng ngữ pháp?',
      options: ['我不有哥哥。', '我没有哥哥。', '我没是哥哥。'],
      correctIndex: 1,
      explanation: 'Động từ 有 (có) chỉ kết hợp duy nhất với chữ phủ định 没 → 没有 (không bao giờ dùng *不有).',
    },
    {
      id: 'zh2-q2',
      lang: 'zh',
      prompt: 'Chọn cụm từ đúng để nói "quyển sách này" trong tiếng Trung.',
      options: ['这书 (zhè shū)', '这本书 (zhè běn shū)', '书这本 (shū zhè běn)'],
      correctIndex: 1,
      explanation: 'Giữa đại từ chỉ định 这 (này) và danh từ 书 (sách) bắt buộc phải có lượng từ chuyên dụng cho sách vở là 本 (běn).',
    },
    {
      id: 'zh2-q3',
      lang: 'zh',
      prompt: 'Câu nào sắp xếp đúng trật tự tiếng Trung cho ý "Tôi học tiếng Trung ở Bắc Kinh"?',
      options: [
        '我学习汉语在北京。',
        '我在北京学习汉语。',
        '我北京在汉语学习。',
      ],
      correctIndex: 1,
      explanation: 'Cụm chỉ nơi chốn (在北京 = ở Bắc Kinh) trong tiếng Trung phải đứng TRƯỚC động từ chính (学习汉语 = học tiếng Trung).',
    },
  ],
};

export const ZH_GIAO_TIEP_BAY_HAN_VIET: LessonDraft = {
  id: 'zh-giao-tiep-bay-han-viet',
  stage: 's3',
  track: 'zh',
  languages: ['zh'],
  level: ['HSK1'],
  title: 'Giao tiếp hằng ngày & Bẫy Hán-Việt giả hiệu',
  summary:
    'Hỏi giá, gọi đồ uống, xử lý tình huống đời sống và tránh những từ đồng âm Hán-Việt nhưng nghĩa hiện đại khác hẳn tiếng Việt (走 · 爱人 · 小心 · 意思).',
  minutes: 15,
  goals: [
    'Nói trôi chảy các câu mua sắm, gọi món và hỏi đường cơ bản ở Trung Quốc / Đài Loan.',
    'Tỉnh táo trước các "bẫy Hán-Việt giả hiệu": 走 (đi bộ / rời đi ≠ chạy), 爱人 (vợ/chồng ≠ nhân tình), 小心 (cẩn thận ≠ nhỏ nhen).',
    'Hiểu các cách dùng linh hoạt của từ đa nghĩa 意思 (ý nghĩa, thú vị, ngại quá).',
  ],
  blocks: [
    {
      kind: 'prose',
      heading: 'Âm Hán-Việt giúp nhớ nhanh 70%, nhưng coi chừng 30% từ đã đổi nghĩa!',
      body: 'Biết âm Hán-Việt là siêu năng lực của người Việt khi học tiếng Trung: 银行 (Ngân hàng = ngân hàng), 准备 (Chuẩn bị = chuẩn bị). Tuy nhiên qua hàng trăm năm, nhiều chữ Hán cổ đã chuyển nghĩa hoàn toàn trong tiếng Trung hiện đại — nếu đoán mò theo chữ Việt sẽ dẫn đến hiểu lầm dở khóc dở cười!',
    },
    {
      kind: 'vocab',
      heading: 'Năm cặp "Bẫy Hán-Việt" người Việt hay dịch trật nhất',
      items: [
        { term: '走', lang: 'zh', reading: 'zǒu (Hán-Việt: Tẩu)', vi: 'đi bộ, rời đi (KHÔNG phải "chạy"!)', example: 'Muốn nói "chạy" phải dùng chữ 跑 (pǎo). "我们走吧" = Chúng mình đi thôi!' },
        { term: '爱人', lang: 'zh', reading: 'àirén (Hán-Việt: Ái nhân)', vi: 'vợ hoặc chồng hợp pháp (ở Trung Quốc đại lục)', example: 'Không mang nghĩa tiêu cực "nhân tình lén lút" như tiếng Việt hay hiểu nhầm!' },
        { term: '小心', lang: 'zh', reading: 'xiǎoxīn (Hán-Việt: Tiểu tâm)', vi: 'cẩn thận, coi chừng!', example: 'Biển báo "小心地滑" = Cẩn thận sàn trơn (không phải "lòng dạ hẹp hòi")!' },
        { term: '有意思', lang: 'zh', reading: 'yǒu yìsi (Hán-Việt: Hữu ý tứ)', vi: 'thú vị, hay ho', example: '这本书很有意思 = Cuốn sách này rất thú vị (không phải "sống có ý tứ")!' },
        { term: '不好意思', lang: 'zh', reading: 'bù hǎoyìsi', vi: 'ngại quá / xin lỗi làm phiền một chút', example: 'Câu mở lời lịch sự bậc nhất khi gọi nhân viên hoặc xin đường.' },
      ],
    },
    {
      kind: 'examples',
      heading: 'Hội thoại thực tế: Gọi món, hỏi giá & mở lời lịch sự',
      items: [
        {
          targetLang: 'zh',
          targetText: '不好意思，请问这个多少钱？',
          targetReading: 'Bù hǎoyìsi, qǐngwèn zhège duōshao qián?',
          vi: 'Xin lỗi làm phiền chút, cho hỏi cái này bao nhiêu tiền ạ?',
          note: '请问 (qǐngwèn = xin hỏi) + 这个 (cái này) + 多少钱 (bao nhiêu tiền).',
        },
        {
          targetLang: 'zh',
          targetText: '我要一杯冰咖啡，不要糖。',
          targetReading: 'Wǒ yào yì bēi bīng kāfēi, bú yào táng.',
          vi: 'Cho tôi một ly cà phê đá, không lấy đường.',
          note: '要 (yào) khi gọi món nghĩa là "lấy/muốn dùng"; 不要 (bú yào) = không lấy / đừng bỏ vào.',
        },
        {
          targetLang: 'zh',
          targetText: '时间不早了，我们走吧！',
          targetReading: 'Shíjiān bù zǎo le, wǒmen zǒu ba!',
          vi: 'Muộn rồi (thời gian không còn sớm nữa), chúng ta đi/về thôi!',
          note: '吧 (ba) cuối câu dùng để rủ rê nhẹ nhàng ("...thôi / ...nhé"). 走 ở đây là "rời đi".',
        },
      ],
    },
    {
      kind: 'trap',
      heading: 'Bẫy Hán-Việt kinh điển: Thấy 走 (Tẩu) tưởng là "bỏ chạy"!',
      source: '他走了十分钟了。',
      sourceLang: 'zh',
      reading: 'Tā zǒu le shí fēnzhōng le.',
      literal: '*Anh ấy bỏ chạy được 10 phút rồi (Suy từ "đào tẩu / tẩu thoát" trong tiếng Việt)',
      meaning: 'Anh ấy rời đi được 10 phút rồi (hoặc đã đi bộ được 10 phút rồi).',
      why: 'Thời Hán cổ, 走 đúng là chạy (nên từ Hán-Việt giữ nghĩa cổ trong "tẩu thoát"). Nhưng trong tiếng Trung hiện đại, 走 chỉ có nghĩa là "đi bộ" (走路 zǒulù) hoặc "rời khỏi chỗ đó" (走了). Còn "chạy" phải dùng chữ 跑 (pǎo)!',
    },
    {
      kind: 'dictation',
      heading: 'Nghe và gõ lại câu giao tiếp hằng ngày',
      items: [
        {
          id: 'dic-zh3-1',
          lang: 'zh',
          target: '多少钱',
          reading: 'duōshao qián',
          vi: 'Bao nhiêu tiền?',
          hint: 'Gõ Pinyin "duoshaoqian" → 多少钱.',
        },
        {
          id: 'dic-zh3-2',
          lang: 'zh',
          target: '不好意思',
          reading: 'bù hǎoyìsi',
          vi: 'Ngại quá / Xin lỗi làm phiền',
          hint: 'Gõ Pinyin "buhaoyisi" → 不好意思.',
        },
      ],
    },
  ],
  takeaway:
    'Dùng Hán-Việt làm móc nhớ mặt chữ, nhưng luôn kiểm chứng nghĩa hiện đại: 走 = đi bộ / rời đi (跑 mới là chạy), 小心 = cẩn thận, 有意思 = thú vị, 不好意思 = ngại quá / cho tôi hỏi nhờ.',
  quiz: [
    {
      id: 'zh3-q1',
      lang: 'zh',
      prompt: 'Biển cảnh báo trong siêu thị ghi 「小心地滑」(Tiểu tâm địa hoạt). Biển này nhắc bạn điều gì?',
      options: [
        'Cẩn thận sàn nhà trơn trượt',
        'Đừng cư xử hẹp hòi nơi công cộng',
        'Khu vực dành cho trẻ nhỏ vui chơi',
      ],
      correctIndex: 0,
      explanation: '小心 (xiǎoxīn) nghĩa hiện đại là "cẩn thận, coi chừng"; 地滑 (dì huá) là "sàn trơn".',
    },
    {
      id: 'zh3-q2',
      lang: 'zh',
      prompt: 'Khi một người bạn Trung Quốc giới thiệu 「这是我爱人」(Zhè shì wǒ àirén), người đó đang giới thiệu ai?',
      options: [
        'Nhân tình bí mật bên ngoài',
        'Vợ hoặc chồng của họ',
        'Thần tượng âm nhạc họ yêu thích',
      ],
      correctIndex: 1,
      explanation: 'Ở Trung Quốc đại lục, 爱人 (àirén) là cách gọi lịch sự, chuẩn mực chỉ người bạn đời (vợ hoặc chồng).',
    },
    {
      id: 'zh3-q3',
      lang: 'zh',
      prompt: 'Câu 「这部电影很有意思」(Zhè bù diànyǐng hěn yǒu yìsi) khen bộ phim thế nào?',
      options: [
        'Bộ phim này rất thú vị / hấp dẫn.',
        'Bộ phim này rất lịch sự, ý tứ.',
        'Bộ phim này rất dài dòng.',
      ],
      correctIndex: 0,
      explanation: '有意思 (yǒu yìsi) có nghĩa là "thú vị, hay ho" (ngược lại 没意思 = chán phèo).',
    },
  ],
};

/* ============================================================================
 * TIẾNG HÀN (KO · 한국어 · 0 -> TOPIK I)
 * ========================================================================== */

export const KO_HANGUL_GHEP_CHU: LessonDraft = {
  id: 'ko-hangul-ghep-chu',
  stage: 's1',
  track: 'ko',
  languages: ['ko'],
  level: ['TOPIK1'],
  title: 'Ghép ô vuông Hangul & Phụ âm cuối Batchim',
  summary:
    'Giải mã bảng chữ cái khoa học nhất châu Á: lắp ghép Phụ âm đầu + Nguyên âm + Phụ âm đáy (Batchim) thành ô vuông Hangul và quy tắc nối âm tự nhiên.',
  minutes: 14,
  goals: [
    'Hiểu quy luật lắp ô vuông Hangul: nguyên âm đứng (ㅏ, ㅓ, ㅣ) đặt bên phải phụ âm; nguyên âm nằm (ㅗ, ㅜ, ㅡ) đặt bên dưới phụ âm.',
    'Nhận biết hai vai trò của vòng tròn ㅇ: câm hoàn toàn khi đứng đầu âm tiết (아 = a), nhưng đọc là "-ng" khi nằm ở đáy Batchim (방 = bang).',
    'Đọc mượt hiện tượng nối âm khi phụ âm đáy Batchim gặp chữ ㅇ rỗng phía sau (한국어 → [한구거 hangug-eo]).',
  ],
  blocks: [
    {
      kind: 'prose',
      heading: 'Hangul không phải chữ tượng hình — đó là chữ cái ghép thành khối vuông!',
      body: 'Người mới nhìn chữ Hàn (한글) hay sợ vì thấy nhiều nét vuông giống chữ Hán. Thực chất Hangul do vua Sejong sáng tạo năm 1443 là BẢNG CHỮ CÁI ĐÁNH VẦN y như tiếng Việt! Mỗi khối vuông tương ứng đúng 1 âm tiết, lắp từ 2 đến 3 mảnh theo chiều từ Trái sang Phải, từ Trên xuống Dưới:',
      bullets: [
        'Mảnh 1 — Phụ âm đầu (luôn bắt buộc có mặt): ㄱ (g/k), ㄴ (n), ㄷ (d/t), ㄹ (r/l), ㅁ (m), ㅂ (b/p), ㅅ (s), ㅇ (câm), ㅈ (j), ㅎ (h). Nếu âm tiết bắt đầu bằng nguyên âm, người Hàn đặt vòng tròn rỗng ㅇ vào chỗ phụ âm đầu cho cân khối vuông: ㅇ + ㅏ = 아 (a)!',
        'Mảnh 2 — Nguyên âm: Nét chính ĐỨNG dọc (ㅏ a, ㅓ eo/ơ, ㅣ i) thì ghép vào BÊN PHẢI phụ âm (ㄱ + ㅏ = 가 ga). Nét chính NẰM ngang (ㅗ o, ㅜ u, ㅡ eu/ư) thì kê xuống BÊN DƯỚI phụ âm (ㄱ + ㅗ = 고 go).',
        'Mảnh 3 — Phụ âm đáy Batchim (받침, có hoặc không): Luôn đặt dưới cùng của khối vuông! Ví dụ: ㅎ(h) + ㅏ(a) + ㄴ(n) = 한 (han); ㄱ(g) + ㅜ(u) + ㄱ(k) = 국 (guk) → 한국 (Hanguk = Hàn Quốc).',
      ],
    },
    {
      kind: 'rules',
      heading: 'Hai bí quyết đọc Hangul chuẩn giọng Seoul ngay từ ngày đầu',
      items: [
        'Vòng tròn ㅇ đổi vai theo vị trí: Ở đầu/trên là số 0 câm (우유 u-yu = sữa); nhưng rơi xuống đáy làm Batchim thì đọc là âm "-ng" (강 gang = dòng sông, 안녕 an-nyeong).',
        'Luật đá nối âm (Liaison): Khi âm tiết trước có phụ âm đáy Batchim mà âm tiết ngay sau bắt đầu bằng chữ ㅇ rỗng, phụ âm đáy tự động nhảy sang lấp vào chỗ chữ ㅇ đó để đọc liền hơi! Ví dụ: 한국어 (tiếng Hàn) viết tách 한-국-어 nhưng đọc nối thành [한구거 han-gu-geo]; 먹어요 (ăn) đọc thành [머거요 meo-geo-yo].',
        'Ba bậc phụ âm Hàn: Phụ âm thường nhẹ hơi (ㄱ g, ㄷ d, ㅂ b, ㅈ j) · Phụ âm bật hơi mạnh có thêm nét gạch (ㅋ kh, ㅌ th, ㅍ ph, ㅊ ch) · Phụ âm căng gấp đôi nén thanh quản (ㄲ kk, ㄸ tt, ㅃ pp, ㅆ ss, ㅉ jj).',
      ],
    },
    {
      kind: 'vocab',
      heading: 'Tập đánh vần 5 từ Hangul đầu tiên (Che phiên âm tự ghép trước!)',
      items: [
        { term: '아이', lang: 'ko', reading: 'a-i', vi: 'em bé, đứa trẻ', example: 'ㅇ câm + ㅏ (a) | ㅇ câm + ㅣ (i)' },
        { term: '우유', lang: 'ko', reading: 'u-yu', vi: 'sữa tươi', example: 'ㅇ + ㅜ (u) | ㅇ + ㅠ (yu — thêm 1 nét là thêm âm y-)' },
        { term: '가방', lang: 'ko', reading: 'ga-bang', vi: 'cặp sách, túi xách', example: '가 (ㄱ+ㅏ) + 방 (ㅂ+ㅏ+ㅇ đáy đọc -ng)' },
        { term: '한국어', lang: 'ko', reading: 'han-gu-geo', vi: 'tiếng Hàn Quốc', example: 'Batchim ㄱ của 국 nối sang 어 → đọc [한구거]' },
        { term: '선생님', lang: 'ko', reading: 'seon-saeng-nim', vi: 'thầy giáo, cô giáo', example: 'Hán-Hàn: Tiên sinh + 님 (hậu tố kính trọng)' },
      ],
    },
    {
      kind: 'examples',
      heading: 'Đọc câu Hangul ngắn có nối âm',
      items: [
        {
          targetLang: 'ko',
          targetText: '안녕하세요!',
          targetReading: 'Annyeonghaseyo!',
          vi: 'Xin chào! (lịch sự, dùng mọi lúc trong ngày)',
          note: '안 (an) + 녕 (nyeong) + 하 (ha) + 세 (se) + 요 (yo).',
        },
        {
          targetLang: 'ko',
          targetText: '한국어가 재미있어요.',
          targetReading: 'Hangugeo-ga jaemiisseoyo.',
          vi: 'Tiếng Hàn rất thú vị.',
          note: '재미있어요 (thú vị) có Batchim kép ㅆ nối sang 어 → đọc mượt là [재미이써요 jae-mi-i-sseo-yo].',
        },
      ],
    },
    {
      kind: 'trap',
      heading: 'Bẫy đọc nhắt gừng từng ô vuông khiến người Hàn không nhận ra từ!',
      source: '음악을 들어요. (Tôi nghe nhạc.)',
      sourceLang: 'ko',
      reading: 'Đọc nối chuẩn: [으마글 드러요 eu-ma-geul deu-reo-yo]',
      literal: 'Đọc rời từng ô không nối âm: *eum-ak-eul deul-eo-yo',
      meaning: 'Tôi nghe nhạc. (음 [eum] + 악 [ak] → ㅁ nhảy sang ㅇ thành 으막, ㄱ nhảy tiếp sang 을 thành [으마글]!)',
      why: 'Người Hàn phát âm theo dòng chảy liên tục: hễ dưới có Batchim mà ô sau mở đầu bằng ㅇ câm thì bắt buộc đá phụ âm sang đọc nối. Nếu bạn ngắt khựng từng ô vuông, câu nghe sẽ bị gãy khúc hoàn toàn.',
    },
    {
      kind: 'dictation',
      heading: 'Nghe và gõ lại chữ Hangul',
      items: [
        {
          id: 'dic-ko1-1',
          lang: 'ko',
          target: '한국어',
          reading: 'han-gu-geo',
          vi: 'Tiếng Hàn Quốc',
          hint: 'Gõ bàn phím Hàn theo thứ tự nét: ㅎㅏㄴ ㄱㅜㄱ ㅇㅓ → 한국어.',
        },
        {
          id: 'dic-ko1-2',
          lang: 'ko',
          target: '가방',
          reading: 'ga-bang',
          vi: 'Chiếc túi / cặp sách',
          hint: 'ㄱㅏ (가) + ㅂㅏㅇ (방) → 가방.',
        },
      ],
    },
  ],
  takeaway:
    'Hangul đánh vần như Lego: Nguyên âm đứng ghép phải, nguyên âm nằm ghép dưới, Batchim kê dưới đáy. Gặp chữ ㅇ đứng đầu thì câm, nằm đáy đọc "-ng", và nhớ đá Batchim nối sang ô ㅇ rỗng phía sau!',
  quiz: [
    {
      id: 'ko1-q1',
      lang: 'ko',
      prompt: 'Chữ vòng tròn 「ㅇ」 trong từ 「앙」(ang) đóng hai vai trò gì ở trên và ở dưới?',
      options: [
        'Ở trên đọc là "o", ở dưới đọc là "m"',
        'Ở trên là phụ âm câm (không phát âm), ở dưới đáy (Batchim) đọc là "-ng"',
        'Ở cả hai vị trí đều đọc là "-ng"',
      ],
      correctIndex: 1,
      explanation: 'Khi đứng ở vị trí phụ âm đầu, ㅇ chỉ giữ chỗ (câm); khi nằm ở vị trí Batchim dưới đáy, ㅇ phát âm là "-ng".',
    },
    {
      id: 'ko1-q2',
      lang: 'ko',
      prompt: 'Theo quy tắc nối âm tự nhiên, từ 「한국어」(tiếng Hàn) được phát âm thực tế như thế nào?',
      options: ['[한구거 — han-gu-geo]', '[한국어 — han-guk-eo ngắt rời]', '[하누거 — ha-nu-geo]'],
      correctIndex: 0,
      explanation: 'Batchim ㄱ dưới chữ 국 gặp chữ ㅇ rỗng của 어 phía sau nên nhảy sang nối âm thành [한구거 han-gu-geo].',
    },
    {
      id: 'ko1-q3',
      lang: 'ko',
      prompt: 'Ghép phụ âm 「ㅁ」(m), nguyên âm nằm 「ㅜ」(u) và phụ âm đáy 「ㄹ」(l) ta được chữ nào?',
      options: ['말 (mal — lời nói / con ngựa)', '물 (mul — nước)', '문 (mun — cánh cửa)'],
      correctIndex: 1,
      explanation: 'ㅁ (trên) + ㅜ (nằm ngang ở giữa) + ㄹ (Batchim dưới đáy) = 물 (mul), nghĩa là nước.',
    },
  ],
};

export const KO_KHUNG_CAU_TIEU_TU: LessonDraft = {
  id: 'ko-khung-cau-tieu-tu',
  stage: 's2',
  track: 'ko',
  languages: ['ko'],
  level: ['TOPIK1'],
  title: 'Khung câu ngược S–O–V, Tiểu từ & Đuôi lịch sự -아요/-어요',
  summary:
    'Nắm khung câu Động từ chốt cuối (S–O–V) giống hệt tiếng Nhật, chọn đúng cặp tiểu từ theo Batchim (은/는 · 이/가 · 을/를) và chia đuôi lịch sự thân thiện -아요/-어요.',
  minutes: 15,
  goals: [
    'Sắp xếp đúng trật tự câu Hàn S–O–V: [Chủ ngữ + 은/는] + [Tân ngữ + 을/를] + [Động từ ở cuối câu].',
    'Chọn tiểu từ chuẩn 100% chỉ bằng 1 câu hỏi: chữ đứng trước CÓ phụ âm đáy Batchim (은/이/을) hay KHÔNG có Batchim (는/가/를).',
    'Chia được động từ nguyên mẫu (-다) sang đuôi lịch sự hằng ngày -아요 / -어요 / 해요.',
  ],
  blocks: [
    {
      kind: 'prose',
      heading: 'Anh em song sinh về cấu trúc với tiếng Nhật: Động từ luôn khóa ở cuối câu!',
      body: 'Nếu bạn từng học tiếng Nhật, bạn sẽ thấy tiếng Hàn khớp gần như 1–1 từng mảnh! Tiếng Việt nói "Tôi uống cà phê" (S–V–O), nhưng tiếng Hàn xếp thành "Tôi [는] cà phê [를] uống" (저는 커피를 마셔요 — S–O–V). Mọi tiểu từ (trợ từ) đều dán ngay SAU danh từ để báo chức năng của danh từ đó.',
      bullets: [
        'Cặp tiểu từ Chủ đề (đang nói về ai/cái gì): có Batchim + 은 (선생님은), KHÔNG Batchim + 는 (저는 = tôi thì...).',
        'Cặp tiểu từ Chủ ngữ nhấn mạnh: có Batchim + 이 (책이 = cuốn sách), KHÔNG Batchim + 가 (날씨가 = thời tiết).',
        'Cặp tiểu từ Tân ngữ (tác động lên cái gì): có Batchim + 을 (밥을 = ăn cơm), KHÔNG Batchim + 를 (커피를 = uống cà phê).',
      ],
    },
    {
      kind: 'textFormula',
      heading: 'Công thức chia đuôi lịch sự hằng ngày -아요 / -어요 / 해요',
      formula: 'Gốc có ㅏ hoặc ㅗ → + 아요 (가다 → 가요)  |  Nguyên âm khác → + 어요 (먹다 → 먹어요)  |  하다 → 해요 (공부해요)',
      note: 'Mọi động từ và tính từ trong từ điển Hàn đều kết thúc bằng -다 (가다 đi, 먹다 ăn, 좋다 tốt). Gạch bỏ -다 rồi nhìn nguyên âm của chữ cuối gốc để chọn -아요 hay -어요!',
    },
    {
      kind: 'examples',
      heading: 'Câu mẫu ráp khung S–O–V hoàn chỉnh',
      items: [
        {
          targetLang: 'ko',
          targetText: '저는 베트남 사람이에요.',
          targetReading: 'Jeo-neun Beteunam saram-ieyo.',
          vi: 'Tôi là người Việt Nam.',
          note: '저 (tôi, không Batchim → 는); 사람 (người, có Batchim ㅁ → 이에요 = là). Nếu danh từ không có Batchim thì dùng 예요 (의사예요 = là bác sĩ).',
        },
        {
          targetLang: 'ko',
          targetText: '저는 매일 아침 커피를 마셔요.',
          targetReading: 'Jeo-neun maeil achim keopi-reul masyeoyo.',
          vi: 'Mỗi sáng tôi uống cà phê.',
          note: '커피 (cà phê, không Batchim → 를) đứng TRƯỚC động từ 마셔요 (마시다 bỏ 다: ㅣ + 어요 rút gọn thành 셔요).',
        },
        {
          targetLang: 'ko',
          targetText: '도서관에서 한국어를 공부해요.',
          targetReading: 'Doseogwan-eseo hangugeo-reul gongbuhaeyo.',
          vi: 'Tôi học tiếng Hàn ở thư viện.',
          note: '에서 = tại/ở (nơi diễn ra hành động, giống で tiếng Nhật); 공부하다 (học) → 공부해요.',
        },
      ],
    },
    {
      kind: 'trap',
      heading: 'Bẫy gắn sai tiểu từ nơi chốn: 에 (ở tĩnh / đi đến) khác hẳn 에서 (làm gì tại đâu)!',
      source: '카페에서 친구를 만나요.  ≠  집에 있어요.',
      sourceLang: 'ko',
      reading: 'Kape-eseo chingu-reul mannayo. ≠ Jib-e isseoyo.',
      literal: '*카페에 친구를 만나요 (Dùng nhầm 에 cho nơi diễn ra hành động gặp gỡ!)',
      meaning: 'Tôi gặp bạn ở quán cà phê (hành động động → 에서). ≠ Tôi đang ở nhà (tồn tại tĩnh → 에).',
      why: 'Giống hệt cặp に vs で của tiếng Nhật: khi chỉ sự tồn tại tĩnh (있어요/없어요 = có/ở) hoặc đích đi đến (가요/와요 = đi/đến) thì dùng 에. Còn khi thực hiện một hành động sống động (ăn, học, làm việc, gặp bạn) tại địa điểm nào thì bắt buộc dùng 에서!',
    },
    {
      kind: 'dictation',
      heading: 'Nghe và gõ lại câu khung S–O–V',
      items: [
        {
          id: 'dic-ko2-1',
          lang: 'ko',
          target: '커피를 마셔요',
          reading: 'keopi-reul masyeoyo',
          vi: 'Uống cà phê',
          hint: '커피를 (cà phê + tiểu từ 를) + khoảng trắng + 마셔요.',
        },
        {
          id: 'dic-ko2-2',
          lang: 'ko',
          target: '한국어를 공부해요',
          reading: 'hangugeo-reul gongbuhaeyo',
          vi: 'Học tiếng Hàn',
          hint: '한국어를 + khoảng trắng + 공부해요.',
        },
      ],
    },
  ],
  takeaway:
    'Động từ Hàn luôn đứng cuối câu. Không Batchim đi với 는 / 가 / 를 (nét gọn); có Batchim đi với 은 / 이 / 을 (có vòng tròn ㅇ đệm để nối âm mượt!).',
  quiz: [
    {
      id: 'ko2-q1',
      lang: 'ko',
      prompt: 'Chọn tiểu từ tân ngữ đúng cho câu: "Tôi ăn cơm" (밥 = cơm, có Batchim ㅂ).',
      sentence: '저는 밥______ 먹어요.',
      options: ['를', '을', '는'],
      correctIndex: 1,
      explanation: 'Danh từ 밥 (cơm) có phụ âm đáy Batchim ㅂ và là tân ngữ của 먹어요 (ăn), nên đi với tiểu từ 을 (đọc nối thành [바블 ba-beul]).',
    },
    {
      id: 'ko2-q2',
      lang: 'ko',
      prompt: 'Động từ 「먹다」(ăn) và 「공부하다」(học) chia sang đuôi lịch sự -아요/-어요 lần lượt là gì?',
      options: [
        '먹아요 và 공부하요',
        '먹어요 và 공부해요',
        '먹해요 và 공부어요',
      ],
      correctIndex: 1,
      explanation: '먹- chứa nguyên âm ㅓ (không phải ㅏ/ㅗ) nên cộng -어요 → 먹어요; mọi động từ đuôi 하다 luôn chia thành 해요 → 공부해요.',
    },
    {
      id: 'ko2-q3',
      lang: 'ko',
      prompt: 'Muốn nói "Tôi làm việc ở công ty" (회사 = công ty, 일해요 = làm việc), câu nào dùng đúng tiểu từ nơi chốn?',
      options: ['회사에서 일해요.', '회사에 일해요.', '회사를 일해요.'],
      correctIndex: 0,
      explanation: 'Công ty là nơi diễn ra hành động làm việc (일해요), nên bắt buộc dùng tiểu từ nơi hành động 에서.',
    },
  ],
};

export const KO_GIAO_TIEP_KINH_NGU: LessonDraft = {
  id: 'ko-giao-tiep-kinh-ngu',
  stage: 's3',
  track: 'ko',
  languages: ['ko'],
  level: ['TOPIK1'],
  title: 'Chào hỏi, Gọi món & Bẫy kính ngữ Hàn Quốc',
  summary:
    'Giao tiếp tự tin ở quán ăn, cửa hàng Hàn Quốc; phân biệt câu chào tạm biệt cho người ở lại vs người rời đi và tránh lỗi nói trống không (Banmal) với người lớn hoặc người lạ.',
  minutes: 15,
  goals: [
    'Dùng chuẩn các câu sống còn: cảm ơn (감사합니다), xin lỗi / gọi nhân viên (저기요 / 죄송합니다), gọi món (… 주세요) và hỏi giá (얼마예요?).',
    'Không bao giờ chào ngược hai câu tạm biệt: 안녕히 계세요 (nói với người Ở LẠI) vs 안녕히 가세요 (nói với người RỜI ĐI).',
    'Hiểu văn hóa kính ngữ Hàn Quốc: luôn khóa câu bằng -요 hoặc -습니다 với người mới gặp, nhân viên phục vụ và người lớn tuổi.',
  ],
  blocks: [
    {
      kind: 'prose',
      heading: 'Kính ngữ là "tấm hộ chiếu văn hóa" khi nói tiếng Hàn',
      body: 'Xem phim Hàn bạn hay nghe nhân vật chào "안녕! (Annyeong!)" hay "고마워! (Gomawo!)". Nhưng đó là lối nói thân mật (반말 — Banmal) CHỈ dùng với bạn bằng tuổi đã thân hoặc em nhỏ! Nếu bạn nói câu không có đuôi -요 hay -습니다 với người lạ, tài xế hoặc nhân viên quán ăn, người Hàn sẽ sững sờ vì bị xem như bề dưới.',
      bullets: [
        'Đuôi trang trọng -습니다/-습니까 (감사합니다, 반갑습니다): dùng khi mới giới thiệu lần đầu, nơi công sở, phỏng vấn, phát biểu.',
        'Đuôi lịch sự ấm áp -아요/-어요 (안녕하세요, 이거 주세요, 얼마예요?): an toàn và tự nhiên nhất trong 90% giao tiếp đời thường.',
      ],
    },
    {
      kind: 'vocab',
      heading: 'Sáu câu cửa miệng sống còn ở Hàn Quốc',
      items: [
        { term: '감사합니다', lang: 'ko', reading: 'gamsahamnida (ㅂ trước ㄴ đọc thành m!)', vi: 'xin cảm ơn (trang trọng)', example: 'Chú ý biến âm mũi: 합 + 니 → đọc là [함니 ham-ni], không đọc *hap-ni!' },
        { term: '죄송합니다', lang: 'ko', reading: 'joesonghamnida', vi: 'tôi thực sự xin lỗi (khi gây lỗi / làm phiền)', example: 'Lịch sự và chuẩn mực hơn 미안해요' },
        { term: '저기요!', lang: 'ko', reading: 'Jeogiyo!', vi: 'Anh/chị ơi! (gọi nhân viên ở quán ăn, hỏi người lạ)', example: 'Tuyệt đối không dùng 죄송합니다 để gọi nhân viên order món — hãy gọi "저기요!"' },
        { term: '이거 주세요', lang: 'ko', reading: 'Igeo juseyo', vi: 'Cho tôi lấy cái này ạ', example: '[Món đồ] + 주세요 (juseyo = xin hãy đưa cho tôi)' },
        { term: '얼마예요?', lang: 'ko', reading: 'Eolmayeyo?', vi: 'Bao nhiêu tiền vậy ạ?', example: 'Dùng ở mọi chợ, cửa hàng, quán ăn' },
        { term: '괜찮아요', lang: 'ko', reading: 'Gwaenchanayo', vi: 'Không sao đâu ạ / Tôi ổn (hoặc từ chối khéo)', example: 'Từ vạn năng giống 大丈夫です của tiếng Nhật!' },
      ],
    },
    {
      kind: 'examples',
      heading: 'Tình huống thực tế ở quán ăn & quán cà phê Seoul',
      items: [
        {
          targetLang: 'ko',
          targetText: '저기요, 비빔밥 하나하고 물 좀 주세요.',
          targetReading: 'Jeogiyo, bibimbap hana-hago mul jom juseyo.',
          vi: 'Anh/chị ơi, cho tôi một phần cơm trộn và một chút nước lọc với ạ.',
          note: '하나 (1 phần, thuần Hàn) + 하고 (và) + 물 (nước) + 좀 (một chút — làm câu nhờ vả mềm mại hơn hẳn!) + 주세요.',
        },
        {
          targetLang: 'ko',
          targetText: '잘 먹겠습니다! — 잘 먹었습니다!',
          targetReading: 'Jal meokgetseumnida! — Jal meogeotseumnida!',
          vi: 'Xin phép dùng bữa ngon miệng ạ! (trước khi ăn) — Cảm ơn bữa ăn rất ngon ạ! (sau khi ăn xong)',
          note: 'Khớp trọn tinh thần với cặp いただきます và ごちそうさまでした trong văn hóa Á Đông.',
        },
        {
          targetLang: 'ko',
          targetText: '안녕히 계세요! — 네, 안녕히 가세요!',
          targetReading: 'Annyeonghi gyeseyo! — Ne, annyeonghi gaseyo!',
          vi: '(Khách bước ra khỏi quán chào chủ quán): Xin chào ở lại bình an ạ! — (Chủ quán đáp): Vâng, xin chào đi đường bình an ạ!',
          note: '계세요 (từ 계시다 = ở lại) dành chào người Ở LẠI; 가세요 (từ 가다 = đi) dành chào người RỜI ĐI.',
        },
      ],
    },
    {
      kind: 'trap',
      heading: 'Bẫy chào tạm biệt ngược chiều: Bước ra khỏi cửa hàng lại chúc nhân viên... "đi bình an"!',
      source: '안녕히 계세요 (Chào người ở lại)  ≠  안녕히 가세요 (Chào người ra về)',
      sourceLang: 'ko',
      reading: 'Annyeonghi gyeseyo ≠ Annyeonghi gaseyo',
      literal: 'Khách rời quán lại chào nhân viên: *"안녕히 가세요!" (Anh/chị đi về bình an nhé — trong khi nhân viên vẫn đứng bán hàng!)',
      meaning: 'Bạn là người bước đi còn đối phương ở lại → bạn nói "안녕히 계세요". Cả hai cùng rời đi mỗi người một ngả → cả hai đều nói "안녕히 가세요"!',
      why: 'Chữ 가 trong 가세요 chính là động từ 가다 (đi), còn 계 trong 계세요 là kính ngữ của 있다 (ở). Chỉ cần nhìn đối phương trước mặt bạn đang ĐI hay đang Ở LẠI là không bao giờ chào nhầm!',
    },
    {
      kind: 'dictation',
      heading: 'Nghe và gõ lại câu giao tiếp Hàn Quốc',
      items: [
        {
          id: 'dic-ko3-1',
          lang: 'ko',
          target: '감사합니다',
          reading: 'gamsahamnida',
          vi: 'Xin cảm ơn (trang trọng)',
          hint: 'Chú ý chữ thứ 3 viết là 합 (ㅎㅏㅂ) dù đọc là [함]: 감사합니다.',
        },
        {
          id: 'dic-ko3-2',
          lang: 'ko',
          target: '이거 주세요',
          reading: 'igeo juseyo',
          vi: 'Cho tôi cái này ạ',
          hint: '이거 + khoảng trắng + 주세요.',
        },
      ],
    },
  ],
  takeaway:
    'Với người mới gặp hoặc ở hàng quán, luôn giữ đuôi lịch sự -요 / -습니다. Gọi nhân viên dùng "저기요!", gọi món dùng "... 주세요", và chào người ở lại bằng "안녕히 계세요" (chào người đi bằng "안녕히 가세요").',
  quiz: [
    {
      id: 'ko3-q1',
      lang: 'ko',
      prompt: 'Bạn ăn xong và bước ra khỏi quán ăn ở Seoul, chủ quán vẫn ở lại trong quán. Bạn chào tạm biệt chủ quán câu nào?',
      options: ['안녕히 가세요!', '안녕히 계세요!', '안녕!'],
      correctIndex: 1,
      explanation: 'Chủ quán là người Ở LẠI nên bạn chào "안녕히 계세요!" (Xin ở lại bình an). Chủ quán sẽ đáp lại bạn (người rời đi) bằng "안녕히 가세요!".',
    },
    {
      id: 'ko3-q2',
      lang: 'ko',
      prompt: 'Muốn gọi nhân viên ở nhà hàng Hàn Quốc để đặt món, câu mở lời nào tự nhiên nhất?',
      options: ['저기요! (Jeogiyo!)', '미안해! (Mianhae!)', '잘 먹겠습니다!'],
      correctIndex: 0,
      explanation: '"저기요!" nghĩa đen là "Ở đằng kia ơi / Anh chị ơi!", là cách chuẩn mực và lịch sự để gọi nhân viên tại quán ăn Hàn Quốc.',
    },
    {
      id: 'ko3-q3',
      lang: 'ko',
      prompt: 'Từ 「감사합니다」(Cảm ơn) viết chữ 합 (hap) ở giữa nhưng khi nói phải phát âm thế nào mới tự nhiên?',
      options: ['Đọc bật môi rõ chữ p: [감-사-합-니-다]', 'Biến âm mũi trước ㄴ thành chữ m: [감-사-함-니-다 gamsahamnida]', 'Bỏ luôn âm tiết 합'],
      correctIndex: 1,
      explanation: 'Trong tiếng Hàn, phụ âm đáy ㅂ khi gặp phụ âm mũi ㄴ đứng ngay sau sẽ mềm hóa thành ㅁ: 합니다 luôn đọc là [함니다 hamnida].',
    },
  ],
};

/* ============================================================================
 * TIẾNG ĐỨC (DE · Deutsch · A1 -> B1)
 * ========================================================================== */

export const DE_PHAT_AM_BA_GIONG: LessonDraft = {
  id: 'de-phat-am-ba-giong',
  stage: 's1',
  track: 'de',
  languages: ['de'],
  level: ['A1'],
  title: 'Phát âm chuẩn như viết, Umlaut & Ba giống der / die / das',
  summary:
    'Đọc chuẩn chữ tiếng Đức ngay lần đầu nhờ quy luật đánh vần nhất quán (Umlaut ä/ö/ü, ß, ei vs ie, sch) và khóa kỷ luật số 1: luôn học Danh từ viết hoa dính liền 3 giống der / die / das.',
  minutes: 14,
  goals: [
    'Phát âm chuẩn bộ chữ đặc trưng tiếng Đức: ä, ö, ü, ß (Eszett = ss) và cặp đôi trái chiều ei (/aɪ/) vs ie (/iː/).',
    'Không đọc nhầm w (/v/), v (/f/), s đứng trước nguyên âm (/z/) và cụm sch (/ʃ/).',
    'Hiểu và tuân thủ kỷ luật vàng: mọi Danh từ tiếng Đức đều VIẾT HOA chữ cái đầu và phải học thuộc liền mạo từ giống đực (der), cái (die) hoặc trung (das).',
  ],
  blocks: [
    {
      kind: 'prose',
      heading: 'Tin vui cho người sợ phát âm tiếng Anh: Tiếng Đức viết sao đọc vậy!',
      body: 'Trong tiếng Anh, cùng cụm "ough" đọc thành 5 kiểu khác nhau. Ngược lại, tiếng Đức cực kỳ kỷ luật như toán học: một khi bạn thuộc bảng quy tắc tổ hợp chữ dưới đây, bạn có thể đọc to chính xác 95% từ tiếng Đức dù chưa từng gặp bao giờ!',
      bullets: [
        'Cặp đôi đảo chiều hay nhầm nhất — ei vs ie: Nhìn chữ cái ĐỨNG SAU để nhớ! "ei" đọc là /aɪ/ ("ai" như mein = của tôi, eins = số 1); còn "ie" đọc là /iː/ kéo dài ("i" như Sie = ngài/bạn, Bier = bia).',
        'Ba chữ có hai chấm Umlaut: ä đọc mở miệng như /ɛ/ (Mädchen); ö giữ lưỡi nói "ê" nhưng tròn môi lại như huýt sáo /øː/ (schön = đẹp); ü giữ lưỡi nói "i" nhưng chu tròn môi /yː/ (Bücher = những cuốn sách). Chữ ß (Eszett) đơn giản là hai chữ s vô thanh /s/ sau nguyên âm dài (Straße = con phố).',
        'Phụ âm khác tiếng Anh: w luôn đọc là /v/ (Wasser = nước đọc "va-xơ"); v thường đọc là /f/ (Vater = cha đọc "pha-tơ"); s trước nguyên âm đọc rung /z/ (Sie đọc "zi"); sch đọc cong môi /ʃ/ (Schule = trường học); st-/sp- đầu từ đọc là "sht-/shp-" (Student đọc "shtu-đent").',
      ],
    },
    {
      kind: 'rules',
      heading: 'Kỷ luật sống còn số 1 của tiếng Đức: Không bao giờ học Danh từ "trần trụi"!',
      items: [
        'Mọi Danh từ trong tiếng Đức — dù nằm ở đầu câu hay giữa câu — ĐỀU PHẢI VIẾT HOA chữ cái đầu (der Tisch, die Musik, das Auto). Nhờ vậy khi đọc câu dài, mắt bạn nhận ra đâu là danh từ trong tích tắc!',
        'Tiếng Đức chia mọi danh từ vào 3 giống ngữ pháp: Giống đực (der), Giống cái (die), Giống trung (das), và Số nhiều luôn dùng chung (die).',
        'Giống ngữ pháp KHÔNG đi theo giới tính tự nhiên của tiếng Việt: cái bàn là giống đực (der Tisch), cây đèn là giống cái (die Lampe), quyển sách là giống trung (das Buch), thậm chí "cô gái nhỏ" (das Mädchen) cũng mang giống trung vì có hậu tố thu nhỏ -chen! Hãy học dính liền "das Buch" như một từ duy nhất.',
      ],
    },
    {
      kind: 'vocab',
      heading: 'Từ vựng nền tảng đầu tiên (Luôn gắn kèm der / die / das)',
      items: [
        { term: 'der Kaffee', lang: 'de', reading: '/deːɐ̯ ˈkafe/', vi: 'cà phê (giống đực)', example: 'Nhấn trọng âm vào âm đầu KAF-fee' },
        { term: 'die Sprache', lang: 'de', reading: '/diː ˈʃpʁaːxə/', vi: 'ngôn ngữ (giống cái)', example: 'sp- đầu từ đọc /ʃp/, ch sau a đọc khạc nhẹ /x/; đuôi -e hầu hết là giống cái (die)' },
        { term: 'das Buch', lang: 'de', reading: '/das buːx/', vi: 'quyển sách (giống trung)', example: 'Số nhiều đổi Umlaut: die Bücher' },
        { term: 'das Wasser', lang: 'de', reading: '/das ˈvasɐ/', vi: 'nước uống (giống trung)', example: 'w đọc là /v/, đuôi -er cuối từ đọc nhẹ gần "-ơ"' },
        { term: 'Entschuldigung', lang: 'de', reading: '/ɛntˈʃʊldɪɡʊŋ/', vi: 'xin lỗi / cho tôi hỏi nhờ', example: 'Đuôi danh từ -ung 100% luôn mang giống cái (die)' },
      ],
    },
    {
      kind: 'examples',
      heading: 'Câu mẫu luyện phát âm & ba giống danh từ',
      items: [
        {
          targetLang: 'de',
          targetText: 'Guten Tag! Ich heiße Minh und ich komme aus Vietnam.',
          targetReading: '/ˈɡuːtn̩ taːk | ɪç ˈhaɪsə mɪn ʊnt ɪç ˈkɔmə aʊs viɛtˈnam/',
          vi: 'Xin chào! Tôi tên là Minh và tôi đến từ Việt Nam.',
          note: 'heiße có "ei" (/aɪ/) + "ß" (/s/) → đọc là "hai-xơ"; chữ ch sau i trong "ich" xát nhẹ ở vòm miệng (gần âm "h/kh" mềm).',
        },
        {
          targetLang: 'de',
          targetText: 'Der Kaffee ist heiß, aber das Wasser ist kalt.',
          targetReading: '/deːɐ̯ ˈkafe ɪst haɪs ˈaːbɐ das ˈvasɐ ɪst kalt/',
          vi: 'Cà phê thì nóng, nhưng nước lọc thì lạnh.',
          note: 'Kaffee (giống đực → der) và Wasser (giống trung → das) đều viết hoa chữ cái đầu.',
        },
      ],
    },
    {
      kind: 'trap',
      heading: 'Bẫy đánh vần ngược "ei" và "ie": Đọc nhầm chữ "wein" và "Wien"!',
      source: 'der Wein (rượu vang)  ≠  Wien (thủ đô Viên của Áo)',
      sourceLang: 'de',
      reading: 'Wein /vaɪn/ ("vai-n")  ≠  Wien /viːn/ ("vi-n")',
      literal: 'Thấy "ei" trong Wein đọc thành *"vin", thấy "ie" trong Wien đọc thành *"vain"',
      meaning: 'Mẹo khóa 1 giây theo tiếng Anh: "ei" đọc giống âm chữ cái sau là I (/aɪ/); "ie" đọc giống âm chữ cái sau là E tiếng Anh (/iː/)!',
      why: 'Người học đã quen tiếng Anh rất dễ bị loạn mắt trước cặp ei / ie của tiếng Đức. Chỉ cần nhớ mẫu chuẩn: "mein Bier" (/maɪn biːɐ̯/ = ly bia của tôi) là không bao giờ đọc lộn!',
    },
    {
      kind: 'dictation',
      heading: 'Nghe và gõ lại chính tả tiếng Đức (Chú ý viết hoa Danh từ!)',
      items: [
        {
          id: 'dic-de1-1',
          lang: 'de',
          target: 'Guten Tag',
          reading: '/ˈɡuːtn̩ taːk/',
          vi: 'Xin chào (ban ngày)',
          hint: 'Guten + Tag (Tag là danh từ chỉ "ngày" nên viết hoa chữ T).',
        },
        {
          id: 'dic-de1-2',
          lang: 'de',
          target: 'das Wasser',
          reading: '/das ˈvasɐ/',
          vi: 'Nước uống (kèm mạo từ giống trung)',
          hint: 'das + Wasser (hai chữ s: W-a-s-s-e-r).',
        },
      ],
    },
  ],
  takeaway:
    'Tiếng Đức viết sao đọc vậy: w=/v/, v=/f/, sch=/ʃ/, ei=/aɪ/ (mein), ie=/iː/ (Bier). Mọi Danh từ luôn viết hoa chữ đầu và phải học dính liền der (đực), die (cái) hoặc das (trung)!',
  quiz: [
    {
      id: 'de1-q1',
      lang: 'de',
      prompt: 'Cặp từ 「mein」(của tôi) và 「Sie」(ngài/bạn) trong tiếng Đức có nguyên âm đọc lần lượt là gì?',
      options: [
        'mein đọc âm /iː/, Sie đọc âm /aɪ/',
        'mein ("ei") đọc âm /aɪ/, còn Sie ("ie") đọc âm /iː/ kéo dài',
        'Cả hai đều đọc âm /eɪ/',
      ],
      correctIndex: 1,
      explanation: 'Trong tiếng Đức, tổ hợp "ei" luôn phát âm là /aɪ/ (như "ai"), còn "ie" luôn phát âm là /iː/ kéo dài.',
    },
    {
      id: 'de1-q2',
      lang: 'de',
      prompt: 'Vì sao từ 「das Mädchen」(cô gái) chỉ người nữ nhưng lại đi với mạo từ giống trung 「das」 chứ không phải 「die」?',
      options: [
        'Vì mọi danh từ chỉ con người trong tiếng Đức đều dùng das',
        'Vì tiếng Đức xét giống theo hình thái ngữ pháp: mọi danh từ có hậu tố thu nhỏ "-chen" đều thuộc giống trung (das)',
        'Vì Mädchen là danh từ số nhiều',
      ],
      correctIndex: 1,
      explanation: 'Giống trong tiếng Đức là giống ngữ pháp: đuôi "-chen" luôn quy định danh từ mang giống trung (das), bất kể nghĩa thực tế. Vì vậy phải học danh từ kèm luôn der/die/das.',
    },
    {
      id: 'de1-q3',
      lang: 'de',
      prompt: 'Câu nào dưới đây viết ĐÚNG quy tắc chính tả viết hoa của tiếng Đức?',
      options: [
        'Ich trinke kaffee und wasser.',
        'Ich trinke Kaffee und Wasser.',
        'Ich Trinke Kaffee Und Wasser.',
      ],
      correctIndex: 1,
      explanation: 'Trong tiếng Đức, chữ đầu câu (Ich) và TẤT CẢ các Danh từ (Kaffee, Wasser) bắt buộc phải viết hoa chữ cái đầu; động từ (trinke) và liên từ (und) viết thường.',
    },
  ],
};

export const DE_DONG_TU_V2: LessonDraft = {
  id: 'de-dong-tu-v2',
  stage: 's2',
  track: 'de',
  languages: ['de'],
  level: ['A1'],
  title: 'Luật bất di bất dịch Động từ vị trí số 2 (V2) & Chia ngôi',
  summary:
    'Làm chủ xương sống ngữ pháp tiếng Đức: chia đuôi động từ theo ngôi (-e, -st, -t, -en), khóa chặt Động từ đã chia ở vị trí số 2 (V2) khi đảo thời gian lên đầu câu, và phân biệt phủ định nicht vs kein.',
  minutes: 15,
  goals: [
    'Chia đúng đuôi động từ quy tắc ở thì hiện tại (ich -e, du -st, er/sie/es -t, wir/Sie/sie -en) và động từ cốt lõi sein (bin / bist / ist / sind).',
    'Áp dụng phản xạ Luật V2: đưa trạng từ thời gian lên đầu câu thì Chủ ngữ phải lùi ra SAU động từ (Heute lerne ich Deutsch — cấm nói *Heute ich lerne!).',
    'Chọn đúng kein/keine (phủ định danh từ không xác định) và nicht (phủ định động từ, tính từ, danh từ xác định).',
  ],
  blocks: [
    {
      kind: 'prose',
      heading: 'Luật V2 (Verb-Zweit): Động từ đã chia là "chiếc đinh ghim" cố định ở ô số 2!',
      body: 'Trong tiếng Anh và tiếng Việt, khi bạn đưa chữ "Hôm nay" lên đầu câu, khung Chủ ngữ + Động từ phía sau giữ nguyên: "Today I learn German" (1: Today · 2: I · 3: learn — động từ bị đẩy sang ô số 3!). Tiếng Đức CẤM tuyệt đối điều này: trong câu trần thuật chính, động từ đã chia BẮT BUỘC đóng đinh ở VỊ TRÍ SỐ 2 (V2). Nếu một thành phần khác nhảy lên ô số 1, Chủ ngữ lập tức phải lùi sang ô số 3 ngay sau lưng động từ!',
      bullets: [
        'Chuẩn thuận: [1. Ich] [2. lerne] [3. heute Deutsch]. (Tôi học tiếng Đức hôm nay.)',
        'Đưa Thời gian lên ô 1: [1. Heute] [2. lerne] [3. ich Deutsch]. (Động từ "lerne" đứng yên ở ô số 2, "ich" lùi ra sau!)',
        'Câu hỏi Có/Không: Đưa Động từ lên thẳng ô số 1 → [1. Lernst] [2. du] [3. Deutsch]? (Bạn học tiếng Đức phải không?)',
      ],
    },
    {
      kind: 'textFormula',
      heading: 'Bảng chia đuôi động từ hiện tại & Phủ định nicht vs kein',
      formula: 'ich lern-e · du lern-st · er/sie/es lern-t · wir/Sie lern-en  |  kein + Danh từ (kein Geld)  ≠  nicht + V/Adj (nicht teuer)',
      note: 'Động từ bất quy tắc số 1 "sein" (là/ở): ich bin · du bist · er/sie/es ist · wir sind · Sie sind.',
    },
    {
      kind: 'examples',
      heading: 'Câu mẫu thực chiến Luật V2 & Phủ định',
      items: [
        {
          targetLang: 'de',
          targetText: 'Ich wohne in Berlin, aber morgen fahre ich nach München.',
          targetReading: '/ɪç ˈvoːnə ɪn bɛʁˈliːn ˈaːbɐ ˈmɔʁɡn̩ ˈfaːʁə ɪç naːx ˈmʏnçn̩/',
          vi: 'Tôi sống ở Berlin, nhưng ngày mai tôi đi tới München.',
          note: 'Sau "aber" (nhưng), chữ "morgen" (ngày mai) chiếm ô số 1 của mệnh đề mới → động từ "fahre" đứng chốt ô số 2, đẩy "ich" sang ô số 3!',
        },
        {
          targetLang: 'de',
          targetText: 'Ich habe leider keine Zeit und kein Geld.',
          targetReading: '/ɪç ˈhaːbə ˈlaɪdɐ ˈkaɪnə tsaɪt ʊnt kaɪn ɡɛlt/',
          vi: 'Tiếc là tôi không có thời gian và không có tiền.',
          note: 'Phủ định danh từ không mạo từ/mạo từ ein dùng kein: die Zeit (giống cái) → keine Zeit; das Geld (giống trung) → kein Geld.',
        },
        {
          targetLang: 'de',
          targetText: 'Das Hotel ist nicht teuer.',
          targetReading: '/das hoˈtɛl ɪst nɪçt ˈtɔɪɐ/',
          vi: 'Khách sạn đó không đắt.',
          note: 'Phủ định tính từ "teuer" (đắt) dùng "nicht" đứng ngay trước tính từ.',
        },
      ],
    },
    {
      kind: 'trap',
      heading: 'Bẫy bê nguyên trật tự tiếng Anh sang tiếng Đức: *Heute ich arbeite!',
      source: 'Am Montag arbeite ich zu Hause.',
      sourceLang: 'de',
      reading: '/am ˈmoːntaːk ˈaʁbaɪtə ɪç tsuː ˈhaʊzə/',
      literal: '*Am Montag ich arbeite zu Hause. (Bê nguyên "On Monday I work at home" của tiếng Anh!)',
      meaning: 'Vào thứ Hai, tôi làm việc ở nhà. ([Ô 1: Am Montag] → [Ô 2 bắt buộc là Động từ: arbeite] → [Ô 3: ich])',
      why: 'Lưu ý: cả cụm giới từ "Am Montag" (Vào thứ Hai) tính là MỘT khối ý nghĩa ở vị trí số 1. Ngay sau khối số 1 đó phải là động từ đã chia (arbeite), rồi mới đến chủ ngữ (ich)!',
    },
    {
      kind: 'dictation',
      heading: 'Nghe và gõ lại câu chuẩn Luật V2',
      items: [
        {
          id: 'dic-de2-1',
          lang: 'de',
          target: 'Heute lerne ich Deutsch.',
          reading: '/ˈhɔɪtə ˈlɛʁnə ɪç dɔɪtʃ/',
          vi: 'Hôm nay tôi học tiếng Đức.',
          hint: 'Ô 1: Heute + Ô 2 (động từ): lerne + Ô 3: ich + Deutsch (viết hoa D!).',
        },
        {
          id: 'dic-de2-2',
          lang: 'de',
          target: 'Ich habe keine Zeit.',
          reading: '/ɪç ˈhaːbə ˈkaɪnə tsaɪt/',
          vi: 'Tôi không có thời gian.',
          hint: 'die Zeit là danh từ giống cái nên dùng keine + Zeit (viết hoa Z).',
        },
      ],
    },
  ],
  takeaway:
    'Trong câu chính tiếng Đức, Động từ đã chia luôn khóa cứng ở Vị trí số 2 (V2): hễ đưa Thời gian/Nơi chốn lên đầu câu thì đảo ngay Chủ ngữ ra sau động từ (Heute lerne ich...). Phủ định danh từ dùng kein/keine, phủ định tính từ/động từ dùng nicht.',
  quiz: [
    {
      id: 'de2-q1',
      lang: 'de',
      prompt: 'Khi đảo trạng từ 「Morgen」(Ngày mai) lên đầu câu "Tôi đi làm ngày mai", câu tiếng Đức nào ĐÚNG Luật V2?',
      options: [
        'Morgen ich gehe zur Arbeit.',
        'Morgen gehe ich zur Arbeit.',
        'Morgen zur Arbeit ich gehe.',
      ],
      correctIndex: 1,
      explanation: 'Theo Luật V2, khi "Morgen" chiếm vị trí số 1, động từ đã chia "gehe" bắt buộc giữ vị trí số 2 và chủ ngữ "ich" lùi sang vị trí số 3.',
    },
    {
      id: 'de2-q2',
      lang: 'de',
      prompt: 'Chọn đuôi chia động từ đúng cho ngôi 「du」(bạn thân mật): "Bạn nói tiếng Đức rất tốt."',
      sentence: 'Du ______ sehr gut Deutsch.',
      options: ['spreche', 'sprichst', 'sprechen'],
      correctIndex: 1,
      explanation: 'Ngôi "du" luôn mang đuôi "-st" (sprechen đổi nguyên âm gốc e→i ở ngôi du/er: du sprichst).',
    },
    {
      id: 'de2-q3',
      lang: 'de',
      prompt: 'Điền từ phủ định đúng vào hai câu: (1) "Ich trinke ___ Kaffee." (Tôi không uống cà phê) và (2) "Ich arbeite heute ___." (Hôm nay tôi không làm việc).',
      options: [
        '(1) nicht — (2) kein',
        '(1) keinen — (2) nicht',
        '(1) nicht — (2) nicht',
      ],
      correctIndex: 1,
      explanation: 'Kaffee là danh từ không mạo từ (tân ngữ giống đực der → keinen) nên phủ định bằng "keinen"; còn phủ định hành động "arbeite" ở câu (2) phải dùng "nicht".',
    },
  ],
};

export const DE_GIAO_TIEP_TU_GHEP: LessonDraft = {
  id: 'de-giao-tiep-tu-ghep',
  stage: 's3',
  track: 'de',
  languages: ['de'],
  level: ['A1'],
  title: 'Giao tiếp lịch sự Sie vs du, Mổ từ ghép dài & Bẫy bekommen',
  summary:
    'Phân biệt xưng hô lịch sự Sie (viết hoa) với thân mật du, giải mã từ ghép dài ngoằng của tiếng Đức trong 3 giây từ phải sang trái, và tránh các từ "bạn giả" với tiếng Anh (bekommen · Gift · Chef).',
  minutes: 15,
  goals: [
    'Giao tiếp đúng mực với người lạ, công sở, cửa hàng bằng đại từ kính trọng Sie (+ động từ đuôi -en).',
    'Chặt từ ghép dài tiếng Đức bằng quy tắc "Chữ CUỐI CÙNG bên phải quyết định cả nghĩa gốc lẫn giống der/die/das".',
    'Không dịch nhầm bộ ba từ đồng dạng Anh – Đức: bekommen (= nhận được ≠ become), das Gift (= chất độc ≠ món quà), wo (= ở đâu ≠ who).',
  ],
  blocks: [
    {
      kind: 'prose',
      heading: 'Văn hóa Sie vs du & Bí kíp "chặt đuôi" từ ghép dài 20 chữ cái!',
      body: 'Người Đức rất coi trọng ranh giới lịch sự nơi công cộng và công sở: với người lớn chưa quen, nhân viên ngân hàng hay đối tác, hãy luôn gọi họ là "Sie" (luôn viết hoa chữ S, động từ chia nguyên mẫu -en: Wie heißen Sie?). Ngoài ra, đừng hoảng khi thấy những từ tiếng Đức dài cả gang tay — chúng chỉ là các danh từ ngắn dán keo lại với nhau mà thôi!',
      bullets: [
        'Quy tắc mổ từ ghép từ PHẢI sang TRÁI: Từ đứng CUỐI CÙNG bên phải mới là danh từ gốc và quyết định giống der/die/das của cả từ dài đó!',
        'Ví dụ 1: kühl (mát) + der Schrank (cái tủ, giống đực) = der Kühlschrank (cái tủ lạnh — chắc chắn mang giống đực der!).',
        'Ví dụ 2: die Sprache (ngôn ngữ) + der Kurs (khóa học, giống đực) = der Sprachkurs (khóa học ngôn ngữ — mang giống đực der theo chữ Kurs!).',
      ],
    },
    {
      kind: 'vocab',
      heading: 'Từ giao tiếp sống còn & Từ ghép đời thường thông dụng',
      items: [
        { term: 'Wie geht es Ihnen?', lang: 'de', reading: '/viː ɡeːt ɛs ˈiːnən/', vi: 'Ngài/Anh/Chị có khỏe không? (lịch sự với Sie)', example: 'Với bạn bè thân (du) hỏi gọn: Wie geht es dir? / Wie geht’s?' },
        { term: 'Ich hätte gern …', lang: 'de', reading: '/ɪç ˈhɛtə ɡɛʁn/', vi: 'Cho tôi xin / Tôi muốn gọi … (cực lịch sự ở quán)', example: 'Lịch sự hơn hẳn "Ich will..." (tương đương "I would like...")' },
        { term: 'der Kühlschrank', lang: 'de', reading: '/deːɐ̯ ˈkyːlʃʁaŋk/', vi: 'tủ lạnh (tủ + làm mát)', example: 'kühl (mát) + der Schrank (tủ) → lấy giống der của Schrank' },
        { term: 'die Bushaltestelle', lang: 'de', reading: '/diː ˈbʊshaltəˌʃtɛlə/', vi: 'trạm dừng xe buýt', example: 'Bus (xe buýt) + halten (dừng) + die Stelle (vị trí/chỗ) → lấy giống die của Stelle!' },
        { term: 'bekommen', lang: 'de', reading: '/bəˈkɔmən/', vi: 'nhận được (to receive / to get)', example: 'Bẫy lớn: KHÔNG phải "trở thành" (become trong tiếng Đức là werden)!' },
      ],
    },
    {
      kind: 'examples',
      heading: 'Câu mẫu giao tiếp lịch sự & đặt món ở Đức',
      items: [
        {
          targetLang: 'de',
          targetText: 'Entschuldigung, sprechen Sie Englisch? Ich verstehe nur ein bisschen Deutsch.',
          targetReading: '/ɛntˈʃʊldɪɡʊŋ ˈʃpʁɛçn̩ ziː ˈɛŋlɪʃ | ɪç fɛɐ̯ˈʃteːə nuːɐ̯ aɪn ˈbɪsçən dɔɪtʃ/',
          vi: 'Xin lỗi, anh/chị có nói tiếng Anh không ạ? Tôi chỉ hiểu một chút tiếng Đức thôi.',
          note: 'sprechen Sie...? = câu hỏi lịch sự (đảo động từ lên ô số 1 trước Sie); ein bisschen = một chút.',
        },
        {
          targetLang: 'de',
          targetText: 'Ich hätte gern einen Kaffee, bitte. Was bekommen Sie?',
          targetReading: '/ɪç ˈhɛtə ɡɛʁn ˈaɪnən ˈkafe ˈbɪtə | vas bəˈkɔmən ziː/',
          vi: 'Cho tôi gọi một ly cà phê nhé. Còn anh/chị dùng (nhận) món gì ạ?',
          note: 'Ở quán ăn Đức, câu nhân viên hỏi "Was bekommen Sie?" nghĩa là "Anh/chị gọi món gì để tôi mang ra?" (không phải "Anh/chị trở thành cái gì?"!).',
        },
      ],
    },
    {
      kind: 'trap',
      heading: 'Bộ tứ "Bạn giả" (Falsche Freunde) nguy hiểm nhất giữa Tiếng Anh và Tiếng Đức!',
      source: 'bekommen (nhận được) · das Gift (chất độc!) · wo (ở đâu) · wer (ai)',
      sourceLang: 'de',
      reading: '/bəˈkɔmən/ · /ɡɪft/ · /voː/ · /veːɐ̯/',
      literal: 'Đoán theo tiếng Anh: bekommen = *trở thành (become); Gift = *món quà (gift); wo = *ai; wer = *ở đâu!',
      meaning: 'bekommen = nhận được (get/receive) · das Gift = thuốc độc (quà tặng phải là das Geschenk!) · wo = ở đâu (where) · wer = ai (who)!',
      why: 'Tiếng Anh và tiếng Đức cùng họ Giéc-manh nên rất nhiều từ viết giống hệt nhau nhưng rẽ nhánh nghĩa ngược hẳn. Đặc biệt nhớ: tặng quà sinh nhật ở Đức phải viết "Geschenk", tuyệt đối đừng ghi "Gift" kẻo người nhận hoảng hồn!',
    },
    {
      kind: 'dictation',
      heading: 'Nghe và gõ lại câu giao tiếp tiếng Đức',
      items: [
        {
          id: 'dic-de3-1',
          lang: 'de',
          target: 'Sprechen Sie Englisch?',
          reading: '/ˈʃpʁɛçn̩ ziː ˈɛŋlɪʃ/',
          vi: 'Anh/chị có nói tiếng Anh không ạ?',
          hint: 'Sprechen + Sie (viết hoa S!) + Englisch (viết hoa E!).',
        },
        {
          id: 'dic-de3-2',
          lang: 'de',
          target: 'Vielen Dank',
          reading: '/ˈfiːlən daŋk/',
          vi: 'Cảm ơn rất nhiều!',
          hint: 'Vielen (V đầu đọc /f/) + Dank (viết hoa D).',
        },
      ],
    },
  ],
  takeaway:
    'Xưng hô lịch sự luôn dùng Sie viết hoa. Gặp từ ghép dài, nhìn chữ CUỐI CÙNG bên phải để biết nghĩa chính và giống der/die/das. Cảnh giác cao độ: bekommen = nhận được, das Gift = chất độc (quà là das Geschenk), wo = ở đâu!',
  quiz: [
    {
      id: 'de3-q1',
      lang: 'de',
      prompt: 'Cho biết: 「das Kind」(đứa trẻ, giống trung), 「der Garten」(khu vườn, giống đực), 「die Tür」(cánh cửa, giống cái). Vậy từ ghép dài 「die Kindergartentür」(cánh cửa trường mẫu giáo) mang giống gì và vì sao?',
      options: [
        'Giống trung (das) vì từ đầu tiên là das Kind',
        'Giống đực (der) vì ở giữa có der Garten',
        'Giống cái (die) vì thành phần đứng CUỐI CÙNG bên phải là die Tür',
      ],
      correctIndex: 2,
      explanation: 'Trong từ ghép tiếng Đức, danh từ đứng cuối cùng bên phải (die Tür = cánh cửa) luôn quyết định cả loại vật chính lẫn mạo từ giống của toàn bộ từ ghép.',
    },
    {
      id: 'de3-q2',
      lang: 'de',
      prompt: 'Câu tiếng Đức 「Ich bekomme morgen ein Paket.」 có nghĩa đúng là gì?',
      options: [
        'Ngày mai tôi sẽ nhận được một kiện hàng.',
        'Ngày mai tôi sẽ trở thành một kiện hàng.',
        'Ngày mai tôi sẽ gửi đi một món quà.',
      ],
      correctIndex: 0,
      explanation: 'Động từ "bekommen" trong tiếng Đức có nghĩa là "nhận được" (to receive / to get), là từ đồng dạng giả hiệu với "become" của tiếng Anh.',
    },
    {
      id: 'de3-q3',
      lang: 'de',
      prompt: 'Khi gọi món lịch sự ở quán cà phê Đức (tương đương "I would like a coffee, please"), cách nói nào chuẩn và nhã nhặn nhất?',
      options: [
        'Ich will Kaffee!',
        'Ich hätte gern einen Kaffee, bitte.',
        'Du gibst mir ein Gift, bitte.',
      ],
      correctIndex: 1,
      explanation: '"Ich hätte gern ..., bitte" là mẫu gọi món lịch sự chuẩn mực ("Tôi mong được dùng..."). "Ich will" nghe đòi hỏi gắt như trẻ con, còn "Gift" là chất độc!',
    },
  ],
};

/* ============================================================================
 * TIẾNG PHÁP (FR · Français · A1 -> B1)
 * ========================================================================== */

export const FR_AM_MUI_NOI_AM: LessonDraft = {
  id: 'fr-am-mui-noi-am',
  stage: 's1',
  track: 'fr',
  languages: ['fr'],
  level: ['A1'],
  title: 'Nguyên âm mũi (an, on, in), Âm câm cuối & Nghệ thuật nối âm Liaison',
  summary:
    'Bí mật tạo nên chất giọng Pháp quyến rũ: 3 nguyên âm mũi vang nhẹ mà không khép chữ n/m, mẹo CaReFuL để biết phụ âm cuối nào câm, và kỹ thuật nối âm Liaison liền mạch.',
  minutes: 14,
  goals: [
    'Phát âm chuẩn 3 nhóm nguyên âm mũi đặc trưng (an/en /ɑ̃/, on /ɔ̃/, in/ain /ɛ̃/) và tổ hợp oi (/wa/), ou (/u/), ch (/ʃ/).',
    'Thuộc mẹo "CaReFuL" (C, R, F, L): hầu hết các phụ âm cuối khác (-s, -t, -d, -p, -x, -z) ở cuối từ tiếng Pháp đều CÂM!',
    'Nối âm mượt mà (Liaison) khi phụ âm câm cuối từ gặp nguyên âm đầu từ kế tiếp (les amis → /le.za.mi/, vous avez → /vu.za.ve/).',
  ],
  blocks: [
    {
      kind: 'prose',
      heading: 'Vì sao nhìn chữ tiếng Pháp dài nhưng đọc lên lại cực gọn và êm?',
      body: 'Người mới nhìn từ "beaucoup" (nhiều) có tới 8 chữ cái nhưng người Pháp đọc vỏn vẹn 2 âm tiết gọn ghẽ: /bo.ku/ ("bô-cu")! Đó là vì tiếng Pháp gộp các nhóm nguyên âm thành 1 âm đơn và bỏ câm phần lớn phụ âm đứng cuối từ:',
      bullets: [
        'Ba nguyên âm mũi (luồng hơi vang lên khoang mũi, đầu lưỡi nằm yên, KHÔNG đóng miệng chạm chữ n/m ở cuối!): an / en đọc /ɑ̃/ mở rộng (français, enfant); on đọc /ɔ̃/ tròn môi (bonjour, non); in / ain / ein đọc /ɛ̃/ dẹt miệng (vin = rượu vang, pain = bánh mì).',
        'Bốn tổ hợp nguyên âm nhìn là đọc trúng ngay: ou = /u/ ("u" như bonjour); eau / au = /o/ ("ô" như beau, beaucoup); oi = /wa/ ("oa" như moi = tôi, bonsoir = chào buổi tối); ch = /ʃ/ nhẹ ("s" cong môi như chocolat, không bật mạnh như "ch" tiếng Anh).',
        'Mẹo "CaReFuL" cho phụ âm cuối từ: Chỉ 4 chữ C · R · F · L đứng cuối từ là thường ĐƯỢC ĐỌC LÊN (avec, bonjour, chef, hôtel — trừ động từ nguyên mẫu đuôi -er đọc là /e/ như parler /paʁ.le/). Còn lại -s, -t, -d, -p, -x, -z, -h đều CÂM hoàn toàn (Paris /pa.ʁi/, salut /sa.ly/, grand /ɡʁɑ̃/)!',
      ],
    },
    {
      kind: 'rules',
      heading: 'Nghệ thuật Nối âm (La Liaison): Khi phụ âm câm "sống dậy"!',
      items: [
        'Khi từ đứng trước kết thúc bằng phụ âm câm (-s, -x, -z, -t, -n) mà từ gắn bó ngay sau nó BẮT ĐẦU BẰNG NGUYÊN ÂM (a, e, i, o, u) hoặc chữ h câm, phụ âm cuối ấy sống dậy nối thẳng sang từ sau!',
        'Chữ -s và -x khi nối âm đều hóa thành âm rung /z/: les amis (những người bạn) → /le.za.mi/; vous avez (bạn có) → /vu.za.ve/; deux ans (hai năm) → /dø.zɑ̃/.',
        'Chữ -t nối nguyên âm /t/: c’est un livre (đó là một cuốn sách) → /sɛ.tœ̃ livʁ/; chữ -d khi nối hóa thành /t/: un grand ami → /œ̃ ɡʁɑ̃.ta.mi/.',
        'Lưu ý vàng: Sau từ "et" (và — đọc là /e/), CẤM TUYỆT ĐỐI không bao giờ được nối chữ t sang từ sau!',
      ],
    },
    {
      kind: 'vocab',
      heading: 'Năm từ khóa luyện âm mũi, âm câm & tổ hợp vần Pháp',
      items: [
        { term: 'Bonjour', lang: 'fr', reading: '/bɔ̃.ʒuʁ/', vi: 'xin chào (ban ngày)', example: 'on = âm mũi /ɔ̃/, ou = /u/, r nằm trong CaReFuL nên đọc rung nhẹ cổ họng' },
        { term: 'Bonsoir', lang: 'fr', reading: '/bɔ̃.swaʁ/', vi: 'chào buổi chiều tối', example: 'oi = /wa/ ("bông-xoa-r")' },
        { term: 'Merci beaucoup', lang: 'fr', reading: '/mɛʁ.si bo.ku/', vi: 'cảm ơn rất nhiều', example: 'eau = /o/, ou = /u/, chữ -p cuối câm hoàn toàn!' },
        { term: 'Enchanté(e)', lang: 'fr', reading: '/ɑ̃.ʃɑ̃.te/', vi: 'rất hân hạnh được gặp bạn', example: 'en và an đều đọc âm mũi /ɑ̃/, ch đọc êm /ʃ/, -é đọc /e/' },
        { term: 'les amis', lang: 'fr', reading: '/le.za.mi/', vi: 'những người bạn', example: 's đầu nối sang a thành /z/, còn s cuối cùng của amis đứng cuối cụm nên câm!' },
      ],
    },
    {
      kind: 'examples',
      heading: 'Câu mẫu luyện nhạc điệu & nối âm tiếng Pháp',
      items: [
        {
          targetLang: 'fr',
          targetText: 'Bonjour ! Je parle un peu français.',
          targetReading: '/bɔ̃.ʒuʁ | ʒə paʁl œ̃ pø fʁɑ̃.sɛ/',
          vi: 'Xin chào! Tôi nói được một chút tiếng Pháp.',
          note: 'un peu (/œ̃ pø/ = một chút); français có ç (c móc dưới luôn đọc là /s/) và chữ -s cuối câm.',
        },
        {
          targetLang: 'fr',
          targetText: 'Vous habitez à Paris ? — Oui, depuis deux ans.',
          targetReading: '/vu.za.bi.te a pa.ʁi | wi də.pɥi dø.zɑ̃/',
          vi: 'Anh/chị sống ở Paris phải không? — Vâng, từ hai năm nay rồi.',
          note: 'Hai điểm nối âm /z/ cực mướt: Vous_habitez (/vu.za.bi.te/ vì h trong habitez câm) và deux_ans (/dø.zɑ̃/).',
        },
      ],
    },
    {
      kind: 'trap',
      heading: 'Bẫy bật âm cuối theo thói quen tiếng Anh: Đọc "Paris" thành *"Pa-rít" sẽ biến từ khác!',
      source: 'Il habite à Paris.  ·  Ils parlent français.',
      sourceLang: 'fr',
      reading: '/il a.bit a pa.ʁi/  ·  /il paʁl fʁɑ̃.sɛ/',
      literal: 'Đọc bật hết đuôi như tiếng Anh: *"In ha-bít à Pa-rít · In-s pác-lần fran-xây-s"',
      meaning: 'Anh ấy sống ở Paris (/pa.ʁi/). · Họ nói tiếng Pháp (đuôi động từ số nhiều "-ent" trong parlent CÂM HOÀN TOÀN, đọc y hệt parle /paʁl/!).',
      why: 'Khác hẳn tiếng Anh (bỏ âm cuối là sai), tiếng Pháp lại lấy việc GIẤU ÂM CUỐI làm chuẩn! Đặc biệt đuôi chia ngôi số nhiều "-ent" của động từ (ils parlent, elles mangent) luôn câm 100% — đừng bao giờ đọc thành "-ăng"!',
    },
    {
      kind: 'dictation',
      heading: 'Nghe và gõ lại chính tả tiếng Pháp',
      items: [
        {
          id: 'dic-fr1-1',
          lang: 'fr',
          target: 'Merci beaucoup',
          reading: '/mɛʁ.si bo.ku/',
          vi: 'Cảm ơn rất nhiều',
          hint: 'Merci + beaucoup (b-e-a-u-c-o-u-p, nhớ chữ p câm ở cuối!).',
        },
        {
          id: 'dic-fr1-2',
          lang: 'fr',
          target: 'les amis',
          reading: '/le.za.mi/',
          vi: 'Những người bạn',
          hint: 'les + amis (cả hai từ đều có chữ s số nhiều ở cuối dù chỉ nối chữ s đầu).',
        },
      ],
    },
  ],
  takeaway:
    'Nhớ tổ hợp vàng: ou=/u/, oi=/wa/, eau=/o/, an/on/in là âm mũi. Phụ âm cuối ngoài CaReFuL (C, R, F, L) đa số đều câm (kể cả đuôi động từ -ent), nhưng sẽ nối âm sống dậy khi từ ngay sau bắt đầu bằng nguyên âm!',
  quiz: [
    {
      id: 'fr1-q1',
      lang: 'fr',
      prompt: 'Từ 「beaucoup」(rất nhiều) và địa danh 「Paris」 trong tiếng Pháp được phát âm chuẩn là gì?',
      options: [
        '/bɛ.aʊ.kʊp/ và /pa.ʁɪs/ (bật rõ chữ p và chữ s cuối)',
        '/bo.ku/ và /pa.ʁi/ (eau đọc /o/, ou đọc /u/, chữ -p và -s cuối từ đều câm)',
        '/be.o.ku/ và /pa.ʁi.zə/',
      ],
      correctIndex: 1,
      explanation: 'Theo quy tắc phát âm tiếng Pháp, eau = /o/, ou = /u/, còn phụ âm -p và -s ở cuối từ không nằm trong nhóm CaReFuL nên câm hoàn toàn.',
    },
    {
      id: 'fr1-q2',
      lang: 'fr',
      prompt: 'Khi đọc cụm 「vous avez」(bạn có) hoặc 「les amis」(những người bạn), chữ "-s" cuối từ đầu phát âm thế nào?',
      options: [
        'Vẫn giữ câm hoàn toàn, ngắt hơi giữa hai từ',
        'Nối âm (Liaison) sang nguyên âm đầu từ sau và biến thành âm rung /z/ (/vu.za.ve/, /le.za.mi/)',
        'Đọc xát mạnh thành âm /ʃ/',
      ],
      correctIndex: 1,
      explanation: 'Khi từ sau bắt đầu bằng nguyên âm, chữ -s (hoặc -x) câm ở cuối từ trước thực hiện nối âm Liaison và phát âm thành /z/.',
    },
    {
      id: 'fr1-q3',
      lang: 'fr',
      prompt: 'Trong câu 「Ils parlent français」(Họ nói tiếng Pháp), động từ 「parlent」 phát âm thế nào so với 「il parle」(anh ấy nói)?',
      options: [
        'Đọc thêm vần "-ăng" ở cuối thành /paʁ.lɑ̃/',
        'Đọc bật chữ t cuối thành /paʁ.lət/',
        'Phát âm giống hệt /paʁl/ vì đuôi động từ số nhiều "-ent" luôn câm hoàn toàn',
      ],
      correctIndex: 2,
      explanation: 'Đuôi "-ent" khi dùng để chia ngôi thứ 3 số nhiều (ils/elles) của động từ tiếng Pháp luôn câm 100%, nên parle và parlent phát âm y hệt nhau (/paʁl/).',
    },
  ],
};

export const FR_GIONG_DANH_TU_CHIA_DONG_TU: LessonDraft = {
  id: 'fr-giong-danh-tu-chia-dong-tu',
  stage: 's2',
  track: 'fr',
  languages: ['fr'],
  level: ['A1'],
  title: 'Giống đực/cái (le / la), Động từ être / avoir & Khung kẹp ne ... pas',
  summary:
    'Nắm 2 giống danh từ (le/un vs la/une), vị trí tính từ đứng SAU danh từ, hai động từ trụ cột être (là/ở) vs avoir (có — dùng cả để nói tuổi, đói, khát!) và phủ định kẹp bánh mì ne ... pas.',
  minutes: 15,
  goals: [
    'Phân biệt mạo từ giống đực (le / un), giống cái (la / une), lược âm l’ trước nguyên âm và số nhiều (les / des).',
    'Chia trôi chảy hai động từ xương sống être (je suis, tu es, il est, vous êtes) và avoir (j’ai, tu as, il a, vous avez), tránh bẫy nói tuổi bằng être!',
    'Đặt khung phủ định kẹp đôi ne ... pas (hoặc n’ ... pas) ôm gọn quanh động từ đã chia.',
  ],
  blocks: [
    {
      kind: 'prose',
      heading: 'Hai giống Danh từ & Tính từ đứng SAU Danh từ (giống tiếng Việt hơn tiếng Anh!)',
      body: 'Tiếng Pháp nhẹ hơn tiếng Đức 1 gánh nặng vì chỉ có 2 giống: Giống đực (Masculin: le café, un livre) và Giống cái (Féminin: la maison, une table). Nếu danh từ bắt đầu bằng nguyên âm hoặc h câm thì cả le lẫn la đều rút gọn thành l’ cho êm miệng (l’école = trường học, l’hôtel = khách sạn).',
      bullets: [
        'Vị trí tính từ cực thân thuộc với người Việt: Đa số tính từ tiếng Pháp (màu sắc, quốc tịch, hình dáng) đứng SAU danh từ giống hệt tiếng Việt! Ví dụ: un livre intéressant (một cuốn sách thú vị), une voiture rouge (một chiếc xe màu đỏ). (Chỉ một nhóm nhỏ tính từ ngắn chỉ Đẹp/Kích thước/Tuổi như grand, petit, bon, beau mới đứng trước danh từ).',
        'Tính từ hợp giống với danh từ: bổ nghĩa cho danh từ giống cái thường thêm -e ở cuối (un étudiant vietnamien → une étudiante vietnamienne).',
      ],
    },
    {
      kind: 'textFormula',
      heading: 'Hai động từ vua (être · avoir) & Khung phủ định kẹp bánh mì ne ... pas',
      formula: 'être: je suis · tu es · il/elle est · vous êtes  |  avoir: j’ai · tu as · il/elle a · vous avez  |  S + ne (n’) + [Động từ] + pas',
      note: 'Tưởng tượng động từ đã chia là nhân thịt, còn "ne" và "pas" là hai lát bánh mì kẹp hai bên: Je comprends → Je NE comprends PAS! Nếu động từ bắt đầu bằng nguyên âm thì ne rút thành n’: Je N’ai PAS.',
    },
    {
      kind: 'examples',
      heading: 'Câu mẫu ráp khung câu khẳng định & phủ định tiếng Pháp',
      items: [
        {
          targetLang: 'fr',
          targetText: 'Je suis étudiant et j’ai vingt-deux ans.',
          targetReading: '/ʒə sɥi.ze.ty.djɑ̃ e ʒe vɛ̃t.dø.zɑ̃/',
          vi: 'Tôi là sinh viên và tôi 22 tuổi.',
          note: 'Giới thiệu nghề nghiệp/tư cách sau être không cần mạo từ un/une (Je suis étudiant); nói tuổi BẮT BUỘC dùng avoir (j’ai ... ans = tôi có ... năm tuổi)!',
        },
        {
          targetLang: 'fr',
          targetText: 'Je ne parle pas allemand, mais je comprends l’anglais.',
          targetReading: '/ʒə nə paʁl pa al.mɑ̃ mɛ ʒə kɔ̃.pʁɑ̃ lɑ̃.ɡlɛ/',
          vi: 'Tôi không nói được tiếng Đức, nhưng tôi hiểu tiếng Anh.',
          note: 'ne ... pas kẹp gọn quanh động từ parle; l’anglais dùng l’ vì bắt đầu bằng nguyên âm a.',
        },
        {
          targetLang: 'fr',
          targetText: 'Nous n’avons pas le temps aujourd’hui.',
          targetReading: '/nu na.vɔ̃ pa lə tɑ̃ o.ʒuʁ.dɥi/',
          vi: 'Hôm nay chúng tôi không có thời gian.',
          note: 'avons (chúng tôi có) bắt đầu bằng nguyên âm a nên ne rút thành n’avons pas.',
        },
      ],
    },
    {
      kind: 'trap',
      heading: 'Bẫy bê nguyên "I am 20 / I am hungry / I am cold" sang tiếng Pháp!',
      source: 'J’ai vingt ans.  ·  J’ai faim.  ·  J’ai froid.',
      sourceLang: 'fr',
      reading: '/ʒe vɛ̃.tɑ̃/ · /ʒe fɛ̃/ · /ʒe fʁwa/',
      literal: '*Je suis vingt ans / *Je suis faim (Bê nguyên "I am..." từ tiếng Anh sang là sai nặng!)',
      meaning: 'Tôi 20 tuổi. · Tôi đói bụng. · Tôi thấy lạnh. (Tất cả đều dùng động từ AVOIR = "tôi có"!)',
      why: 'Trong tiếng Pháp, tuổi tác và các cảm giác sinh lý trên cơ thể (faim = sự đói, soif = sự khát, froid = cái lạnh, chaud = cái nóng, peur = nỗi sợ) là các DANH TỪ bạn "đang mang trong người", nên bắt buộc phải dùng động từ sở hữu AVOIR (J’ai...), tuyệt đối không dùng être (Je suis)!',
    },
    {
      kind: 'dictation',
      heading: 'Nghe và gõ lại câu khung tiếng Pháp',
      items: [
        {
          id: 'dic-fr2-1',
          lang: 'fr',
          target: 'Je ne comprends pas.',
          reading: '/ʒə nə kɔ̃.pʁɑ̃ pa/',
          vi: 'Tôi không hiểu.',
          hint: 'Je + ne + comprends (có đuôi -ds câm!) + pas.',
        },
        {
          id: 'dic-fr2-2',
          lang: 'fr',
          target: "J'ai faim.",
          reading: '/ʒe fɛ̃/',
          vi: 'Tôi đói bụng.',
          hint: "Dùng động từ avoir: J'ai + faim (f-a-i-m).",
        },
      ],
    },
  ],
  takeaway:
    'Học danh từ Pháp kèm le/un (đực) hoặc la/une (cái). Phủ định kẹp bánh mì ne (n’) + Động từ + pas. Khắc cốt ghi tâm: nói tuổi tác, đói, khát, nóng, lạnh luôn dùng AVOIR (J’ai vingt ans, J’ai faim), không dùng être!',
  quiz: [
    {
      id: 'fr2-q1',
      lang: 'fr',
      prompt: 'Muốn nói "Tôi 25 tuổi" trong tiếng Pháp, câu nào ĐÚNG ngữ pháp?',
      options: [
        'Je suis vingt-cinq ans.',
        'J’ai vingt-cinq ans.',
        'Je fais vingt-cinq ans.',
      ],
      correctIndex: 1,
      explanation: 'Tiếng Pháp diễn đạt tuổi tác bằng động từ sở hữu avoir ("tôi có 25 năm"): J’ai vingt-cinq ans (tuyệt đối không dùng Je suis như tiếng Anh).',
    },
    {
      id: 'fr2-q2',
      lang: 'fr',
      prompt: 'Chuyển câu 「Il habite à Lyon」(Anh ấy sống ở Lyon — chữ h trong habite là h câm) sang phủ định đúng là câu nào?',
      options: [
        'Il ne pas habite à Lyon.',
        'Il n’habite pas à Lyon.',
        'Il habite ne pas à Lyon.',
      ],
      correctIndex: 1,
      explanation: 'Khung ne ... pas kẹp quanh động từ đã chia habite; vì habite mở đầu bằng h câm nên "ne" lược âm thành "n’habite pas".',
    },
    {
      id: 'fr2-q3',
      lang: 'fr',
      prompt: 'Cụm từ nào đặt đúng vị trí tính từ chỉ màu sắc để nói "một chiếc áo sơ mi trắng" (la chemise = áo sơ mi, giống cái)?',
      options: [
        'une chemise blanche',
        'une blanche chemise',
        'un chemise blanc',
      ],
      correctIndex: 0,
      explanation: 'Tính từ màu sắc trong tiếng Pháp đứng SAU danh từ và hợp giống cái với une chemise (blanc → blanche): une chemise blanche.',
    },
  ],
};

export const FR_GIAO_TIEP_BAY_NGHIA: LessonDraft = {
  id: 'fr-giao-tiep-bay-nghia',
  stage: 's3',
  track: 'fr',
  languages: ['fr'],
  level: ['A1'],
  title: 'Giao tiếp đời sống Pháp & Bẫy từ đồng dạng khác nghĩa (Faux amis)',
  summary:
    'Nắm quy tắc vàng luôn chào "Bonjour" trước mọi câu hỏi ở Pháp, gọi món lịch sự bằng "Je voudrais...", phân biệt vous vs tu và gỡ sạch các "Faux amis" cực dễ dịch lộn từ tiếng Anh (actuellement · librairie · attendre).',
  minutes: 15,
  goals: [
    'Giao tiếp đúng phép lịch sự Pháp: mở đầu bằng "Bonjour, Monsieur/Madame", gọi món với "Je voudrais ... s’il vous plaît" và xưng hô "vous" với người lạ.',
    'Không bao giờ mắc bẫy "Faux amis" (Bạn giả Anh – Pháp): actuellement (= hiện tại ≠ actually), librairie (= hiệu bán sách ≠ library), attendre (= chờ đợi ≠ attend).',
    'Nghe hiểu và phản xạ nhanh các câu hỏi đường, tính tiền ở quán cà phê Pháp.',
  ],
  blocks: [
    {
      kind: 'prose',
      heading: 'Luật bất thành văn ở Pháp: Không có "Bonjour" ở đầu câu là bất lịch sự!',
      body: 'Ở nhiều nước, bạn có thể bước vào cửa hàng hỏi thẳng "Cái này bao nhiêu tiền?". Nhưng ở Pháp, bước vào bất kỳ tiệm bánh, hiệu thuốc hay quầy lễ tân nào mà quên mở lời bằng "Bonjour !" (hoặc "Bonsoir !" sau 6 giờ chiều) trước khi hỏi chuyện thì người bán sẽ thấy bị xúc phạm. Phép lịch sự Pháp nằm gọn trong 3 chìa khóa:',
      bullets: [
        'Công thức mở lời vàng: "Bonjour, excusez-moi..." (Xin chào, xin lỗi cho tôi hỏi...) rồi mới nêu yêu cầu.',
        'Luôn xưng hô "vous" (ngài / anh / chị) với người chưa thân, nhân viên, đồng nghiệp mới; chỉ dùng "tu" với bạn thân, người nhà hoặc trẻ nhỏ.',
        'Khi gọi đồ ăn thức uống, tránh nói thẳng "Je veux..." (Tôi muốn — nghe ra lệnh!), hãy dùng "Je voudrais..." (Tôi mong muốn dùng... = I would like...) kèm "s’il vous plaît" (làm ơn).',
      ],
    },
    {
      kind: 'vocab',
      heading: 'Sáu biểu đạt thực chiến & cặp "Faux amis" (Bạn giả Anh – Pháp) kinh điển',
      items: [
        { term: 'Je voudrais …, s’il vous plaît.', lang: 'fr', reading: '/ʒə vu.dʁɛ … sil vu plɛ/', vi: 'Cho tôi gọi …, làm ơn.', example: 'Je voudrais un croissant et un café, s’il vous plaît.' },
        { term: 'L’addition, s’il vous plaît.', lang: 'fr', reading: '/la.di.sjɔ̃ sil vu plɛ/', vi: 'Làm ơn cho tôi xin hóa đơn thanh toán.', example: 'Câu chốt ở mọi nhà hàng, quán cà phê Pháp' },
        { term: 'actuellement', lang: 'fr', reading: '/ak.tɥɛl.mɑ̃/', vi: 'hiện tại, ngay lúc này (currently)', example: 'Bẫy Faux ami: KHÔNG phải "thực ra là" (actually trong tiếng Pháp là "en fait")!' },
        { term: 'la librairie', lang: 'fr', reading: '/la li.bʁɛ.ʁi/', vi: 'hiệu bán sách (bookstore)', example: 'Bẫy Faux ami: KHÔNG phải "thư viện mượn sách" (library trong tiếng Pháp là "la bibliothèque")!' },
        { term: 'attendre', lang: 'fr', reading: '/a.tɑ̃dʁ/', vi: 'chờ đợi (to wait for)', example: 'Bẫy Faux ami: KHÔNG phải "tham dự" (attend a meeting = "assister à une réunion")!' },
      ],
    },
    {
      kind: 'examples',
      heading: 'Hội thoại đời sống ở tiệm bánh (Boulangerie) & trên đường phố Paris',
      items: [
        {
          targetLang: 'fr',
          targetText: 'Bonjour Madame ! Je voudrais un café crème et un croissant, s’il vous plaît.',
          targetReading: '/bɔ̃.ʒuʁ ma.dam | ʒə vu.dʁɛ œ̃ ka.fe kʁɛm e œ̃ kʁwa.sɑ̃ sil vu plɛ/',
          vi: 'Chào bà/chị ạ! Cho tôi gọi một cà phê kem sữa và một bánh sừng bò, làm ơn.',
          note: 'Mở đầu bằng Bonjour Madame + Je voudrais... + s’il vous plaît: chuẩn chỉnh lễ nghi Pháp 10/10!',
        },
        {
          targetLang: 'fr',
          targetText: 'Excusez-moi, où est la station de métro la plus proche ?',
          targetReading: '/ɛk.sky.ze mwa u ɛ la sta.sjɔ̃ də me.tʁo la ply pʁɔʃ/',
          vi: 'Xin lỗi cho tôi hỏi, trạm tàu điện ngầm gần nhất ở đâu vậy ạ?',
          note: 'où (/u/ có dấu huyền = ở đâu, khác với ou không dấu = hoặc!); la plus proche = gần nhất.',
        },
        {
          targetLang: 'fr',
          targetText: 'Actuellement, j’attends mon ami devant la librairie.',
          targetReading: '/ak.tɥɛl.mɑ̃ ʒa.tɑ̃ mɔ̃.na.mi də.vɑ̃ la li.bʁɛ.ʁi/',
          vi: 'Hiện tại, tôi đang đợi bạn của tôi ở trước hiệu sách.',
          note: 'Một câu hội tụ đủ 3 Faux amis: Actuellement (hiện tại) + j’attends (đang đợi) + la librairie (hiệu sách)!',
        },
      ],
    },
    {
      kind: 'trap',
      heading: 'Bẫy Faux amis dây chuyền: Đọc câu Pháp bằng từ điển tiếng Anh là sai cả 3 từ!',
      source: 'Actuellement, il travaille dans une grande librairie.',
      sourceLang: 'fr',
      reading: '/ak.tɥɛl.mɑ̃ il tʁa.vaj dɑ̃.zyn ɡʁɑ̃d li.bʁɛ.ʁi/',
      literal: '*Thực ra thì (actually), anh ấy đi du lịch (travel) trong một thư viện (library) lớn?! — SAI CẢ 3 TỪ!',
      meaning: 'Hiện tại (currently), anh ấy đang làm việc (works) trong một hiệu bán sách (bookstore) lớn!',
      why: '60% từ vựng tiếng Anh mượn từ tiếng Pháp cổ, nhưng nghĩa hai bên đã trượt xa nhau: actuellement = hiện tại (en fait mới là thực ra); travailler = làm việc (voyager mới là du lịch); librairie = hiệu sách (bibliothèque mới là thư viện)! Biết tiếng Anh là lợi thế, nhưng gặp từ trông quá giống thì phải kiểm tra lại ngay.',
    },
    {
      kind: 'dictation',
      heading: 'Nghe và gõ lại câu giao tiếp tiếng Pháp',
      items: [
        {
          id: 'dic-fr3-1',
          lang: 'fr',
          target: 'Je voudrais un café',
          reading: '/ʒə vu.dʁɛ œ̃ ka.fe/',
          vi: 'Tôi muốn gọi một ly cà phê',
          hint: 'Je + voudrais (v-o-u-d-r-a-i-s) + un + café.',
        },
        {
          id: 'dic-fr3-2',
          lang: 'fr',
          target: 'Excusez-moi',
          reading: '/ɛk.sky.ze mwa/',
          vi: 'Xin lỗi cho tôi hỏi nhờ (lịch sự với vous)',
          hint: 'Excusez-moi (có gạch nối ở giữa và chữ z ở đuôi -ez).',
        },
      ],
    },
  ],
  takeaway:
    'Ở Pháp luôn mở lời bằng "Bonjour !", xưng "vous" với người lạ và gọi món bằng "Je voudrais ..., s’il vous plaît". Đừng để tiếng Anh đánh lừa: actuellement = hiện tại, travailler = làm việc, attendre = chờ đợi, librairie = hiệu bán sách!',
  quiz: [
    {
      id: 'fr3-q1',
      lang: 'fr',
      prompt: 'Câu 「J’attends mon professeur devant la librairie.」 có nghĩa chính xác là gì?',
      options: [
        'Tôi tham dự buổi học với giáo sư trước thư viện.',
        'Tôi đang chờ giáo viên của tôi ở trước hiệu bán sách.',
        'Tôi chú ý tới giáo viên của tôi trong phòng đọc sách.',
      ],
      correctIndex: 1,
      explanation: 'attendre (j’attends) nghĩa là "chờ đợi" (không phải attend), còn la librairie nghĩa là "hiệu bán sách" (thư viện là la bibliothèque).',
    },
    {
      id: 'fr3-q2',
      lang: 'fr',
      prompt: 'Bước vào một tiệm bánh ở Paris buổi sáng để mua bánh sừng bò, câu nào đúng văn hóa và lịch sự nhất?',
      options: [
        'Donne-moi un croissant !',
        'Bonjour ! Je voudrais un croissant, s’il vous plaît.',
        'Je veux un croissant maintenant.',
      ],
      correctIndex: 1,
      explanation: 'Luôn mở đầu bằng lời chào "Bonjour !", dùng mẫu lịch sự "Je voudrais..." (Tôi mong dùng...) và kết thúc bằng "s’il vous plaît".',
    },
    {
      id: 'fr3-q3',
      lang: 'fr',
      prompt: 'Trạng từ 「actuellement」 trong tiếng Pháp tương đương với nghĩa nào?',
      options: [
        'Hiện tại, vào thời điểm này (tương đương "currently" trong tiếng Anh)',
        'Thực ra thì, trái với suy nghĩ (tương đương "actually")',
        'Một cách nhanh chóng',
      ],
      correctIndex: 0,
      explanation: '"actuellement" có nghĩa là "hiện nay / hiện tại". Muốn nói "thực ra là" (actually), người Pháp dùng "en fait".',
    },
  ],
};

export const POLYGLOT_STARTER_LESSONS: LessonDraft[] = [
  ZH_PINYIN_THANH_DIEU,
  ZH_KHUNG_CAU_LUONG_TU,
  ZH_GIAO_TIEP_BAY_HAN_VIET,
  KO_HANGUL_GHEP_CHU,
  KO_KHUNG_CAU_TIEU_TU,
  KO_GIAO_TIEP_KINH_NGU,
  DE_PHAT_AM_BA_GIONG,
  DE_DONG_TU_V2,
  DE_GIAO_TIEP_TU_GHEP,
  FR_AM_MUI_NOI_AM,
  FR_GIONG_DANH_TU_CHIA_DONG_TU,
  FR_GIAO_TIEP_BAY_NGHIA,
];
