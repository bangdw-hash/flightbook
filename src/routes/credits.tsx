import { createFileRoute, Link } from "@tanstack/react-router";
import { Plane, Users, BookOpen, Code2, ChevronLeft, X, Download, Printer, Languages } from "lucide-react";
import { useState, useRef, useCallback, useEffect } from "react";
import html2canvas from "html2canvas";

export const Route = createFileRoute("/credits")({
  component: CreditsPage,
});

const CONTRIBUTORS = [
  "강성산", "강태혁", "공민준", "구건우", "김경수",
  "김다니엘", "김동건", "김명철", "김민성", "김민찬",
  "김서연", "김수율", "김예현", "김우현", "김지웅",
  "김진호", "김차현", "김태건", "김태령", "김태형",
  "김한율", "김현우", "박기범", "박은혁", "박재현",
  "박주안", "박주영", "박진우", "방민기", "배규연",
  "서민우", "손민욱", "신정민", "엄한결", "육동호",
  "이기문", "이도훈", "이산", "이상오", "이환희",
  "임규빈", "장준환", "정민석", "정민재", "조재민",
  "채은서", "최진서", "한의종", "홍석준",
];

type Lang = "ko" | "en";

interface CertInfo {
  name: string;
  serial: string;
}

function todayStr(lang: Lang) {
  const d = new Date();
  if (lang === "en") {
    return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  }
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
}

// ── 색상 상수 ──
const GOLD = "#b8860b";
const GOLD_LIGHT = "#c9a84c";
const NAVY = "#0f1f56";
const NAVY2 = "#1a2a5a";
const NAVY3 = "#1a3070";
const SERIF_KO = '"Noto Serif KR", "Nanum Myeongjo", serif';
const CINZEL = '"Cinzel", "Times New Roman", serif';

const dividerStyle: React.CSSProperties = {
  width: "100%",
  height: 2,
  background: `linear-gradient(90deg, transparent, ${GOLD} 20%, #f0d060 50%, ${GOLD} 80%, transparent)`,
  margin: "8px 0",
};
const dividerThinStyle: React.CSSProperties = {
  width: "100%",
  height: 1,
  background: `linear-gradient(90deg, transparent, ${GOLD_LIGHT} 20%, #e8c060 50%, ${GOLD_LIGHT} 80%, transparent)`,
  margin: "3px 0",
};

function CornerSvg() {
  return (
    <svg viewBox="0 0 54 54" fill="none" style={{ width: "100%", height: "100%" }}>
      <path d="M5 50L5 5L50 5" stroke={GOLD} strokeWidth="3" fill="none" />
      <path d="M5 38L5 18M18 5L38 5" stroke={GOLD_LIGHT} strokeWidth="1.2" fill="none" />
      <circle cx="5" cy="5" r="3.5" fill={GOLD} />
      <path d="M14 5Q5 5 5 14" stroke={GOLD_LIGHT} strokeWidth="1.5" fill="none" />
    </svg>
  );
}

type CornerPos = { top?: number; bottom?: number; left?: number; right?: number; transform?: string };

const CORNERS: CornerPos[] = [
  { top: 9, left: 9 },
  { top: 9, right: 9, transform: "scaleX(-1)" },
  { bottom: 9, left: 9, transform: "scaleY(-1)" },
  { bottom: 9, right: 9, transform: "scale(-1,-1)" },
];

