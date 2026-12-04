import { useState } from "react";
import { useI18n } from "../i18n";
import { RouteMapSvg } from "../components/RouteMapSvg";
import {
  ROUTE_COLORS,
  ROUTE_LIST_CHAINS,
  ROUTE_MAP_LINES,
  ROUTE_SUMMARIES,
  type MapStation,
} from "../lib/routeMapData";
import { Map as MapIcon, List } from "lucide-react";

/** 노선도 `/map` — 구앱 Bus Route Map 계승 (007 REQ-MAP-1~5) */
export function MapPage() {
  const { t, lang } = useI18n();
  const [view, setView] = useState<"map" | "list">("map");
  const [activeLine, setActiveLine] = useState("");
  const [selected, setSelected] = useState<MapStation | null>(null);

  return (
    <main className="w-full mx-auto max-w-5xl px-4 py-6">
      <div className="flex flex-wrap items-baseline gap-x-3">
        <h1 className="text-xl font-bold sm:text-2xl">{t("map.title")}</h1>
        {/* 영문 제목 접미사 — EN에서는 제목과 같은 문구가 중복되므로 KO에만 표시 (008 D5) */}
        {lang === "ko" && <span className="text-xs text-muted-foreground">Bus Route Map</span>}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div
          className="flex overflow-hidden rounded-md border border-border text-sm"
          role="group"
          aria-label={t("map.title")}
        >
          <button
            type="button"
            onClick={() => setView("map")}
            aria-pressed={view === "map"}
            className={`flex items-center gap-1 px-3 py-1.5 font-semibold ${view === "map" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
          >
            <MapIcon size={14} aria-hidden />
            {t("map.view.map")}
          </button>
          <button
            type="button"
            onClick={() => setView("list")}
            aria-pressed={view === "list"}
            className={`flex items-center gap-1 px-3 py-1.5 font-semibold ${view === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
          >
            <List size={14} aria-hidden />
            {t("map.view.list")}
          </button>
        </div>

        {/* 노선 필터 칩 — 전체/개별 (007 REQ-MAP-2) */}
        <div className="flex flex-wrap gap-1.5" role="toolbar" aria-label={t("map.serves")}>
          <button
            type="button"
            onClick={() => setActiveLine("")}
            aria-pressed={activeLine === ""}
            className={`rounded-full border border-border px-3 py-1 text-xs font-semibold ${activeLine === "" ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted"}`}
          >
            {t("map.filter.all")}
          </button>
          {ROUTE_MAP_LINES.map((no) => (
            <button
              key={no}
              type="button"
              onClick={() => setActiveLine((s) => (s === no ? "" : no))}
              aria-pressed={activeLine === no}
              className="flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs font-semibold hover:bg-muted"
            >
              <span
                aria-hidden
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: ROUTE_COLORS[no] }}
              />
              <span className={`route-${no} font-bold`}>{no}</span>
              <span className="text-muted-foreground">{lang === "ko" ? ROUTE_SUMMARIES[no].ko : ROUTE_SUMMARIES[no].en}</span>
            </button>
          ))}
        </div>
      </div>

      {view === "map" ? (
        <>
          <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-card">
            <div className="min-w-[980px] p-2">
              <RouteMapSvg
                activeLine={activeLine}
                onSelectLine={setActiveLine}
                onSelectStop={setSelected}
              />
            </div>
          </div>
          <div className="route-map-panel mt-3 rounded-xl border border-border bg-card p-4 text-sm" aria-live="polite">
            {selected ? (
              <>
                {/* EN은 영문명 우선, 미수록 시 한국어 폴백 (009 D4) */}
                <p className="font-bold">
                  {lang === "en" ? (selected.labelEn ?? selected.label) : selected.label}
                </p>
                <p className="mt-1 flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-muted-foreground">{t("map.serves")}</span>
                  {selected.lines.map((no) => (
                    <span key={no} className={`route-${no} text-sm font-bold`}>
                      {no}
                    </span>
                  ))}
                </p>
                {selected.rail && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    🚉 {lang === "en" ? (selected.railEn ?? selected.rail) : selected.rail}
                  </p>
                )}
                {selected.note && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {lang === "en" ? (selected.noteEn ?? selected.note) : selected.note}
                  </p>
                )}
              </>
            ) : (
              <p className="text-muted-foreground">{t("map.panel.hint")}</p>
            )}
          </div>
        </>
      ) : (
        <>
          <p className="mt-4 text-xs text-muted-foreground">{t("map.list.note")}</p>
          <div className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ROUTE_MAP_LINES.map((no) => (
              <section key={no} className="rounded-xl border border-border bg-card p-4" style={{ borderTop: `3px solid ${ROUTE_COLORS[no]}` }}>
                <h2 className="flex items-baseline gap-2">
                  <span className={`route-${no} text-lg font-bold`}>{no}</span>
                  <span className="text-sm font-semibold text-muted-foreground">
                    {lang === "ko" ? ROUTE_SUMMARIES[no].ko : ROUTE_SUMMARIES[no].en}
                  </span>
                </h2>
                <ol className="mt-2 space-y-0.5 text-sm">
                  {ROUTE_LIST_CHAINS[no].map((stop) => (
                    <li
                      key={stop.text}
                      className={
                        stop.unist
                          ? "font-bold text-primary"
                          : stop.branch
                            ? "text-muted-foreground"
                            : "text-foreground/90"
                      }
                    >
                      {stop.branch && <span aria-hidden className="mr-1 text-muted-foreground/70">‡</span>}
                      {/* key는 한국어 text로 고정, 표기만 언어별 (009 D4) */}
                      {lang === "en" ? (stop.textEn || stop.text) : stop.text}
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
