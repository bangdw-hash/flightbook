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
interface CertInfo { name: string; serial: string; }

function todayStr(lang: Lang) {
  const d = new Date();
  if (lang === "en") return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
}

const INK = "#111111";
const GUNGSEO = '"ChosunGs", "Gungsuh", "궁서", "GungsuhChe", "궁서체", "Nanum Myeongjo", serif';
const SEAL_SIZE = 113; // 3cm @ 96dpi

// 샘플 상장(883×1249) 좌표를 A4(794×1123)로 환산한 중심 y값 기준 배치
function Line({ y, size, children, style }: {
  y: number; size: number; children: React.ReactNode; style?: React.CSSProperties;
}) {
  return (
    <div style={{
      position: "absolute", left: 0, right: 0, top: y - size * 0.6,
      textAlign: "center", fontSize: size, lineHeight: 1.2,
      whiteSpace: "nowrap", color: INK, ...style,
    }}>
      {children}
    </div>
  );
}

function Certificate({ info, lang }: { info: CertInfo; lang: Lang }) {
  const isKo = lang === "ko";
  const nameChars = isKo ? info.name.split("") : [info.name];

  return (
    <div id="cert-print-area" style={{
      width: 794, height: 1123, background: "#fff",
      position: "relative", overflow: "hidden",
      fontFamily: GUNGSEO, color: INK,
    }}>
      {/* 테두리 문양 (샘플 원본) + 상단 로고 */}
      <img src="/flightbook/cert-frame.webp" alt="" crossOrigin="anonymous" style={{
        position: "absolute", inset: 0, width: 794, height: 1123,
      }} />

      {/* 상단 로고 (고해상도) */}
      <img src="/flightbook/cert-logo.webp" alt="아세아항공직업전문학교" crossOrigin="anonymous" style={{
        position: "absolute", left: 335, top: 74, width: 126, height: 126, objectFit: "contain",
      }} />

      {/* 배경 워터마크 (13%) */}
      <img src="/flightbook/cert-logo.webp" alt="" crossOrigin="anonymous" style={{
        position: "absolute", left: 396 - 270, top: 640 - 270,
        width: 540, height: 540, objectFit: "contain", opacity: 0.13,
      }} />

      {/* 발급번호 / 발급일 */}
      <div style={{ position: "absolute", left: 126, top: 228, fontSize: 14 }}>
        {isKo ? "발급번호" : "No."}: {info.serial}
      </div>
      <div style={{ position: "absolute", right: 124, top: 228, fontSize: 14 }}>
        {isKo ? "발급일" : "Date"}: {todayStr(lang)}
      </div>

      {/* 제목 */}
      <Line y={324} size={isKo ? 56 : 38} style={{ letterSpacing: isKo ? "0.06em" : "0.02em" }}>
        {isKo ? "공동개발자 인증서" : "Certificate of Co-Developer"}
      </Line>
      <Line y={389} size={16} style={{ letterSpacing: "0.12em" }}>
        {isKo ? "CERTIFICATE OF CO-DEVELOPER" : "공동개발자 인증서"}
      </Line>

      {/* 성명 + 밑줄 */}
      <div style={{
        position: "absolute", left: 187, width: 418, top: 469 - 34, height: 68,
        display: "flex", alignItems: "center",
        justifyContent: nameChars.length > 1 ? "space-evenly" : "center",
        fontSize: isKo ? 54 : 44,
      }}>
        {nameChars.map((c, i) => <span key={i}>{c}</span>)}
      </div>
      <div style={{ position: "absolute", left: 187, width: 418, top: 512, height: 3.5, background: INK }} />

      {/* 본문 */}
      {isKo ? (
        <>
          <Line y={573} size={23}>위 사람은 2026년 KAI 항공기기체제작실습과정 중</Line>
          <Line y={613} size={23}>AI교육과정에서 항공기술영어 가이드북 개발에</Line>
          <Line y={654} size={23}>공동개발자로 참여하여 그 업적이 탁월하였기에</Line>
          <Line y={694} size={23}>이 인증서를 수여합니다.</Line>
        </>
      ) : (
        <>
          <Line y={573} size={19}>This is to certify that the above-named person</Line>
          <Line y={613} size={19}>participated as a Co-Developer of the Aviation Technical</Line>
          <Line y={654} size={19}>English Guidebook in the AI Program of the 2026 KAI Aircraft</Line>
          <Line y={694} size={19}>Airframe Manufacturing Practice Course with distinction.</Line>
        </>
      )}

      {/* 과정 정보 */}
      <div style={{ position: "absolute", left: 121, top: 744, fontSize: 18, lineHeight: "38px", whiteSpace: "nowrap" }}>
        <div>□ {isKo ? "과정명: KAI 항공기기체제작실습과정 AI교육과정" : "Course: KAI Aircraft Airframe Manufacturing AI Program"}</div>
        <div>□ {isKo ? "교육기간: 2026.10.26.(월) ~ 12.18.(금)" : "Period: Oct. 26, 2026 ~ Dec. 18, 2026"}</div>
      </div>

      {/* 학교장 + 직인 (3cm×3cm, (인) 위에 날인) */}
      <div style={{
        position: "absolute", left: 0, right: 0, top: 899 - 18,
        display: "flex", justifyContent: "center", alignItems: "center",
        fontSize: isKo ? 28 : 22, letterSpacing: isKo ? "0.04em" : 0, whiteSpace: "nowrap",
      }}>
        <span>{isKo ? "아세아항공직업전문학교장" : "President, ASEA College of Aviation"}</span>
        <span style={{ position: "relative", marginLeft: 28 }}>
          (인)
          <img src="/flightbook/seal.png" alt="" crossOrigin="anonymous"
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            style={{
              position: "absolute", left: "50%", top: "50%",
              width: SEAL_SIZE, height: SEAL_SIZE,
              transform: "translate(-50%,-50%)",
              objectFit: "contain", mixBlendMode: "multiply",
            }} />
        </span>
      </div>
    </div>
  );
}

