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

const GOLD = "#b8860b";
const GOLD_LIGHT = "#c9a84c";
const GOLD_BRIGHT = "#f0d060";
const NAVY = "#0f1f56";
const RED_SEAL = "rgba(180,40,60,0.88)";
const GUNSEOCHE = '"Nanum Myeongjo", "BatangChe", "Batang", "Noto Serif KR", serif';
const CINZEL = '"Cinzel", "Times New Roman", serif';

const dividerStyle: React.CSSProperties = {
  width: "100%", height: 2,
  background: `linear-gradient(90deg,transparent 0%,${GOLD} 15%,${GOLD_BRIGHT} 50%,${GOLD} 85%,transparent 100%)`,
  margin: "6px 0",
};
const dividerThinStyle: React.CSSProperties = {
  width: "100%", height: 1,
  background: `linear-gradient(90deg,transparent 0%,${GOLD_LIGHT} 20%,${GOLD_BRIGHT} 50%,${GOLD_LIGHT} 80%,transparent 100%)`,
  margin: "2px 0",
};

function CertBorderSVG() {
  const petals = [0,45,90,135,180,225,270,315];
  function Flower({ cx, cy }: { cx: number; cy: number }) {
    return (
      <g>
        <circle cx={cx} cy={cy} r={10} fill={GOLD} opacity={0.9} />
        <circle cx={cx} cy={cy} r={5.5} fill={GOLD_BRIGHT} />
        <circle cx={cx} cy={cy} r={2.5} fill={GOLD} />
        {petals.map((a) => {
          const rad = (a * Math.PI) / 180;
          const px = cx + Math.sin(rad) * 8;
          const py = cy - Math.cos(rad) * 8;
          return (
            <ellipse key={a} cx={px} cy={py} rx={2.8} ry={5.5} fill={GOLD_LIGHT}
              transform={`rotate(${a} ${px} ${py})`} />
          );
        })}
      </g>
    );
  }
  return (
    <svg viewBox="0 0 794 1123" xmlns="http://www.w3.org/2000/svg"
      style={{ position: "absolute", inset: 0, width: 794, height: 1123, pointerEvents: "none" }}>
      <defs>
        <pattern id="florPat" x="0" y="0" width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="14" cy="14" r="3.2" fill={GOLD} />
          <ellipse cx="14" cy="8"  rx="2.4" ry="5"   fill={GOLD_LIGHT} />
          <ellipse cx="14" cy="20" rx="2.4" ry="5"   fill={GOLD_LIGHT} />
          <ellipse cx="8"  cy="14" rx="5"   ry="2.4" fill={GOLD_LIGHT} />
          <ellipse cx="20" cy="14" rx="5"   ry="2.4" fill={GOLD_LIGHT} />
          <ellipse cx="9.5"  cy="9.5"  rx="1.8" ry="4" fill={GOLD} transform="rotate(45  9.5  9.5)" />
          <ellipse cx="18.5" cy="9.5"  rx="1.8" ry="4" fill={GOLD} transform="rotate(-45 18.5  9.5)" />
          <ellipse cx="9.5"  cy="18.5" rx="1.8" ry="4" fill={GOLD} transform="rotate(-45  9.5 18.5)" />
          <ellipse cx="18.5" cy="18.5" rx="1.8" ry="4" fill={GOLD} transform="rotate(45  18.5 18.5)" />
        </pattern>
        <pattern id="chainPat" x="0" y="0" width="16" height="16" patternUnits="userSpaceOnUse">
          <rect x="2" y="2" width="12" height="12" fill="none" stroke={GOLD} strokeWidth="1.2" rx="2" />
          <circle cx="8" cy="8" r="2" fill={GOLD_LIGHT} />
        </pattern>
        <mask id="borderMask">
          <rect x="6"  y="6"  width="782" height="1111" fill="white" />
          <rect x="34" y="34" width="726" height="1055" fill="black" />
        </mask>
        <mask id="outerMask">
          <rect x="6"  y="6"  width="782" height="1111" fill="white" />
          <rect x="14" y="14" width="766" height="1095" fill="black" />
        </mask>
      </defs>

      {/* 외곽 체인 띠 */}
      <rect x="0" y="0" width="794" height="1123" fill="url(#chainPat)" mask="url(#outerMask)" opacity="0.75" />
      {/* 꽃 패턴 메인 테두리 */}
      <rect x="0" y="0" width="794" height="1123" fill="url(#florPat)" mask="url(#borderMask)" opacity="0.85" />

      {/* 테두리 선 */}
      <rect x="6"  y="6"  width="782" height="1111" fill="none" stroke={GOLD}       strokeWidth="2.5" />
      <rect x="34" y="34" width="726" height="1055" fill="none" stroke={GOLD}       strokeWidth="2" />
      <rect x="40" y="40" width="714" height="1043" fill="none" stroke={GOLD_LIGHT} strokeWidth="0.8" />

      {/* 모서리 꽃 (4개) */}
      <Flower cx={34} cy={34} />
      <Flower cx={760} cy={34} />
      <Flower cx={34} cy={1089} />
      <Flower cx={760} cy={1089} />
    </svg>
  );
}

