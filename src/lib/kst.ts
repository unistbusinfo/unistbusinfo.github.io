// KST 시간 유틸 — 버스는 한국 시간으로 운행하므로 모든 판정은 KST 기준 (UTC+9 고정, DST 없음)

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 임의 시각을 KST로 투영한 Date (getUTC* 계열로 읽으면 KST 값이 나온다) */
export function asKst(date: Date = new Date()): Date {
  return new Date(date.getTime() + KST_OFFSET_MS);
}

/** KST 날짜를 "YYYY-MM-DD"로 */
export function kstDateString(date: Date = new Date()): string {
  const k = asKst(date);
  const y = k.getUTCFullYear();
  const m = String(k.getUTCMonth() + 1).padStart(2, "0");
  const d = String(k.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** KST 자정부터의 경과 분 (0~1439) */
export function kstMinutesOfDay(date: Date = new Date()): number {
  const k = asKst(date);
  return k.getUTCHours() * 60 + k.getUTCMinutes();
}

/** KST 시각 "HH:MM:SS" */
export function kstClockText(date: Date = new Date()): string {
  const k = asKst(date);
  const h = String(k.getUTCHours()).padStart(2, "0");
  const m = String(k.getUTCMinutes()).padStart(2, "0");
  const s = String(k.getUTCSeconds()).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

/** "HH:MM" → 자정부터의 경과 분. 잘못된 입력은 null */
export function parseHm(text: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(text.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

/** 분 → "HH:MM" */
export function formatHm(minutes: number): string {
  const m = ((minutes % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

/** ISO 문자열 → 지금까지의 경과 분 (미래면 음수). 파싱 실패 시 null */
export function minutesSince(iso: string, now: Date = new Date()): number | null {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return null;
  return Math.floor((now.getTime() - t) / 60000);
}
