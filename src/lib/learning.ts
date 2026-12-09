const KEY = "fb_history";

interface DayRecord { date: string; seconds: number }

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function load(): DayRecord[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as DayRecord[]) : [];
  } catch { return []; }
}

function save(records: DayRecord[]) {
  try { localStorage.setItem(KEY, JSON.stringify(records.slice(-90))); } catch {}
}

export function recordStudySeconds(seconds: number) {
  if (seconds <= 0) return;
  const records = load();
  const d = today();
  const idx = records.findIndex((r) => r.date === d);
  const rec = records[idx];
  if (idx >= 0 && rec) rec.seconds += seconds;
  else records.push({ date: d, seconds });
  save(records);
}

export function getLast7Days(): { label: string; date: string; seconds: number }[] {
  const records = load();
  const map = new Map(records.map((r) => [r.date, r.seconds]));
  const result = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const date = d.toISOString().slice(0, 10);
    const label = `${d.getMonth() + 1}/${d.getDate()}`;
    result.push({ label, date, seconds: map.get(date) ?? 0 });
  }
  return result;
}

// Page-visibility based tracking
let _start: number | null = null;
let _flushTimer: ReturnType<typeof setInterval> | null = null;
let _accumulated = 0;

function flush() {
  if (_start !== null) {
    _accumulated += (Date.now() - _start) / 1000;
    _start = Date.now();
  }
  if (_accumulated >= 1) {
    recordStudySeconds(Math.floor(_accumulated));
    _accumulated = 0;
  }
}

export function startTracking() {
  if (typeof document === "undefined") return;
  _start = document.visibilityState === "visible" ? Date.now() : null;
  _flushTimer = setInterval(flush, 60_000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      _start = Date.now();
    } else {
      flush();
      _start = null;
    }
  });
  window.addEventListener("beforeunload", flush);
}

export function stopTracking() {
  flush();
  if (_flushTimer) clearInterval(_flushTimer);
  _flushTimer = null;
  _start = null;
}
