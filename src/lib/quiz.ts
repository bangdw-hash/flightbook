import { canonicalTerm, shortMeaning } from "./parser";
import type { Dataset, Favorites, Note } from "./types";
import practice from "@/data/practice-examples.json";

export type QuizType = "meaning" | "blank" | "short";
export type QuizScope = "pattern" | "glossary" | "personal" | "favorites";

export interface QuizItem {
  term: string;
  aliases: string[];
  meaning: string;
  sentences: string[];
  ref: string;
  id?: string;
  example?: ExamplePair | undefined;
  practice?: ExamplePair | undefined;
}

export interface ExamplePair {
  en: string;
  ko: string;
  source: "교재" | "실습" | "나만의 용어집";
  ref?: string;
}

export interface Question {
  type: QuizType;
  prompt: string;
  hint?: string;
  choices?: string[];
  answer: string;
  accepted: string[];
  ref: string;
  termId?: string;
}

export function normalizeAnswer(s: string): string {
  return s.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
}

export function quizItems(ds: Dataset | null, notes: Note[], scope: QuizScope, favorites?: Favorites): QuizItem[] {
  if (scope === "personal")
    return notes
      .filter((n) => n.term.trim() && n.meaning.trim())
      .map((n) => ({
        term: n.term.trim(),
        aliases: [],
        meaning: n.meaning.trim(),
        sentences: n.example ? [n.example] : [],
        ref: "나만의 용어집",
        id: n.id,
        example: n.example && mentionsTerm(n.example, n.term.trim()) ? { en: n.example, ko: "", source: "나만의 용어집" as const } : undefined,
      }));

  if (scope === "favorites" && favorites && ds) {
    const favTerms = ds.terms.filter((t) => favorites.termIds.includes(t.id));
    return favTerms.map((t) => {
      const pairs = examplePairs(ds, t.term, t.aliases, t.patternIds);
      return {
        term: t.term,
        aliases: t.aliases,
        meaning: shortMeaning(t),
        sentences: [...pairs.map((e) => e.en), ...t.definition.split("\n")],
        ref: "즐겨찾기",
        id: t.id,
        ...cardExamples(pairs),
      };
    });
  }

  if (!ds) return [];

  if (scope === "pattern") {
    const out: QuizItem[] = [];
    const seen = new Set<string>();
    for (const p of ds.patterns)
      for (const w of p.words) {
        const k = canonicalTerm(w.en);
        if (!w.en || !w.ko || seen.has(k)) continue;
        seen.add(k);
        const t = ds.terms.find((x) => x.key === k);
        const pairs = examplePairs(ds, w.en, t?.aliases ?? [], [p.id, ...(t?.patternIds ?? [])]);
        out.push({
          term: w.en,
          aliases: t?.aliases ?? [],
          meaning: w.ko,
          sentences: pairs.map((e) => e.en),
          ref: `Pattern ${p.id}`,
          id: t?.id,
          ...cardExamples(pairs),
        });
      }
    return out;
  }

  return ds.terms
    .filter((t) => t.sources.includes("glossary") && shortMeaning(t))
    .map((t) => {
      const pairs = examplePairs(ds, t.term, t.aliases, t.patternIds);
      return {
        term: t.term,
        aliases: t.aliases,
        meaning: shortMeaning(t),
        sentences: [...pairs.map((e) => e.en), ...t.definition.split("\n").map((l) => l.replace(/^[∙·•\s]*(예문\(시연\):)?\s*/, ""))],
        ref: "교재 용어집",
        id: t.id,
        ...cardExamples(pairs),
      };
    });
}

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// 마지막 단어의 굴절형(복수·과거·진행형, 자음 반복, y→ied, e 탈락)을 허용하는 정규식 조각
function inflected(word: string): string {
  const w = escapeRe(word);
  const forms = [`${w}(?:s|es|d|ed|ing|er|ers)?`];
  if (/e$/i.test(word)) forms.push(`${escapeRe(word.slice(0, -1))}(?:ing|ed|es|er|ers)`);
  if (/[^aeiou]y$/i.test(word)) forms.push(`${escapeRe(word.slice(0, -1))}(?:ies|ied)`);
  if (/[^aeiou][aeiou][bdgklmnprt]$/i.test(word)) forms.push(`${w}${escapeRe(word.slice(-1))}(?:ed|ing|er|ers)`);
  return `(?:${forms.join("|")})`;
}

