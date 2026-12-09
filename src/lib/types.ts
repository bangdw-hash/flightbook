export interface Example {
  num: string;
  en: string;
  ko: string;
}

export interface WordEntry {
  raw: string;
  en: string;
  ko: string;
}

export interface Pattern {
  id: string;
  title: string;
  meaning: string;
  usage: string[];
  examples: Example[];
  words: WordEntry[];
}

export type TermSource = "glossary" | "pattern";

export interface Term {
  id: string;
  key: string;
  term: string;
  aliases: string[];
  label: string;
  meanings: string[];
  definition: string;
  sources: TermSource[];
  patternIds: string[];
  raws: string[];
  ipa?: string;
  koReading?: string;
  field?: string; // e.g. "hydraulic", "engine", "airframe"
  starred?: boolean; // ☆ 현장 주요 용어 (관리자)
}

export interface Note {
  shared?: boolean;
  id: string;
  term: string;
  meaning: string;
  example: string;
  memo: string;
  updatedAt: string;
}

export type DatasetOrigin = "demo" | "import";

export interface Dataset {
  origin: DatasetOrigin;
  label: string;
  patterns: Pattern[];
  terms: Term[];
}

export interface ParseWarning {
  where: string;
  message: string;
}

export interface Favorites {
  termIds: string[];
  patternIds: string[];
}

export interface WrongAnswer {
  id: string;
  term: string;
  meaning: string;
  ref: string;
  type: string;
  addedAt: string;
}

export interface QuizSavedState {
  questions: import("./quiz").Question[];
  answers: string[];
  currentIndex: number;
  type: import("./quiz").QuizType;
  scope: import("./quiz").QuizScope;
  maxCount: number;
  limitSeconds: number | null;
  startedAt: string;
  elapsedSeconds: number;
  practiceMode: boolean;
}

export interface LearningHistory {
  days: { date: string; seconds: number }[];
  streak: number;
  lastVisit: string;
}
