import { canonicalTerm, shortMeaning } from "./parser";
import type { Dataset, Favorites, Note } from "./types";

export type QuizType = "meaning" | "blank" | "short";
export type QuizScope = "pattern" | "glossary" | "personal" | "favorites";

export interface QuizItem {
  term: string;
  aliases: string[];
  meaning: string;
  sentences: string[];
  ref: string;
  id?: string;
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
      .map((n) => ({ term: n.term.trim(), aliases: [], meaning: n.meaning.trim(), sentences: n.example ? [n.example] : [], ref: "나만의 용어집", id: n.id }));

  if (scope === "favorites" && favorites && ds) {
    const favTerms = ds.terms.filter((t) => favorites.termIds.includes(t.id));
    return favTerms.map((t) => ({
      term: t.term,
      aliases: t.aliases,
      meaning: shortMeaning(t),
      sentences: t.definition.split("\n"),
      ref: "즐겨찾기",
      id: t.id,
    }));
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
        out.push({
          term: w.en,
          aliases: t?.aliases ?? [],
          meaning: w.ko,
          sentences: examplesFor(ds, w.en, t?.aliases ?? [], [p.id, ...(t?.patternIds ?? [])]),
          ref: `Pattern ${p.id}`,
          id: t?.id,
        });
      }
    return out;
  }

  return ds.terms
    .filter((t) => t.sources.includes("glossary") && shortMeaning(t))
    .map((t) => ({
      term: t.term,
      aliases: t.aliases,
      meaning: shortMeaning(t),
      sentences: t.definition.split("\n").map((l) => l.replace(/^[∙·•\s]*(예문\(시연\):)?\s*/, "")),
      ref: "교재 용어집",
      id: t.id,
    }));
}

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// 괄호 설명을 뺀 영어 표제어 기준, 대소문자·띄어쓰기/하이픈·복수형·과거형·진행형 차이를 허용해 예문에 실제로 쓰였는지 판단
export function mentionsTerm(sentence: string, term: string, aliases: string[] = []): boolean {
  return [term, ...aliases].some((raw) => {
    const base = raw.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
    if (base.length < 2 || !/[A-Za-z]/.test(base)) return false;
    const body = base.split(/[\s-]+/).map(escapeRe).join("[\\s-]+");
    return new RegExp(`(^|[^A-Za-z])${body}(s|es|d|ed|ing)?(?![A-Za-z])`, "i").test(sentence);
  });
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
