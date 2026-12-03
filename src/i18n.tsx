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
    "nav.board": "출발 게시판",
    "nav.unist": "UNIST 노선 카드",
    "board.title": "UNIST 출발안내",
    "board.view.table": "표",
    "board.view.flap": "Split-flap",
    "board.col.time": "시각",
    "board.col.route": "노선",
    "board.col.destination": "행선",
    "board.col.position": "현재 위치",
    "board.empty": "예정된 출발이 없습니다.",
    "board.loading": "불러오는 중…",
    "board.status.origin-wait": "기점 출발 예정",
    "board.status.approaching": "운행 중",
    "board.status.estimate": "정적 예상",
    "board.status.scheduled": "시간표",
    "board.est": "도착 예상",
    "board.min.left": "{n}분 남음",
    "board.minutes.ago": "{n}분 전",
    "board.minutes.later": "{n}분 후",
    "common.live": "실시간",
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
    "footer.made": "유니스트 버스 정보 — HeXA 독립 서비스",
    "unist.title": "UNIST 노선 카드",
    "unist.subtitle": "UNIST에서 출발·경유하는 노선별 다음 출발",
    "card.next.departures": "다음 출발",
    "card.no.departure": "오늘 남은 출발 없음",
  },
  en: {
    "site.name": "UNIST Bus Info",
    "site.nameEn": "UNIST Bus Info",
    "nav.board": "Departure Board",
    "nav.unist": "UNIST Route Cards",
    "board.title": "UNIST Departures",
    "board.view.table": "Table",
    "board.view.flap": "Split-flap",
    "board.col.time": "Time",
    "board.col.route": "Route",
    "board.col.destination": "Destination",
    "board.col.position": "Current position",
    "board.empty": "No upcoming departures.",
    "board.loading": "Loading…",
    "board.status.origin-wait": "Departing origin soon",
    "board.status.approaching": "En route",
    "board.status.estimate": "Static estimate",
    "board.status.scheduled": "Timetable",
    "board.est": "est. arrival",
    "board.min.left": "{n} min left",
    "board.minutes.ago": "{n} min ago",
    "board.minutes.later": "in {n} min",
    "common.live": "Live",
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
    "footer.made": "UNIST Bus Info — an independent service from HeXA",
    "unist.title": "UNIST Route Cards",
    "unist.subtitle": "Next departures per route departing via UNIST",
    "card.next.departures": "Next departures",
    "card.no.departure": "No more departures today",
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
