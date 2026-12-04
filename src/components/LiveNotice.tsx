import { useI18n } from "../i18n";
import type { LiveFile } from "../lib/types";
import { AlertTriangle } from "lucide-react";

/**
 * 라이브 데이터 상태 배너 (헌법 제5조 1항).
 * fresh면 아무 것도 표시하지 않는다. (004 후반 사용자 판단: TAGO 폴백 안내 배너는 제거 —
 * 스냅샷 source 필드는 감사 목적으로 유지)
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
  if (fresh) return null;
  const text = error ? t("common.live.error") : live ? t("common.live.stale") : t("board.loading");
  return (
    <p className="mt-3 flex items-start gap-2 rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
      <AlertTriangle size={16} aria-hidden className="mt-0.5 shrink-0" />
      <span>{text}</span>
    </p>
  );
}
