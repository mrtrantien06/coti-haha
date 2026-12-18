export type NavSection =
  | 'dashboard'
  | 'translator'
  | 'english'
  | 'japanese'
  | 'bridge'
  | 'flashcards'
  | 'desktop';

export type StudyLanguageId = 'en' | 'ja' | 'zh' | 'ko' | 'de' | 'fr';

export type LangCode = 'vi' | StudyLanguageId;

export type SyntaxRole =
  | 'subject'
  | 'verb'
  | 'object'
  | 'time'
  | 'place'
  | 'modifier'
  | 'particle'
  | 'aux';

export interface SentenceChunk {
  text: string;
  reading?: string;
  ipa?: string;
  viGloss: string;
  role: SyntaxRole;
  /** Shared index linking an English chunk to its Japanese counterpart */
  linkIndex: number;
  note?: string;
}

export interface RubySegment {
  surface: string;
  ruby?: string;
}

export interface BilingualSentence {
  id: string;
  category: string;
  categoryLabel: string;
  level: 'zero' | 'roots' | 'daily';
  en: string;
  enIpa: string;
  enChunks: SentenceChunk[];
  jp: string;
  jpFurigana: RubySegment[];
  jpRomaji: string;
  jpChunks: SentenceChunk[];
  viNatural: string;
  viLiteral: string;
  grammarNote: string;
  trapWarning?: string;
}

export interface SrsCard {
  id: string;
  type: 'en' | 'jp' | 'ja' | 'zh' | 'ko' | 'de' | 'fr' | 'bilingual' | 'trap';
  front: string;
  frontReading?: string;
  frontLang: LangCode;
  backVi: string;
  backSub?: string;
  nuanceNote?: string;
  exampleEn?: string;
  exampleJp?: string;
  source?: string;
  easeFactor: number;
  interval: number;
  repetitions: number;
  nextReview: number;
  createdAt: number;
}

export interface TranslationToken {
  surface: string;
  reading?: string;
  role?: string;
  glossVi: string;
  nuance?: string;
}

export interface TranslationTrap {
  title: string;
  wrongIdea: string;
  rightMeaning: string;
  explanation: string;
}

export interface TranslationDictionaryGroup {
  pos: string;
  terms: string[];
  backTranslations?: string[];
}

export interface TranslationResult {
  sourceLang: LangCode;
  sourceText: string;
  viNatural: string;
  viLiteral?: string;
  /** Primary cross-translated companion language */
  altLang: StudyLanguageId;
  altText: string;
  altReading?: string;
  /** Secondary companion language when multiple target languages are active */
  secondAltLang?: StudyLanguageId;
  secondAltText?: string;
  secondAltReading?: string;
  dictionary: TranslationDictionaryGroup[];
  tokens: TranslationToken[];
  traps: TranslationTrap[];
  grammarNotes: string[];
  provider: 'hybrid' | 'offline-curated' | 'online-proxy';
}

export interface LearnerProgress {
  streakDays: number;
  lastStudyDate: string;
  masteredKana: string[];
  completedEnLessons: string[];
  completedJpLessons: string[];
  completedTraps: string[];
  dailyMinutes: number;
  totalReviews: number;
}

export interface NewFlashcardInput {
  type: SrsCard['type'];
  front: string;
  frontReading?: string;
  frontLang: LangCode;
  backVi: string;
  backSub?: string;
  nuanceNote?: string;
  exampleEn?: string;
  exampleJp?: string;
  source?: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  picture?: string;
  provider: 'google' | 'email' | 'local';
  signedInAt: number;
  lastCloudSyncAt?: number;
}
