import {
  IPA_VOWELS,
  IPA_DIPHTHONGS,
  IPA_CONSONANTS,
  MINIMAL_PAIRS,
  ENGLISH_GRAMMAR_LESSONS,
  MISREADING_TRAPS,
  type EnglishGrammarLesson,
  type MisreadingTrap,
} from '../data/englishData';
import {
  HIRAGANA_ROWS,
  KATAKANA_ROWS,
  DAKUTEN_ROWS,
  YOON_ROWS,
  SPECIAL_SOUNDS_NOTES,
  JP_PARTICLES,
  SOV_BRIDGE_EXAMPLES,
  JP_FOUNDATION_LESSONS,
  STARTER_KANJI,
  type JpFoundationLesson,
  type KanaRow,
  type StarterKanji,
} from '../data/japaneseData';
import {
  BILINGUAL_SENTENCES,
  GRADED_STORIES,
  SENTENCE_BUILD_DRILLS,
  LISTENING_SPEAKING_DRILLS,
  type GradedStory,
} from '../data/bilingualData';
import type { BilingualSentence } from '../types/learning';
import { KATAKANA_LOANWORDS, WORD_FORM, WORKPLACE, INTERVIEW } from './authored';
import {
  CAI_ROMAJI_KANJI_SO,
  CHI_DINH_TON_TAI,
  PHAN_NHOM_THE_TE,
  SO_THICH_MONG_MUON,
  THE_NAI_BAT_BUOC,
  THE_RU_THE_TA_TRAI_NGHIEM,
  THE_THONG_THUONG_MENH_DE,
  TINH_TU_SO_SANH,
} from './n5BilingualLessons';
import type { Block, Example, Lesson, Level, QuizQuestion, Stage, StageId, Track } from './types';

export const STAGES: Stage[] = [
  { id: 's1', number: 1, title: 'Âm và chữ', promise: 'Nghe đúng, đọc đúng và cai Romaji trước khi học câu.', levels: 'A1 · Kana · Kanji số' },
  { id: 's2', number: 2, title: 'Khung câu', promise: 'Ráp câu đúng thứ tự trong cả hai thứ tiếng.', levels: 'A1 · N5' },
  { id: 's3', number: 3, title: 'Đời sống hằng ngày', promise: 'Nói được những câu dùng mỗi ngày.', levels: 'A2 · N5' },
  { id: 's4', number: 4, title: 'Hiểu đúng câu dài', promise: 'Chia 4 thể động từ Nhật, ngữ pháp A2–B1 và đọc hiểu câu dài.', levels: 'A2–B1 · N5' },
  { id: 's5', number: 5, title: 'Thi và đi làm', promise: 'Kanji N5, mẹo thi và tiếng Nhật công sở.', levels: 'B1 · N5' },
];

/* ---------- helpers ---------- */

const byId = <T extends { id: string }>(list: T[], id: string): T => {
  const found = list.find((x) => x.id === id);
  if (!found) throw new Error(`Missing content: ${id}`);
  return found;
};

/** Deterministic option order so a quiz never reshuffles between visits. */
function arrange(id: string, correct: string, wrong: string[]): { options: string[]; correctIndex: number } {
  const all = [correct, ...wrong.filter((w) => w && w !== correct)].slice(0, 4);
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const shift = h % all.length;
  const options = all.map((_, i) => all[(i + shift) % all.length]);
  return { options, correctIndex: options.indexOf(correct) };
}

const kanaRows = (rows: KanaRow[], keys: string[]) => rows.filter((r) => keys.includes(r.rowKey));

function kanaQuiz(prefix: string, rows: KanaRow[]): QuizQuestion[] {
  const cells = rows.flatMap((r) => r.cells.filter((c): c is NonNullable<typeof c> => Boolean(c)));
  const picks = [cells[1], cells[Math.floor(cells.length / 2)], cells[cells.length - 2]].filter(Boolean);
  return picks.map((c, i) => {
    const id = `${prefix}-q${i + 1}`;
    const wrong = cells.filter((x) => x.romaji !== c.romaji).map((x) => x.romaji);
    const pickWrong = [wrong[(i * 3) % wrong.length], wrong[(i * 3 + 4) % wrong.length]];
    return {
      id,
      prompt: `Chữ ${c.char} đọc là gì?`,
      ...arrange(id, c.romaji, pickWrong),
      explanation: `${c.char} đọc là "${c.romaji}". Mẹo nhớ: ${c.mnemonicVi}`,
    };
  });
}

