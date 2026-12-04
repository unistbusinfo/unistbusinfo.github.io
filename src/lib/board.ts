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

/**
 * 위치명 영문 사전 — 기점·알려진 정류장 (009 D1).
 * ITS 데이터에 영문명이 없어 UI 계층 사전으로 번역한다. 미지 이름은 한국어
 * 그대로 폴백한다 (fail-soft — ViaChain 분리 실패 시와 같은 원칙).
 * 로마자는 국립국어원 표기법보다 관용 표기를 우선했다.
 */
const POSITION_EN: Record<string, string> = {
  // 기점 (routes.json originKo — crawl-static.ts 고정값)
  "덕하공영차고지": "Deokha Garage",
  "삼남신화": "Samnamsinhwa",
  "울산과학기술원(기점)": "UNIST (origin)",
  // 캠퍼스 정류장 (stops.json)
  "울산과학기술원입구": "UNIST Entrance",
  "울산과학기술원정문": "UNIST Main Gate",
  "울산과학기술원": "UNIST",
  // 노선도 정류장 (routeMapData.ts MAP_STATIONS)
  "삼남": "Samnam",
  "울산역": "Ulsan Station",
  "범서중": "Beomseo MS",
  "굴화주공": "Gulhwa Jugong",
  "시청": "City Hall",
  "공업탑": "Gongeoptop",
  "덕하": "Deokha",
  "구영": "Guyeong",
  "구영리": "Guyeong-ri",
  "신복교차로": "Sinbok Intersection",
  "울산대학교": "Univ. of Ulsan",
  "산단캠": "Sandan Campus",
  "삼산": "Samsan",
  "태화강역": "Taehwagang Station",
  "명촌": "Myeongchon",
  "천상": "Cheonsang",
  "태화루": "Taehwaru",
  "성남동": "Seongnam-dong",
  "법원": "Courthouse",
  "태화강역광장": "Taehwagang Station Plaza",
  "남목": "Nammok",
  "현대중공업·울산대학병원": "Hyundai Heavy Ind.·Ulsan Univ. Hospital",
  "일산해수욕장": "Ilsan Beach",
  "꽃바위": "Kkotbawi",
};

/** 위치명 영문 변환 — 사전에 없으면 null (호출부가 한국어 폴백) (009 D1) */
export function positionEn(positionKo: string | null): string | null {
  if (positionKo === null) return null;
  return POSITION_EN[positionKo] ?? null;
}

export function liveFreshness(
  live: LiveFile | null | undefined,
  now: Date = new Date(),
): { fresh: boolean; ageMin: number | null } {
  if (!live) return { fresh: false, ageMin: null };
  const age = minutesSince(live.fetchedAt, now);
  if (age === null) return { fresh: false, ageMin: null };
  return { fresh: age <= LIVE_STALE_MINUTES, ageMin: age };
}

/** 라이브 스냅샷 나이 (초) — fetchedAt 파싱 실패·미래 시각은 0으로 간주 (004 D3) */
export function liveAgeSec(live: LiveFile | null | undefined, nowMs: number): number {
  if (!live?.fetchedAt) return 0;
  const t = Date.parse(live.fetchedAt);
  if (Number.isNaN(t)) return 0;
  return Math.max(0, Math.round((nowMs - t) / 1000));
}

/** 게시판 1행 — 테이블·카드 양쪽 뷰가 공유한다 */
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
  /** 행 상태 — 표시 배지·상세 문구 결정 */
  status: "origin-wait" | "approaching" | "estimate" | "scheduled";
  /** 현재 위치 또는 기점명 (없으면 null) */
  positionKo: string | null;
  /** 현재 위치 영문명 — POSITION_EN 미일치 시 null, UI는 한국어 폴백 (009 D2) */
  positionEn: string | null;
  /** live 기반이면 "live", 시간표 기반이면 "timetable" */
  source: "live" | "timetable";
  /** UNIST 경유 여부 — 513 행의 표시 시각이 UNIST 도착 예상임을 UI가 판단할 때 사용 (004 D6) */
  routeKind: RouteInfo["kind"];
  /** 노선 고정 순번 — 같은 deltaMin 행의 정렬 타이브레이크 */
  order: number;
  viaKo: string;
  viaEn: string;
};

