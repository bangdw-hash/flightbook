import { Link, useRouter } from "@tanstack/react-router";
import { BookOpen, ChevronLeft, ChevronRight, HardDrive, Plane, Star, Upload, Volume2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Term, TermSource } from "@/lib/types";
import { shortMeaning } from "@/lib/parser";
import { speak, ttsSupported } from "@/lib/tts";

// ── Source badge ───────────────────────────────────
export function SourceBadge({ s }: { s: TermSource | "note" | "patternItem" }) {
  const map = {
    glossary: ["교재 용어집", "bg-ink text-ink-foreground"],
    pattern: ["패턴 어휘", "bg-teal-soft text-accent-foreground"],
    patternItem: ["패턴", "bg-secondary text-secondary-foreground border border-border"],
    note: ["나만의", "bg-warn-soft text-warn"],
  } as const;
  const [label, cls] = map[s];
  return <span className={`chip ${cls}`}>{label}</span>;
}

export function DemoBadge() {
  return <span className="chip bg-warn-soft text-warn">시연 데이터</span>;
}

// ── Page title ─────────────────────────────────────
export function PageTitle({ title, sub, right }: { title: string; sub?: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-serif text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

// ── Segmented control ──────────────────────────────
export function Segmented<T extends string>({
  value, onChange, options, label,
}: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-lg border border-input bg-card p-1 flex-wrap gap-1">
      {options.map((o) => (
        <button key={o.value} role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}
          className={`min-h-[40px] rounded-md px-3 text-sm font-semibold transition-colors ${value === o.value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

// ── Info boxes ─────────────────────────────────────
export function LocalOnly({ children }: { children?: ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-lg bg-teal-soft px-3 py-2 text-sm text-accent-foreground">
      <HardDrive className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <span>{children ?? "기본 교재는 누구나 열람할 수 있습니다. 로그인하면 나만의 용어집과 교재 편집본을 계정에 저장할 수 있습니다."}</span>
    </p>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="card-paper paper-lines px-5 py-10 text-center">
      <Plane className="mx-auto h-8 w-8 text-teal" aria-hidden />
      <h2 className="mt-3 font-serif text-lg font-bold">{title}</h2>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">{body}</p>
      {action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}

export function NoDataState() {
  return (
    <EmptyState
      title="아직 불러온 자료가 없습니다"
      body="기본 교재를 불러오지 못했다면 페이지를 새로고침해 주세요."
      action={
        <>
          <Link to="/" className="btn btn-outline"><BookOpen className="h-4 w-4" aria-hidden /> 처음 화면</Link>
          <Link to="/data" className="btn btn-primary"><Upload className="h-4 w-4" aria-hidden /> 자료 관리</Link>
        </>
      }
    />
  );
}

// ── Favorite button ────────────────────────────────
export function FavButton({ active, onToggle, label = "즐겨찾기" }: { active: boolean; onToggle: () => void; label?: string }) {
  return (
    <button
      aria-label={active ? `${label} 해제` : `${label} 추가`}
      aria-pressed={active}
      onClick={onToggle}
      className={`btn btn-icon btn-ghost transition-all ${active ? "text-warn" : "text-muted-foreground"}`}
    >
      <Star className="h-5 w-5" fill={active ? "currentColor" : "none"} aria-hidden />
    </button>
  );
}

// ── TTS button ─────────────────────────────────────
export function TtsButton({ text, rate = 0.9, size = "sm" }: { text: string; rate?: number; size?: "sm" | "md" }) {
  const [playing, setPlaying] = useState(false);
  if (!ttsSupported()) return null;
  const handleClick = () => {
    if (playing) { window.speechSynthesis?.cancel(); setPlaying(false); return; }
    setPlaying(true);
    speak(text, rate);
    const utter = new SpeechSynthesisUtterance(text);
    utter.onend = () => setPlaying(false);
    utter.onerror = () => setPlaying(false);
    // reset after generous timeout
    setTimeout(() => setPlaying(false), text.length * 120 + 2000);
  };
  const sz = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  return (
    <button
      aria-label={playing ? "재생 중지" : "영어 음성 듣기"}
      onClick={handleClick}
      className={`btn btn-icon btn-ghost ${playing ? "text-teal" : "text-muted-foreground"}`}
    >
      <Volume2 className={sz} aria-hidden />
    </button>
  );
}

// ── Pronunciation display ──────────────────────────
export function PronDisplay({ ipa, koReading }: { ipa?: string; koReading?: string }) {
  if (!ipa && !koReading) return null;
  return (
    <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
      {ipa && <span className="font-mono">{ipa}</span>}
      {ipa && koReading && <span aria-hidden>·</span>}
      {koReading && <span>{koReading}</span>}
    </span>
  );
}

// ── Prev/Next navigation ───────────────────────────
export function NavArrows({
  prevHref, nextHref, label,
}: { prevHref?: string; nextHref?: string; label?: string }) {
  const router = useRouter();
  return (
    <div className="flex items-center gap-1">
      {prevHref ? (
        <button className="btn btn-icon btn-ghost" aria-label="이전" onClick={() => router.navigate({ to: prevHref as never })}>
          <ChevronLeft className="h-5 w-5" aria-hidden />
        </button>
      ) : <span className="btn btn-icon btn-ghost opacity-30 cursor-not-allowed" aria-hidden><ChevronLeft className="h-5 w-5" /></span>}
      {label && <span className="text-xs text-muted-foreground tabular-nums px-1">{label}</span>}
      {nextHref ? (
        <button className="btn btn-icon btn-ghost" aria-label="다음" onClick={() => router.navigate({ to: nextHref as never })}>
          <ChevronRight className="h-5 w-5" aria-hidden />
        </button>
      ) : <span className="btn btn-icon btn-ghost opacity-30 cursor-not-allowed" aria-hidden><ChevronRight className="h-5 w-5" /></span>}
    </div>
  );
}

// ── Word popup (clickable words in a sentence) ─────
interface PopupInfo { word: string; meaning?: string; termId?: string; x: number; y: number }

export function WordSentence({ sentence, terms }: { sentence: string; terms: Term[] }) {
  const termMap = new Map(terms.map((t) => [t.key, { meaning: shortMeaning(t), id: t.id }]));
  const [popup, setPopup] = useState<PopupInfo | null>(null);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setPopup(null);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const words = sentence.split(/(\s+)/);
  return (
    <span ref={ref} className="relative">
      {words.map((w, i) => {
        const clean = w.replace(/[^A-Za-z'-]/g, "").toLowerCase();
        const entry = termMap.get(clean);
        if (!entry || /^\s+$/.test(w)) return <span key={i}>{w}</span>;
        return (
          <button
            key={i}
            className="underline decoration-dotted decoration-teal underline-offset-2 cursor-pointer hover:text-teal transition-colors"
            onClick={(e) => {
              const rect = (e.target as HTMLElement).getBoundingClientRect();
              const parentRect = ref.current?.getBoundingClientRect();
              setPopup(popup?.word === w ? null : { word: w, meaning: entry.meaning, termId: entry.id, x: rect.left - (parentRect?.left ?? 0), y: rect.bottom - (parentRect?.top ?? 0) + 4 });
            }}
          >
            {w}
          </button>
        );
      })}
      {popup && (
        <span
          className="popover animate-fade-in"
          style={{ top: popup.y, left: Math.max(0, popup.x) }}
          role="tooltip"
        >
          <span className="block font-semibold text-sm">{popup.word}</span>
          {popup.meaning && <span className="block text-sm text-muted-foreground mt-0.5">{popup.meaning}</span>}
          <span className="mt-2 flex gap-2">
            <TtsButton text={popup.word} size="sm" />
            {popup.termId && (
              <Link to="/glossary/$id" params={{ id: popup.termId }} className="text-xs text-teal underline" onClick={() => setPopup(null)}>
                용어집 보기 →
              </Link>
            )}
          </span>
        </span>
      )}
    </span>
  );
}

// ── Sentence component label ───────────────────────
const SC_LABELS: Record<string, { label: string; cls: string; bgCls: string }> = {
  S: { label: "주어", cls: "sc-s", bgCls: "sc-bg-s" },
  V: { label: "동사", cls: "sc-v", bgCls: "sc-bg-v" },
  O: { label: "목적어", cls: "sc-o", bgCls: "sc-bg-o" },
  C: { label: "보어", cls: "sc-c", bgCls: "sc-bg-c" },
  M: { label: "수식어", cls: "sc-m", bgCls: "sc-bg-m" },
};

export function ScLabel({ type }: { type: "S" | "V" | "O" | "C" | "M" }) {
  const info = SC_LABELS[type];
  if (!info) return null;
  return (
    <span className={`chip ${info.bgCls} ${info.cls} text-xs`}>
      {type}<span className="ml-1 opacity-70">{info.label}</span>
    </span>
  );
}

export function ScLegend() {
  return (
    <div className="flex flex-wrap gap-1.5" aria-label="문장 성분 범례">
      {(["S", "V", "O", "C", "M"] as const).map((t) => <ScLabel key={t} type={t} />)}
    </div>
  );
}

// ── Progress bar ───────────────────────────────────
export function ProgressBar({ value, max, label }: { value: number; max?: number; label?: string }) {
  const pct = max != null ? (max > 0 ? Math.min(100, (value / max) * 100) : 0) : Math.min(100, value);
  return (
    <div className="progress-bar" role="progressbar" aria-valuenow={value} aria-valuemax={max ?? 100} aria-label={label}>
      <div className="progress-fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

// ── Back link with router ──────────────────────────
export function BackLink({ to, label }: { to: string; label: string }) {
  const router = useRouter();
  return (
    <button
      className="mb-2 flex items-center gap-1 text-sm text-teal hover:underline"
      onClick={() => { if (window.history.length > 1) router.history.back(); else router.navigate({ to: to as never }); }}
    >
      <ChevronLeft className="h-4 w-4" aria-hidden />{label}
    </button>
  );
}

// ── Loading skeleton ───────────────────────────────
export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`state-loading h-6 ${className}`} aria-hidden />;
}
