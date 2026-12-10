# 항공기술영어 가이드북 — UI/UX 개발 지침

> 이 문서는 flightbook 프로젝트의 CSS·디자인·컴포넌트 개발 시 반드시 준수해야 할 기본 지침입니다.  
> 새 기능 추가, 화면 개선, 스타일 수정 시 이 문서를 먼저 확인하십시오.

---

## 1. 기술 스택

| 항목 | 선택 | 버전 |
|------|------|------|
| UI 프레임워크 | React | 19 |
| 라우터 | TanStack Router (파일 기반) | 최신 |
| 스타일 | Tailwind CSS v4 + `@utility` 커스텀 | v4 |
| 아이콘 | lucide-react | 최신 |
| 폰트 | Pretendard (본문), Noto Serif KR (헤딩), IBM Plex Mono (코드) | — |

---

## 2. 색상 시스템 (Design Tokens)

모든 색상은 `oklch()` 색공간 기반 CSS 변수로 관리합니다. **절대 하드코딩 금지.**

### 2-1. 주요 토큰

```css
/* 배경 / 전경 */
--background   /* 전체 페이지 배경: 따뜻한 오프화이트 */
--foreground   /* 기본 텍스트: 딥 네이비 */
--card         /* 카드/팝오버 배경: 거의 흰색 */
--muted        /* 비활성 배경 */
--muted-foreground  /* 보조 텍스트 */
--border       /* 테두리 */
--input        /* 입력 필드 테두리 */

/* 브랜드 색상 */
--ink          /* 헤더·히어로: 딥 네이비 oklch(0.24 0.06 258) */
--ink-foreground  /* ink 위 텍스트: 밝은 색 */
--teal         /* 주요 액션·강조: 틸 oklch(0.56 0.1 190) */
--teal-soft    /* teal 배경 소프트 */

/* 상태 색상 */
--success      /* 성공·완료: 녹색 */
--warn         /* 경고: 황색 */
--warn-soft    /* warn 배경 소프트 */
--destructive  /* 위험·삭제: 적색 */

/* 문장 성분 색상 (문법 분석용) */
--sc-s   /* 주어 (S): 파랑 */
--sc-v   /* 동사 (V): 주황 */
--sc-o   /* 목적어 (O): 초록 */
--sc-c   /* 보어 (C): 황색 */
--sc-m   /* 수식어 (M): 보라 */
```

### 2-2. 색상 사용 원칙

- **주요 CTA 버튼**: `btn btn-primary` (ink 계열)
- **학습 완료·진행**: `btn btn-teal` or `teal` 색상
- **구조적 강조**: `hero-ink` 유틸리티
- **경고 배너**: `bg-warn-soft text-warn`
- **삭제 작업**: `btn btn-danger` (destructive)
- 직접 색상 클래스 `text-blue-500` 같은 Tailwind 기본 팔레트 사용 **지양** — 프로젝트 토큰 우선

---

## 3. 타이포그래피

### 3-1. 폰트 계층

```
font-serif  → 헤딩, 페이지 타이틀 (Noto Serif KR)
font-sans   → 본문, 버튼, UI 텍스트 (Pretendard Variable)  ← 기본
font-mono   → 코드, 발음기호 (IBM Plex Mono)
```

### 3-2. 텍스트 크기 가이드

| 용도 | 클래스 | 비고 |
|------|--------|------|
| 페이지 타이틀 | `font-serif text-2xl sm:text-3xl font-bold` | 최상위 h1 |
| 섹션 헤딩 | `font-semibold text-lg` | h2 |
| 카드 타이틀 | `font-semibold text-base` | — |
| 본문 | `text-sm` ~ `text-base` | 16px 기본 |
| 보조 설명 | `text-sm text-muted-foreground` | — |
| 레이블/뱃지 | `text-xs font-semibold` | — |

### 3-3. 한글 처리

- `word-break: keep-all` — body에 전역 적용됨 (단어 중간 줄바꿈 방지)
- `overflow-wrap: anywhere` — 긴 영어 단어 줄바꿈 허용
- `line-height: 1.65` — 한글 가독성 기본값

---

## 4. 간격·레이아웃

### 4-1. 최대 너비

```
max-w-5xl (1024px)  — 전체 레이아웃 컨테이너 (헤더·메인·푸터 공통)
max-w-3xl (768px)   — 상세 페이지, 단일 컬럼 콘텐츠
max-w-md (448px)    — 모달, 오류 화면
```

### 4-2. 패딩 규칙

```
px-4         — 모바일 사이드 패딩 (전역)
pb-16        — 메인 콘텐츠 하단 여백 (스크롤 여유)
pt-6         — 메인 콘텐츠 상단
gap-4~gap-6  — 카드 그리드 간격
```

### 4-3. 반응형 그리드

```
grid-cols-1 sm:grid-cols-2             — 2열 카드
grid-cols-2 sm:grid-cols-3 md:grid-cols-4  — 용어 목록
grid-cols-3 sm:grid-cols-4 md:grid-cols-6  — 이름 뱃지 (credits 등)
```

---

## 5. 컴포넌트 유틸리티 (`@utility`)

`src/styles.css`에 정의된 커스텀 유틸리티. Tailwind 클래스와 조합해 사용.

### 5-1. 버튼