const JUST_LEFT_GRACE_MIN = 2; // 표시 시각이 이 만큼 지난 행은 목록에서 제거 (라이브 포함 — 004 D2)
/** origin 라이브↔시간표 같은 차 매칭 창 (분) — ITS 기점출발예정은 시간표와 거의 일치 (004 D4) */
const DEDUP_WINDOW_ORIGIN_MIN = 2;
/** 513 도착예상 오차 흡수 창 (분) — travel-estimates 보정 오차 (004 D4) */
const DEDUP_WINDOW_THROUGH_MIN = 10;
/** approaching 나이 보정 후 이만큼 과거(초)면 제거 (004 D3) */
const APPROACHING_PAST_GRACE_SEC = 120;

type BuildInput = {
  routes: RouteInfo[];
  timetables: Record<string, TimetableFile>; // key = brtNo
  travel: TravelEstimatesFile | null;
  live: LiveFile | null;
  liveFresh: boolean;
  dayType: DayType;
  /** 현재 KST 자정부터의 분 */
  nowMinutes: number;
  /** 현재 시각 (ms) — 스냅샷 나이 보정·테스트 주입. useClock().now.getTime() (004 D3) */
  nowMs: number;
};

/** 라이브 도착 1건의 유효 표시 정보 — 컷오프·나이 보정 통과분 */
type LiveEntry = {
  arr: LiveArrival;
  /** UNIST 기준 표시 분 (origin-wait: 기점출발(+513 travel) / approaching: now + 유효 대기) */
  displayMin: number;
  /** 기점 출발 예정 분 (origin-wait만) — 시간표 매칭용 */
  originDepMin?: number;
};

/**
 * 출발 행 구성 (REQ-BOARD-5·6 — 004 개정).
 * - 라이브 행을 우선하고, 시간표 행은 라이브 유무와 무관하게 생성해 같은 차 중복만 제거한다 (D1)
 *   → 남는 출발은 시간표로 채워 게시판 10행·카드 3출발을 구성한다
 * - 모든 행에 2분 그레이스 컷오프를 적용한다 — 라이브도 지난 버스는 제거 (D2)
 * - approaching은 스냅샷 나이(fetchedAt 대비)만큼 remainSec을 차감한다 (D3)
 * - 표시 시각 오름차순, 동률은 노선 순번 → 시각 → key
 */
export function buildBoardRows(input: BuildInput): BoardRow[] {
  const rows: BoardRow[] = [];
  const cutoff = input.nowMinutes - JUST_LEFT_GRACE_MIN;
  const ageSec = liveAgeSec(input.live, input.nowMs);

  for (const route of input.routes) {
    const liveEntries =
      input.liveFresh && input.live
        ? liveEntriesFor(route, input.live, input.travel, input.nowMinutes, cutoff, ageSec)
        : [];
    rows.push(...dedupedTimetableRows(route, input, cutoff, liveEntries));
    rows.push(...liveEntries.map((entry, idx) => liveRow(route, entry, idx, input.nowMinutes)));
  }

  rows.sort(
    (a, b) =>
      a.deltaMin - b.deltaMin ||
      a.order - b.order ||
      a.timeText.localeCompare(b.timeText) ||
      a.key.localeCompare(b.key),
  );
  return rows;
}

/** 한 노선의 유효 라이브 엔트리 — 컷오프·나이 보정 통과분 (004 REQ-BOARD-6) */
function liveEntriesFor(
  route: RouteInfo,
  live: LiveFile,
  travel: TravelEstimatesFile | null,
  nowMinutes: number,
  cutoff: number,
  ageSec: number,
): LiveEntry[] {
  // 기점 40233 → 기점 4노선, 본관 40234 → 513 양방면
  const stopId = route.kind === "origin" ? "40233" : "40234";
  const travelMin =
    route.kind === "through" ? (travel?.estimates[route.routeId]?.minutes ?? 0) : 0;
  const entries: LiveEntry[] = [];
  for (const arr of live.arrivals[stopId] ?? []) {
    if (arr.routeId !== route.routeId || arr.state === "end-of-service") continue;
    if (arr.state === "origin-wait" && arr.originDeparture) {
      const dep = parseHm(padHm(arr.originDeparture));
      if (dep === null) continue;
      const displayMin = dep + travelMin;
      // 지난 버스는 라이브라도 제거한다 — 11:27에 11:15 버스 노출 문제 (004 D2)
      if (displayMin < cutoff) continue;
      entries.push({ arr, displayMin, originDepMin: dep });
    } else if (arr.state === "approaching" && typeof arr.remainSec === "number") {
      // remainSec은 스냅샷 시각 기준 예측 — 경과 시간을 차감해 "지금" 기준으로 보정 (004 D3)
      const effSec = arr.remainSec - ageSec;
      if (effSec < -APPROACHING_PAST_GRACE_SEC) continue;
      const waitMin = Math.max(0, Math.round(effSec / 60));
      entries.push({ arr, displayMin: nowMinutes + waitMin });
    }
  }
  return entries;
}

