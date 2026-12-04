import { ChevronRight } from "lucide-react";

/**
 * 경유 정류장 체인 — via 문자열(" - " 구분)을 칩 + 셰브론으로 렌더링 (006 REQ-BOARD-9).
 * 마지막 칩은 "(종점)" 데이터가 붙어 강조된다. 분리에 실패해도 문자열은 그대로 보인다(fail-soft).
 */
export function ViaChain({ via }: { via: string }) {
  const stops = via
    .split(" - ")
    .map((s) => s.trim())
    .filter(Boolean);
  if (stops.length === 0) return null;
  return (
    <span className="flex flex-wrap items-center gap-x-1 gap-y-1 text-[11px] leading-snug">
      {stops.map((stop, i) => (
        <span key={`${i}-${stop}`} className="flex items-center gap-x-1">
          {i > 0 && (
            <ChevronRight size={10} aria-hidden className="shrink-0 text-muted-foreground/60" />
          )}
          <span
            className={`whitespace-nowrap rounded bg-muted px-1.5 py-0.5 ${
              i === stops.length - 1 ? "font-semibold text-foreground" : "text-muted-foreground"
            }`}
          >
            {stop}
          </span>
        </span>
      ))}
    </span>
  );
}
