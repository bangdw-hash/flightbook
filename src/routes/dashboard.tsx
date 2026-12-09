import { createFileRoute, Link } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { getLast7Days } from "@/lib/learning";
import { PageTitle, ProgressBar } from "@/components/fb";
import { BookOpen, Star, Trophy, Zap } from "lucide-react";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "대시보드 · 항공기술영어 가이드북" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { dataset, favorites, wrongAnswers } = useStore();
  const days = getLast7Days();

  const totalTerms = dataset?.terms.length ?? 0;
  const totalPatterns = dataset?.patterns.length ?? 0;
  const favTerms = favorites.termIds.length;
  const favPatterns = favorites.patternIds.length;
  const wrongCount = wrongAnswers.length;

  const todayMin = days[days.length - 1]?.seconds ? Math.round(days[days.length - 1].seconds / 60) : 0;
  const totalMin = days.reduce((s, d) => s + (d.seconds ?? 0), 0);
  const totalMinRounded = Math.round(totalMin / 60);

  const streak = (() => {
    let s = 0;
    for (let i = days.length - 1; i >= 0; i--) {
      if ((days[i]?.seconds ?? 0) > 60) s++;
      else break;
    }
    return s;
  })();

  const maxSec = Math.max(...days.map((d) => d.seconds ?? 0), 1);

  return (
    <>
      <PageTitle title="학습 대시보드" />

      {/* Stat tiles */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile icon={<Zap className="h-5 w-5 text-yellow-500" />} label="연속 학습" value={`${streak}일`} />
        <StatTile icon={<BookOpen className="h-5 w-5 text-teal" />} label="오늘 학습" value={`${todayMin}분`} />
        <StatTile icon={<Trophy className="h-5 w-5 text-orange-500" />} label="7일 누적" value={`${totalMinRounded}분`} />
        <StatTile icon={<Star className="h-5 w-5 text-pink-500" />} label="즐겨찾기" value={`${favTerms + favPatterns}개`} />
      </div>

      {/* 7-day chart */}
      <div className="mt-6 card-paper p-4">
        <h2 className="text-sm font-semibold mb-3">7일 학습 현황</h2>
        <div className="flex items-end gap-2 h-24">
          {days.map((d) => {
            const pct = ((d.seconds ?? 0) / maxSec) * 100;
            const isToday = d.label === days[days.length - 1]?.label;
            return (
              <div key={d.label} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full flex items-end" style={{ height: 72 }}>
                  <div
                    className={`w-full rounded-t transition-all ${isToday ? "bg-teal" : "bg-teal/40"}`}
                    style={{ height: `${Math.max(pct, (d.seconds ?? 0) > 0 ? 4 : 0)}%` }}
                  />
                </div>
                <span className="text-xs text-muted-foreground">{d.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Progress */}
      <div className="mt-6 card-paper p-4 space-y-4">
        <h2 className="text-sm font-semibold">학습 진행률</h2>
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>용어집 즐겨찾기</span>
            <span>{favTerms} / {totalTerms}</span>
          </div>
          <ProgressBar value={totalTerms ? (favTerms / totalTerms) * 100 : 0} />
        </div>
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>패턴 즐겨찾기</span>
            <span>{favPatterns} / {totalPatterns}</span>
          </div>
          <ProgressBar value={totalPatterns ? (favPatterns / totalPatterns) * 100 : 0} />
        </div>
      </div>

      {/* Quick actions */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <QuickLink to="/quiz" label="📝 테스트" />
        <QuickLink to="/flashcard" label="🃏 플래시카드" />
        <QuickLink to="/glossary" label="📖 용어집" />
        <QuickLink to="/patterns" label="📋 패턴" />
      </div>

      {/* Wrong answers summary */}
      {wrongCount > 0 && (
        <div className="mt-6 card-paper p-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold">오답 노트</h2>
            <Link to="/quiz" className="text-sm text-teal">테스트하기 →</Link>
          </div>
          <p className="text-muted-foreground text-sm">{wrongCount}개 항목이 오답 노트에 있습니다.</p>
        </div>
      )}
    </>
  );
}

function StatTile({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="card-paper p-3 flex flex-col gap-1">
      <div className="flex items-center gap-1.5">{icon}<span className="text-xs text-muted-foreground">{label}</span></div>
      <span className="text-xl font-bold">{value}</span>
    </div>
  );
}

function QuickLink({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to as any} className="btn btn-outline justify-center text-sm py-3">{label}</Link>
  );
}