function Certificate({ info, lang }: { info: CertInfo; lang: Lang }) {
  const isKo = lang === "ko";

  return (
    <div
      id="cert-print-area"
      style={{
        width: 794,
        height: 1123,
        background: "#fff",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        boxSizing: "border-box",
      }}
    >
      {/* 배경 그라디언트 */}
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(160deg,rgba(10,30,80,.05) 0%,transparent 55%),linear-gradient(0deg,rgba(10,30,80,.04) 0%,transparent 45%)",
        pointerEvents: "none",
      }} />

      {/* 배경 워터마크 로고 */}
      <img
        src="/flightbook/asea-logo.webp"
        alt=""
        crossOrigin="anonymous"
        style={{
          position: "absolute",
          top: "50%", left: "50%",
          transform: "translate(-50%,-50%)",
          width: 500, height: 500,
          opacity: 0.06,
          filter: "blur(1.5px) grayscale(100%)",
          objectFit: "contain",
          pointerEvents: "none",
        }}
      />

      {/* 이중 테두리 */}
      <div style={{ position: "absolute", inset: 16, border: `3.5px solid ${GOLD}`, pointerEvents: "none" }} />
      <div style={{ position: "absolute", inset: 25, border: `1px solid ${GOLD_LIGHT}`, pointerEvents: "none" }} />

      {/* 모서리 장식 */}
      {CORNERS.map((pos, i) => (
        <div key={i} style={{ position: "absolute", width: 54, height: 54, pointerEvents: "none", ...pos }}>
          <CornerSvg />
        </div>
      ))}

      {/* 본문 */}
      <div style={{
        position: "relative",
        zIndex: 2,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "52px 72px 48px",
        height: "100%",
        boxSizing: "border-box",
      }}>
        {/* 상단 로고 */}
        <img
          src="/flightbook/asea-logo.webp"
          alt="아세아항공직업전문학교 로고"
          crossOrigin="anonymous"
          style={{ height: 84, objectFit: "contain", marginBottom: 12 }}
        />

        {/* 기관명 */}
        <div style={{
          fontFamily: isKo ? SERIF_KO : CINZEL,
          fontSize: isKo ? 16 : 13,
          fontWeight: 700,
          letterSpacing: "0.22em",
          color: NAVY3,
          textAlign: "center",
          marginBottom: 6,
        }}>
          {isKo ? "아세아항공직업전문학교" : "ASEA College of Aviation Technology"}
        </div>

        <div style={dividerStyle} />
        <div style={dividerThinStyle} />

        {/* 제목 */}
        <div style={{ textAlign: "center", padding: "20px 0 14px", width: "100%" }}>
          <span style={{
            fontFamily: isKo ? SERIF_KO : CINZEL,
            fontSize: isKo ? 46 : 30,
            fontWeight: 900,
            letterSpacing: isKo ? "0.35em" : "0.18em",
            color: NAVY,
            display: "block",
            lineHeight: 1.1,
          }}>
            {isKo ? "공동개발자 인증서" : "Certificate of Co-Developer"}
          </span>
          {isKo && (
            <span style={{
              fontFamily: CINZEL,
              fontSize: 15,
              fontWeight: 400,
              letterSpacing: "0.16em",
              color: "#3a5090",
              marginTop: 10,
              display: "block",
            }}>
              Certificate of Co-Developer
            </span>
          )}
        </div>

        <div style={dividerThinStyle} />
        <div style={dividerStyle} />

        {/* 성명 */}
        <div style={{ textAlign: "center", padding: "26px 0 18px", width: "100%" }}>
          <div style={{
            fontSize: 14,
            fontWeight: 600,
            letterSpacing: "0.3em",
            color: "#999",
            fontFamily: SERIF_KO,
            marginBottom: 10,
          }}>
            {isKo ? "성  명" : "Name"}
          </div>
          <div style={{
            fontFamily: isKo ? SERIF_KO : CINZEL,
            fontSize: isKo ? 56 : 44,
            fontWeight: 900,
            letterSpacing: isKo ? "0.45em" : "0.2em",
            color: NAVY,
            display: "inline-block",
            paddingBottom: 10,
            borderBottom: `2.5px solid ${GOLD}`,
            minWidth: 280,
          }}>
            {isKo ? info.name.split("").join("  ") : info.name}
          </div>
        </div>

        {/* 본문 텍스트 */}
        <div style={{
          fontFamily: isKo ? SERIF_KO : CINZEL,
          fontSize: isKo ? 20 : 17,
          fontWeight: 400,
          lineHeight: 2.15,
          textAlign: "center",
          color: NAVY2,
          padding: "20px 0 14px",
          width: "100%",
        }}>
          {isKo ? (
            <>
              위 사람은 <strong style={{ fontWeight: 700, color: NAVY }}>2026년 KAI 항공기 기체제작실습 과정</strong> 중<br />
              <strong style={{ fontWeight: 700, color: NAVY }}>AI 교육과정</strong>에서 항공기술영어 가이드북 개발에<br />
              공동개발자로 참여하여 그 업적이 탁월하였기에<br />
              이 인증서를 수여합니다.
            </>
          ) : (
            <>
              This certificate is awarded to the above-named individual<br />
              for outstanding contribution as a <strong style={{ fontWeight: 700, color: NAVY }}>Co-Developer</strong><br />
              of the <strong style={{ fontWeight: 700, color: NAVY }}>Aviation Technical English Guidebook</strong><br />
              in the <strong style={{ fontWeight: 700, color: NAVY }}>AI Education Program</strong><br />
              of the 2026 KAI Aircraft Airframe Manufacturing Practice Course.
            </>
          )}
        </div>

        {/* 과정 정보 박스 */}
        <div style={{
          width: "100%",
          border: "1px solid rgba(184,134,11,.4)",
          background: "linear-gradient(135deg,rgba(184,134,11,.04),rgba(26,48,112,.04))",
          borderRadius: 4,
          padding: "18px 32px",
          display: "flex",
          justifyContent: "center",
          gap: 52,
          margin: "4px 0 16px",
          boxSizing: "border-box",
        }}>
          {[
            {
              label: isKo ? "과 정 명" : "PROGRAM",
              val: isKo ? "KAI 항공기 기체제작실습 AI 교육과정" : "KAI Aircraft Airframe Manufacturing AI Program",
            },
            {
              label: isKo ? "교 육 기 간" : "PERIOD",
              val: isKo ? "2026.10.26.(월) ~ 12.18.(금)" : "Oct. 26 – Dec. 18, 2026",
            },
          ].map(({ label, val }) => (
            <div key={label} style={{ textAlign: "center" }}>
              <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.18em", color: GOLD, fontFamily: SERIF_KO, display: "block", marginBottom: 5 }}>
                {label}
              </span>
              <span style={{ fontSize: 15, fontWeight: 600, color: NAVY2, fontFamily: SERIF_KO, letterSpacing: "0.05em" }}>
                {val}
              </span>
            </div>
          ))}
        </div>

        <div style={dividerStyle} />

        {/* 하단: 발급정보 + 발급명의 */}
        <div style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginTop: "auto",
          paddingTop: 20,
        }}>
          {/* 발급 정보 */}
          <div style={{ fontFamily: SERIF_KO }}>
            {([
              [isKo ? "발 급 번 호" : "No.", info.serial],
              [isKo ? "발  급  일" : "Date", todayStr(lang)],
              [isKo ? "교 육 기 관" : "Institution", isKo ? "아세아항공직업전문학교" : "ASEA College of Aviation Technology"],
            ] as [string, string][]).map(([label, val]) => (
              <div key={label} style={{ fontSize: 13, color: "#666", lineHeight: 2 }}>
                <span style={{ color: "#aaa", marginRight: 8, fontSize: 12, letterSpacing: "0.08em" }}>{label}</span>
                {val}
              </div>
            ))}
          </div>

          {/* 발급명의 */}
          <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 7 }}>
            <img
              src="/flightbook/asea-logo.webp"
              alt="ASEA"
              crossOrigin="anonymous"
              style={{ height: 54, objectFit: "contain" }}
            />
            <div style={{ fontFamily: SERIF_KO, fontSize: 15, fontWeight: 600, letterSpacing: "0.18em", color: NAVY2 }}>
              {isKo ? "아세아항공직업전문학교장" : "President, ASEA College of Aviation Technology"}
            </div>
            <div style={{ fontFamily: isKo ? SERIF_KO : CINZEL, fontSize: isKo ? 24 : 20, fontWeight: 700, letterSpacing: "0.28em", color: NAVY }}>
              {isKo ? "권  오  건" : "Kwon Oh-Gun"}
            </div>
            {isKo && (
              <div style={{ fontFamily: CINZEL, fontSize: 13, fontWeight: 400, letterSpacing: "0.12em", color: "#3a5090" }}>
                Kwon Oh-Gun
              </div>
            )}
            <div style={{
              width: 82, height: 82,
              border: "1.5px dashed #ccc",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 12,
              color: "#bbb",
              fontFamily: SERIF_KO,
            }}>
              {isKo ? "직  인" : "SEAL"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function useCertScale() {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const update = () => {
      // overlay p-4 (16×2=32) + 인증서 wrapper padding (16×2=32) = 64px
      const totalPad = 64;
      const avail = Math.min(window.innerWidth - totalPad, 794);
      setScale(Math.max(0.3, avail / 794));
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return scale;
}

function CertModal({ info, onClose }: { info: CertInfo; onClose: () => void }) {
  const [lang, setLang] = useState<Lang>("ko");
  const [downloading, setDownloading] = useState(false);
  const certRef = useRef<HTMLDivElement>(null);
  const scale = useCertScale();

  const handleDownload = useCallback(async () => {
    const el = document.getElementById("cert-print-area");
    if (!el) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(el, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        width: 794,
        height: 1123,
      });
      const link = document.createElement("a");
      link.download = `공동개발자인증서_${info.name}.jpg`;
      link.href = canvas.toDataURL("image/jpeg", 0.95);
      link.click();
    } finally {
      setDownloading(false);
    }
  }, [info.name]);

  const handlePrint = useCallback(() => {
    const el = document.getElementById("cert-print-area");
    if (!el) return;
    const iframe = document.createElement("iframe");
    iframe.style.cssText = "position:fixed;top:-9999px;left:-9999px;width:794px;height:1123px;border:none;";
    document.body.appendChild(iframe);
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) { document.body.removeChild(iframe); return; }
    doc.open();
    doc.write(`<!DOCTYPE html><html><head><title>인증서_${info.name}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com"/>
      <link href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;600;700;900&family=Cinzel:wght@400;600;700&display=swap" rel="stylesheet"/>
      <style>
        @page { size: A4 portrait; margin: 0; }
        body { margin: 0; padding: 0; }
        img { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      </style>
      </head><body>${el.outerHTML}</body></html>`);
    doc.close();
    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => { document.body.removeChild(iframe); }, 1500);
    }, 1000);
  }, [info.name]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="relative w-full max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl" style={{ maxWidth: `${794 + 32}px` }}>
        {/* 툴바 */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b bg-white px-4 py-2">
          <div className="flex gap-2">
            <button
              onClick={() => setLang("ko")}
              className={`btn text-sm ${lang === "ko" ? "btn-primary" : "btn-outline"}`}
            >
              한국어
            </button>
            <button
              onClick={() => setLang("en")}
              className={`btn text-sm ${lang === "en" ? "btn-primary" : "btn-outline"}`}
            >
              <Languages className="h-4 w-4" />
              English
            </button>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="btn btn-teal text-sm"
            >
              <Download className="h-4 w-4" />
              {downloading ? "저장 중…" : "JPG 저장"}
            </button>
            <button onClick={handlePrint} className="btn btn-outline text-sm">
              <Printer className="h-4 w-4" />
              인쇄
            </button>
            <button onClick={onClose} className="btn btn-ghost btn-icon">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        {/* 인증서 — 모바일 scale down */}
        <div
          ref={certRef}
          style={{
            padding: "16px",
            width: 794 * scale + 32,
            height: 1123 * scale + 32,
            overflow: "hidden",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              transform: `scale(${scale})`,
              transformOrigin: "top left",
              width: 794,
              height: 1123,
            }}
          >
            <Certificate info={info} lang={lang} />
          </div>
        </div>
      </div>
    </div>
  );
}

