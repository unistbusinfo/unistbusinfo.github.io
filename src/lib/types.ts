// 공통 타입 — 정적 데이터·라이브 데이터 스키마
// 데이터 파일은 scripts/crawl-static.ts가 생성하고, 라이브는 scripts/live-poll.mjs가 생성한다.

/** 요일 유형 — ITS dywkVal 매핑(평일=0·토=7·일·공휴일=1)을 정규화한 키 */
export type DayType = "weekday" | "saturday" | "holiday";

export const DAY_TYPES: DayType[] = ["weekday", "saturday", "holiday"];

/** 노선 방면 키 (UNIST 기준) */
export type DirKey = "sammam" | "deokha" | "myeongchon" | "kkotbawi" | "unist";

/** public/data/routes.json 의 노선 1개 */
export type RouteInfo = {
  /** ITS 노선 ID (brtid) */
  routeId: string;
  /** 버스 번호 "513" */
  brtNo: string;
  dirKey: DirKey;
  /** UNIST 경유(중간 정류장)인지, UNIST 기점인지 */
  kind: "through" | "origin";
  /** 기점 (시간표 기준 출발지) */
  originKo: string;
  /** 종점 */
  terminalKo: string;
  /** 게시판 방면 표기 */
  boardKo: string;
  boardEn: string;
  firstTime: string;
  lastTime: string;
  viaKo: string;
  viaEn: string;
  /** 게시판 정렬·표시용 — UNIST에서 본 노선 순번 */
  order: number;
};

/** public/data/timetables/<번호>.json */
export type TimetableFile = {
  routeNo: string;
  days: Record<DayType, TimetableDirection[]>;
};

export type TimetableDirection = {
  dir: DirKey;
  /** 시간표 기점 (그 시각에 출발하는 정류장) */
  originKo: string;
  times: string[];
};

/** public/data/stops.json */
export type StopInfo = {
  /** 도착 예측 API에 쓰는 서비스 ID */
  serviceId: number;
  nodeId: number;
  nameKo: string;
  lat: number;
  lng: number;
  /** 기점 승강장 / 캠퍼스 루프 */
  kind: "origin" | "campus";
  /** 이 정류장을 지나는 노선 ID 목록 */
  routes: string[];
};

/** public/data/holidays.json */
export type HolidaysFile = {
  /** "2026-01-01" (KST) */
  dates: string[];
  updatedAt: string;
};

/** public/data/travel-estimates.json — 수동 보정 파일 (헌법 제3조 1항 예외) */
export type TravelEstimatesFile = {
  /** key = ITS 노선 ID. 기점 → UNIST 도착까지 추정 소요(분) */
  estimates: Record<string, { originKo: string; minutes: number }>;
  updatedAt: string;
};

/** live.json 의 도착 정보 1건 */
export type LiveArrival = {
  routeId: string;
  brtNo: string;
  /**
   * - "origin-wait": 기점 대기 (remainTime = "HHMM" 출발 예정)
   * - "approaching": 접근 중 (remainSec = 남은 초)
   * - "end-of-service": 운행 종료
   */
  state: "origin-wait" | "approaching" | "end-of-service";
  operating: boolean;
  /** origin-wait: 기점 출발 예정 "HHMM" */
  originDeparture?: string;
  /** approaching: 남은 초 */
  remainSec?: number;
  remainStops?: number;
  /** 차량 현재(직전) 위치 */
  positionKo?: string;
};

export type LiveFile = {
  fetchedAt: string;
  /** 수집 경로 — "its": 울산 ITS 직접 / "tago": ITS 차단 시 공공데이터포털 폴백 (003) */
  source?: "its" | "tago";
  arrivals: Record<string, LiveArrival[]>;
};
