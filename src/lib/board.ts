import type {
  DayType,
  LiveArrival,
  LiveFile,
  RouteInfo,
  TimetableFile,
  TravelEstimatesFile,
} from "./types";
import { formatHm, minutesSince, parseHm } from "./kst";

/** live.json 신선도 판정 — fetchedAt 기준 30분 (헌법 제3조 2항) */
export const LIVE_STALE_MINUTES = 30;

export function liveFreshness(
  live: LiveFile | null | undefined,
  now: Date = new Date(),
): { fresh: boolean; ageMin: number | null } {
  if (!live) return { fresh: false, ageMin: null };
  const age = minutesSince(live.fetchedAt, now);
  if (age === null) return { fresh: false, ageMin: null };
  return { fresh: age <= LIVE_STALE_MINUTES, ageMin: age };
}

/** 게시판 1행 — 테이블·split-flap 양쪽 뷰가 공유한다 */
export type BoardRow = {
  key: string;
  routeId: string;
  brtNo: string;
  dirKey: RouteInfo["dirKey"];
  /** 게시판 방면 표기 */
  boardKo: string;
  boardEn: string;
  /** 표시 시각 "HH:MM" — 513은 UNIST 도착 예상, 기점 노선은 UNIST 출발 예정 */
  timeText: string;
  /** 지금부터 해당 표시 시각까지의 분 (과거면 음수) */
  deltaMin: number;
  /** 행 상태 — 표시 배지·현재 위치 문구 결정 */
  status: "origin-wait" | "approaching" | "estimate" | "scheduled";
  /** 현재 위치 또는 기점명 (없으면 null) */
  positionKo: string | null;
  /** live 기반이면 "live", 시간표 기반이면 "timetable" */
  source: "live" | "timetable";
  viaKo: string;
  viaEn: string;
};

const JUST_LEFT_GRACE_MIN = 2; // 표시 시각이 이 만큼 지난 행은 목록에서 제거

type BuildInput = {
  routes: RouteInfo[];
  timetables: Record<string, TimetableFile>; // key = brtNo
  travel: TravelEstimatesFile | null;
  live: LiveFile | null;
  liveFresh: boolean;
  dayType: DayType;
  /** 현재 KST 자정부터의 분 */
  nowMinutes: number;
};

/**
 * 출발 게시판 행 구성 (REQ-BOARD-1·2).
 * - live가 fresh하면 라이브 데이터만 사용 (기점 40233 → 기점 4노선, 본관 40234 → 513 양방면)
 * - stale/부재면 시간표 기반 폴백 (513은 기점 출발 + 소요 추정 → UNIST 도착 예상)
 * - 표시 시각이 now - 2분보다 과거인 행은 제거한다
 * - 표시 시각 오름차순 정렬
 */
export function buildBoardRows(input: BuildInput): BoardRow[] {
  const rows: BoardRow[] = [];
  const cutoff = input.nowMinutes - JUST_LEFT_GRACE_MIN;

  if (input.liveFresh && input.live) {
    // ── 라이브 모드 ──────────────────────────────────────────────
    const byStop = input.live.arrivals;
    for (const route of input.routes) {
      const stopId = route.kind === "origin" ? "40233" : "40234";
      const arrivals = byStop[stopId] ?? [];
      const arr = arrivals.find((a) => a.routeId === route.routeId && a.state !== "end-of-service");
      if (!arr) continue; // 해당 노선 라이브 부재 → 라이브 모드에서는 생략
      const row = liveRow(route, arr, input.travel, input.nowMinutes);
      if (row) rows.push(row);
    }
  } else {
    // ── 시간표 폴백 모드 ─────────────────────────────────────────
    for (const route of input.routes) {
      const tt = input.timetables[route.brtNo];
      if (!tt) continue;
      const dayTable = tt.days[input.dayType] ?? [];
      const dirTable = dayTable.find((d) => d.dir === route.dirKey);
      if (!dirTable) continue;
      for (const time of dirTable.times) {
        const depMin = parseHm(time);
        if (depMin === null || depMin < cutoff) continue;
        const travelMin =
          route.kind === "through" ? (input.travel?.estimates[route.routeId]?.minutes ?? 0) : 0;
        const unistMin = depMin + travelMin;
        rows.push({
          key: `tt-${route.routeId}-${time}`,
          routeId: route.routeId,
          brtNo: route.brtNo,
          dirKey: route.dirKey,
          boardKo: route.boardKo,
          boardEn: route.boardEn,
          // 513(경유): 학생이 관심 있는 UNIST 도착 예상을 표시 / 기점 노선: UNIST 출발 시각
          timeText: formatHm(route.kind === "through" ? unistMin : depMin),
          deltaMin: (route.kind === "through" ? unistMin : depMin) - input.nowMinutes,
          status: "estimate",
          positionKo: route.originKo,
          source: "timetable",
          viaKo: route.viaKo,
          viaEn: route.viaEn,
        });
      }
    }
  }

  rows.sort((a, b) => a.deltaMin - b.deltaMin);
  return rows;
}

/** 라이브 도착 1건 → 게시판 행 */
function liveRow(
  route: RouteInfo,
  arr: LiveArrival,
  travel: TravelEstimatesFile | null,
  nowMinutes: number,
): BoardRow | null {
  if (arr.state === "origin-wait" && arr.originDeparture) {
    const dep = parseHm(padHm(arr.originDeparture));
    if (dep === null) return null;
    // origin-wait 표시 시각: 기점 노선은 UNIST 출발 예정, 513(경유)은 출발 예정 + 소요 추정
    const travelMin = route.kind === "through" ? (travel?.estimates[route.routeId]?.minutes ?? 0) : 0;
    const displayMin = dep + travelMin;
    return {
      key: `lv-${route.routeId}-${arr.originDeparture}`,
      routeId: route.routeId,
      brtNo: route.brtNo,
      dirKey: route.dirKey,
      boardKo: route.boardKo,
      boardEn: route.boardEn,
      timeText: formatHm(displayMin),
      deltaMin: displayMin - nowMinutes,
      status: "origin-wait",
      positionKo: arr.positionKo ?? route.originKo,
      source: "live",
      viaKo: route.viaKo,
      viaEn: route.viaEn,
    };
  }
  if (arr.state === "approaching" && typeof arr.remainSec === "number") {
    const waitMin = Math.max(0, Math.round(arr.remainSec / 60));
    return {
      key: `lv-${route.routeId}-${arr.remainStops ?? "?"}-${arr.remainSec}`,
      routeId: route.routeId,
      brtNo: route.brtNo,
      dirKey: route.dirKey,
      boardKo: route.boardKo,
      boardEn: route.boardEn,
      timeText: formatHm(nowMinutes + waitMin),
      deltaMin: waitMin,
      status: "approaching",
      positionKo: arr.positionKo ?? null,
      source: "live",
      viaKo: route.viaKo,
      viaEn: route.viaEn,
    };
  }
  return null;
}

/** "HHMM" 문자열("1435")을 "14:35"로 정규화 */
export function padHm(hhmm: string): string {
  const s = String(hhmm).padStart(4, "0");
  return `${s.slice(0, 2)}:${s.slice(2, 4)}`;
}
