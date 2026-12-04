import { useI18n } from "../i18n";

/**
 * 신선도 배지 (REQ-COMMON-4, 헌법 제5조 1항).
 * fresh: "실시간 + N분 전" / stale: 경고 배지 — 호출부가 폴백 문구를 함께 보인다.
 * source "tago"면 폴백임을 문구에 명시한다 (004 REQ-BOARD-8).
 */
export function FreshnessBadge({
  fresh,
  ageMin,
  updatedAtText,
  source,
}: {
  fresh: boolean;
  ageMin: number | null;
  updatedAtText?: string;
  source?: "its" | "tago";
}) {
  const { t } = useI18n();
  if (fresh) {
    return (
      <span
        className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground"
        title={updatedAtText}
      >
        <span aria-hidden className="inline-block h-2 w-2 rounded-full bg-current" />
        {source === "tago" ? t("common.live.tago") : t("common.live")}
        {ageMin !== null && ageMin > 0 ? ` · ${t("board.minutes.ago", { n: ageMin })}` : ""}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
      {t("common.timetable.based")}
    </span>
  );
}
