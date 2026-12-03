import { useMemo } from "react";
import { useI18n } from "../i18n";
import { useClock } from "../hooks/useClock";
import { useLive, useStaticData } from "../hooks/useBusData";
import { buildBoardRows } from "../lib/board";
import { dayType } from "../lib/dywk";
import { FreshnessBadge } from "../components/FreshnessBadge";
import { ROUTE_ORDER } from "../routes";

/** UNIST 노선 카드 `/unist` — 노선별 다음 출발 요약 (REQ-UNIST-1) */
export function UnistPage() {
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

  // 노선(번호)별로 묶어 카드 단위로 표시 — 게시판 행을 재활용해 중복 로직 금지 (tasks 6.2)
  const cards = useMemo(() => {
    const byRoute = new Map<string, typeof rows>();
    for (const row of rows) {
      const list = byRoute.get(row.brtNo) ?? [];
      if (list.length < 3) list.push(row);
      byRoute.set(row.brtNo, list);
    }
    return byRoute;
  }, [rows]);

  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="text-2xl font-bold">{t("unist.title")}</h1>
        <span className="text-sm text-muted-foreground">{t("unist.subtitle")}</span>
        <span className="ml-auto">
          <FreshnessBadge fresh={fresh} ageMin={ageMin} updatedAtText={live?.fetchedAt} />
        </span>
      </div>

      {cards.size === 0 ? (
        <p className="mt-6 text-muted-foreground">
          {routes && timetables ? t("board.empty") : t("board.loading")}
        </p>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...cards.entries()].map(([brtNo, list]) => (
            <section key={brtNo} className="rounded-xl border border-border bg-card p-4">
              <h2 className={`route-${brtNo} text-xl font-bold`}>{brtNo}</h2>
              <p className="mt-1 text-sm font-semibold">{lang === "ko" ? list[0]?.boardKo : list[0]?.boardEn}</p>
              <h3 className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t("card.next.departures")}
              </h3>
              <ol className="mt-1 space-y-1">
                {list.map((row) => (
                  <li key={row.key} className="flex items-baseline gap-2 text-sm">
                    <span className="font-mono text-lg font-bold tabular-nums">{row.timeText}</span>
                    <span className="text-xs text-muted-foreground">
                      {row.status === "approaching"
                        ? `${row.positionKo ?? ""} · ${t("board.minutes.later", { n: row.deltaMin })}`
                        : row.status === "origin-wait"
                          ? `${row.positionKo ?? ""} · ${t("board.status.origin-wait")}`
                          : t("board.status.estimate")}
                      {row.source === "live" ? ` · ${t("common.live")}` : ""}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
