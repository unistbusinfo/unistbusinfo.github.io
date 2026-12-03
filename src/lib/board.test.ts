import { describe, expect, it } from "vitest";
import { buildBoardRows, liveFreshness, padHm } from "./board";
import type { LiveFile, RouteInfo, TimetableFile, TravelEstimatesFile } from "./types";

const route = (over: Partial<RouteInfo> = {}): RouteInfo => ({
  routeId: "195000178",
  brtNo: "713",
  dirKey: "myeongchon",
  kind: "origin",
  originKo: "울산과학기술원(기점)",
  terminalKo: "명촌",
  boardKo: "명촌 (시내) 방면",
  boardEn: "to Myeongchon",
  firstTime: "05:00",
  lastTime: "22:55",
  viaKo: "천상 - 명촌 (종점)",
  viaEn: "Cheonsang - Myeongchon (terminus)",
  order: 2,
  ...over,
});

const ROUTES: RouteInfo[] = [
  route({
    routeId: "196000422", brtNo: "513", dirKey: "deokha", kind: "through",
    originKo: "삼남신화", boardKo: "덕하 (시내) 방면", boardEn: "to Deokha", order: 1,
  }),
  route(),
  route({
    routeId: "195000222", brtNo: "753", dirKey: "myeongchon", order: 3,
  }),
];

const TT713: TimetableFile = {
  routeNo: "713",
  days: {
    weekday: [{ dir: "myeongchon", originKo: "울산과학기술원(기점)", times: ["05:00", "07:20", "09:30"] }],
    saturday: [{ dir: "myeongchon", originKo: "울산과학기술원(기점)", times: ["06:00"] }],
    holiday: [{ dir: "myeongchon", originKo: "울산과학기술원(기점)", times: ["07:00"] }],
  },
};

const TT513: TimetableFile = {
  routeNo: "513",
  days: {
    weekday: [{ dir: "deokha", originKo: "삼남신화", times: ["06:00", "10:00"] }],
    saturday: [{ dir: "deokha", originKo: "삼남신화", times: ["06:00"] }],
    holiday: [{ dir: "deokha", originKo: "삼남신화", times: ["07:00"] }],
  },
};

const TIMETABLES = { "713": TT713, "513": TT513, "753": TT713 };

const TRAVEL: TravelEstimatesFile = {
  estimates: { "196000422": { originKo: "삼남신화", minutes: 15 } },
  updatedAt: "2026-12-04T00:00:00+09:00",
};

const NOW_MIN = 7 * 60 + 30; // 07:30 KST

describe("buildBoardRows — 시간표 폴백 모드", () => {
  const base = { routes: ROUTES, timetables: TIMETABLES, travel: TRAVEL, live: null, liveFresh: false, dayType: "weekday" as const, nowMinutes: NOW_MIN };

  it("지난 출발을 제거하고 이후 출발을 시간순으로 반환한다", () => {
    const rows = buildBoardRows(base);
    // 07:20 713/753은 now-2분 컷오프(07:28)보다 과거 → 제외.
    // 09:30 713·753(픽스처 공유)과 10:00 513(+15분 도착 예상)만 남는다
    const times = rows.map((r) => r.timeText);
    expect(times).toEqual(["09:30", "09:30", "10:15"]);
  });

  it("513(경유)은 기점 출발 + 소요 추정으로 UNIST 도착 예상을 표시한다", () => {
    const rows = buildBoardRows(base);
    const row513 = rows.find((r) => r.brtNo === "513")!;
    expect(row513.timeText).toBe("10:15"); // 10:00 삼남신화 출발 + 15분
    expect(row513.status).toBe("estimate");
    expect(row513.source).toBe("timetable");
  });

  it("513에 travel-estimates가 없으면 소요 0분으로 폴백한다", () => {
    const rows = buildBoardRows({ ...base, travel: null });
    const row513 = rows.find((r) => r.brtNo === "513")!;
    expect(row513.timeText).toBe("10:00");
  });
});

describe("buildBoardRows — 라이브 모드", () => {
  const LIVE: LiveFile = {
    fetchedAt: "2026-12-04T07:29:00+09:00",
    arrivals: {
      "40233": [
        { routeId: "195000178", brtNo: "713", state: "origin-wait", operating: true, originDeparture: "0740", positionKo: "울산과학기술원(기점)" },
        { routeId: "195000222", brtNo: "753", state: "end-of-service", operating: false },
      ],
      "40234": [
        { routeId: "196000422", brtNo: "513", state: "approaching", operating: true, remainSec: 720, remainStops: 12, positionKo: "구영리" },
      ],
    },
  };
  const base = { routes: ROUTES, timetables: TIMETABLES, travel: TRAVEL, live: LIVE, liveFresh: true, dayType: "weekday" as const, nowMinutes: NOW_MIN };

  it("라이브 관측 노선은 live 행 — 시간표 행은 생략된다", () => {
    const rows = buildBoardRows(base);
    const r713 = rows.find((r) => r.brtNo === "713");
    expect(r713?.source).toBe("live");
    expect(rows.filter((r) => r.brtNo === "713").every((r) => r.source === "live")).toBe(true);
  });

  it("기점대기(bopStat)는 HHMM 출발예정으로 표시한다", () => {
    const rows = buildBoardRows(base);
    const r713 = rows.find((r) => r.brtNo === "713")!;
    expect(r713.timeText).toBe("07:40");
    expect(r713.status).toBe("origin-wait");
  });

  it("운행종료(753)는 시간표 폴백으로 채워진다 (하이브리드)", () => {
    const rows = buildBoardRows(base);
    const r753 = rows.filter((r) => r.brtNo === "753");
    expect(r753.length).toBeGreaterThan(0);
    expect(r753.every((r) => r.source === "timetable")).toBe(true);
  });

  it("513 접근중은 남은 초를 분으로 표시한다", () => {
    const rows = buildBoardRows(base);
    const r513 = rows.find((r) => r.brtNo === "513")!;
    expect(r513.status).toBe("approaching");
    expect(r513.deltaMin).toBe(12);
    expect(r513.timeText).toBe("07:42");
  });

  it("stale하면 전 노선이 시간표 모드로 돌아간다", () => {
    const rows = buildBoardRows({ ...base, liveFresh: false });
    expect(rows.every((r) => r.source === "timetable")).toBe(true);
  });
});

describe("liveFreshness", () => {
  const now = new Date("2026-12-04T09:32:00Z"); // KST 18:32
  it("30분 이내면 fresh", () => {
    const live: LiveFile = { fetchedAt: "2026-12-04T18:20:00+09:00", arrivals: {} };
    expect(liveFreshness(live, now)).toEqual({ fresh: true, ageMin: 12 });
  });
  it("30분 초과면 stale", () => {
    const live: LiveFile = { fetchedAt: "2026-12-04T17:00:00+09:00", arrivals: {} };
    expect(liveFreshness(live, now).fresh).toBe(false);
  });
  it("live가 없으면 stale·ageMin null", () => {
    expect(liveFreshness(null, now)).toEqual({ fresh: false, ageMin: null });
  });
});

describe("padHm", () => {
  it("4자리 HHMM → HH:MM", () => {
    expect(padHm("740")).toBe("07:40");
    expect(padHm("1435")).toBe("14:35");
  });
});
