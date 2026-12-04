import {
  MAP_LABELS,
  MAP_PILLS,
  MAP_RAILS,
  MAP_STATIONS,
  MAP_WATER,
  ROUTE_COLORS,
  ROUTE_PATHS,
  ROUTE_MAP_LINES,
  type MapStation,
} from "../lib/routeMapData";

/**
 * 노선도 SVG 개략도 — 구앱(bus.hexa.pro/info) 노선도를 이식 (007 REQ-MAP-1·2·3).
 * activeLine이 있으면 해당 노선 관련 요소 외 디밍, 정류장 클릭 → 부모 패널 갱신.
 */
export function RouteMapSvg({
  activeLine,
  onSelectLine,
  onSelectStop,
}: {
  activeLine: string;
  onSelectLine: (no: string) => void;
  onSelectStop: (station: MapStation) => void;
}) {
  const dim = (serves: boolean) => (activeLine !== "" && !serves ? 0.12 : undefined);
  return (
    <svg
      className="route-svg"
      viewBox="0 0 2108 894"
      role="group"
      aria-label="버스 노선도 (실제 위치를 참고한 개략도)"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path className="route-water" d={MAP_WATER.sea} />
      <path className="route-river" d={MAP_WATER.river} />
      {MAP_WATER.labels.map((l) => (
        <text key={`w-${l.text}`} className="route-water-label" x={l.x} y={l.y} textAnchor={l.anchor}>
          {l.text}
        </text>
      ))}

      {MAP_RAILS.map((rail) => (
        <g key={rail.key} className="route-rail">
          <path className="route-rail-base" d={rail.d} />
          <path className="route-rail-dash" d={rail.d} />
        </g>
      ))}
      {MAP_RAILS.flatMap((rail) =>
        rail.labels.map((l) => (
          <text key={`${rail.key}-${l.y}-${l.anchor}`} className="route-rail-label" x={l.x} y={l.y} textAnchor={l.anchor}>
            {l.text}
          </text>
        )),
      )}

      {ROUTE_MAP_LINES.map((no) => (
        <path
          key={no}
          className="route-line"
          data-line={no}
          d={ROUTE_PATHS[no]}
          fill="none"
          stroke={ROUTE_COLORS[no]}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={dim(no === activeLine || activeLine === "")}
        />
      ))}

      {MAP_STATIONS.map((st) => {
        const serves = (st.lines as string[]).includes(activeLine) || activeLine === "";
        return (
          <g
            key={st.id}
            className="route-station"
            tabIndex={0}
            role="button"
            aria-label={`${st.label} 정류장 — ${st.lines.join(", ")}번`}
            onClick={() => onSelectStop(st)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectStop(st);
              }
            }}
          >
            {st.marker.kind === "box" ? (
              <>
                <line className="route-box" x1={st.marker.x1} y1={st.marker.y1} x2={st.marker.x2} y2={st.marker.y2} strokeWidth={18} strokeLinecap="round" opacity={dim(serves)} />
                <line className="route-box-fill" x1={st.marker.x1} y1={st.marker.y1} x2={st.marker.x2} y2={st.marker.y2} strokeWidth={14} strokeLinecap="round" />
              </>
            ) : (
              <>
                {st.marker.kind === "ring-circle" && (
                  <circle className="route-rail-ring-c" cx={st.marker.cx} cy={st.marker.cy} r={13} opacity={dim(serves)} />
                )}
                <circle className="route-stop" cx={st.marker.cx} cy={st.marker.cy} r={7} stroke={st.marker.color} opacity={dim(serves)} />
              </>
            )}
            {st.railRing && (
              <line className="route-rail-ring" x1={st.railRing.x1} y1={st.railRing.y1} x2={st.railRing.x2} y2={st.railRing.y2} strokeWidth={26} strokeLinecap="round" opacity={dim(serves)} />
            )}
          </g>
        );
      })}

      {MAP_LABELS.map((l) => {
        const st = MAP_STATIONS.find((s) => s.id === l.id);
        const serves = st ? (st.lines as string[]).includes(activeLine) || activeLine === "" : true;
        return (
          <text key={l.id} className="route-label" x={l.x} y={l.y} textAnchor={l.anchor} opacity={dim(serves)}>
            {l.lines ? (
              l.lines.map((line, i) => (
                <tspan key={line} x={l.x} dy={i === 0 ? 0 : 22}>
                  {line}
                </tspan>
              ))
            ) : (
              l.text
            )}
          </text>
        );
      })}

      {MAP_PILLS.map((pill, i) => {
        const active = activeLine === pill.no;
        return (
          <g
            key={`${pill.no}-${i}`}
            className="route-pill-btn"
            data-line={pill.no}
            tabIndex={0}
            role="button"
            aria-label={`${pill.no}번 노선만 보기`}
            onClick={() => onSelectLine(active ? "" : pill.no)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectLine(active ? "" : pill.no);
              }
            }}
          >
            <rect className="route-pill" x={pill.x} y={pill.y} width={pill.w} height={26} rx={5} fill={ROUTE_COLORS[pill.no]} opacity={dim(true)} />
            <text className="route-pill-text" x={pill.x + pill.w / 2} y={pill.y + 13} textAnchor="middle" dominantBaseline="central">
              {pill.no}
            </text>
          </g>
        );
      })}

      <text className="route-credit" x={2096} y={882} textAnchor="end">
        실제 위치를 참고한 개략도 · 거리는 정확하지 않음
      </text>
    </svg>
  );
}
