import type { DayType } from "./types";
import { kstDateString } from "./kst";

/**
 * KST 날짜의 요일 유형 판정.
 * ITS dywkVal 매핑(평일=0·토=7·일·공휴일=1)에 대응하는 정규화 키를 반환한다.
 * 일요일이거나 holidays 목록에 있으면 "holiday", 토요일이면 "saturday", 나머지 "weekday".
 * (대체공휴일이 토·일에 겹치면 holidays에 이미 포함되어 있으므로 우선순위는 무해)
 */
export function dayType(kstDate: string, holidays: string[]): DayType {
  // Date.UTC로 파싱하되 타임존 오프셋 영향을 피하기 위해 구성요소를 직접 사용
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(kstDate);
  if (!m) return "weekday";
  const dow = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))).getUTCDay();
  if (holidays.includes(kstDate)) return "holiday";
  if (dow === 0) return "holiday"; // 일요일
  if (dow === 6) return "saturday";
  return "weekday";
}

/** 오늘(KST)의 요일 유형 */
export function todayDayType(holidays: string[], now: Date = new Date()): DayType {
  return dayType(kstDateString(now), holidays);
}

export const DAY_TYPE_LABELS: Record<DayType, { ko: string; en: string }> = {
  weekday: { ko: "평일", en: "Weekday" },
  saturday: { ko: "토요일", en: "Saturday" },
  holiday: { ko: "일요일·공휴일", en: "Sunday/Holiday" },
};