function pairQuiz(prefix: string, ids: string[]): QuizQuestion[] {
  return ids.map((pid, i) => {
    const p = byId(MINIMAL_PAIRS, pid);
    const id = `${prefix}-q${i + 1}`;
    const target = i % 2 === 0 ? p.left : p.right;
    const other = i % 2 === 0 ? p.right : p.left;
    return {
      id,
      prompt: `Phiên âm ${target.ipa} là từ nào?`,
      ...arrange(id, `${target.word} (${target.vi})`, [`${other.word} (${other.vi})`]),
      explanation: p.tipVi,
    };
  });
}

function enGrammarBlocks(g: EnglishGrammarLesson): Block[] {
  const blocks: Block[] = [
    { kind: 'prose', heading: 'Vì sao người Việt hay sai chỗ này', body: g.whyLearnersStruggleVi },
    { kind: 'formula', heading: g.visualFormulaTitle, parts: g.visualFormulaParts, note: g.visualFormulaNoteVi },
  ];
  if (g.mentalModelItems?.length) {
    blocks.push({
      kind: 'rules',
      heading: 'Hai cách nhớ nhanh',
      items: g.mentalModelItems.map((m) => `${m.title}. ${m.detail}`),
    });
  }
  blocks.push({ kind: 'compare', heading: 'Cùng một ý trong ba thứ tiếng', rows: g.comparisonRows });
  blocks.push({ kind: 'rules', heading: 'Quy tắc cần nhớ', items: g.keyRules });
  return blocks;
}

const enGrammarQuiz = (g: EnglishGrammarLesson): QuizQuestion[] =>
  g.questions.map((q) => ({
    id: q.id,
    prompt: q.promptVi,
    sentence: q.sentenceWithBlank,
    options: q.options,
    correctIndex: q.correctIndex,
    explanation: q.explanationVi,
  }));

function jpLessonBlocks(l: JpFoundationLesson): Block[] {
  const blocks: Block[] = [];
  for (const s of l.sections) {
    blocks.push({ kind: 'prose', heading: s.heading, body: s.bodyVi, bullets: s.bullets });
    if (s.formula) blocks.push({ kind: 'textFormula', heading: 'Mẫu câu', formula: s.formula });
    if (s.examples?.length) {
      blocks.push({
        kind: 'examples',
        heading: 'Câu ví dụ',
        items: s.examples.map<Example>((e) => ({ jp: e.jp, furigana: e.furigana, romaji: e.romaji, vi: e.vi, en: e.en })),
      });
    }
  }
  return blocks;
}

const jpLessonQuiz = (l: JpFoundationLesson): QuizQuestion[] =>
  l.quiz.map((q) => ({
    id: q.id,
    prompt: q.questionVi,
    sentence: q.jpPrompt,
    options: q.options,
    correctIndex: q.correctIndex,
    explanation: q.explanationVi,
  }));

function sentenceQuiz(prefix: string, items: BilingualSentence[]): QuizQuestion[] {
  return items.slice(0, 3).map((s, i) => {
    const id = `${prefix}-q${i + 1}`;
    const other = items[(i + 1) % items.length];
    return {
      id,
      prompt: `"${s.en}" nghĩa tự nhiên là gì?`,
      ...arrange(id, s.viNatural, [s.viLiteral, other.viNatural]),
      explanation: s.trapWarning || s.grammarNote,
    };
  });
}

const storyQuiz = (st: GradedStory): QuizQuestion[] =>
  st.questions.map((q) => ({
    id: q.id,
    prompt: q.questionVi,
    options: q.options,
    correctIndex: q.correctIndex,
    explanation: q.explanationVi,
  }));

function trapQuiz(prefix: string, traps: MisreadingTrap[]): QuizQuestion[] {
  return traps.slice(0, 4).map((t, i) => {
    const id = `${prefix}-q${i + 1}`;
    return {
      id,
      prompt: `"${t.sentenceEn}" nghĩa đúng là gì?`,
      ...arrange(id, t.rightMeaningVi, [t.wrongReadingVi]),
      explanation: t.whyExplanationVi,
    };
  });
}

function kanjiQuiz(prefix: string, items: StarterKanji[]): QuizQuestion[] {
  const picks = [items[0], items[Math.floor(items.length / 2)], items[items.length - 1]];
  return picks.map((k, i) => {
    const id = `${prefix}-q${i + 1}`;
    const wrong = items.filter((x) => x.kanji !== k.kanji).map((x) => x.meaningVi);
    return {
      id,
      prompt: `Chữ ${k.kanji} (Hán Việt: ${k.hanViet}) nghĩa là gì?`,
      ...arrange(id, k.meaningVi, [wrong[i % wrong.length], wrong[(i + 3) % wrong.length]]),
      explanation: k.mnemonicVi,
    };
  });
}