// 예문 검색용 표제어 원형: 괄호 설명, 물결표(~), 한글 앞에서 잘린 숫자(예: "CMM(...) 3"차원) 제거
export function termBase(raw: string): string {
  return raw
    .normalize("NFKC")
    .replace(/\([^)]*\)/g, " ")
    .replace(/[~∼…]/g, " ")
    .replace(/\s\d+\s*$/, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// 괄호 설명을 뺀 영어 표제어·별칭이 예문에 실제로 쓰였는지 판단 (대소문자, 띄어쓰기/하이픈, 굴절형 허용)
export function mentionsTerm(sentence: string, term: string, aliases: string[] = []): boolean {
  return [term, ...aliases].some((raw) => {
    const base = termBase(raw);
    if (base.length < 2 || !/[A-Za-z]/.test(base)) return false;
    const words = base.split(/[\s-]+/);
    const body = [...words.slice(0, -1).map(escapeRe), inflected(words[words.length - 1])].join("[\\s-]+");
    return new RegExp(`(^|[^A-Za-z])${body}(?![A-Za-z])`, "i").test(sentence);
  });
}

// 카드 표시용: 교재 예문 1개 + 현장 실습 예문 1개 (교재 예문이 없으면 실습 예문만)
function cardExamples(pairs: ExamplePair[]): { example: ExamplePair | undefined; practice: ExamplePair | undefined } {
  const book = pairs.find((e) => e.source === "교재");
  const field = pairs.find((e) => e.source === "실습");
  return book ? { example: book, practice: field } : { example: field, practice: undefined };
}

// "feeler gage / feeler gauge"처럼 묶인 키는 각각의 이름으로도 찾을 수 있게 색인
const PRACTICE = new Map<string, { en: string; ko: string }[]>();
for (const [key, list] of Object.entries(practice.items as Record<string, { en: string; ko: string }[]>)) {
  PRACTICE.set(key, list);
  for (const part of key.split(/\s*\/\s*/)) if (!PRACTICE.has(part)) PRACTICE.set(part, list);
}

// 교재 어휘·용어별 현장 실습 예문 (src/data/practice-examples.json)
export function practiceExamples(term: string, aliases: string[] = []): ExamplePair[] {
  for (const raw of [term, ...aliases]) {
    const hit = PRACTICE.get(termBase(raw).toLowerCase()) ?? PRACTICE.get(raw.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim());
    if (hit) return hit.map((e) => ({ ...e, source: "실습" as const }));
  }
  return [];
}

// 교재 예문(한글 해석 포함, 해당 패턴 우선) 뒤에 현장 실습 예문을 이어 붙임
export function examplePairs(ds: Dataset, term: string, aliases: string[], preferredPatternIds: string[]): ExamplePair[] {
  const rank = (id: string) => (preferredPatternIds.includes(id) ? 0 : 1);
  const ordered = [...ds.patterns].sort((a, b) => rank(a.id) - rank(b.id));
  const seen = new Set<string>();
  const book: ExamplePair[] = [];
  for (const p of ordered)
    for (const e of p.examples)
      if (!seen.has(e.en) && mentionsTerm(e.en, term, aliases)) {
        seen.add(e.en);
        book.push({ en: e.en, ko: e.ko, source: "교재", ref: `Pattern ${p.id} · ${e.num}` });
      }
  return [...book, ...practiceExamples(term, aliases)];
}

// 교재 전체 예문 중 표제어가 들어간 예문만, 해당 패턴 단원의 예문을 앞에 두어 반환
export function examplesFor(ds: Dataset, term: string, aliases: string[], preferredPatternIds: string[]): string[] {
  const rank = (id: string) => (preferredPatternIds.includes(id) ? 0 : 1);
  const ordered = [...ds.patterns].sort((a, b) => rank(a.id) - rank(b.id));
  const hits = ordered.flatMap((pp) => pp.examples.map((e) => e.en)).filter((en) => mentionsTerm(en, term, aliases));
  return [...new Set(hits)];
}

export function makeBlank(sentence: string, term: string): string | null {
  if (term.length < 3 || !/[A-Za-z]/.test(sentence)) return null;
  const re = new RegExp(`(^|[^A-Za-z])(${escapeRe(term)})(?![A-Za-z])`, "i");
  const m = sentence.match(re);
  if (!m) return null;
  const blanked = sentence.replace(re, (_a, pre) => `${pre}_____`);
  if (blanked.replace(/_____/, "").replace(/[^A-Za-z]/g, "").length < 6) return null;
  return blanked;
}

function shuffle<T>(a: T[], rnd: () => number): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

function pickDistractors(pool: string[], correct: string, n: number, rnd: () => number): string[] {
  const c = normalizeAnswer(correct);
  const seen = new Set([c]);
  const out: string[] = [];
  for (const p of shuffle(pool, rnd)) {
    const k = normalizeAnswer(p);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(p);
    if (out.length === n) break;
  }
  return out;
}

export function buildQuiz(items: QuizItem[], type: QuizType, max = 0, rnd: () => number = Math.random): Question[] {
  const limit = max > 0 ? max : items.length;
  const qs: Question[] = [];
  for (const it of shuffle(items, rnd)) {
    if (qs.length >= limit) break;
    if (type === "meaning") {
      const d = pickDistractors(items.map((x) => x.meaning), it.meaning, 3, rnd);
      if (d.length < 2) continue;
      qs.push({ type, prompt: it.term, choices: shuffle([it.meaning, ...d], rnd), answer: it.meaning, accepted: [it.meaning], ref: it.ref, termId: it.id });
    } else if (type === "blank") {
      let blank: string | null = null;
      for (const s of it.sentences) if ((blank = makeBlank(s, it.term))) break;
      if (!blank) continue;
      const d = pickDistractors(items.map((x) => x.term), it.term, 3, rnd);
      if (d.length < 2) continue;
      qs.push({ type, prompt: blank, hint: it.meaning, choices: shuffle([it.term, ...d], rnd), answer: it.term, accepted: [it.term], ref: it.ref, termId: it.id });
    } else {
      qs.push({ type, prompt: it.meaning, answer: it.term, accepted: [it.term, ...it.aliases], ref: it.ref, termId: it.id });
    }
  }
  return qs;
}

export function isCorrect(q: Question, given: string): boolean {
  const g = normalizeAnswer(given);
  return g.length > 0 && q.accepted.some((a) => normalizeAnswer(a) === g);
}