function Certificate({ info, lang }: { info: CertInfo; lang: Lang }) {
  const isKo = lang === "ko";
  const SEAL_SIZE = 113; // 3cm @ 96dpi

  return (
    <div id="cert-print-area" style={{
      width: 794, height: 1123,
      background: "#fff",
      position: "relative", overflow: "hidden",
      display: "flex", flexDirection: "column",
      boxSizing: "border-box",
      fontFamily: GUNSEOCHE,
    }}>
      {/* 배경 그라디언트 */}
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(160deg,rgba(10,30,80,.04) 0%,transparent 50%),linear-gradient(0deg,rgba(10,30,80,.03) 0%,transparent 50%)",
        pointerEvents: "none",
      }} />

      {/* 배경 워터마크 로고 — 13% */}
      <img src="/flightbook/asea-logo.webp" alt="" crossOrigin="anonymous" style={{
        position: "absolute", top: "50%", left: "50%",
        transform: "translate(-50%,-50%)",
        width: 480, height: 480,
        opacity: 0.13,
        filter: "blur(0.5px) grayscale(100%)",
        objectFit: "contain", pointerEvents: "none",
      }} />

      {/* 금색 꽃 테두리 */}
      <CertBorderSVG />

      {/* 본문 */}
      <div style={{
        position: "relative", zIndex: 2,
        display: "flex", flexDirection: "column", alignItems: "center",
        padding: "54px 72px 44px", height: "100%", boxSizing: "border-box",
      }}>

        {/* 로고 */}
        <img src="/flightbook/asea-logo.webp" alt="아세아항공직업전문학교 로고" crossOrigin="anonymous"
          style={{ height: 80, objectFit: "contain", marginBottom: 10 }} />

        {/* 발급번호 / 발급일 */}
        <div style={{
          width: "100%", display: "flex", justifyContent: "space-between",
          fontSize: 13, color: "#555", fontFamily: GUNSEOCHE, letterSpacing: "0.08em",
          marginBottom: 14, paddingLeft: 4, paddingRight: 4,
        }}>
          <span>발급번호: {info.serial}</span>
          <span>발급일: {todayStr(lang)}</span>
        </div>

        <div style={dividerStyle} />
        <div style={dividerThinStyle} />

        {/* 제목 */}
        <div style={{ textAlign: "center", padding: "16px 0 10px", width: "100%" }}>
          <span style={{
            fontFamily: GUNSEOCHE,
            fontSize: isKo ? 48 : 30,
            fontWeight: isKo ? 800 : 700,
            letterSpacing: isKo ? "0.4em" : "0.1em",
            color: NAVY,
            display: "block", lineHeight: 1.1,
          }}>
            {isKo ? "공동개발자 인증서" : "Certificate of Co-Developer"}
          </span>
          {isKo && (
            <span style={{
              fontFamily: CINZEL, fontSize: 15, fontWeight: 400,
              letterSpacing: "0.14em", color: "#3a5090",
              marginTop: 8, display: "block",
            }}>
              CERTIFICATE OF CO-DEVELOPER
            </span>
          )}
        </div>

        <div style={dividerThinStyle} />
        <div style={dividerStyle} />

        {/* 성명 */}
        <div style={{ textAlign: "center", padding: "20px 0 14px", width: "100%" }}>
          <div style={{
            fontFamily: GUNSEOCHE,
            fontSize: isKo ? 54 : 42,
            fontWeight: 800,
            letterSpacing: isKo ? "0.5em" : "0.2em",
            color: NAVY,
            display: "inline-block",
            paddingBottom: 10,
            borderBottom: `2.5px solid ${GOLD}`,
            minWidth: 240,
          }}>
            {isKo ? info.name.split("").join("  ") : info.name}
          </div>
        </div>

        <div style={dividerStyle} />

        {/* 본문 */}
        <div style={{
          fontFamily: GUNSEOCHE,
          fontSize: isKo ? 19 : 16,
          fontWeight: 400, lineHeight: 2.2,
          textAlign: "center", color: "#1a1a3a",
          padding: "16px 0 12px", width: "100%",
        }}>
          {isKo ? (
            <>
              위 사람은 <strong style={{ fontWeight: 700 }}>2026년 KAI 항공기기체제작실습과정</strong> 중<br />
              <strong style={{ fontWeight: 700 }}>AI교육과정</strong>에서 항공기술영어 가이드북 개발에<br />
              공동개발자로 참여하여 그 업적이 탁월하였기에<br />
              이 인증서를 수여합니다.
            </>
          ) : (
            <>
              This certificate is awarded to the above-named individual<br />
              for outstanding contribution as a <strong style={{ fontWeight: 700 }}>Co-Developer</strong><br />
              of the <strong style={{ fontWeight: 700 }}>Aviation Technical English Guidebook</strong><br />
              in the <strong style={{ fontWeight: 700 }}>AI Education Program</strong><br />
              of the 2026 KAI Aircraft Airframe Manufacturing Practice Course.
            </>
          )}
        </div>

        {/* 과정 정보 — 체크박스 스타일 */}
        <div style={{
          width: "100%",
          border: `1px solid rgba(184,134,11,.35)`,
          background: "linear-gradient(135deg,rgba(184,134,11,.03),rgba(26,48,112,.03))",
          borderRadius: 3, padding: "14px 28px",
          margin: "6px 0 10px", boxSizing: "border-box",
        }}>
          {isKo ? (
            <>
              <div style={{ fontFamily: GUNSEOCHE, fontSize: 15, color: "#1a1a3a", lineHeight: 2.0 }}>
                □&nbsp;&nbsp;과 정 명 : KAI 항공기기체제작실습과정 AI교육과정
              </div>
              <div style={{ fontFamily: GUNSEOCHE, fontSize: 15, color: "#1a1a3a", lineHeight: 2.0 }}>
                □&nbsp;&nbsp;교 육 기 간 : 2026.10.26.(월) ~ 12.18.(금)
              </div>
            </>
          ) : (
            <>
              <div style={{ fontFamily: GUNSEOCHE, fontSize: 14, color: "#1a1a3a", lineHeight: 2.0 }}>
                □&nbsp;&nbsp;Program: KAI Aircraft Airframe Manufacturing AI Program
              </div>
              <div style={{ fontFamily: GUNSEOCHE, fontSize: 14, color: "#1a1a3a", lineHeight: 2.0 }}>
                □&nbsp;&nbsp;Period: Oct. 26 – Dec. 18, 2026
              </div>
            </>
          )}
        </div>

        <div style={dividerStyle} />

        {/* 하단: 학교장 + 직인 */}
        <div style={{
          marginTop: "auto", paddingTop: 18,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 24,
        }}>
          <div style={{ textAlign: "center" }}>
            <div style={{
              fontFamily: GUNSEOCHE, fontSize: isKo ? 20 : 16, fontWeight: 700,
              letterSpacing: "0.22em", color: NAVY, marginBottom: 4,
            }}>
              {isKo ? "아세아항공직업전문학교장" : "President, ASEA College"}
            </div>
            {isKo && (
              <div style={{
                fontFamily: CINZEL, fontSize: 11, fontWeight: 400,
                letterSpacing: "0.1em", color: "#3a5090", marginBottom: 2,
              }}>
                President, ASEA College of Aviation Technology
              </div>
            )}
          </div>

          {/* 직인 (3cm×3cm = 113px @ 96dpi) */}
          <div style={{ position: "relative", width: SEAL_SIZE, height: SEAL_SIZE, flexShrink: 0 }}>
            <img
              src="/flightbook/seal.png"
              alt="직인"
              crossOrigin="anonymous"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
              style={{
                position: "absolute", inset: 0,
                width: SEAL_SIZE, height: SEAL_SIZE,
                objectFit: "contain",
                mixBlendMode: "multiply",
              }}
            />
            {/* fallback */}
            <div style={{
              width: SEAL_SIZE, height: SEAL_SIZE,
              border: `1.5px dashed ${RED_SEAL}`,
              borderRadius: 4, display: "flex",
              alignItems: "center", justifyContent: "center",
              fontFamily: GUNSEOCHE, fontSize: 16,
              color: RED_SEAL, letterSpacing: "0.15em",
            }}>
              （인）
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
      <link href="https://fonts.googleapis.com/css2?family=Nanum+Myeongjo:wght@400;700;800&family=Cinzel:wght@400;600;700&display=swap" rel="stylesheet"/>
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