function CreditsPage() {
  const [selected, setSelected] = useState<CertInfo | null>(null);

  return (
    <div className="mx-auto max-w-3xl pb-16">
      <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-8">
        <ChevronLeft className="h-4 w-4" />
        돌아가기
      </Link>

      {/* 헤더 */}
      <div className="text-center mb-10">
        <div className="inline-grid h-16 w-16 place-items-center rounded-2xl bg-ink text-ink-foreground mb-4">
          <Plane className="h-8 w-8 -rotate-45" />
        </div>
        <h1 className="font-serif text-3xl font-bold mb-2">항공기술영어 가이드북</h1>
        <p className="text-sm text-muted-foreground">Aviation Technical English Guidebook</p>
      </div>

      {/* 프로젝트 개요 */}
      <div className="rounded-2xl border border-border bg-gradient-to-br from-sky-50 to-indigo-50 p-6 mb-10 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-500 mb-3">Project Background</p>
        <p className="font-semibold text-base leading-relaxed mb-2">
          2026 아세아항공직업전문학교 KAI 항공기 기체제작실습 과정
        </p>
        <p className="text-sm text-muted-foreground leading-relaxed">
          본 가이드북은 KAI 항공기 기체제작실습 과정의 <strong className="text-foreground">AI 교육과정</strong>에서 생산한 개발품으로,
          수강생 전원이 AI 도구를 활용한 디지털 콘텐츠 개발에 직접 참여하였습니다.
          각자의 현장 경험과 학습 데이터를 바탕으로 완성된 이 결과물은
          단순한 학습 자료를 넘어, <strong className="text-foreground">교육과정의 혁신적 성과물</strong>로 공식 인정받습니다.
          공동개발자로 이름을 올린 모든 분의 기여와 업적을 이 자리에 기립니다.
        </p>
      </div>

      {/* 저자 / 총괄개발자 */}
      <div className="grid gap-4 sm:grid-cols-2 mb-12">
        <div className="rounded-2xl border border-border bg-card p-6 text-center">
          <div className="inline-grid h-12 w-12 place-items-center rounded-xl bg-sky-50 text-sky-600 mb-3">
            <BookOpen className="h-6 w-6" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">저자</p>
          <p className="font-serif text-xl font-bold">김형래 박사</p>
          <p className="mt-1 text-sm text-muted-foreground">『항공기술영어 회화 편』</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6 text-center">
          <div className="inline-grid h-12 w-12 place-items-center rounded-xl bg-teal-50 text-teal-600 mb-3">
            <Code2 className="h-6 w-6" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">총괄개발자</p>
          <p className="font-serif text-xl font-bold">방시원</p>
          <p className="mt-1 text-sm text-muted-foreground">아세아항공직업전문학교</p>
        </div>
      </div>

      {/* 공동개발자 */}
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="inline-grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-semibold text-lg">공동개발자</h2>
            <p className="text-sm text-muted-foreground">
              {CONTRIBUTORS.length}명 · 이름을 클릭하면 인증서를 발급받을 수 있습니다
            </p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
          {CONTRIBUTORS.map((name, i) => {
            const serial = `2026-KAI-${String(i + 1).padStart(3, "0")}`;
            return (
              <button
                key={name}
                onClick={() => setSelected({ name, serial })}
                className="rounded-lg bg-muted px-3 py-2 text-center text-sm font-medium hover:bg-indigo-50 hover:text-indigo-700 transition-colors cursor-pointer"
              >
                {name}
              </button>
            );
          })}
        </div>
      </div>

      {/* 하단 */}
      <div className="mt-8 text-center space-y-1">
        <p className="text-xs text-muted-foreground">
          © 2026 아세아항공직업전문학교 · KAI 항공기 기체제작실습 과정 AI 교육과정 공동 개발
        </p>
        <p className="text-xs text-muted-foreground">
          본 가이드북의 모든 콘텐츠는 교육 목적으로 제작되었으며, 수강생의 공동 저작물로 인정됩니다.
        </p>
      </div>

      {/* 인증서 모달 */}
      {selected && (
        <CertModal info={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
