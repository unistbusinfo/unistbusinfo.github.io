import { Fragment, useMemo, useState } from "react";
import { useI18n } from "../i18n";
import { useClock } from "../hooks/useClock";
import { useLive, useStaticData } from "../hooks/useBusData";
import { buildBoardRows, type BoardRow } from "../lib/board";
import { dayType, DAY_TYPE_LABELS } from "../lib/dywk";
import { FreshnessBadge } from "../components/FreshnessBadge";
import { DepartedBadge } from "../components/DepartedBadge";
import { LiveNotice } from "../components/LiveNotice";
import { SourceBadge } from "../components/SourceBadge";
import { ViaChain } from "../components/ViaChain";
import { rowDetail } from "../components/rowDetail";
import { ChevronDown, ChevronsDown, ChevronsUp } from "lucide-react";
import { ROUTE_ORDER } from "../routeOrder";

/** 게시판 기본 표시 행 수 — 전체보기 버튼으로 확장 (002 C4) */
const VISIBLE_ROWS = 10;

/** EN 게시판 행선 축약 — 괄호 한정어는 모바일 1줄 폭 예산(~130px)을 깨므로 게시판에서는
 * 방면명만 표시하고, 노선번호로 방면 식별이 충분하며 전체 문구는 /routes 카드와
 * title 속성이 담당한다 (008 D4). dirKey → 축약 문구 */
const BOARD_DEST_EN: Record<string, string> = {
  sammam: "to Samnam",
  deokha: "to Deokha",
  myeongchon: "to Myeongchon",
  kkotbawi: "to Kkotbawi",
};

/** 출발 안내 `/` — 다음 출발 목록 (라이브·시간표 병합, REQ-BOARD-5~8) */
export function BoardPage() {
  const { t, lang } = useI18n();
  const { date, minutes, now } = useClock();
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
      nowMs: now.getTime(),
    });
  }, [routes, timetables, travel, live, fresh, day, minutes, now]);

  const visibleRows = showAll ? rows : rows.slice(0, VISIBLE_ROWS);
  const hiddenCount = rows.length - visibleRows.length;

  return (
    <main className="w-full mx-auto max-w-5xl px-4 py-6">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <h1 className="text-xl font-bold sm:text-2xl">{t("board.title")}</h1>
        <span className="text-sm text-muted-foreground">{DAY_TYPE_LABELS[day][lang]}</span>
        <span className="ml-auto">
          <FreshnessBadge fresh={fresh} ageMin={ageMin} updatedAtText={live?.fetchedAt} />
        </span>
      </div>

      <LiveNotice live={live} fresh={fresh} error={error} />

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

function BoardTable({ rows }: { rows: BoardRow[] }) {
  const { t, lang } = useI18n();
  // 행선 셀의 아코디언 — 열면 아래에 경유 확장 행(colSpan)이 생긴다 (006 REQ-BOARD-9 개정:
  // 경유 독립 셀이 아니라 확장 행. 데스크톱 열은 4개 유지)
  const [openKeys, setOpenKeys] = useState<Set<string>>(() => new Set());
  const toggle = (key: string) =>
    setOpenKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  return (
    // 데스크톱·모바일 공통: 표 카드는 컨테이너(px-4) 안에 있어 푸터와 동일한 16px 여백
    // 모바일 셀 패딩 px-2로 3폭 축소, 경유·현재 위치는 md 미만 숨김
    <div className="mt-4 overflow-x-auto rounded-xl border border-border">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-primary text-primary-foreground">
            <th scope="col" className="px-1.5 md:px-3 py-2 text-left font-semibold">{t("board.col.time")}</th>
            <th scope="col" className="px-1.5 md:px-3 py-2 text-left font-semibold">{t("board.col.route")}</th>
            <th scope="col" className="px-1.5 md:px-3 py-2 text-left font-semibold">{t("board.col.destination")}</th>
            <th scope="col" className="hidden md:table-cell px-3 py-2 text-left font-semibold">{t("board.col.position")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => {
            const open = openKeys.has(row.key);
            return (
              <Fragment key={row.key}>
                <tr className={`border-t border-border ${i % 2 === 0 ? "bg-card" : ""}`}>
                  <td className="px-1.5 md:px-3 py-2">
                    <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                      <span className="font-mono text-base font-bold tabular-nums">{row.timeText}</span>
                      <span className="text-xs font-normal text-muted-foreground">
                        {row.deltaMin > 0 ? t("board.min.left", { n: row.deltaMin }) : ""}
                      </span>
                      <DepartedBadge row={row} />
                      <SourceBadge source={row.source} />
                    </div>
                  </td>
                  <td className="px-1.5 md:px-3 py-2">
                    <span className={`route-${row.brtNo} text-lg font-bold`}>{row.brtNo}</span>
                  </td>
                  <td className="px-1.5 md:px-3 py-2">
                    <div className="flex items-center gap-1.5">
                      {/* nowrap — 테이블 자동 배분이 이 열의 최소폭을 보장하게 해 390px 이하에서도
                          EN 행선 1줄을 유지한다. 넘칠 때는 컨테이너 overflow-x-auto가 흡수 (008 D4) */}
                      <span title={row.boardEn} className="whitespace-nowrap">
                        {lang === "ko" ? row.boardKo : BOARD_DEST_EN[row.dirKey] ?? row.boardEn}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggle(row.key)}
                        aria-expanded={open}
                        aria-label={t("board.via.toggle")}
                        title={t("board.via.toggle")}
                        className="hidden md:inline-flex rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        <ChevronDown
                          size={14}
                          aria-hidden
                          className={`transition-transform ${open ? "rotate-180" : ""}`}
                        />
                      </button>
                    </div>
                  </td>
                  <td className="hidden md:table-cell px-3 py-2 text-muted-foreground">
                    {rowDetail(row, lang, t)}
                  </td>
                </tr>
                {open && (
                  <tr className={`hidden md:table-row border-t border-border ${i % 2 === 0 ? "bg-card" : ""}`}>
                    <td colSpan={4} className="px-3 pb-3 pt-1">
                      <span className="mr-2 align-middle text-xs font-semibold text-muted-foreground">{t("board.col.via")}</span>
                      <span className="inline-block align-middle">
                        <ViaChain via={lang === "ko" ? row.viaKo : row.viaEn} />
                      </span>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
