import type { BoardRow } from "../lib/board";
import type { Lang, StringKey } from "../i18n";

type Translate = (key: StringKey, params?: Record<string, string | number>) => string;

/**
 * 행 상세 문구 — 게시판 위치 컬럼·노선 카드 행이 공유한다 (004 REQ-BOARD-7).
 * 출처(실시간/시간표)는 SourceBadge가 담당하므로 여기서 중복 출력하지 않는다 (004 P5).
 */
export function rowDetail(row: BoardRow, lang: Lang, t: Translate): string {
  // EN은 사전 일치 시 영문 위치명, 미일치 시 한국어 폴백 (009 D2)
  const position =
    lang === "en" ? (row.positionEn ?? row.positionKo ?? "") : (row.positionKo ?? "");
  // 513 행의 표시 시각은 UNIST 도착 예상 — 기점대기·시간표 행에 한해 명시한다 (004 D6)
  const estSuffix =
    row.routeKind === "through" && (row.status === "origin-wait" || row.status === "estimate")
      ? ` · ${t("board.est.unist")}`
      : "";
  if (row.status === "approaching") {
    const wait = Math.max(0, row.deltaMin);
    // TAGO 폴백 행은 차량 위치 정보가 없다 — 위치 없이 남은 시간만 표시
    // 잔여 0분은 "도착"으로 표기 (006 REQ-BOARD-10)
    const timeText =
      wait === 0
        ? lang === "ko"
          ? "도착"
          : "arriving"
        : lang === "ko"
          ? `${wait}분 후 도착`
          : `arriving in ${wait} min`;
    return position ? `${position} · ${timeText}` : timeText;
  }
  if (row.status === "origin-wait") {
    const text = lang === "ko" ? `${position} 출발 예정` : `departing ${position}`;
    return `${text}${estSuffix}`;
  }
  const text = lang === "ko" ? `${position} 출발` : `from ${position}`;
  return `${text}${estSuffix}`;
}
