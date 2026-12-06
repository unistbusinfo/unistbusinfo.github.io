import type { BoardRow } from "../lib/board";
import { useI18n } from "../i18n";

/**
 * 출발 경과 배지 (011 REQ-BOARD-10).
 * 표시 시각이 지났거나 현재 분인 행(deltaMin ≤ 0)이 2분 그레이스(004 D2)로
 * 목록에 남아 있을 때 "출발" 칩을 표시해 미래 출발과 혼돈을 막는다.
 * 카운트다운("N분 남음")과 동시에 뜨지 않는다 — deltaMin 부호로 상호배타.
 *
 * 게이트: 표시 시각이 기점 출발 시각인 행(scheduled·origin-wait)만 대상.
 * - approaching은 display = now + max(0, …)이라 deltaMin ≥ 0이 보장되며 방어 게이트로도 제외
 * - estimate(513 UNIST 도착 예상)는 표시 시각이 출발이 아닌 도착이므로 제외
 *   (현재 travel-estimates(45/15분)에서 deltaMin ≤ 0은 도달 불가능)
 */
export function DepartedBadge({ row }: { row: Pick<BoardRow, "deltaMin" | "status"> }) {
  const { t } = useI18n();
  if (row.deltaMin > 0) return null;
  if (row.status !== "scheduled" && row.status !== "origin-wait") return null;
  return (
    <span
      className="inline-flex items-center whitespace-nowrap rounded-full bg-secondary/25 px-1.5 py-0.5 text-[11px] font-semibold text-secondary-foreground"
      title={t("board.departed.hint")}
    >
      {t("board.departed")}
    </span>
  );
}
