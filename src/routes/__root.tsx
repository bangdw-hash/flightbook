import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect } from "react";
import {
  ArrowUpDown,
  BookMarked,
  BookOpen,
  ClipboardCheck,
  Home,
  Layers,
  LayoutDashboard,
  MessageSquare,
  Plane,
} from "lucide-react";
import { startTracking } from "../lib/learning";

import appCss from "../styles.css?url";
import { StoreProvider, useStore } from "../lib/store";
import { Account } from "../components/account";
import { InstallApp } from "../components/install-app";

function NotFoundComponent() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="font-serif text-6xl font-bold">404</h1>
        <p className="mt-3 text-muted-foreground">찾는 페이지가 없습니다.</p>
        <Link to="/" className="btn btn-primary mt-6">
          처음으로
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold">페이지를 불러오지 못했습니다</h1>
        <p className="mt-2 text-sm text-muted-foreground">저장 상태를 확인한 뒤 다시 시도해 주세요.</p>
        <div className="mt-6 flex justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="btn btn-primary"
          >
            다시 시도
          </button>
          <Link to="/" className="btn btn-outline">
            처음으로
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "항공기술영어 가이드북" },
      { name: "description", content: "KAI 기체제작 실무과정 항공정비 현장 패턴영어·용어 학습 쇼케이스" },
      { property: "og:title", content: "항공기술영어 가이드북" },
      { property: "og:description", content: "KAI 기체제작 실무과정 항공정비 현장 패턴영어·용어 학습 쇼케이스" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#1b2340" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;600;700;900&family=Nanum+Myeongjo:wght@400;700;800&family=IBM+Plex+Mono:wght@500&family=Cinzel:wght@400;600;700&display=swap",
      },
      {
        rel: "stylesheet",
        href: "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css",
      },
    ],
  }),
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

// PC 헤더용 텍스트 메뉴
const NAV_PC = [
  { to: "/", label: "전체 목록" },
  { to: "/patterns", label: "현장 패턴영어" },
  { to: "/glossary", label: "현장 용어집" },
  { to: "/notes", label: "나만의 용어집" },
  { to: "/quiz", label: "학습 테스트" },
  { to: "/flashcard", label: "플래시카드" },
  { to: "/dashboard", label: "대시보드" },
] as const;

// 모바일 하단 탭바용 (아이콘 + 짧은 라벨)
const NAV_MOBILE = [
  { to: "/", label: "목록", icon: Home },
  { to: "/patterns", label: "패턴", icon: MessageSquare },
  { to: "/glossary", label: "용어집", icon: BookOpen },
  { to: "/notes", label: "내용어집", icon: BookMarked },
  { to: "/quiz", label: "테스트", icon: ClipboardCheck },
  { to: "/flashcard", label: "카드", icon: Layers },
  { to: "/dashboard", label: "대시보드", icon: LayoutDashboard },
] as const;

function Shell() {
  const { ready, saveError, saving } = useStore();
  useEffect(() => { startTracking(); }, []);
  return (
    <div className="min-h-screen">
      <a
        href="#main"
        onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus(); }}
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 btn btn-primary"
      >
        본문으로 건너뛰기
      </a>

      {/* ── 헤더 ── */}
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2">
          <Link to="/" className="flex min-h-[44px] items-center gap-2 font-serif font-bold">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-ink text-ink-foreground">
              <Plane className="h-4 w-4 -rotate-45" aria-hidden />
            </span>
            {/* 모바일: 2줄, PC: 1줄 */}
            <span className="text-sm leading-tight sm:text-lg sm:leading-normal">
              항공기술영어<br className="sm:hidden" />
              <span className="sm:hidden"> </span>가이드북
            </span>
          </Link>
          <div className="flex items-center gap-2">
            {/* 자료 관리는 항상 표시 */}
            <Link
              to="/data"
              className="btn btn-outline shrink-0 text-sm"
              activeProps={{ className: "btn btn-teal shrink-0 text-sm" }}
            >
              <ArrowUpDown className="h-4 w-4" aria-hidden />
              <span className="hidden sm:inline">자료 관리</span>
            </Link>
          </div>
        </div>

        {/* PC 전용 텍스트 네비 */}
        <nav aria-label="주요 메뉴" className="mx-auto hidden max-w-5xl px-2 sm:block">
          <ul className="flex gap-x-0.5">
            {NAV_PC.map((n) => (
              <li key={n.to}>
                <Link
                  to={n.to}
                  activeOptions={{ exact: n.to === "/" }}
                  className="flex min-h-[44px] items-center border-b-2 border-transparent px-3 text-sm font-semibold text-muted-foreground hover:text-foreground"
                  activeProps={{
                    className: "flex min-h-[44px] items-center border-b-2 !border-teal px-3 text-sm font-semibold !text-foreground",
                    "aria-current": "page",
                  }}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <div className="mx-auto max-w-5xl px-4 pt-3">
        <Account />
        {saving && <p role="status" className="text-sm">Supabase에 저장하는 중…</p>}
      </div>
      <InstallApp />
      {saveError && (
        <p role="alert" className="mx-auto mt-3 max-w-5xl rounded-lg bg-warn-soft px-4 py-2 text-sm text-warn">
          {saveError}
        </p>
      )}

      <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-4 pb-10 pt-6 sm:pb-16">
        {ready ? <Outlet /> : <div className="h-64 animate-pulse rounded-xl bg-muted" aria-label="불러오는 중" />}
      </main>

      {/* 모바일: 하단 탭바(약 64px)에 가리지 않도록 아래 여백 확보 */}
      <footer
        className="border-t border-border px-4 pt-6 pb-[calc(5rem+env(safe-area-inset-bottom,0px))] text-center text-xs leading-relaxed text-muted-foreground sm:pb-6"
      >
        <p>저자 <strong className="text-foreground">김형래 박사</strong> · 총괄개발자 <strong className="text-foreground">방시원</strong></p>
        <p className="mt-1">
          <Link to="/credits" className="underline underline-offset-2 hover:text-foreground transition-colors">
            공동개발자 49명
          </Link>
          {" "}· 2026 아세아항공직업전문학교 KAI 항공기 기체제작실습 과정 AI 교육과정
        </p>
      </footer>

      {/* ── 모바일 하단 탭바 ── */}
      <nav
        aria-label="모바일 메뉴"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-card/95 backdrop-blur sm:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <ul className="flex justify-around">
          {NAV_MOBILE.map((n) => {
            const Icon = n.icon;
            return (
              <li key={n.to} className="flex-1">
                <Link
                  to={n.to}
                  activeOptions={{ exact: n.to === "/" }}
                  className="flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                  activeProps={{
                    className: "flex flex-col items-center gap-0.5 py-2 text-[10px] font-semibold text-teal",
                    "aria-current": "page",
                  }}
                >
                  <Icon className="h-5 w-5" aria-hidden />
                  <span>{n.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <StoreProvider>
        <HeadContent />
        <Shell />
      </StoreProvider>
    </QueryClientProvider>
  );
}
