import { createContext, useContext, useState, type ReactNode } from "react";

export type Lang = "ko" | "en";

const I18N_KEY = "unistbusinfo.lang";

/** URL ?lang= → localStorage → 기본 ko (기존 i18n.py 체계 계승) */
export function initialLang(): Lang {
  const param = new URLSearchParams(window.location.search).get("lang");
  if (param === "ko" || param === "en") {
    localStorage.setItem(I18N_KEY, param);
    return param;
  }
  const stored = localStorage.getItem(I18N_KEY);
  if (stored === "ko" || stored === "en") return stored;
  return "ko";
}

const STRINGS = {
  ko: {
    "site.name": "유니스트 버스 정보",
    "site.nameEn": "UNIST Bus Info",
    "nav.board": "출발 안내",
    "nav.routes": "노선별 출발",
    "nav.map": "노선도",
    "board.title": "UNIST 출발안내",
    "board.show.all": "전체보기",
    "board.show.less": "간략히",
    "board.col.time": "시각",
    "board.col.route": "노선",
    "board.col.destination": "행선",
    "board.col.via": "경유",
    "board.col.position": "현재 위치",
    "board.empty": "예정된 출발이 없습니다.",
    "board.loading": "불러오는 중…",
    "board.status.origin-wait": "기점 출발 예정",
    "board.status.approaching": "운행 중",
    "board.est": "도착 예상",
    "board.est.unist": "UNIST 도착 예상",
    "board.min.left": "{n}분 남음",
    "board.minutes.ago": "{n}분 전",
    "board.minutes.later": "{n}분 후",
    "common.live": "실시간",
    "common.timetable": "시간표",
    "common.timetable.based": "시간표 기준",
    "common.updated.at": "{t} 업데이트",
    "common.live.stale": "실시간 데이터 없음 — 시간표 기준으로 표시",
    "common.live.error": "실시간 데이터를 가져올 수 없습니다",
    "common.daytype.weekday": "평일",
    "common.daytype.saturday": "토요일",
    "common.daytype.holiday": "일요일·공휴일",
    "footer.source": "데이터 출처: 울산광역시 교통관리센터 (울산 ITS) 관측 · 실제 운행은 운수사 사정으로 달라질 수 있습니다",
    "footer.map.link": "공식 실시간 지도 (울산 ITS)",
    "footer.github": "GitHub",
    "routes.title": "노선별 출발 시간",
    "card.next.departures": "다음 출발",
    "card.no.departure": "오늘 남은 출발 없음",
    "map.title": "버스 노선도",
    "map.note":
      "실제 위치를 참고해 그린 개략 노선도입니다(거리는 정확하지 않음). 노선 번호를 누르면 그 노선만 보이고, 정류장을 누르면 정보가 표시됩니다. 검은 점선은 철도(KTX 경부고속선·동해선)입니다.",
    "map.change.notice":
      "2026-10-03 개편 반영: 743은 구영리에서 513과 같은 안쪽 길(현대2차–우미린2차–범서중학교–대리)로 운행합니다. 1115는 현대자동차 정류장(명촌정문~성원상떼빌)에 서지 않고 아산로(태화강변)로 운행하며, 태화강역(1번 정류소) 대신 태화강역광장에 섭니다.",
    "map.view.map": "지도로 보기",
    "map.view.list": "목록으로 보기",
    "map.filter.all": "전체",
    "map.panel.hint": "정류장을 누르면 여기에 정보가 나옵니다.",
    "map.serves": "정차 노선",
    "map.list.note":
      "UNIST는 해당 노선의 UNIST(기점) 정류장입니다. ‡ 는 구영리 내 분기 경로 — 743은 범서중학교 길, 713·753·1115는 선바위·우미린 길입니다.",
  },
  en: {
    "site.name": "UNIST Bus Info",
    "site.nameEn": "UNIST Bus Info",
    "nav.board": "Departures",
    "nav.routes": "Route departures",
    "nav.map": "Route Map",
    "board.title": "UNIST Departures",
    "board.show.all": "Show all",
    "board.show.less": "Show less",
    "board.col.time": "Time",
    "board.col.route": "Route",
    "board.col.destination": "Destination",
    "board.col.via": "Via",
    "board.col.position": "Current position",
    "board.empty": "No upcoming departures.",
    "board.loading": "Loading…",
    "board.status.origin-wait": "Departing origin soon",
    "board.status.approaching": "En route",
    "board.est": "est. arrival",
    "board.est.unist": "est. UNIST arrival",
    "board.min.left": "{n} min left",
    "board.minutes.ago": "{n} min ago",
    "board.minutes.later": "in {n} min",
    "common.live": "Live",
    "common.timetable": "Timetable",
    "common.timetable.based": "Timetable-based",
    "common.updated.at": "updated {t}",
    "common.live.stale": "No live data — showing timetable",
    "common.live.error": "Live data unavailable",
    "common.daytype.weekday": "Weekday",
    "common.daytype.saturday": "Saturday",
    "common.daytype.holiday": "Sunday/Holiday",
    "footer.source":
      "Data: Ulsan Metropolitan Traffic Management Center (Ulsan ITS). Actual operations may vary by operator.",
    "footer.map.link": "Official live map (Ulsan ITS)",
    "footer.github": "GitHub",
    "routes.title": "Departure times by route",
    "card.next.departures": "Next departures",
    "card.no.departure": "No more departures today",
    "map.title": "Bus Route Map",
    "map.note":
      "A schematic route map drawn with reference to real geography (distances are not to scale). Tap a route number to highlight it, tap a stop for details. Black dashed lines are railways (KTX Gyeongbu HSR · Donghae Line).",
    "map.change.notice":
      "Reflecting the 2026-10-03 reorganization: route 743 now runs the inner Guyeong-ri path like 513 (Hyundai 2nd–Woomirin 2nd–Beomseo Middle School–Daeri). Route 1115 skips the Hyundai stops (Myeongchon gate~Seongwon Sville) and runs via Asan-ro along the Taehwa river, stopping at Taehwagang Station Plaza instead of the station stop.",
    "map.view.map": "Map view",
    "map.view.list": "List view",
    "map.filter.all": "All",
    "map.panel.hint": "Tap a stop to see its details here.",
    "map.serves": "Served by",
    "map.list.note":
      "UNIST is each route's origin stop at UNIST. ‡ marks the Guyeong-ri branch split — 743 takes the Beomseo Middle School path, 713·753·1115 take the Seonbawi·Woomirin path.",
  },
} as const;

export type StringKey = keyof typeof STRINGS.ko;

type I18nValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** {n}·{t} 플레이스홀더를 params로 치환한다 */
  t: (key: StringKey, params?: Record<string, string | number>) => string;
};

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => initialLang());

  const setLang = (next: Lang) => {
    setLangState(next);
    localStorage.setItem(I18N_KEY, next);
    // ?lang= 파라미터를 유지해 새로고침·공유 시에도 언어가 보존되게 한다 (구 앱 계승)
    const url = new URL(window.location.href);
    url.searchParams.set("lang", next);
    window.history.replaceState(null, "", url.toString());
    document.documentElement.lang = next;
  };

  const t = (key: StringKey, params?: Record<string, string | number>) => {
    let text: string = STRINGS[lang][key] ?? STRINGS.ko[key];
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        text = text.replaceAll(`{${k}}`, String(v));
      }
    }
    return text;
  };

  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const v = useContext(I18nContext);
  if (!v) throw new Error("useI18n must be used within I18nProvider");
  return v;
}
