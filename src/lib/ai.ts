// AI helper using Anthropic-compatible proxy
// Set VITE_AI_API_KEY in environment (GitHub Secrets → VITE_AI_API_KEY)
const AI_BASE = "https://aiapiflow.com/v1";
const AI_KEY = import.meta.env["VITE_AI_API_KEY"] as string | undefined;
const AI_MODEL = "claude-sonnet-5-5";

interface Message { role: "user" | "assistant"; content: string }

async function chat(messages: Message[], maxTokens = 512): Promise<string> {
  if (!AI_KEY) throw new Error("AI API 키가 설정되지 않았습니다. VITE_AI_API_KEY 환경변수를 확인해 주세요.");
  const res = await fetch(`${AI_BASE}/messages`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": AI_KEY, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: AI_MODEL, max_tokens: maxTokens, messages }),
  });
  if (!res.ok) {
    const err = await res.text().catch(() => "");
    throw new Error(`AI 오류 (${res.status}): ${err.slice(0, 200)}`);
  }
  const data = (await res.json()) as { content: { text: string }[] };
  return data.content[0]?.text ?? "";
}

export interface GeneratedExample {
  en: string;
  ko: string;
}

export async function generateExamples(term: string, meaning: string, count = 3): Promise<GeneratedExample[]> {
  const prompt = `항공정비(aviation maintenance) 현장 영어 학습용 예문을 만들어주세요.

용어: "${term}" (뜻: ${meaning})

조건:
- 항공정비 실무 현장에서 실제 쓰이는 문장
- 난이도: 초급~중급
- ${count}개 예문, 각각 영어 + 한국어 번역
- JSON 배열로만 출력: [{"en":"...","ko":"..."},...]`;

  const text = await chat([{ role: "user", content: prompt }], 400);
  const match = text.match(/\[[\s\S]*\]/);
  if (!match) throw new Error("예문 형식 오류");
  return JSON.parse(match[0]) as GeneratedExample[];
}

export async function explainGrammar(sentence: string): Promise<string> {
  const prompt = `다음 항공정비 영어 문장의 문장 성분(S/V/O/C/M)과 핵심 문법을 한국어로 간략히 설명해주세요.

문장: "${sentence}"

형식:
- 각 성분과 품사 간단 표시
- 핵심 문법 포인트 1~2가지
- 200자 이내`;
  return chat([{ role: "user", content: prompt }], 300);
}

export function aiAvailable(): boolean {
  return Boolean(AI_KEY);
}