```
btn            — 기본 버튼 구조 (항상 선행)
btn-primary    — 주요 CTA (ink 배경)
btn-teal       — 학습 액션 (teal 배경)
btn-outline    — 보조 버튼 (테두리)
btn-ghost      — 텍스트 버튼 (배경 없음)
btn-ghost-ink  — 어두운 배경 위 ghost 버튼
btn-danger     — 삭제·위험 버튼
btn-success    — 완료·정답 버튼
btn-icon       — 아이콘 전용 정사각 버튼 (44×44px)
```

**최소 터치 영역 44px** — `btn`에 `min-height: 44px`이 내장됨.

### 5-2. 카드

```
card-paper     — 기본 카드 (border + shadow + radius-xl)
```

### 5-3. 폼

```
field          — input·select·textarea 공통 스타일
```

### 5-4. 칩·뱃지

```
chip           — 소형 태그 (pill 형태)
```

### 5-5. 플래시카드 (3D flip)

```
flashcard-wrap          — perspective 컨테이너
flashcard-inner         — 뒤집히는 내부 (transform-style: preserve-3d)
flashcard-inner-flipped — 뒤집힌 상태 (rotateY 180deg)
flashcard-face          — 앞/뒷면 공통
flashcard-back          — 뒷면 (rotateY 180deg)
```

### 5-6. 진행 바

```
progress-bar   — 트랙 (height 6px, muted 배경)
progress-fill  — 채움 (teal, width는 인라인 스타일로 조정)
```

### 5-7. 애니메이션

```
animate-fade-in   — 등장 (opacity + translateY 6px, 0.25s)
animate-slide-up  — 슬라이드 등장 (translateY 20px, 0.3s)
flight-path       — 비행 경로 SVG 대시 애니메이션
hero-ink          — 헤더 그라디언트 배경
```

> `prefers-reduced-motion: reduce` 미디어 쿼리로 모든 애니메이션 자동 비활성화됨.

---

## 6. 접근성 (Accessibility)

- **포커스 링**: `focus-visible` 전역 적용 — 별도 설정 불필요
- **스킵 내비게이션**: 헤더 최상단 "본문으로 건너뛰기" 링크 (`sr-only focus:not-sr-only`)
- **최소 터치 영역**: 버튼·링크 `min-height: 44px` 필수
- **스크린리더**: 아이콘만 있는 버튼에 반드시 `aria-label` 또는 `<span className="sr-only">` 추가
- **상태 알림**: 동적 메시지에 `role="status"` (비파괴적) 또는 `role="alert"` (긴급) 사용
- **현재 페이지**: 활성 nav 링크에 `aria-current="page"` 추가

---

## 7. 반응형·모바일 우선 원칙

- 기본 스타일은 **모바일 기준** 작성 → `sm:` `md:` `lg:` 순으로 확장
- 수평 스크롤 방지: `main, header, footer, nav`에 `overflow-x: hidden` 전역 적용됨
- 네비게이션 탭 바: `overflow-x-auto` + 가로 스크롤 허용 (모바일)
- 이미지·미디어는 `max-w-full` 필수

---

## 8. 반경(Radius) 체계

```
radius-sm  = radius - 4px   → 소형 뱃지, 작은 태그
radius-md  = radius - 2px   → 입력 필드
radius-lg  = radius          → 버튼, 일반 카드 (기본 0.75rem)
radius-xl  = radius + 4px   → 메인 카드, 플래시카드 패널
```

원형 태그: `rounded-full` (pill)

---

## 9. 그림자

```css
--shadow-card  /* 카드 하단 미묘한 그림자 (card-paper에 내장) */
```

별도 그림자 클래스(`shadow-md` 등) 직접 사용 시 토큰 색상과 충돌 가능 — 가급적 `card-paper` 사용.

---

## 10. 라이트/다크 모드

- 현재 **라이트 모드 단일 운영**
- 다크 모드 커스텀 변수 `dark:` 는 `@custom-variant dark (&:is(.dark *))` 로 정의됨
- 향후 다크 모드 추가 시: `.dark` 클래스를 `<html>`에 적용하고, 토큰 오버라이드 `:root.dark { }` 블록 추가

---

## 11. 새 컴포넌트 추가 규칙

1. `src/components/fb.tsx` — 공통 UI 컴포넌트 (BackLink, NavArrows, FavButton, TtsButton, PronDisplay, ProgressBar, Skeleton 등)
2. 페이지 전용 컴포넌트는 해당 route 파일 내 로컬 함수로 작성 (별도 파일 불필요)
3. 새 색상이 필요한 경우 CSS 토큰으로 `src/styles.css`의 `:root` 블록에 추가 — 하드코딩 금지
4. 새 반복 패턴은 `@utility`로 등록

---

## 12. 금지 사항

| 금지 | 대안 |
|------|------|
| `style={{ color: '#1b2340' }}` 등 컬러 하드코딩 | CSS 변수 토큰 사용 |
| Tailwind 기본 팔레트 직접 색상 (`text-blue-600`) | 프로젝트 토큰 (`text-teal`) |
| `!important` 남용 | 선택자 특이도 조정 |
| `z-index` 임의 값 (`z-[999]`) | 계층 체계 협의 후 적용 |
| 인라인 `<style>` 태그 | `@utility` 또는 Tailwind 클래스 |
| 44px 미만 터치 영역 | `btn btn-icon` 또는 `min-h-[44px]` |

---

*최종 업데이트: 2026-12-10 · 총괄개발자 방시원*
