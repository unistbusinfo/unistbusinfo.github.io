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
 * live.json 로더 — 크롤러 리포(unistbusinfo/unist-bus-513-crawler)의 orphan live 브랜치.
 * raw CDN은 5분 캐시를 두므로 1분 버킷 쿼리 파라미터로 캐시를 깨 negotiate한다
 * (본문 fetchedAt 기준으로 신선도를 판정하므로 헤더는 무시한다 — design.md §3.1).
 */
const LIVE_RAW_URL =
  "https://raw.githubusercontent.com/unistbusinfo/unist-bus-513-crawler/live/latest.json";

export async function loadLive(): Promise<LiveFile> {
  const bucket = Math.floor(Date.now() / 60000);
  const res = await fetch(`${LIVE_RAW_URL}?t=${bucket}`);
  if (!res.ok) throw new Error(`live.json 로드 실패: HTTP ${res.status}`);
  return (await res.json()) as LiveFile;
}
