import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useStore } from "@/lib/store";
import { quizItems } from "@/lib/quiz";
import { exampleHighlights, type Range } from "@/lib/highlight";
import { FavButton, NoDataState, PageTitle, Segmented, TtsButton } from "@/components/fb";
import type { ExamplePair, QuizScope } from "@/lib/quiz";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";

export const Route = createFileRoute("/flashcard")({
  head: () => ({ meta: [{ title: "플래시카드 · 항공기술영어 가이드북" }] }),
  component: Flashcard,
});

function Flashcard() {
  const { dataset, notes, favorites, toggleFavoriteTerm } = useStore();
  const [scope, setScope] = useState<QuizScope>("pattern");
  const [favOnly, setFavOnly] = useState(false);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<Set<number>>(new Set());

  const items = useMemo(() => {
    let all = quizItems(dataset, notes, scope, favorites);
    if (favOnly) all = all.filter((it) => it.id && favorites.termIds.includes(it.id));
    return all;
  }, [dataset, notes, scope, favorites, favOnly]);

  if (!items.length && !dataset) return <NoDataState />;

  const card = items[idx];
  const isFav = card?.id ? favorites.termIds.includes(card.id) : false;
  const examples = [card?.example, card?.practice].filter((e): e is ExamplePair => !!e);

  function go(dir: 1 | -1) {
    setFlipped(false);
    setTimeout(() => setIdx((i) => Math.max(0, Math.min(items.length - 1, i + dir))), 150);
  }

  function reset() {
    setIdx(0);
    setFlipped(false);
    setKnown(new Set());
  }

  return (
    <>
      <PageTitle title="플래시카드" sub={`${items.length}장`} />

      <div className="mb-4 flex flex-wrap gap-3 items-center">
        <Segmented label="범위" value={scope} onChange={(v) => { setScope(v); setIdx(0); setFlipped(false); }} options={[
          { value: "pattern", label: "패턴 어휘" },
          { value: "glossary", label: "용어집" },
          { value: "personal", label: "나만의" },
        ]} />
        {favorites.termIds.length > 0 && (
          <label className="flex items-center gap-1.5 text-sm cursor-pointer">
            <input type="checkbox" checked={favOnly} onChange={(e) => { setFavOnly(e.target.checked); setIdx(0); }} className="rounded h-4 w-4" />
            ★ 즐겨찾기만
          </label>
        )}
      </div>

      {!items.length ? (
        <p className="text-center text-muted-foreground py-10">이 범위에 카드가 없습니다.</p>
      ) : (
        <>
          {/* Progress */}
          <div className="mb-3 flex items-center justify-between text-sm text-muted-foreground">
            <span>{idx + 1} / {items.length}</span>
            <span className="text-success">{known.size}개 암기 완료</span>
          </div>
          <div className="mb-1 h-1.5 rounded-full bg-muted">
            <div className="h-1.5 rounded-full bg-teal transition-all" style={{ width: `${((idx + 1) / items.length) * 100}%` }} />
          </div>

          {/* Card */}
          <div className="flashcard-wrap mt-6 cursor-pointer" onClick={() => setFlipped((f) => !f)}>
            <div className={`flashcard-inner ${flipped ? "flashcard-inner-flipped" : ""}`} style={{ minHeight: examples.length > 1 ? 420 : examples.length ? 290 : 220 }}>
              {/* Front */}
              <div className="flashcard-face card-paper bg-ink text-ink-foreground">
                <div className="flex flex-col items-center gap-3">
                  <span className="text-xs font-semibold opacity-60 uppercase tracking-widest">영어</span>
                  <span className="text-2xl font-bold font-serif">{card.term}</span>
                  <div className="flex items-center gap-2 mt-1">
                    <TtsButton text={card.term} size="md" />
                    <span className="text-xs opacity-60">탭하여 뒤집기</span>
                  </div>
                </div>
              </div>
              {/* Back */}
              <div className="flashcard-face flashcard-back card-paper bg-teal-soft">
                <div className="flex w-full flex-col items-center gap-2.5">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">한국어 뜻</span>
                  <span className="hl-term text-xl text-center">{card.meaning}</span>
                  {examples.map((ex) => {
                    const h = exampleHighlights(ex, card.term, card.meaning, card.aliases);
                    return (
                    <div key={ex.en} className="w-full max-w-md border-t border-border/50 pt-2.5 text-center">
                      <span className="mb-1 inline-block rounded-full border border-border/70 px-2 py-0.5 text-[10px] text-muted-foreground">
                        {ex.source === "교재" ? `교재 예문${ex.ref ? ` · ${ex.ref}` : ""}` : ex.source === "실습" ? "현장 실습 예문" : "나만의 예문"}
                      </span>
                      <p className="text-sm text-foreground/80 italic line-clamp-3"><Marked text={ex.en} ranges={h.en} /></p>
                      {ex.ko && <p className="mt-1 text-xs text-muted-foreground line-clamp-2"><Marked text={ex.ko} ranges={h.ko} /></p>}
                    </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="mt-5 flex items-center justify-between gap-3">
            <button className="btn btn-outline" onClick={() => go(-1)} disabled={idx === 0} aria-label="이전">
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>

            <div className="flex gap-2">
              {card.id && (
                <FavButton active={isFav} onToggle={() => toggleFavoriteTerm(card.id!)} />
              )}
              <button
                className={`btn text-sm ${known.has(idx) ? "btn-success" : "btn-outline"}`}
                onClick={() => setKnown((s) => { const n = new Set(s); n.has(idx) ? n.delete(idx) : n.add(idx); return n; })}
              >
                {known.has(idx) ? "✓ 암기 완료" : "암기 완료"}
              </button>
            </div>

            <button className="btn btn-outline" onClick={() => go(1)} disabled={idx === items.length - 1} aria-label="다음">
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>
          </div>

          {/* Reset */}
          <div className="mt-4 text-center">
            <button className="btn btn-ghost text-sm text-muted-foreground" onClick={reset}>
              <RotateCcw className="h-4 w-4" aria-hidden /> 처음부터
            </button>
          </div>
        </>
      )}
    </>
  );
}

// 강조 구간을 진한 색으로 표시
function Marked({ text, ranges }: { text: string; ranges: Range[] }) {
  const parts: React.ReactNode[] = [];
  let i = 0;
  ranges.forEach(([a, b], k) => {
    if (a > i) parts.push(text.slice(i, a));
    parts.push(<strong key={k} className="hl-term">{text.slice(a, b)}</strong>);
    i = b;
  });
  if (i < text.length) parts.push(text.slice(i));
  return <>{parts}</>;
}
