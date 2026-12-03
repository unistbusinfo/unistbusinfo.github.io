import { useMemo, useState } from "react";
import { useI18n } from "../i18n";
import { useClock } from "../hooks/useClock";
import { useLive, useStaticData } from "../hooks/useBusData";
import { buildBoardRows, type BoardRow } from "../lib/board";
import { dayType, DAY_TYPE_LABELS } from "../lib/dywk";
import { FreshnessBadge } from "../components/FreshnessBadge";
import { AlertTriangle, ChevronsDown, ChevronsUp } from "lucide-react";
import { ROUTE_ORDER } from "../routeOrder";

/** 게시판 기본 표시 행 수 — 전체보기 버튼으로 확장 (002 C4) */
const VISIBLE_ROWS = 10;

/** 출발 안내 `/` — 다음 출발 목록 (라이브·시간표 병합, REQ-BOARD-1~4) */
export function BoardPage() {
  const { t, lang } = useI18n();
  const { date, minutes } = useClock();
  const { routes, timetables, travel, holidays } = useStaticData(ROUTE_ORDER);
  const { live, fresh, ageMin, error } = useLive();
  const [showAll, setShowAll] = useState(false);

  const day = dayType(date, holidays ?? []);

  const rows = useMemo(() => {
    if (!routes || !timetables) return [];
    return buildBoardRows({
      routes,
      timetables,
      travel: travel ?? null,
      live: live ?? null,
      liveFresh: fresh,
      dayType: day,
      nowMinutes: minutes,
    });
  }, [routes, timetables, travel, live, fresh, day, minutes]);

  const visibleRows = showAll ? rows : rows.slice(0, VISIBLE_ROWS);
  const hiddenCount = rows.length - visibleRows.length;
  const bannerText = fresh
    ? null
    : error
      ? t("common.live.error")
      : live
        ? t("common.live.stale")
        : t("board.loading");

  return (
    <main className="w-full mx-auto max-w-5xl px-4 py-6">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="text-2xl font-bold">{t("board.title")}</h1>
        <span className="text-sm text-muted-foreground">{DAY_TYPE_LABELS[day][lang]}</span>
        <span className="ml-auto">
          <FreshnessBadge fresh={fresh} ageMin={ageMin} updatedAtText={live?.fetchedAt} />
        </span>
      </div>

      {bannerText && (
        <p className="mt-3 flex items-center gap-2 rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
          <AlertTriangle size={16} aria-hidden />
          {bannerText}
        </p>
      )}

      {rows.length === 0 ? (
        <p className="mt-6 text-muted-foreground">
          {routes && timetables ? t("board.empty") : t("board.loading")}
        </p>
      ) : (
        <>
          <BoardTable rows={visibleRows} />
          {rows.length > VISIBLE_ROWS && (
            <div className="mt-3 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAll((s) => !s)}
                className="flex items-center gap-1 rounded-full border border-border bg-card px-4 py-1.5 text-sm font-semibold text-foreground hover:bg-primary hover:text-primary-foreground"
                aria-expanded={showAll}
              >
                {showAll ? <ChevronsUp size={15} /> : <ChevronsDown size={15} />}
                {showAll ? t("board.show.less") : `${t("board.show.all")}${hiddenCount > 0 ? ` (${hiddenCount})` : ""}`}
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}

function rowDetail(row: BoardRow, lang: "ko" | "en"): string {
  if (row.status === "approaching") {
    return lang === "ko"
      ? `${row.positionKo ?? ""} · ${row.deltaMin}분 후 도착`
      : `${row.positionKo ?? ""} · arriving in ${row.deltaMin} min`;
  }
  if (row.status === "origin-wait") {
    return lang === "ko" ? `${row.positionKo ?? ""} 출발 예정` : `departing ${row.positionKo ?? ""}`;
  }
  return lang === "ko" ? `${row.positionKo ?? ""} 출발` : `from ${row.positionKo ?? ""}`;
}

function BoardTable({ rows }: { rows: BoardRow[] }) {
  const { t, lang } = useI18n();
  return (
    // 모바일: 컨테이너(px-4)를 -mx-4로 넘어 화면 풀블리드 + 셀 px-4 → 텍스트가
    // 화면 끝에서 16px 지점 = 푸터·헤더 텍스트와 동일한 세로 정렬선 (002 후속 요청)
    // 데스크톱: 기존대로 라운드 카드(md 이상 mx-0·px-3·rounded·전방향 보더)
    <div className="-mx-4 mt-4 overflow-x-auto border-y border-border md:mx-0 md:rounded-xl md:border">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-primary text-primary-foreground">
            <th scope="col" className="px-4 md:px-3 py-2 text-left font-semibold">{t("board.col.time")}</th>
            <th scope="col" className="px-4 md:px-3 py-2 text-left font-semibold">{t("board.col.route")}</th>
            <th scope="col" className="px-4 md:px-3 py-2 text-left font-semibold">{t("board.col.destination")}</th>
            <th scope="col" className="hidden md:table-cell px-3 py-2 text-left font-semibold">{t("board.col.position")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={row.key}
              className={`border-t border-border ${i % 2 === 0 ? "bg-card" : ""}`}
            >
              <td className="px-4 md:px-3 py-2 font-mono text-base font-bold tabular-nums">
                {row.timeText}
                <span className="ml-1 text-xs font-normal text-muted-foreground">
                  {row.deltaMin > 0 ? t("board.min.left", { n: row.deltaMin }) : ""}
                </span>
              </td>
              <td className="px-4 md:px-3 py-2">
                <span className={`route-${row.brtNo} text-lg font-bold`}>{row.brtNo}</span>
              </td>
              <td className="px-4 md:px-3 py-2">
                <div>{lang === "ko" ? row.boardKo : row.boardEn}</div>
                <details className="hidden md:block text-xs text-muted-foreground">
                  <summary className="cursor-pointer select-none">{lang === "ko" ? "행선 및 경유" : "via"}</summary>
                  {lang === "ko" ? row.viaKo : row.viaEn}
                </details>
              </td>
              <td className="hidden md:table-cell px-3 py-2 text-muted-foreground">
                {rowDetail(row, lang)}
                <span className="ml-1 text-xs">
                  {row.source === "live" ? `· ${t("common.live")}` : `· ${t("common.timetable.based")}`}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
