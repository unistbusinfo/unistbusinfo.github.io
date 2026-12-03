import { useQuery } from "@tanstack/react-query";
import { loadHolidays, loadLive, loadRoutes, loadTimetables, loadTravel } from "../lib/api";
import { liveFreshness } from "../lib/board";
import type { LiveFile, RouteInfo, TimetableFile, TravelEstimatesFile } from "../lib/types";

/** 정적 데이터(routes·timetables·travel·holidays) — 한 번 로드, 앱 수명 동안 캐시 */
export function useStaticData(brtNos: string[]): {
  routes: RouteInfo[] | undefined;
  timetables: Record<string, TimetableFile> | undefined;
  travel: TravelEstimatesFile | undefined;
  holidays: string[] | undefined;
  error: Error | null;
} {
  const routes = useQuery({ queryKey: ["routes"], queryFn: loadRoutes, staleTime: Infinity });
  const timetables = useQuery({
    queryKey: ["timetables", brtNos],
    queryFn: () => loadTimetables(brtNos),
    staleTime: Infinity,
  });
  const travel = useQuery({ queryKey: ["travel"], queryFn: loadTravel, staleTime: Infinity });
  const holidays = useQuery({ queryKey: ["holidays"], queryFn: loadHolidays, staleTime: Infinity });

  const error =
    routes.error ?? timetables.error ?? travel.error ?? holidays.error ?? null;

  return {
    routes: routes.data,
    timetables: timetables.data,
    travel: travel.data,
    holidays: holidays.data?.dates,
    error,
  };
}

/** live.json — 30초 폴링 + 1분 버킷 캐시버스팅 (api.loadLive 참조) */
export function useLive(): {
  live: LiveFile | undefined;
  fresh: boolean;
  ageMin: number | null;
  error: Error | null;
} {
  const query = useQuery({
    queryKey: ["live"],
    queryFn: loadLive,
    refetchInterval: 30_000,
    retry: 1,
    staleTime: 25_000,
  });
  const { fresh, ageMin } = liveFreshness(query.data);
  return { live: query.data, fresh, ageMin, error: query.error ?? null };
}
