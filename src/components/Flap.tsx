import { useEffect, useRef, useState } from "react";

/**
 * Split-flap 전광판 1칸 (REQ-BOARD-3).
 * 값이 바뀔 때 위/아래 절반 플립 애니메이션으로 전환된다 —
 * 기계식 연속 회전까지 재현하진 않는 절제된 구현 (서울남산체 전광판 감성).
 * 접근성: 각 행 텍스트는 행 래퍼의 aria-label로 제공하고 셀은 aria-hidden이다.
 */
function FlapCell({ char }: { char: string }) {
  return (
    <span className="flap-cell" aria-hidden>
      <span className="flap-half flap-top">{char}</span>
      <span className="flap-half flap-bottom">{char}</span>
    </span>
  );
}

export function FlapText({ text }: { text: string }) {
  const [prev, setPrev] = useState(text);
  const [flipping, setFlipping] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (prev !== text) {
      setFlipping(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        setPrev(text);
        setFlipping(false);
      }, 260);
    }
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [text, prev]);

  const shown = flipping ? prev : text;
  return (
    <span className={`flap-text ${flipping ? "flap-flipping" : ""}`}>
      {shown.split("").map((ch, i) => (
        <FlapCell key={`${i}-${ch}`} char={ch === " " ? "\u00A0" : ch} />
      ))}
    </span>
  );
}

/** Split-flap 전광판 행 — 시각·노선·행선지를 전광판 셀로 표시 */
export function FlapRow({
  time,
  routeNo,
  destination,
  detail,
}: {
  time: string;
  routeNo: string;
  destination: string;
  detail: string;
}) {
  return (
    <div className="flap-row" aria-label={`${time} ${routeNo} ${destination} ${detail}`}>
      <FlapText text={time} />
      <FlapText text={routeNo} />
      <span className="flap-dest">
        <FlapText text={destination} />
        <span className="flap-detail">{detail}</span>
      </span>
    </div>
  );
}
