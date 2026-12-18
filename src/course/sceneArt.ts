export interface SceneArtInfo {
  src: string;
  altVi: string;
  labelVi: string;
  dialogueEn?: string;
  dialogueJa?: string;
  dialogueVi: string;
}

export const HERO_STUDY_DESK_ART: SceneArtInfo = {
  src: '/images/hero-study-desk.jpg',
  altVi: 'Tranh minh họa góc bàn học ngoại ngữ tối giản với vở ghi, bút mực và tách trà ấm',
  labelVi: 'Bàn học ngoại ngữ',
  dialogueEn: 'Understand the whole frame before translating word by word.',
  dialogueJa: '一語ずつ訳さず、文の骨組みをつかもう。',
  dialogueVi: 'Nắm trọn khung câu trước khi ghép nghĩa từng từ.',
};

const SCENE_KONBINI_ART: SceneArtInfo = {
  src: '/images/scene-konbini.jpg',
  altVi: 'Tranh minh họa quầy thu ngân cửa hàng tiện lợi tối giản bằng nét mực tàu',
  labelVi: 'Quầy thu ngân & Gọi món',
  dialogueEn: 'No bag needed, I am fine, thank you.',
  dialogueJa: '袋は大丈夫です。お願いします。',
  dialogueVi: 'Tôi không cần túi nilon đâu ạ, cảm ơn.',
};

const SCENE_HOTEL_DESK_ART: SceneArtInfo = {
  src: '/images/scene-hotel-desk.jpg',
  altVi: 'Tranh minh họa quầy lễ tân khách sạn và giao tiếp lịch sự tối giản',
  labelVi: 'Lễ tân & Giao tiếp lịch sự',
  dialogueEn: 'Our hotel does not accept cash.',
  dialogueJa: 'はじめまして。どうぞよろしくお願いいたします。',
  dialogueVi: 'Khách sạn chúng tôi không nhận tiền mặt.',
};

const SCENE_STATION_ART: SceneArtInfo = {
  src: '/images/scene-station.jpg',
  altVi: 'Tranh minh họa sân ga tàu điện và bảng giờ khởi hành tối giản',
  labelVi: 'Nhà ga & Lịch trình',
  dialogueEn: 'Does this train stop at Tokyo Station?',
  dialogueJa: 'この電車は東京駅に止まりますか。',
  dialogueVi: 'Chuyến tàu này có dừng ở ga Tokyo không ạ?',
};

const SCENE_CAFE_STUDY_ART: SceneArtInfo = {
  src: '/images/scene-cafe-study.jpg',
  altVi: 'Tranh minh họa góc bàn quán cà phê yên tĩnh mở sách ghi chép ngoại ngữ',
  labelVi: 'Góc tự học & Ngữ pháp gốc',
  dialogueEn: 'Read the sound carefully, then place the verb in its frame.',
  dialogueJa: '音のリズムを確かめてから、文型を組み立てよう。',
  dialogueVi: 'Đọc chuẩn âm thanh rồi mới ráp câu theo đúng khung.',
};

const KONBINI_KEYWORDS = [
  'cua-hang-tien-loi',
  'an-uong',
  'chi-dinh-ton-tai',
  'zh-khung-cau-luong-tu',
  'zh-giao-tiep-bay-han-viet',
  'ko-giao-tiep-kinh-ngu',
  'de-giao-tiep-tu-ghep',
  'fr-giao-tiep-bay-nghia',
  'mua-sam',
  'これ',
  'それ',
  'いくら',
  '袋',
  '買',
  '店',
  '食べ',
  '飲み',
  'レストラン',
  'gọi món',
  'cửa hàng',
];

const HOTEL_KEYWORDS = [
  'to-be',
  'cau-danh-tu',
  'cau-hoi-phu-dinh',
  'chao-hoi',
  'gioi-thieu',
  'cong-so',
  'phong-van',
  'tin-nhan-cong-viec',
  'so-thich-mong-muon',
  'de-dong-tu-v2',
  'fr-giong-danh-tu-chia-dong-tu',
  'hieu-thuoc',
  'is/does',
  'cash',
  'あります',
  'います',
  'chào hỏi',
  'giới thiệu',
  'lễ tân',
  'công sở',
  'phỏng vấn',
];

