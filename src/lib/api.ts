import type {
  HolidaysFile,
  LiveFile,
  RouteInfo,
  StopInfo,
  TimetableFile,
  TravelEstimatesFile,
} from "./types";

/** 정적 데이터 로더 — 같은 origin의 /data/*.json (빌드 때 public/data에서 복사됨) */
async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`${path} 로드 실패: HTTP ${res.status}`);
  return (await res.json()) as T;
}

export const loadRoutes = () => fetchJson<RouteInfo[]>("/data/routes.json");
export const loadStops = () => fetchJson<StopInfo[]>("/data/stops.json");
export const loadHolidays = () => fetchJson<HolidaysFile>("/data/holidays.json");
export const loadTravel = () => fetchJson<TravelEstimatesFile>("/data/travel-estimates.json");

export async function loadTimetables(brtNos: string[]): Promise<Record<string, TimetableFile>> {
  const entries = await Promise.all(
    brtNos.map(async (no) => [no, await fetchJson<TimetableFile>(`/data/timetables/${no}.json`)] as const),
  );
  return Object.fromEntries(entries);
}

/**
 * live.json 로더 — 크롤러 리포(unistbusinfo/unist-bus-513-crawler)의 GitHub Pages 파일.
 * raw CDN은 브랜치 404 캐시 문제(실측)로 폐기하고, 같은 org 도메인의 crawler 리포
 * Pages로 서빙한다 (same-origin이라 CORS 제약 없음).
 * Pages/CDN 캐시(max-age 600)는 1분 버킷 쿼리로 깨고, 신선도는 본문 fetchedAt 기준
 * 으로 판정한다 (헤더 무시 — design.md §3.1).
 */
const LIVE_URL =
  "https://unistbusinfo.github.io/unist-bus-513-crawler/live/latest.json";

export async function loadLive(): Promise<LiveFile> {
  const bucket = Math.floor(Date.now() / 60000);
  const res = await fetch(`${LIVE_URL}?t=${bucket}`);
  if (!res.ok) throw new Error(`live.json 로드 실패: HTTP ${res.status}`);
  return (await res.json()) as LiveFile;
}
