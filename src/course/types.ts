import type { BilingualSentence, RubySegment, StudyLanguageId } from '../types/learning';
import type { IpaSound, MinimalPair, GrammarComparisonRow, GrammarFormulaPart, MisreadingTrap } from '../data/englishData';
import type { KanaRow, DakutenRow, YoonRow, SpecialSoundNote, JpParticle, SovBridgeExample, StarterKanji } from '../data/japaneseData';
import type { GradedStory, SentenceBuildDrill, ListeningSpeakingDrill } from '../data/bilingualData';

export type { StudyLanguageId } from '../types/learning';

export type StudyFocusMode = 'single' | 'bilingual';
export type StageId = 's1' | 's2' | 's3' | 's4' | 's5';
export type Track = 'en' | 'jp' | 'both' | 'zh' | 'ko' | 'de' | 'fr';
export type Level = 'A1' | 'A2' | 'B1' | 'N5' | 'N5+' | 'HSK1' | 'HSK2' | 'TOPIK1';

export interface Stage {
  id: StageId;
  number: number;
  title: string;
  promise: string;
  levels: string;
}

/** One sentence shown in one or multiple target languages alongside Vietnamese. */
export interface Example {
  en?: string;
  enIpa?: string;
  jp?: string;
  furigana?: RubySegment[];
  romaji?: string;
  targetLang?: StudyLanguageId;
  targetText?: string;
  targetReading?: string;
  vi: string;
  note?: string;
}

export interface VocabItem {
  term: string;
  lang: 'en' | 'jp' | StudyLanguageId;
  reading?: string;
  vi: string;
  example?: string;
}

export interface DictationItem {
  id: string;
  lang: 'en' | 'ja' | StudyLanguageId;
  target: string;
  reading?: string;
  vi: string;
  hint?: string;
}

export type Block =
  | { kind: 'prose'; heading: string; body: string; bullets?: string[] }
  | { kind: 'formula'; heading: string; parts: GrammarFormulaPart[]; note?: string }
  | { kind: 'textFormula'; heading: string; formula: string; note?: string }
  | { kind: 'examples'; heading: string; items: Example[] }
  | { kind: 'compare'; heading: string; rows: GrammarComparisonRow[] }
  | { kind: 'rules'; heading: string; items: string[] }
  | { kind: 'sounds'; heading: string; sounds: IpaSound[] }
  | { kind: 'pairs'; heading: string; pairs: MinimalPair[] }
  | { kind: 'kana'; heading: string; rows: KanaRow[] }
  | { kind: 'dakuten'; heading: string; rows: DakutenRow[] }
  | { kind: 'yoon'; heading: string; rows: YoonRow[] }
  | { kind: 'special'; heading: string; notes: SpecialSoundNote[] }
  | { kind: 'particles'; heading: string; items: JpParticle[] }
  | { kind: 'bridge'; heading: string; items: SovBridgeExample[] }
  | { kind: 'sentences'; heading: string; items: BilingualSentence[] }
  | { kind: 'story'; heading: string; story: GradedStory }
  | { kind: 'traps'; heading: string; items: MisreadingTrap[] }
  | {
      kind: 'trap';
      heading: string;
      source: string;
      sourceLang: 'en' | 'jp' | StudyLanguageId;
      reading?: string;
      literal: string;
      meaning: string;
      why: string;
    }
  | { kind: 'kanji'; heading: string; items: StarterKanji[] }
  | { kind: 'vocab'; heading: string; items: VocabItem[] }
  | { kind: 'build'; heading: string; drills: SentenceBuildDrill[] }
  | { kind: 'listen'; heading: string; drills: ListeningSpeakingDrill[] }
  | { kind: 'dictation'; heading: string; items: DictationItem[] };

export interface QuizQuestion {
  id: string;
  prompt: string;
  passage?: string;
  sentence?: string;
  imageUrl?: string;
  imageAlt?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sourceExam?: string;
  lang?: StudyLanguageId;
}

export interface Lesson {
  id: string;
  number: number;
  displayNumber?: number;
  stage: StageId;
  track: Track;
  languages?: StudyLanguageId[];
  level: Level[];
  title: string;
  summary: string;
  minutes: number;
  goals: string[];
  blocks: Block[];
  takeaway?: string;
  quiz: QuizQuestion[];
  checkpoint?: boolean;
  custom?: boolean;
}