const STATION_KEYWORDS = [
  'hoi-duong',
  'phan-nhom-the-te',
  'the-ru-the-ta-trai-nghiem',
  'the-nai-bat-buoc',
  'sau-thi',
  'so-dem-gio-giac',
  'station',
  'train',
  'travel',
  'schedule',
  'was/were',
  '行く',
  '来る',
  '駅',
  '電車',
  '時間',
  'hỏi đường',
  'đi tàu',
  'giờ giấc',
  'thì cốt lõi',
  'thể te',
  'thể ta',
];

function includesAny(haystack: string, needles: readonly string[]): boolean {
  return needles.some((needle) => haystack.includes(needle));
}

function adaptDialogueForTrack(scene: SceneArtInfo, track: string): SceneArtInfo {
  if (track === 'en') {
    return {
      src: scene.src,
      altVi: scene.altVi,
      labelVi: scene.labelVi,
      dialogueEn: scene.dialogueEn,
      dialogueVi: scene.dialogueVi,
    };
  }
  if (track === 'jp' || track === 'ja') {
    return {
      src: scene.src,
      altVi: scene.altVi,
      labelVi: scene.labelVi,
      dialogueJa: scene.dialogueJa,
      dialogueVi: scene.dialogueVi,
    };
  }
  return scene;
}

/**
 * Picks the contextual editorial ink-wash illustration for a lesson by matching
 * its ID, title, and track against the 4 situational scenes.
 */
export function getSceneArtForLesson(
  lessonId: string,
  title: string,
  track: string
): SceneArtInfo {
  const probe = `${lessonId} ${title}`.toLowerCase();

  let picked = SCENE_CAFE_STUDY_ART;
  if (includesAny(probe, KONBINI_KEYWORDS)) {
    picked = SCENE_KONBINI_ART;
  } else if (includesAny(probe, STATION_KEYWORDS)) {
    picked = SCENE_STATION_ART;
  } else if (includesAny(probe, HOTEL_KEYWORDS)) {
    picked = SCENE_HOTEL_DESK_ART;
  }

  return adaptDialogueForTrack(picked, track);
}

/**
 * Picks the contextual mini scene illustration and language-matched dialogue
 * for the WelcomeHome studio card across all 6 study languages.
 */
export function getSceneArtForLang(lang: string): SceneArtInfo {
  switch (lang) {
    case 'ja':
    case 'jp':
      return {
        src: SCENE_KONBINI_ART.src,
        altVi: SCENE_KONBINI_ART.altVi,
        labelVi: 'Cửa hàng tiện lợi Nhật',
        dialogueJa: '袋は大丈夫です。ありがとうございます。',
        dialogueVi: 'Tôi không cần túi nilon đâu ạ, cảm ơn.',
      };
    case 'en':
      return {
        src: SCENE_HOTEL_DESK_ART.src,
        altVi: SCENE_HOTEL_DESK_ART.altVi,
        labelVi: 'Quầy lễ tân Tiếng Anh',
        dialogueEn: 'Our hotel does not accept cash.',
        dialogueVi: 'Khách sạn chúng tôi không nhận tiền mặt.',
      };
    case 'zh':
      return {
        src: SCENE_CAFE_STUDY_ART.src,
        altVi: SCENE_CAFE_STUDY_ART.altVi,
        labelVi: 'Quán cà phê Tiếng Trung',
        dialogueVi: 'Tôi muốn mua một ly cà phê đá.',
      };
    case 'ko':
      return {
        src: SCENE_CAFE_STUDY_ART.src,
        altVi: SCENE_CAFE_STUDY_ART.altVi,
        labelVi: 'Bàn ăn & Quán cà phê Hàn Quốc',
        dialogueVi: 'Mỗi ngày tôi đều uống một ly cà phê.',
      };
    case 'de':
      return {
        src: SCENE_CAFE_STUDY_ART.src,
        altVi: SCENE_CAFE_STUDY_ART.altVi,
        labelVi: 'Góc tự học Tiếng Đức',
        dialogueVi: 'Mỗi ngày tôi đều học Tiếng Đức theo đúng vị trí động từ.',
      };
    case 'fr':
      return {
        src: SCENE_CAFE_STUDY_ART.src,
        altVi: SCENE_CAFE_STUDY_ART.altVi,
        labelVi: 'Góc phố Lyon Tiếng Pháp',
        dialogueVi: 'Hiện tại tôi đang sinh sống và làm việc tại Lyon.',
      };
    default:
      return SCENE_CAFE_STUDY_ART;
  }
}
