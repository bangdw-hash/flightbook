import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { loadQuizState, saveQuizState } from "@/lib/store";
import { buildQuiz, isCorrect, quizItems, type Question, type QuizScope, type QuizType } from "@/lib/quiz";
import { PageTitle, ProgressBar, Segmented, TtsButton } from "@/components/fb";
import type { QuizSavedState, WrongAnswer } from "@/lib/types";
import { Check, X, RotateCcw, BookOpen, Zap } from "lucide-react";

export const Route = createFileRoute("/quiz")({
  head: () => ({ meta: [{ title: "학습 테스트 · 항공기술영어 가이드북" }, { name: "description", content: "뜻 고르기·빈칸·단답 테스트" }] }),
  component: Quiz,
});

type Phase = "config" | "running" | "result";

function Quiz() {
  const { dataset, notes, favorites, addWrongAnswer, wrongAnswers } = useStore();
  const [phase, setPhase] = useState<Phase>("config");

  // Config
  const [type, setType] = useState<QuizType>("meaning");
  const [scope, setScope] = useState<QuizScope>("pattern");
  const [maxCount, setMaxCount] = useState(10);
  const [limitSec, setLimitSec] = useState<number | null>(null);
  const [practiceMode, setPracticeMode] = useState(true);

  // Running
  const [qs, setQs] = useState<Question[]>([]);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [showFeedback, setShowFeedback] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [configMsg, setConfigMsg] = useState("");
  const [wrongOnly, setWrongOnly] = useState(false);

  // Resume state
  const [savedState, setSavedState] = useState<QuizSavedState | null>(() => loadQuizState());

  // Timer
  useEffect(() => {
    if (phase !== "running" || !limitSec) return;
    timerRef.current = setInterval(() => {
      setElapsed((e) => {
        const next = e + 1;
        if (next >= limitSec + (i > 0 ? 0 : 0)) {
          // time up for current question - auto-submit blank
          handleAnswer("", true);
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, i, limitSec]);

  // Save state on each answer
  useEffect(() => {
    if (phase !== "running" || !qs.length) return;
    saveQuizState({ questions: qs, answers, currentIndex: i, type, scope, maxCount, limitSeconds: limitSec, startedAt: "", elapsedSeconds: elapsed, practiceMode });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers, i]);

  function start(fromSaved?: QuizSavedState) {
    if (fromSaved) {
      setQs(fromSaved.questions);
      setI(fromSaved.currentIndex);
      setAnswers(fromSaved.answers);
      setType(fromSaved.type);
      setScope(fromSaved.scope);
      setMaxCount(fromSaved.maxCount);
      setLimitSec(fromSaved.limitSeconds);
      setPracticeMode(fromSaved.practiceMode);
      setElapsed(0);
      setPhase("running");
      setSavedState(null);
      return;
    }
    let items;
    if (wrongOnly && wrongAnswers.length) {
      items = wrongAnswers.map((wa) => ({ term: wa.term, aliases: [], meaning: wa.meaning, sentences: [], ref: wa.ref, id: undefined }));
    } else {
      items = quizItems(dataset, notes, scope, favorites);
    }
    const q = buildQuiz(items, type, maxCount);
    if (!q.length) { setConfigMsg("이 범위에서 만들 수 있는 문제가 없습니다."); return; }
    setConfigMsg("");
    setQs(q); setI(0); setAnswers([]); setInput(""); setElapsed(0); setShowFeedback(false);
    setPhase("running");
    setSavedState(null);
  }

  function handleAnswer(a: string, autoSubmit = false) {
    if (timerRef.current) clearInterval(timerRef.current);
    const finalA = autoSubmit ? "" : a;
    const q = qs[i];
    const correct = isCorrect(q, finalA);

    if (!correct) {
      const wa: WrongAnswer = { id: `${q.ref}-${q.answer}-${Date.now()}`, term: q.answer, meaning: q.hint ?? q.prompt, ref: q.ref, type, addedAt: new Date().toISOString() };
      addWrongAnswer(wa);
    }

    if (practiceMode) {
      setShowFeedback(true);
      setAnswers([...answers, finalA]);
      setInput("");
    } else {
      setAnswers([...answers, finalA]);
      setInput("");
      if (i + 1 >= qs.length) {
        setPhase("result");
        saveQuizState(null);
      } else {
        setI(i + 1);
      }
    }
    setElapsed(0);
  }

  function next() {
    setShowFeedback(false);
    if (i + 1 >= qs.length) {
      setPhase("result");
      saveQuizState(null);
    } else {
      setI(i + 1);
    }
  }

  function reset() {
    saveQuizState(null);
    setSavedState(null);
    setPhase("config");
    setQs([]);
    setAnswers([]);
    setI(0);
    setShowFeedback(false);
  }

  // ── Config ──────────────────────────────────────
  if (phase === "config") {
    const hasFavs = (favorites.termIds.length + favorites.patternIds.length) > 0;
    const hasWrong = wrongAnswers.length > 0;
    return (
      <>
        <PageTitle title="학습 테스트" sub="유형·범위·문항수를 설정하고 시작하세요" />

        {savedState && (
          <div className="card-paper mb-4 flex flex-wrap items-center justify-between gap-3 p-4 border-teal">
            <div>
              <p className="font-semibold text-sm">이전 테스트를 이어서 할 수 있습니다</p>
              <p className="text-xs text-muted-foreground">{savedState.currentIndex}/{savedState.questions.length}문제 완료</p>
            </div>
            <div className="flex gap-2">
              <button className="btn btn-teal text-sm" onClick={() => start(savedState)}>이어하기</button>
              <button className="btn btn-outline text-sm" onClick={() => { saveQuizState(null); setSavedState(null); }}>새로 시작</button>
            </div>
          </div>
        )}

        <div className="card-paper space-y-5 p-4">
          <div>
            <p className="mb-2 text-sm font-semibold">유형</p>
            <Segmented label="유형" value={type} onChange={setType} options={[{ value: "meaning", label: "뜻 고르기" }, { value: "blank", label: "빈칸 채우기" }, { value: "short", label: "단답 입력" }]} />
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold">범위</p>
            <Segmented label="범위" value={scope} onChange={setScope} options={[
              { value: "pattern", label: "패턴 어휘" },
              { value: "glossary", label: "용어집" },
              { value: "personal", label: "나만의" },
              ...(hasFavs ? [{ value: "favorites" as QuizScope, label: "★ 즐겨찾기" }] : []),
            ]} />
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold">문항 수</p>
            <Segmented label="문항 수" value={String(maxCount)} onChange={(v) => setMaxCount(Number(v))} options={[
              { value: "5", label: "5문제" }, { value: "10", label: "10문제" }, { value: "20", label: "20문제" }, { value: "0", label: "전체" },
            ]} />
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold">제한 시간 (문제당)</p>
            <Segmented label="제한시간" value={String(limitSec ?? "0")} onChange={(v) => setLimitSec(v === "0" ? null : Number(v))} options={[
              { value: "0", label: "없음" }, { value: "30", label: "30초" }, { value: "60", label: "1분" },
            ]} />
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold">모드</p>
            <Segmented label="모드" value={practiceMode ? "practice" : "exam"} onChange={(v) => setPracticeMode(v === "practice")} options={[
              { value: "practice", label: "연습 (즉시 피드백)" }, { value: "exam", label: "시험 (마지막에 결과)" },
            ]} />
          </div>

          {hasWrong && (
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={wrongOnly} onChange={(e) => setWrongOnly(e.target.checked)} className="h-4 w-4 rounded" />
              <span className="text-sm font-semibold text-warn">오답 노트 ({wrongAnswers.length}개)로만 테스트</span>
            </label>
          )}

          <button className="btn btn-teal w-full sm:w-auto" onClick={() => start()}>
            <Zap className="h-4 w-4" aria-hidden /> 시작
          </button>
          {configMsg && <p role="alert" className="text-sm text-warn">{configMsg}</p>}
        </div>

        {hasWrong && (
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-semibold">오답 노트 <span className="text-muted-foreground font-normal text-sm">({wrongAnswers.length})</span></h2>
              <button className="btn btn-ghost text-xs text-destructive" onClick={() => { if (confirm("오답 노트를 모두 지울까요?")) useStore().clearWrongAnswers(); }}>전체 삭제</button>
            </div>
            <ul className="space-y-2">
              {wrongAnswers.slice(-20).reverse().map((wa) => (
                <li key={wa.id} className="card-paper flex items-start justify-between gap-3 px-4 py-3 text-sm">
                  <div>
                    <span className="font-semibold">{wa.term}</span>
                    <span className="ml-2 text-muted-foreground">{wa.meaning}</span>
                    <span className="ml-2 chip bg-muted text-muted-foreground">{wa.ref}</span>
                  </div>
                  <TtsButton text={wa.term} size="sm" />
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6">
          <Link to="/flashcard" className="btn btn-outline w-full sm:w-auto">
            <BookOpen className="h-4 w-4" aria-hidden /> 플래시카드 암기
          </Link>
        </div>
      </>
    );
  }

  // ── Running ─────────────────────────────────────
  if (phase === "running") {
    const q = qs[i];
    const thisAnswer = answers[i];
    const correct = showFeedback && isCorrect(q, thisAnswer ?? "");
    const timeLeft = limitSec ? limitSec - elapsed : null;

    return (
      <>
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="text-sm text-muted-foreground">문제 {i + 1} / {qs.length}</span>
          <div className="flex items-center gap-2">
            {timeLeft !== null && (
              <span className={`font-mono text-sm font-semibold ${timeLeft <= 10 ? "text-destructive" : "text-muted-foreground"}`}>
                {timeLeft}s
              </span>
            )}
            <button className="btn btn-ghost text-xs text-muted-foreground" onClick={reset}>종료</button>
          </div>
        </div>
        <ProgressBar value={i} max={qs.length} label="테스트 진행률" />

        <div className="card-paper mt-4 p-5 animate-fade-in">
          <div className="flex items-start justify-between gap-2">
            <p className="text-lg font-semibold leading-snug">{q.prompt}</p>
            <TtsButton text={q.prompt} size="md" />
          </div>
          {q.hint && <p className="mt-1 text-sm text-muted-foreground">뜻: {q.hint}</p>}

          {!showFeedback && (
            q.choices ? (
              <div className="mt-4 grid gap-2">
                {q.choices.map((c) => (
                  <button key={c} className="btn btn-outline justify-start text-left" onClick={() => handleAnswer(c)}>
                    {c}
                  </button>
                ))}
              </div>
            ) : (
              <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (input.trim()) handleAnswer(input.trim()); }}>
                <input autoFocus aria-label="영어 답 입력" className="field" value={input} onChange={(e) => setInput(e.target.value)} placeholder="영어 용어 입력" />
                <button className="btn btn-primary shrink-0" type="submit">제출</button>
              </form>
            )
          )}

          {showFeedback && (
            <div className={`mt-4 rounded-lg p-3 ${correct ? "bg-teal-soft" : "bg-warn-soft"} animate-fade-in`}>
              <div className="flex items-center gap-2">
                {correct ? <Check className="h-5 w-5 text-success" aria-hidden /> : <X className="h-5 w-5 text-warn" aria-hidden />}
                <span className="font-semibold">{correct ? "정답!" : "오답"}</span>
                {!correct && <span className="text-sm">정답: <b>{q.answer}</b></span>}
              </div>
              {!correct && thisAnswer && <p className="mt-1 text-sm text-muted-foreground">내 답: {thisAnswer}</p>}
              <button className="btn btn-primary mt-3 w-full" onClick={next}>
                {i + 1 < qs.length ? "다음 문제 →" : "결과 보기"}
              </button>
            </div>
          )}
        </div>
      </>
    );
  }

  // ── Result ───────────────────────────────────────
  const score = qs.filter((q, k) => isCorrect(q, answers[k] ?? "")).length;
  const pct = Math.round((score / qs.length) * 100);
  return (
    <>
      <PageTitle title={`결과 ${score} / ${qs.length}`} sub={`정답률 ${pct}%`} />

      <div className="card-paper mb-4 p-5 text-center">
        <div className={`text-5xl font-bold font-serif ${pct >= 80 ? "text-success" : pct >= 50 ? "text-warn" : "text-destructive"}`}>
          {pct}%
        </div>
        <p className="mt-2 text-muted-foreground">{qs.length}문제 중 {score}문제 정답</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button className="btn btn-primary" onClick={reset}>
            <RotateCcw className="h-4 w-4" aria-hidden /> 다시 설정
          </button>
          <Link to="/flashcard" className="btn btn-outline">
            <BookOpen className="h-4 w-4" aria-hidden /> 플래시카드
          </Link>
        </div>
      </div>

      <ul className="space-y-2">
        {qs.map((q, k) => {
          const ok = isCorrect(q, answers[k] ?? "");
          return (
            <li key={k} className={`card-paper p-3 text-sm ${ok ? "" : "border-warn/40"}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold">
                  {ok ? <Check className="h-4 w-4 text-success shrink-0" aria-hidden /> : <X className="h-4 w-4 text-warn shrink-0" aria-hidden />}
                  <span>{q.prompt}</span>
                </div>
                <TtsButton text={q.prompt} size="sm" />
              </div>
              {q.hint && <p className="ml-6 text-muted-foreground">뜻: {q.hint}</p>}
              {!ok && (
                <p className="ml-6 mt-1">
                  <span className="text-muted-foreground">내 답: {answers[k] || "(빈칸)"}</span>
                  <span className="ml-2 font-semibold text-success">정답: {q.answer}</span>
                  <span className="ml-2 text-muted-foreground">({q.ref})</span>
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
