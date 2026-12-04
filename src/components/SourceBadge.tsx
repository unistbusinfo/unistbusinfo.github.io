import { useI18n } from "../i18n";

/**
 * 출처 배지 (004 REQ-BOARD-7).
 * live = 초록 펄스 점 + "실시간" / timetable = "시간표".
 * 시각 셀·카드 행에 인라인 배치해 모바일에서도 항상 가시다.
 */
export function SourceBadge({ source }: { source: "live" | "timetable" }) {
  const { t } = useI18n();
  if (source === "live") {
    return (
      <span
        className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-primary/10 px-1.5 py-0.5 text-[11px] font-semibold text-primary"
        title={t("common.live")}
      >
        <span aria-hidden className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
        {t("common.live")}
      </span>
    );
  }
  return (
    <span
      className="inline-flex items-center whitespace-nowrap rounded-full bg-muted px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground"
      title={t("common.timetable.based")}
    >
      {t("common.timetable")}
    </span>
  );
}