/** 시간표 행 중 라이브 엔트리와 같은 차인 것을 제외해 반환 (004 REQ-BOARD-5) */
function dedupedTimetableRows(
  route: RouteInfo,
  input: BuildInput,
  cutoff: number,
  liveEntries: LiveEntry[],
): BoardRow[] {
  const rows = timetableRowsFor(route, input, cutoff);
  if (liveEntries.length === 0) return rows;
  return rows.filter((row) => {
    const displayMin = parseHm(row.timeText);
    if (displayMin === null) return true;
    if (route.kind === "origin") {
      // 기점 노선: 라이브 기점출발예정 ±2분의 시간표 출발은 같은 차
      return !liveEntries.some(
        (e) =>
          e.originDepMin !== undefined &&
          Math.abs(displayMin - e.originDepMin) <= DEDUP_WINDOW_ORIGIN_MIN,
      );
    }
    // 513: 도착예상이 라이브 도착예상 +10분 이내면 같은/앞선 차로 간주
    return !liveEntries.some((e) => displayMin <= e.displayMin + DEDUP_WINDOW_THROUGH_MIN);
  });
}

/** 한 노선의 시간표 기반 남은 출발 행들 (513은 UNIST 도착 예상 시각으로 변환) */
function timetableRowsFor(
  route: RouteInfo,
  input: BuildInput,
  cutoff: number,
): BoardRow[] {
  const tt = input.timetables[route.brtNo];
  if (!tt) return [];
  const dayTable = tt.days[input.dayType] ?? [];
  const dirTable = dayTable.find((d) => d.dir === route.dirKey);
  if (!dirTable) return [];
  const rows: BoardRow[] = [];
  for (const time of dirTable.times) {
    const depMin = parseHm(time);
    if (depMin === null || depMin < cutoff) continue;
    const travelMin =
      route.kind === "through" ? (input.travel?.estimates[route.routeId]?.minutes ?? 0) : 0;
    const displayMin = depMin + travelMin;
    rows.push({
      key: `tt-${route.routeId}-${time}`,
      routeId: route.routeId,
      brtNo: route.brtNo,
      dirKey: route.dirKey,
      boardKo: route.boardKo,
      boardEn: route.boardEn,
      // 513(경유): 학생이 관심 있는 UNIST 도착 예상을 표시 / 기점 노선: UNIST 출발 시각
      timeText: formatHm(displayMin),
      deltaMin: displayMin - input.nowMinutes,
      // 기점 노선은 지연이 사실상 없어 시간표=실제 출발 (004 D8), 513은 소요 추정이 든 도착 예상
      status: route.kind === "through" ? "estimate" : "scheduled",
      positionKo: route.originKo,
      positionEn: positionEn(route.originKo),
      source: "timetable",
      routeKind: route.kind,
      order: route.order,
      viaKo: route.viaKo,
      viaEn: route.viaEn,
    });
  }
  return rows;
}

/** 라이브 엔트리 → 게시판 행 */
function liveRow(
  route: RouteInfo,
  entry: LiveEntry,
  idx: number,
  nowMinutes: number,
): BoardRow {
  const arr = entry.arr;
  const base = {
    routeId: route.routeId,
    brtNo: route.brtNo,
    dirKey: route.dirKey,
    boardKo: route.boardKo,
    boardEn: route.boardEn,
    timeText: formatHm(entry.displayMin),
    deltaMin: entry.displayMin - nowMinutes,
    source: "live" as const,
    routeKind: route.kind,
    order: route.order,
    viaKo: route.viaKo,
    viaEn: route.viaEn,
  };
  if (arr.state === "approaching") {
    return {
      key: `lv-${route.routeId}-${idx}-${arr.remainStops ?? "?"}-${arr.remainSec}`,
      ...base,
      status: "approaching",
      positionKo: arr.positionKo ?? null,
      positionEn: positionEn(arr.positionKo ?? null),
    };
  }
  const positionKo = arr.positionKo ?? route.originKo;
  return {
    key: `lv-${route.routeId}-${idx}-${arr.originDeparture}`,
    ...base,
    status: "origin-wait",
    positionKo,
    positionEn: positionEn(positionKo),
  };
}

/** "HHMM" 문자열("1435")을 "14:35"로 정규화 */
export function padHm(hhmm: string): string {
  const s = String(hhmm).padStart(4, "0");
  return `${s.slice(0, 2)}:${s.slice(2, 4)}`;
}
