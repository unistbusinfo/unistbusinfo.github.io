import { useMemo } from "react";
import { useI18n } from "../i18n";
import { useClock } from "../hooks/useClock";
import { useLive, useStaticData } from "../hooks/useBusData";
import { buildBoardRows, type BoardRow } from "../lib/board";
import { dayType, DAY_TYPE_LABELS } from "../lib/dywk";
import { FreshnessBadge } from "../components/FreshnessBadge";
import { ROUTE_ORDER } from "../routeOrder";

const DEPARTURES_PER_CARD = 3;

/** 노선별 출발 시간 `/routes` — 노선·방면별 다음 출발 (REQ-UNIST-1, 002 C3·C7) */
export function RoutesPage() {
  const { t, lang } = useI18n();
  const { date, minutes } = useClock();
  const { routes, timetables, travel, holidays } = useStaticData(ROUTE_ORDER);
  const { live, fresh, ageMin } = useLive();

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

  // 방면(RouteInfo 1건)별 카드 — 513은 삼남·덕하가 각각 표시된다 (002 C7)
  const cards = useMemo(() => {
    return (routes ?? []).map((route) => ({
      route,
      departures: rows.filter((r) => r.routeId === route.routeId).slice(0, DEPARTURES_PER_CARD),
    }));
  }, [routes, rows]);

  return (
    <main className="w-full mx-auto max-w-5xl px-4 py-6">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="text-2xl font-bold">{t("routes.title")}</h1>
        <span className="text-sm text-muted-foreground">{DAY_TYPE_LABELS[day][lang]}</span>
        <span className="text-sm text-muted-foreground">{t("routes.subtitle")}</span>
        <span className="ml-auto">
          <FreshnessBadge fresh={fresh} ageMin={ageMin} updatedAtText={live?.fetchedAt} />
        </span>
      </div>

      {cards.length === 0 ? (
        <p className="mt-6 text-muted-foreground">
          {routes ? t("board.empty") : t("board.loading")}
        </p>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(({ route, departures }) => (
            <section key={route.routeId} className="rounded-xl border border-border bg-card p-4">
              <h2 className={`route-${route.brtNo} text-xl font-bold`}>{route.brtNo}</h2>
              <p className="mt-1 text-sm font-semibold">
                {lang === "ko" ? route.boardKo : route.boardEn}
              </p>
              <h3 className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t("card.next.departures")}
              </h3>
              {departures.length === 0 ? (
                <p className="mt-1 text-sm text-muted-foreground">{t("card.no.departure")}</p>
              ) : (
                <ol className="mt-1 space-y-1">
                  {departures.map((row) => (
                    <DepartureLine key={row.key} row={row} lang={lang} now={minutes} />
                  ))}
                </ol>
              )}
            </section>
          ))}
        </div>
      )}
    </main>
  );
}

function DepartureLine({ row, lang, now: _now }: { row: BoardRow; lang: "ko" | "en"; now: number }) {
  const { t } = useI18n();
  const sourceBadge = row.source === "live" ? ` · ${t("common.live")}` : "";
  const detail =
    row.status === "approaching"
      ? `${row.positionKo ?? ""} · ${t("board.minutes.later", { n: row.deltaMin })}`
      : row.status === "origin-wait"
        ? `${row.positionKo ?? ""} · ${t("board.status.origin-wait")}`
        : lang === "ko"
          ? `${row.positionKo ?? ""} 출발`
          : `from ${row.positionKo ?? ""}`;
  return (
    <li className="flex items-baseline gap-2 text-sm">
      <span className="font-mono text-lg font-bold tabular-nums">{row.timeText}</span>
      <span className="text-xs text-muted-foreground">
        {detail}
        {sourceBadge}
      </span>
    </li>
  );
}
