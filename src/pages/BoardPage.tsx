import { useMemo, useState } from "react";
import { useI18n } from "../i18n";
import { useClock } from "../hooks/useClock";
import { useLive, useStaticData } from "../hooks/useBusData";
import { buildBoardRows, type BoardRow } from "../lib/board";
import { dayType, DAY_TYPE_LABELS } from "../lib/dywk";
import { FreshnessBadge } from "../components/FreshnessBadge";
import { FlapRow } from "../components/Flap";
import { AlertTriangle, Table2, PanelsTopLeft } from "lucide-react";

const ROUTE_ORDER = ["513", "713", "743", "753", "1115"];

type ViewMode = "table" | "flap";
const VIEW_KEY = "unistbusinfo.boardView";

/** 출발 게시판 `/` — 표/split-flap 토글, 라이브·시간표 병합 (REQ-BOARD-1~4) */
export function BoardPage() {
  const { t, lang } = useI18n();
  const { date, minutes } = useClock();
  const { routes, timetables, travel, holidays, error } = useStaticData(ROUTE_ORDER);
  const { live, fresh, ageMin } = useLive();
  const [view, setView] = useState<ViewMode>(() =>
    (localStorage.getItem(VIEW_KEY) === "flap" ? "flap" : "table") as ViewMode,
  );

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

  const setViewPersist = (v: ViewMode) => {
    setView(v);
    localStorage.setItem(VIEW_KEY, v);
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="text-2xl font-bold">{t("board.title")}</h1>
        <span className="text-sm text-muted-foreground">
          {DAY_TYPE_LABELS[day][lang]}
        </span>
        <span className="ml-auto flex items-center gap-2">
          {fresh ? (
            <FreshnessBadge fresh ageMin={ageMin} updatedAtText={live?.fetchedAt} />
          ) : (
            <FreshnessBadge fresh={false} ageMin={null} />
          )}
          <div
            className="flex overflow-hidden rounded-md border border-border text-sm"
            role="group"
            aria-label={t("board.view.table")}
          >
            <button
              type="button"
              aria-pressed={view === "table"}
              onClick={() => setViewPersist("table")}
              className={`flex items-center gap-1 px-3 py-1 ${view === "table" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            >
              <Table2 size={14} /> {t("board.view.table")}
            </button>
            <button
              type="button"
              aria-pressed={view === "flap"}
              onClick={() => setViewPersist("flap")}
              className={`flex items-center gap-1 px-3 py-1 ${view === "flap" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            >
              <PanelsTopLeft size={14} /> {t("board.view.flap")}
            </button>
          </div>
        </span>
      </div>

      {!fresh && (
        <p className="mt-3 flex items-center gap-2 rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
          <AlertTriangle size={16} aria-hidden />
          {live == null
            ? error
              ? t("common.live.error")
              : t("board.loading")
            : t("common.live.stale")}
        </p>
      )}

      {rows.length === 0 ? (
        <p className="mt-6 text-muted-foreground">
          {routes && timetables ? t("board.empty") : t("board.loading")}
        </p>
      ) : view === "table" ? (
        <BoardTable rows={rows} />
      ) : (
        <div className="mt-4 rounded-xl bg-[#181a24] p-2">
          {rows.map((row) => (
            <FlapRow
              key={row.key}
              time={row.timeText}
              routeNo={row.brtNo}
              destination={lang === "ko" ? row.boardKo : row.boardEn}
              detail={rowDetail(row, lang)}
            />
          ))}
        </div>
      )}
    </main>
  );
}

function rowDetail(row: BoardRow, lang: "ko" | "en"): string {
  if (row.status === "approaching") {
    return lang === "ko"
      ? `${row.positionKo ?? ""} · ${row.deltaMin}분 후`
      : `${row.positionKo ?? ""} · in ${row.deltaMin} min`;
  }
  if (row.status === "origin-wait") {
    return lang === "ko" ? `${row.positionKo ?? ""} 출발 예정` : `departing ${row.positionKo ?? ""}`;
  }
  return lang === "ko" ? `${row.positionKo ?? ""} 출발 → 도착 예상` : `from ${row.positionKo ?? ""}`;
}

function BoardTable({ rows }: { rows: BoardRow[] }) {
  const { t, lang } = useI18n();
  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-border">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-primary text-primary-foreground">
            <th scope="col" className="px-3 py-2 text-left font-semibold">{t("board.col.time")}</th>
            <th scope="col" className="px-3 py-2 text-left font-semibold">{t("board.col.route")}</th>
            <th scope="col" className="px-3 py-2 text-left font-semibold">{t("board.col.destination")}</th>
            <th scope="col" className="px-3 py-2 text-left font-semibold">{t("board.col.position")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={row.key}
              className={`border-t border-border ${i % 2 === 0 ? "bg-card" : ""}`}
            >
              <td className="px-3 py-2 font-mono text-base font-bold tabular-nums">
                {row.timeText}
                <span className="ml-1 text-xs font-normal text-muted-foreground">
                  {row.deltaMin > 0 ? t("board.min.left", { n: row.deltaMin }) : ""}
                </span>
              </td>
              <td className="px-3 py-2">
                <span className={`route-${row.brtNo} text-lg font-bold`}>{row.brtNo}</span>
              </td>
              <td className="px-3 py-2">
                <div>{lang === "ko" ? row.boardKo : row.boardEn}</div>
                <details className="text-xs text-muted-foreground">
                  <summary className="cursor-pointer select-none">{lang === "ko" ? "행선 및 경유" : "via"}</summary>
                  {lang === "ko" ? row.viaKo : row.viaEn}
                </details>
              </td>
              <td className="px-3 py-2 text-muted-foreground">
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