function particleQuiz(prefix: string): QuizQuestion[] {
  const items = JP_PARTICLES;
  return [0, 2, 4].filter((i) => items[i]).map((idx, i) => {
    const p = items[idx];
    const id = `${prefix}-q${i + 1}`;
    const wrong = items.filter((x) => x.id !== p.id).map((x) => x.roleVi);
    return {
      id,
      prompt: `Trợ từ ${p.particle} (${p.reading}) dùng để làm gì?`,
      ...arrange(id, p.roleVi, [wrong[i % wrong.length], wrong[(i + 2) % wrong.length]]),
      explanation: p.summaryVi,
    };
  });
}

const sentencesIn = (category: string) => BILINGUAL_SENTENCES.filter((s) => s.category === category);
const listenDrills = (ids: string[]) => LISTENING_SPEAKING_DRILLS.filter((d) => ids.includes(d.id));
const buildDrills = (ids: string[]) => SENTENCE_BUILD_DRILLS.filter((d) => ids.includes(d.id));
const story = (id: string) => byId(GRADED_STORIES, id);
const en = (id: string) => byId(ENGLISH_GRAMMAR_LESSONS, id);
const jp = (id: string) => byId(JP_FOUNDATION_LESSONS, id);

/* ---------- lesson definitions ---------- */

type Draft = Omit<Lesson, 'number'>;

function lesson(
  id: string,
  stage: StageId,
  track: Track,
  level: Level[],
  title: string,
  summary: string,
  minutes: number,
  goals: string[],
  blocks: Block[],
  quiz: QuizQuestion[],
  takeaway?: string
): Draft {
  return { id, stage, track, level, title, summary, minutes, goals, blocks, quiz, takeaway };
}

