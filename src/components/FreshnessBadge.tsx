import { useI18n } from "../i18n";

/**
 * 신선도 배지 (REQ-COMMON-4, 헌법 제5조 1항).
 * fresh: "실시간 + N분 전" / stale: 경고 배지 — 호출부가 폴백 문구를 함께 보인다.
 * (004 후반 사용자 판단: TAGO 폴백 문구·배너는 표시하지 않는다)
 */
export function FreshnessBadge({
  fresh,
  ageMin,
  updatedAtText,
}: {
  fresh: boolean;
  ageMin: number | null;
  updatedAtText?: string;
}) {
  const { t } = useI18n();
  if (fresh) {
    return (
      <span
        className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground"
        title={updatedAtText}
      >
        <span aria-hidden className="inline-block h-2 w-2 rounded-full bg-current" />
        {t("common.live")}
        {ageMin !== null && ageMin > 0 ? ` · ${t("board.minutes.ago", { n: ageMin })}` : ""}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
      {t("common.timetable.based")}
    </span>
  );
}