function useCertScale() {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const update = () => {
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
        scale: 2, useCORS: true, backgroundColor: "#ffffff", width: 794, height: 1123,
      });
      const link = document.createElement("a");
      link.download = `공동개발자인증서_${info.name}.jpg`;
      link.href = canvas.toDataURL("image/jpeg", 0.95);
      link.click();
    } finally { setDownloading(false); }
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
      <link href="https://fonts.googleapis.com/css2?family=Nanum+Myeongjo:wght@400;700;800&display=swap" rel="stylesheet"/>
      <style>@font-face{font-family:"ChosunGs";src:url("https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_20-04@1.0/ChosunGs.woff") format("woff")}</style>
      <style>@page{size:A4 portrait;margin:0}body{margin:0;padding:0}img{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style>
      </head><body>${el.outerHTML}</body></html>`);
    doc.close();
    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => { document.body.removeChild(iframe); }, 1500);
    }, 1000);
  }, [info.name]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="relative w-full max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl"
        style={{ maxWidth: `${794 + 32}px` }}>
        {/* 툴바 */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b bg-white px-4 py-2">
          <div className="flex gap-2">
            <button onClick={() => setLang("ko")} className={`btn text-sm ${lang === "ko" ? "btn-primary" : "btn-outline"}`}>
              한국어
            </button>
            <button onClick={() => setLang("en")} className={`btn text-sm ${lang === "en" ? "btn-primary" : "btn-outline"}`}>
              <Languages className="h-4 w-4" /> English
            </button>
          </div>
          <div className="flex gap-2">
            <button onClick={handleDownload} disabled={downloading} className="btn btn-teal text-sm">
              <Download className="h-4 w-4" />
              {downloading ? "저장 중…" : "JPG 저장"}
            </button>
            <button onClick={handlePrint} className="btn btn-outline text-sm">
              <Printer className="h-4 w-4" /> 인쇄
            </button>
            <button onClick={onClose} className="btn btn-ghost btn-icon">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        {/* 인증서 */}
        <div ref={certRef} style={{
          padding: "16px",
          width: 794 * scale + 32,
          height: 1123 * scale + 32,
          overflow: "hidden", flexShrink: 0,
        }}>
          <div style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: 794, height: 1123 }}>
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

      <div className="text-center mb-10">
        <div className="inline-grid h-16 w-16 place-items-center rounded-2xl bg-ink text-ink-foreground mb-4">
          <Plane className="h-8 w-8 -rotate-45" />
        </div>
        <h1 className="font-serif text-3xl font-bold mb-2">항공기술영어 가이드북</h1>
        <p className="text-sm text-muted-foreground">Aviation Technical English Guidebook</p>
      </div>

      <div className="rounded-2xl border border-border bg-gradient-to-br from-sky-50 to-indigo-50 p-6 mb-10 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-500 mb-3">Project Background</p>
        <p className="font-semibold text-base leading-relaxed mb-2">
          2026 아세아항공직업전문학교 KAI 항공기 기체제작실습 과정
        </p>
        <p className="text-sm text-muted-foreground leading-relaxed">
          본 가이드북은 KAI 항공기 기체제작실습 과정의 <strong className="text-foreground">AI 교육과정</strong>에서 생산한 개발품으로,
          수강생 전원이 AI 도구를 활용한 디지털 콘텐츠 개발에 직접 참여하였습니다.
        </p>
      </div>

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
              <button key={name} onClick={() => setSelected({ name, serial })}
                className="rounded-lg bg-muted px-3 py-2 text-center text-sm font-medium hover:bg-indigo-50 hover:text-indigo-700 transition-colors cursor-pointer">
                {name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8 text-center">
        <p className="text-xs text-muted-foreground">
          © 2026 아세아항공직업전문학교 · KAI 항공기 기체제작실습 과정 AI 교육과정 공동 개발
        </p>
      </div>

      {selected && <CertModal info={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