function buildDrafts(): Draft[] {
  const s1Hira1 = kanaRows(HIRAGANA_ROWS, ['a', 'ka', 'sa']);
  const s1Hira2 = kanaRows(HIRAGANA_ROWS, ['ta', 'na', 'ha', 'ma']);
  const s1Hira3 = kanaRows(HIRAGANA_ROWS, ['ya', 'ra', 'wa', 'n']);
  const trapsBy = (cats: string[]) => MISREADING_TRAPS.filter((t) => cats.includes(t.category));
  const kanjiA = STARTER_KANJI.filter((k) => k.category === 'Thiên nhiên' || k.category === 'Con người');
  const kanjiB = STARTER_KANJI.filter((k) => !(k.category === 'Thiên nhiên' || k.category === 'Con người'));
  const g1 = en('en-g1'), g2 = en('en-g2'), g3 = en('en-g3'), g4 = en('en-g4'), g5 = en('en-g5'), g6 = en('en-g6');
  const l1 = jp('jp-l1'), l2 = jp('jp-l2'), l3 = jp('jp-l3'), l4 = jp('jp-l4'), l5 = jp('jp-l5');

  return [
    /* ---- Stage 1: sounds and scripts ---- */
    lesson('ba-bang-chu', 's1', 'jp', ['N5'], 'Ba bảng chữ tiếng Nhật', 'Hiragana, Katakana và Kanji làm việc cùng nhau thế nào.', l1.estimatedMinutes + 4,
      [l1.goalVi], jpLessonBlocks(l1), jpLessonQuiz(l1), l1.takeawayVi),
    lesson('nguyen-am-don', 's1', 'en', ['A1'], 'Nguyên âm đơn tiếng Anh', '12 nguyên âm đơn và các cặp âm ngắn, dài dễ nhầm.', 15,
      ['Phân biệt âm ngắn và âm dài như /ɪ/ và /iː/.', 'Đọc được ký hiệu IPA của 12 nguyên âm đơn.'],
      [
        { kind: 'prose', heading: 'Vì sao phải học IPA trước', body: 'Chữ tiếng Anh không đọc như viết. Cùng chữ "ea" nhưng "bread" và "bead" đọc khác nhau. IPA là bảng ký hiệu cho biết chính xác cách đọc, giống như dấu thanh trong tiếng Việt. Thuộc IPA, bạn tự đọc được mọi từ mới trong từ điển.' },
        { kind: 'sounds', heading: '12 nguyên âm đơn', sounds: IPA_VOWELS },
        { kind: 'pairs', heading: 'Cặp âm dễ nhầm', pairs: ['mp-ship-sheep', 'mp-live-leave', 'mp-full-fool', 'mp-bad-bed'].map((id) => byId(MINIMAL_PAIRS, id)) },
      ],
      pairQuiz('nguyen-am-don', ['mp-ship-sheep', 'mp-live-leave', 'mp-full-fool']),
      'Âm dài (có dấu ː) giữ lâu gấp đôi. Đọc sai độ dài là đổi nghĩa: ship (tàu) và sheep (con cừu).'),
    lesson('hiragana-a-ka-sa', 's1', 'jp', ['N5'], 'Hiragana hàng あ, か, さ', '15 chữ Hiragana đầu tiên, có âm thanh và mẹo nhớ.', 12,
      ['Đọc và viết được 15 chữ hàng あ, か, さ.', 'Nhận ra chúng trong từ thật như あさ (buổi sáng).'],
      [
        { kind: 'prose', heading: 'Học theo hàng, mỗi lần 5 chữ', body: 'Hiragana xếp theo hàng: hàng あ là 5 nguyên âm a, i, u, e, o. Các hàng sau ghép một phụ âm với 5 nguyên âm đó: か ki ku ke ko. Nghe, nhìn mẹo nhớ, rồi tự viết lại trên ô tập viết.' },
        { kind: 'kana', heading: 'Hàng あ, か, さ', rows: s1Hira1 },
      ],
      kanaQuiz('hiragana-a-ka-sa', s1Hira1)),
    lesson('nguyen-am-doi', 's1', 'en', ['A1'], 'Nguyên âm đôi tiếng Anh', '8 nguyên âm đôi: hai âm lướt vào nhau trong một nhịp.', 12,
      ['Đọc đúng 8 nguyên âm đôi như /eɪ/ trong "day".', 'Không cắt cụt âm cuối của nguyên âm đôi.'],
      [
        { kind: 'prose', heading: 'Nguyên âm đôi là gì', body: 'Nguyên âm đôi bắt đầu ở một âm rồi trượt sang âm khác, ví dụ "day" /deɪ/ trượt từ e sang ɪ. Người Việt hay đọc phẳng thành "đê", nghe như người bản xứ nói "deh". Giữ phần trượt cuối, dù nhẹ.' },
        { kind: 'sounds', heading: '8 nguyên âm đôi', sounds: IPA_DIPHTHONGS },
        { kind: 'pairs', heading: 'Cặp âm dễ nhầm', pairs: [byId(MINIMAL_PAIRS, 'mp-hat-heart')] },
      ],
      [
        ...pairQuiz('nguyen-am-doi', ['mp-hat-heart']),
        {
          id: 'nguyen-am-doi-q2',
          prompt: 'Từ "day" /deɪ/ nên đọc thế nào?',
          ...arrange('nguyen-am-doi-q2', 'Trượt từ "e" sang "i" nhẹ ở cuối', ['Đọc phẳng như "đê"', 'Đọc như "đai"']),
          explanation: '/eɪ/ là nguyên âm đôi: bắt đầu ở e, kết thúc trượt nhẹ về ɪ.',
        },
      ]),
    lesson('hiragana-ta-na-ha-ma', 's1', 'jp', ['N5'], 'Hiragana hàng た, な, は, ま', '20 chữ tiếp theo, kèm các chữ đọc khác thường như し, ち, つ, ふ.', 14,
      ['Đọc được 20 chữ hàng た, な, は, ま.', 'Nhớ các chữ không theo quy luật: ち (chi), つ (tsu), ふ (fu).'],
      [
        { kind: 'prose', heading: 'Ba chữ đọc khác quy luật', body: 'Hàng た không đọc ta-ti-tu mà là た ta, ち chi, つ tsu, て te, と to. Hàng は có ふ đọc gần "fu" (thổi nhẹ hai môi). Đây là những chữ người mới hay đọc sai nhất.' },
        { kind: 'kana', heading: 'Hàng た, な, は, ま', rows: s1Hira2 },
      ],
      kanaQuiz('hiragana-ta-na-ha-ma', s1Hira2)),
    lesson('phu-am-am-cuoi', 's1', 'en', ['A1'], 'Phụ âm và âm cuối tiếng Anh', '24 phụ âm, đặc biệt các âm người Việt hay bỏ hoặc đọc nhầm.', 18,
      ['Phát âm được /θ/, /ð/, /ʃ/, /r/, /l/.', 'Không nuốt âm cuối như /s/, /t/, /d/.'],
      [
        { kind: 'prose', heading: 'Âm cuối là chỗ người Việt mất điểm', body: 'Tiếng Việt kết thúc từ rất gọn, nên ta hay bỏ âm cuối tiếng Anh: "nice" thành "nai", "worked" thành "wớc". Người nghe sẽ không hiểu. Mỗi âm cuối cần bật ra nhẹ nhưng rõ.' },
        { kind: 'sounds', heading: '24 phụ âm', sounds: IPA_CONSONANTS },
        { kind: 'pairs', heading: 'Cặp âm dễ nhầm', pairs: ['mp-think-sink', 'mp-three-tree', 'mp-light-right', 'mp-fan-van', 'mp-cheap-sheep'].map((id) => byId(MINIMAL_PAIRS, id)) },
        { kind: 'listen', heading: 'Nghe và nói theo', drills: listenDrills(['ls-en-1', 'ls-en-2']) },
      ],
      pairQuiz('phu-am-am-cuoi', ['mp-think-sink', 'mp-light-right', 'mp-fan-van'])),
    lesson('hiragana-ya-ra-wa-bien-am', 's1', 'jp', ['N5'], 'Hiragana hàng や, ら, わ, ん và biến âm', 'Hoàn thành 46 chữ, rồi thêm dấu ゛゜ để có âm g, z, d, b, p.', 15,
      ['Đọc hết 46 Hiragana cơ bản.', 'Hiểu dấu ゛ (dakuten) và ゜ (handakuten) đổi âm thế nào.'],
      [
        { kind: 'kana', heading: 'Hàng や, ら, わ và ん', rows: s1Hira3 },
        { kind: 'prose', heading: 'Hai dấu nhỏ đổi âm', body: 'Thêm hai gạch ゛ vào chữ là âm trở nên "đục": か ka thành が ga, さ sa thành ざ za. Thêm vòng tròn ゜ vào hàng は là ra âm p: は ha thành ぱ pa. Bạn không cần học thêm chữ mới, chỉ cần nhớ quy luật.' },
        { kind: 'dakuten', heading: 'Biến âm ゛ và ゜', rows: DAKUTEN_ROWS },
      ],
      kanaQuiz('hiragana-ya-ra-wa-bien-am', s1Hira3)),
    lesson('katakana-tu-muon', 's1', 'both', ['N5', 'A1'], 'Katakana và từ mượn tiếng Anh', 'Bảng chữ thứ hai, dùng để viết các từ mượn bạn đã biết.', 18,
      ['Đọc được 46 Katakana.', 'Nhận ra từ tiếng Anh gốc trong từ mượn.', 'Biết vài từ mượn đã đổi nghĩa.'],
      [{ kind: 'kana', heading: '46 chữ Katakana', rows: KATAKANA_ROWS }, ...KATAKANA_LOANWORDS.blocks],
      KATAKANA_LOANWORDS.quiz, KATAKANA_LOANWORDS.takeaway),
    lesson('nhip-am-tieng-nhat', 's1', 'jp', ['N5'], 'Nhịp âm tiếng Nhật', 'Trường âm, âm ngắt っ và âm ghép ゃ ゅ ょ.', 14,
      [l5.goalVi], [...jpLessonBlocks(l5), { kind: 'special', heading: 'Ba âm đặc biệt', notes: SPECIAL_SOUNDS_NOTES }, { kind: 'yoon', heading: 'Âm ghép ゃ ゅ ょ', rows: YOON_ROWS }],
      jpLessonQuiz(l5), l5.takeawayVi),
    CAI_ROMAJI_KANJI_SO,

    /* ---- Stage 2: sentence frame ---- */
    lesson('trat-tu-cau', 's2', 'both', ['A1', 'N5'], 'Trật tự câu: Anh S–V–O, Nhật S–O–V', 'Cùng một ý, hai thứ tiếng xếp từ theo hai cách.', 12,
      [l2.goalVi], [...jpLessonBlocks(l2), { kind: 'bridge', heading: 'Nối từng phần câu', items: SOV_BRIDGE_EXAMPLES }],
      jpLessonQuiz(l2), l2.takeawayVi),
    lesson('to-be', 's2', 'en', ['A1'], 'Khung câu tiếng Anh và bẫy "to be"', 'Mỗi câu tiếng Anh cần một động từ: khi nào dùng am, is, are và khi nào thì không.', g1.durationMin + 8,
      [g1.goalVi], [...enGrammarBlocks(g1), { kind: 'build', heading: 'Ráp câu', drills: buildDrills(['build-en-1', 'build-en-2']) }],
      enGrammarQuiz(g1)),
    lesson('cau-danh-tu', 's2', 'jp', ['N5'], 'Câu "A là B": A は B です', l3.subtitleVi, l3.estimatedMinutes + 6,
      [l3.goalVi], [...jpLessonBlocks(l3), { kind: 'build', heading: 'Ráp câu', drills: buildDrills(['build-jp-2']) }],
      jpLessonQuiz(l3), l3.takeawayVi),
    CHI_DINH_TON_TAI,
    lesson('dong-tu-masu', 's2', 'jp', ['N5'], 'Động từ lịch sự 〜ます', l4.subtitleVi, l4.estimatedMinutes + 6,
      [l4.goalVi], [...jpLessonBlocks(l4), { kind: 'build', heading: 'Ráp câu', drills: buildDrills(['build-jp-1', 'build-jp-4']) }],
      jpLessonQuiz(l4), l4.takeawayVi),
    lesson('cau-hoi-phu-dinh', 's2', 'en', ['A1'], 'Câu hỏi và câu phủ định tiếng Anh', 'Đặt câu hỏi và nói "không" đúng cách với do, does và to be.', g3.durationMin + 8,
      [g3.goalVi], [...enGrammarBlocks(g3), { kind: 'build', heading: 'Ráp câu', drills: buildDrills(['build-en-3', 'build-en-6']) }],
      enGrammarQuiz(g3)),
    lesson('tro-tu', 's2', 'jp', ['N5'], 'Các trợ từ cốt lõi', 'は が を に で へ と も の から: mỗi trợ từ là một "biển tên" cho danh từ.', 18,
      ['Biết vai trò của từng trợ từ cốt lõi.', 'Tránh các lỗi người Việt hay mắc khi dùng trợ từ.'],
      [
        { kind: 'prose', heading: 'Trợ từ thay cho trật tự từ', body: 'Tiếng Việt và tiếng Anh dựa vào vị trí để biết ai làm gì. Tiếng Nhật dựa vào trợ từ đứng sau danh từ: を đánh dấu thứ bị tác động, に chỉ đích đến hoặc thời điểm, で chỉ nơi hành động xảy ra. Nhờ vậy trật tự từ trong câu Nhật khá linh hoạt.' },
        { kind: 'particles', heading: 'Từng trợ từ một', items: JP_PARTICLES },
        { kind: 'build', heading: 'Ráp câu', drills: buildDrills(['build-jp-3', 'build-jp-5']) },
      ],
      particleQuiz('tro-tu')),
    TINH_TU_SO_SANH,

    /* ---- Stage 3: daily life ---- */
    lesson('chao-hoi', 's3', 'both', ['A1', 'N5'], 'Chào hỏi và nói lịch sự', 'Mở lời, cảm ơn, xin lỗi và từ chối khéo trong cả hai thứ tiếng.', 12,
      ['Nói được câu mở lời và cảm ơn tự nhiên.', 'Hiểu các câu lịch sự không dịch từng chữ được.'],
      [{ kind: 'sentences', heading: 'Câu mẫu', items: sentencesIn('greetings') }, { kind: 'listen', heading: 'Nghe và nói theo', drills: listenDrills(['ls-jp-1', 'ls-jp-6']) }],
      sentenceQuiz('chao-hoi', sentencesIn('greetings'))),
    lesson('gioi-thieu', 's3', 'both', ['A1', 'N5'], 'Giới thiệu bản thân', 'Tên, quê, công việc và mục tiêu học, nói trong một phút.', 12,
      ['Giới thiệu được bản thân bằng 3–4 câu ở mỗi thứ tiếng.'],
      [{ kind: 'sentences', heading: 'Câu mẫu', items: sentencesIn('intro') }],
      sentenceQuiz('gioi-thieu', sentencesIn('intro'))),
    lesson('sinh-hoat', 's3', 'both', ['A1', 'N5'], 'Sinh hoạt hằng ngày', 'Nói về thói quen, giờ giấc, công việc và việc học.', 12,
      ['Kể được một ngày của mình bằng câu đơn giản.'],
      [{ kind: 'sentences', heading: 'Câu mẫu', items: sentencesIn('daily') }, { kind: 'listen', heading: 'Nghe và nói theo', drills: listenDrills(['ls-en-3', 'ls-jp-4']) }],
      sentenceQuiz('sinh-hoat', sentencesIn('daily'))),
    SO_THICH_MONG_MUON,
    lesson('an-uong', 's3', 'both', ['A2', 'N5'], 'Ăn uống và gọi món', 'Gọi món, hỏi thành phần, thanh toán, và một bữa tối ở quán ramen.', 15,
      ['Gọi món và thanh toán lịch sự.', 'Đọc hiểu một đoạn hội thoại ngắn ở quán ăn.'],
      [{ kind: 'sentences', heading: 'Câu mẫu', items: sentencesIn('food') }, { kind: 'story', heading: 'Truyện ngắn: quán ramen', story: story('story-ramen') }],
      [...sentenceQuiz('an-uong', sentencesIn('food')).slice(0, 1), ...storyQuiz(story('story-ramen'))]),
    lesson('hoi-duong', 's3', 'both', ['A2', 'N5'], 'Hỏi đường và đi tàu', 'Hỏi đường, mua vé, hỏi tàu có dừng ở ga nào.', 15,
      ['Hỏi đường và hỏi về tàu điện.', 'Nghe hiểu thông báo đơn giản.'],
      [{ kind: 'sentences', heading: 'Câu mẫu', items: sentencesIn('travel') }, { kind: 'story', heading: 'Truyện ngắn: ngày đầu đi tàu', story: story('story-train') }, { kind: 'listen', heading: 'Nghe và nói theo', drills: listenDrills(['ls-jp-5']) }],
      [...sentenceQuiz('hoi-duong', sentencesIn('travel')).slice(0, 1), ...storyQuiz(story('story-train'))]),
    lesson('cua-hang-tien-loi', 's3', 'both', ['A2', 'N5'], 'Ở cửa hàng tiện lợi', 'Những câu nhân viên hay hỏi, và vì sao 大丈夫です nghĩa là "không cần".', 12,
      ['Trả lời đúng các câu hỏi ở quầy thu ngân.', 'Dùng câu cứu cánh khi nghe chưa rõ.'],
      [{ kind: 'story', heading: 'Truyện ngắn: buổi sáng ở cửa hàng tiện lợi', story: story('story-konbini') }, { kind: 'sentences', heading: 'Câu cứu cánh', items: sentencesIn('survival') }, { kind: 'listen', heading: 'Nghe và nói theo', drills: listenDrills(['ls-jp-2']) }],
      storyQuiz(story('story-konbini'))),

    /* ---- Stage 4: longer sentences ---- */
    lesson('sau-thi', 's4', 'en', ['A2'], 'Sáu thì cốt lõi', 'Hiện tại, quá khứ, tương lai và các thì tiếp diễn, hoàn thành hay dùng nhất.', g2.durationMin + 10,
      [g2.goalVi], enGrammarBlocks(g2), enGrammarQuiz(g2)),
    PHAN_NHOM_THE_TE,
    lesson('mao-tu-gioi-tu', 's4', 'en', ['A2'], 'Mạo từ a, an, the và giới từ in, on, at', 'Những từ nhỏ mà tiếng Việt không có, nhưng sai là người nghe nhận ra ngay.', g4.durationMin + 8,
      [g4.goalVi], enGrammarBlocks(g4), enGrammarQuiz(g4)),
    lesson('khuyet-thieu-bi-dong', 's4', 'en', ['B1'], 'Động từ khuyết thiếu và câu bị động', 'Can, must, should và cách nói "được làm" mà không dịch ngược nghĩa.', g5.durationMin + 10,
      [g5.goalVi], enGrammarBlocks(g5), enGrammarQuiz(g5)),
    THE_NAI_BAT_BUOC,
    THE_RU_THE_TA_TRAI_NGHIEM,
    lesson('cum-dong-tu-menh-de', 's4', 'en', ['B1'], 'Cụm động từ và mệnh đề quan hệ', 'Give up, look after và cách nối hai câu bằng who, which, that.', g6.durationMin + 10,
      [g6.goalVi], [...enGrammarBlocks(g6), { kind: 'build', heading: 'Ráp câu', drills: buildDrills(['build-en-4', 'build-en-5']) }], enGrammarQuiz(g6)),
    THE_THONG_THUONG_MENH_DE,
    lesson('bay-nhieu-nghia', 's4', 'en', ['B1'], 'Bẫy đọc hiểu: từ nhiều nghĩa và cấu trúc', 'Những câu hiểu từng chữ thì đúng mà ghép lại thì sai.', 15,
      ['Nhận ra từ nhiều nghĩa theo ngữ cảnh.', 'Đọc đúng các cấu trúc dễ dịch ngược nghĩa.'],
      [{ kind: 'traps', heading: 'Từng bẫy một', items: trapsBy(['polysemy', 'structure']) }, { kind: 'listen', heading: 'Nghe và nói theo', drills: listenDrills(['ls-en-4', 'ls-en-5']) }],
      trapQuiz('bay-nhieu-nghia', trapsBy(['polysemy', 'structure']))),
    lesson('bay-cum-dong-tu', 's4', 'en', ['B1'], 'Bẫy đọc hiểu: cụm động từ và thì', 'Cụm động từ, câu bị động và thì hoàn thành hay bị hiểu sai.', 15,
      ['Hiểu nghĩa thật của các cụm động từ hay gặp.', 'Không nhầm thì và thể bị động khi đọc.'],
      [{ kind: 'traps', heading: 'Từng bẫy một', items: trapsBy(['phrasal', 'tense-passive']) }, { kind: 'listen', heading: 'Nghe và nói theo', drills: listenDrills(['ls-en-6']) }],
      trapQuiz('bay-cum-dong-tu', trapsBy(['phrasal', 'tense-passive']))),

    /* ---- Stage 5: exams and work ---- */
    lesson('kanji-1', 's5', 'jp', ['N5'], 'Kanji N5: thiên nhiên và con người', 'Những chữ Hán đầu tiên, học qua âm Hán Việt bạn đã biết.', 15,
      ['Nhận mặt và nghĩa 10 chữ Kanji đầu.', 'Dùng âm Hán Việt để đoán nghĩa.'],
      [
        { kind: 'prose', heading: 'Lợi thế của người Việt', body: 'Phần lớn Kanji có âm Hán Việt: 学生 là "học sinh", 時間 là "thời gian". Khi gặp chữ mới, hãy hỏi chữ đó đọc Hán Việt là gì. Nghĩa thường gần giống.' },
        { kind: 'kanji', heading: 'Từng chữ một', items: kanjiA },
      ],
      kanjiQuiz('kanji-1', kanjiA)),
    lesson('kanji-2', 's5', 'jp', ['N5'], 'Kanji N5: đời sống, thời gian, động từ', 'Các chữ Hán xuất hiện nhiều nhất trong đề N5 và biển báo.', 15,
      ['Nhận mặt và nghĩa 15 chữ Kanji thường gặp.'],
      [{ kind: 'kanji', heading: 'Từng chữ một', items: kanjiB }],
      kanjiQuiz('kanji-2', kanjiB)),
    lesson('word-form', 's5', 'en', ['A2', 'B1'], 'Mẹo thi: nhận diện từ loại', 'Dạng bài word form trong đề A1–B1, làm trong năm giây mỗi câu.', 15,
      ['Xác định chỗ trống cần danh từ, tính từ hay trạng từ.', 'Nhận diện từ loại bằng đuôi từ.'],
      WORD_FORM.blocks, WORD_FORM.quiz, WORD_FORM.takeaway),
    lesson('cong-so', 's5', 'both', ['N5+', 'A2'], 'Tiếng Nhật nơi làm việc', 'Các câu chào nghi thức ở công ty và quy tắc báo cáo, liên lạc, trao đổi.', 15,
      ['Dùng đúng câu chào đầu ca, giữa giờ và khi ra về.', 'Biết khi nào phải báo cáo, liên lạc, trao đổi.'],
      WORKPLACE.blocks, WORKPLACE.quiz, WORKPLACE.takeaway),
    lesson('phong-van', 's5', 'both', ['N5+', 'B1'], 'Phỏng vấn và hồ sơ xin việc', 'Tự giới thiệu, trả lời phỏng vấn, đọc các mục trên sơ yếu lý lịch Nhật.', 18,
      ['Tự giới thiệu trang trọng bằng tiếng Nhật và tiếng Anh.', 'Trả lời hai câu hỏi phỏng vấn hay gặp.'],
      [...INTERVIEW.blocks, { kind: 'story', heading: 'Truyện ngắn: lời mời làm việc', story: story('story-offer') }],
      INTERVIEW.quiz, INTERVIEW.takeaway),
  ];
}

