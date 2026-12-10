// 플래시카드 예문에서 타겟 표현(영어)과 대응하는 한국어 표현을 찾아 강조 구간으로 돌려준다.
import { termBase } from "./quiz";
import koTargets from "@/data/ko-targets.json";

export type Range = [number, number];

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function inflected(word: string): string {
  const w = escapeRe(word);
  const forms = [`${w}(?:s|es|d|ed|ing|er|ers)?`];
  if (/e$/i.test(word)) forms.push(`${escapeRe(word.slice(0, -1))}(?:ing|ed|es|er|ers)`);
  if (/[^aeiou]y$/i.test(word)) forms.push(`${escapeRe(word.slice(0, -1))}(?:ies|ied)`);
  if (/[^aeiou][aeiou][bdgklmnprt]$/i.test(word)) forms.push(`${w}${escapeRe(word.slice(-1))}(?:ed|ing|er|ers)`);
  return `(?:${forms.join("|")})`;
}

function merge(ranges: Range[]): Range[] {
  const sorted = [...ranges].sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const out: Range[] = [];
  for (const r of sorted) {
    const last = out[out.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else out.push([r[0], r[1]]);
  }
  return out;
}

function names(term: string, aliases: string[]): string[] {
  const all = [term, ...aliases].flatMap((n) => [n, ...n.split(/\s*\/\s*/)]).map(termBase).filter((b) => b.length >= 2 && /[A-Za-z]/.test(b));
  return [...new Set(all)].sort((a, b) => b.length - a.length);
}

// 영어 문장 안의 타겟 단어(굴절형 포함) 위치
export function englishRanges(sentence: string, term: string, aliases: string[] = []): Range[] {
  const out: Range[] = [];
  for (const base of names(term, aliases)) {
    const words = base.split(/[\s-]+/);
    const body = [...words.slice(0, -1).map(escapeRe), inflected(words[words.length - 1]!)].join("[\\s-]+");
    const re = new RegExp(`(?<![A-Za-z])${body}(?![A-Za-z])`, "gi");
    for (const m of sentence.matchAll(re)) out.push([m.index, m.index + m[0].length]);
  }
  return merge(out);
}

// 한국어 뜻 하나 → 문장에서 찾을 어간 후보 (예: "점검하다" → "점검하다", "점검"). verb: 용언이면 어미까지 강조
const ENDINGS = ["시키다", "하게", "하다", "되다", "이다", "적인", "스러운", "로운", "하는", "한", "히", "의", "적", "다", "을", "를", "에", "은", "는"];
export interface Stem { s: string; verb: boolean; native: boolean }
export function koreanStems(meaning: string): Stem[] {
  const out = new Map<string, { verb: boolean; native: boolean }>();
  for (const raw of meaning.split(/[,，/·;、]|\s+또는\s+/)) {
    const m = raw.replace(/\([^)]*\)/g, " ").replace(/[∼~….]/g, " ").replace(/\s+/g, " ").trim();
    if (!m) continue;
    const verb = /(다|운|은|한|는)$/.test(m) && !/(물질|자재)$/.test(m);
    // 하다·되다·시키다형이 아닌 고유어 용언(가르치다, 밟다, 끄다 등)은 어간 뒤 어미까지 강조
    const native = verb && !/(하다|되다|시키다|한|적인)$/.test(m);
    if (!out.has(m)) out.set(m, { verb, native });
    for (const word of [m, ...m.split(" ")]) {
      let stem = word;
      for (const e of ENDINGS)
        if (stem.endsWith(e) && stem.length - e.length >= 1) { stem = stem.slice(0, -e.length); break; }
      if ((stem.length >= 2 || (stem.length === 1 && word === m && m.length <= 3)) && !out.has(stem)) out.set(stem, { verb, native });
    }
  }
  return [...out].map(([s, v]) => ({ s, ...v })).filter((x) => /[가-힣A-Za-z]/.test(x.s)).sort((a, b) => b.s.length - a.s.length);
}

export interface KoMatch { ranges: Range[]; meaning?: string | undefined }

// 한국어 해석 안에서 뜻(또는 원어 그대로 쓴 영어 표기)에 해당하는 위치. explicit이 있으면 그것을 우선
export function koreanRanges(ko: string, meaning: string, term: string, aliases: string[] = [], explicit?: string): KoMatch {
  const out: Range[] = [];
  let hitMeaning: string | undefined;
  const find = (s: string, verb = false, native = false) => {
    let i = ko.indexOf(s);
    let found = false;
    while (s && i >= 0) {
      // 한 글자 어간은 단어 첫머리에서만
      if (s.length > 1 || i === 0 || /[\s(“"']/.test(ko[i - 1]!)) {
        let end = i + s.length;
        // 용언은 어미까지 (예: 가르치 → 가르치려고, 밟 → 밟을)
        if (verb && (native || /^[하할한함해했되된될돼시]/.test(ko.slice(end))))
          while (end < ko.length && /[가-힣]/.test(ko[end]!)) end++;
        out.push([i, end]);
        found = true;
      }
      i = ko.indexOf(s, i + s.length);
    }
    return found;
  };
  if (explicit) for (const part of explicit.split("|")) find(part);
  if (!out.length)
    for (const stem of koreanStems(meaning))
      if (find(stem.s, stem.verb, stem.native)) { hitMeaning = stem.s; break; }
  out.push(...englishRanges(ko, term, aliases));
  const parts = meaning.split(/[,，/·;、]/).map((s) => s.trim());
  return { ranges: merge(out), meaning: hitMeaning ? parts.find((p) => p.includes(hitMeaning!)) ?? hitMeaning : undefined };
}

const KO_TARGETS = new Map<string, Record<string, string>>();
for (const [key, map] of Object.entries(koTargets.items as Record<string, Record<string, string>>))
  for (const k of [key, ...key.split(/\s*\/\s*/)]) KO_TARGETS.set(k, { ...KO_TARGETS.get(k), ...map });

// 예문 한 쌍의 강조 구간 (영어 타겟 / 한국어 대응 표현)
export function exampleHighlights(ex: { en: string; ko: string }, term: string, meaning: string, aliases: string[] = []): { en: Range[]; ko: Range[] } {
  const explicit = [term, ...aliases].map((n) => KO_TARGETS.get(termBase(n).toLowerCase())?.[ex.en]).find(Boolean);
  return { en: englishRanges(ex.en, term, aliases), ko: ex.ko ? koreanRanges(ex.ko, meaning, term, aliases, explicit).ranges : [] };
}
