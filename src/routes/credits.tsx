import { createFileRoute, Link } from "@tanstack/react-router";
import { Plane, Users, BookOpen, Code2, ChevronLeft, X, Download, Printer, Languages } from "lucide-react";
import { useState, useRef, useCallback } from "react";
import html2canvas from "html2canvas";

export const Route = createFileRoute("/credits")({
  component: CreditsPage,
});

const CONTRIBUTORS = [
  "강성산", "강태혁", "공민준", "구건우", "김경수",
  "김다니엘", "김동건", "김명철", "김민성", "김민찬",
  "김서연", "김수율", "김예현", "김우현", "김지용",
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

function Certificate({ info, lang }: { info: CertInfo; lang: Lang }) {
  const isKo = lang === "ko";
  return (
    <div
      id="cert-print-area"
      style={{
        width: 794,
        minHeight: 560,
        background: "#fff",
        border: "3px solid #1a3a7a",
        borderRadius: 12,
        padding: "48px 56px",
        fontFamily: isKo
          ? '"Noto Serif KR", "Nanum Myeongjo", serif'
          : '"Times New Roman", Georgia, serif',
        position: "relative",
        boxSizing: "border-box",
        color: "#0f1f4a",
      }}
    >
      {/* 모서리 장식 */}
      {["top-2 left-2", "top-2 right-2", "bottom-2 left-2", "bottom-2 right-2"].map((pos) => (
        <span
          key={pos}
          style={{
            position: "absolute",
            width: 24,
            height: 24,
            borderColor: "#1a3a7a",
            borderStyle: "solid",
            borderWidth: pos.includes("top") ? "3px 0 0 3px" : pos.includes("bottom") && pos.includes("left") ? "0 0 3px 3px" : "0 3px 3px 0",
            top: pos.includes("top") ? 10 : undefined,
            bottom: pos.includes("bottom") ? 10 : undefined,
            left: pos.includes("left") ? 10 : undefined,
            right: pos.includes("right") ? 10 : undefined,
          }}
        />
      ))}

      {/* 로고 */}
      <div style={{ textAlign: "center", marginBottom: 16 }}>
        <img
          src="/flightbook/asea-logo.webp"
          alt="아세아항공직업전문학교 로고"
          style={{ height: 72, objectFit: "contain" }}
          crossOrigin="anonymous"
        />
      </div>

      {/* 기관명 */}
      <div style={{ textAlign: "center", fontSize: 13, letterSpacing: "0.12em", color: "#1a3a7a", marginBottom: 20 }}>
        {isKo ? "아세아항공직업전문학교" : "ASEA College of Aviation Technology"}
      </div>

      {/* 제목 */}
      <div style={{
        textAlign: "center",
        fontSize: 30,
        fontWeight: 700,
        letterSpacing: "0.18em",
        borderTop: "1px solid #1a3a7a",
        borderBottom: "1px solid #1a3a7a",
        padding: "12px 0",
        marginBottom: 32,
      }}>
        {isKo ? "공동개발자 인증서" : "Certificate of Co-Developer"}
      </div>

      {/* 이름 */}
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <span style={{ fontSize: 13, letterSpacing: "0.08em", color: "#555" }}>
          {isKo ? "성  명" : "Name"}
        </span>
        <div style={{
          fontSize: 36,
          fontWeight: 700,
          letterSpacing: "0.25em",
          marginTop: 6,
          borderBottom: "2px solid #1a3a7a",
          display: "inline-block",
          paddingBottom: 4,
          minWidth: 200,
        }}>
          {info.name}
        </div>
      </div>

      {/* 본문 */}
      <div style={{ fontSize: 15, lineHeight: 1.95, textAlign: "center", marginBottom: 28, color: "#1a2a5a" }}>
        {isKo ? (
          <>
            위 사람은 <strong>2026년 KAI 항공기 기체제작실습 과정</strong> 중<br />
            <strong>AI 교육과정</strong>에서 항공기술영어 가이드북 개발에<br />
            공동개발자로 참여하여 그 업적이 탁월하였기에<br />
            이 인증서를 수여합니다.
          </>
        ) : (
          <>
            This certificate is awarded to the above-named individual<br />
            for outstanding contribution as a <strong>Co-Developer</strong><br />
            of the <strong>Aviation Technical English Guidebook</strong><br />
            in the <strong>AI Education Program</strong> of the 2026 KAI<br />
            Aircraft Airframe Manufacturing Practice Course.
          </>
        )}
      </div>

      {/* 과정 정보 */}
      <div style={{
        display: "flex",
        justifyContent: "center",
        gap: 40,
        fontSize: 13,
        color: "#334",
        marginBottom: 32,
        borderTop: "1px dashed #bbd",
        borderBottom: "1px dashed #bbd",
        padding: "10px 0",
      }}>
        <div>
          <span style={{ color: "#888", marginRight: 6 }}>{isKo ? "과정명" : "Program"}</span>
          {isKo ? "KAI 항공기 기체제작실습 AI 교육과정" : "KAI Aircraft Airframe Manufacturing AI Program"}
        </div>
        <div>
          <span style={{ color: "#888", marginRight: 6 }}>{isKo ? "교육기간" : "Period"}</span>
          {isKo ? "2026.10.26.(월) ~ 12.18.(금)" : "Oct. 26 – Dec. 18, 2026"}
        </div>
      </div>

      {/* 하단: 발급 정보 + 직인 자리 */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div style={{ fontSize: 12, color: "#555", lineHeight: 1.8 }}>
          <div>
            <span style={{ color: "#888", marginRight: 6 }}>{isKo ? "발급번호" : "No."}</span>
            {info.serial}
          </div>
          <div>
            <span style={{ color: "#888", marginRight: 6 }}>{isKo ? "발급일" : "Date"}</span>
            {todayStr(lang)}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 13, color: "#334", marginBottom: 4 }}>
            {isKo ? "아세아항공직업전문학교장" : "President, ASEA College of Aviation Technology"}
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: "0.12em" }}>
            {isKo ? "권오건" : "Kwon O-Geon"}
          </div>
          {/* 직인 자리 (보안 제한으로 이미지 미표시) */}
          <div style={{
            width: 72,
            height: 72,
            border: "1.5px dashed #bbb",
            borderRadius: "50%",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            marginTop: 6,
            fontSize: 11,
            color: "#bbb",
            letterSpacing: 0,
          }}>
            {isKo ? "직인" : "SEAL"}
          </div>
        </div>
      </div>
    </div>
  );
}

function CertModal({ info, onClose }: { info: CertInfo; onClose: () => void }) {
  const [lang, setLang] = useState<Lang>("ko");
  const [downloading, setDownloading] = useState(false);
  const certRef = useRef<HTMLDivElement>(null);

  const handleDownload = useCallback(async () => {
    const el = document.getElementById("cert-print-area");
    if (!el) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(el, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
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
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`
      <html><head><title>인증서_${info.name}</title>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@600;700&display=swap"/>
      <style>body{margin:0;padding:24px;background:#f5f5f5;}@media print{body{padding:0;background:#fff;}}</style>
      </head><body>${el.outerHTML}</body></html>`);
    w.document.close();
    w.focus();
    setTimeout(() => { w.print(); }, 600);
  }, [info.name]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="relative max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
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
        {/* 인증서 */}
        <div ref={certRef} className="p-6">
          <Certificate info={info} lang={lang} />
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
