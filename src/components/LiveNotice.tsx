import { useI18n } from "../i18n";
import type { LiveFile } from "../lib/types";
import { AlertTriangle, Info } from "lucide-react";

/**
 * 라이브 데이터 상태 배너 (004 REQ-BOARD-8, 헌법 제5조 1항).
 * - stale/오류/로딩: 기존 경고 문구 (muted)
 * - fresh + source "tago": TAGO 폴백 안내 (info) — 기점 노선이 시간표로 표시되는 이유를 설명한다
 */
export function LiveNotice({
  live,
  fresh,
  error,
}: {
  live: LiveFile | undefined;
  fresh: boolean;
  error: Error | null;
}) {
  const { t } = useI18n();
  let text: string | null = null;
  let tone: "warn" | "info" = "warn";
  if (!fresh) {
    text = error ? t("common.live.error") : live ? t("common.live.stale") : t("board.loading");
  } else if (live?.source === "tago") {
    text = t("common.live.tago.notice");
    tone = "info";
  }
  if (!text) return null;
  return (
    <p
      className={
        tone === "info"
          ? "mt-3 flex items-start gap-2 rounded-md bg-primary/10 px-3 py-2 text-sm text-primary"
          : "mt-3 flex items-start gap-2 rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground"
      }
    >
      {tone === "info" ? (
        <Info size={16} aria-hidden className="mt-0.5 shrink-0" />
      ) : (
        <AlertTriangle size={16} aria-hidden className="mt-0.5 shrink-0" />
      )}
      <span>{text}</span>
    </p>
  );
}