function checkpoint(stage: Stage, drafts: Draft[]): Draft {
  const inStage = drafts.filter((d) => d.stage === stage.id && !d.checkpoint);
  const quiz = inStage.flatMap((d) => d.quiz.slice(0, 1)).map((q) => ({ ...q, id: `kt-${stage.id}-${q.id}` }));
  return {
    id: `kiem-tra-${stage.number}`,
    stage: stage.id,
    track: 'both',
    level: [],
    title: `Kiểm tra chặng ${stage.number}`,
    summary: `${quiz.length} câu hỏi gom từ các bài trong chặng "${stage.title}".`,
    minutes: Math.max(8, quiz.length * 1.5),
    goals: ['Biết phần nào đã chắc, phần nào cần ôn lại trước khi sang chặng mới.'],
    blocks: [],
    quiz,
    checkpoint: true,
  };
}

function assemble(): Lesson[] {
  const drafts = buildDrafts();
  const ordered: Draft[] = [];
  for (const stage of STAGES) {
    const inStage = drafts.filter((d) => d.stage === stage.id);
    ordered.push(...inStage, checkpoint(stage, inStage));
  }
  return ordered.map((d, i) => ({ ...d, number: i + 1, minutes: Math.round(d.minutes) }));
}

export const LESSONS: Lesson[] = assemble();

export const lessonById = (id: string) => LESSONS.find((l) => l.id === id);
export const lessonsInStage = (id: StageId) => LESSONS.filter((l) => l.stage === id);
export const stageOf = (l: Lesson) => STAGES.find((s) => s.id === l.stage)!;
