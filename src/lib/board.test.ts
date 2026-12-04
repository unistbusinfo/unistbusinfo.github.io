import { describe, expect, it } from "vitest";
import { buildBoardRows, liveAgeSec, liveFreshness, padHm } from "./board";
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
    weekday: [{ dir: "deokha", originKo: "삼남신화", times: ["06:00", "10:00", "10:20"] }],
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
const NOW_MS = Date.parse("2026-12-04T07:30:00+09:00");

describe("buildBoardRows — 시간표 폴백 모드", () => {
  const base = { routes: ROUTES, timetables: TIMETABLES, travel: TRAVEL, live: null, liveFresh: false, dayType: "weekday" as const, nowMinutes: NOW_MIN, nowMs: NOW_MS };

  it("지난 출발을 제거하고 이후 출발을 시간순으로 반환한다", () => {
    const rows = buildBoardRows(base);
    // 07:20 713/753은 now-2분 컷오프(07:28)보다 과거 → 제외.
    // 09:30 713·753(픽스처 공유)과 10:00 513(+15분 도착 예상), 10:20 513(+15분)만 남는다
    const times = rows.map((r) => r.timeText);
    expect(times).toEqual(["09:30", "09:30", "10:15", "10:35"]);
  });

  it("513(경유)은 기점 출발 + 소요 추정으로 UNIST 도착 예상을 표시한다", () => {
    const rows = buildBoardRows(base);
    const row513 = rows.find((r) => r.brtNo === "513")!;
    expect(row513.timeText).toBe("10:15"); // 10:00 삼남신화 출발 + 15분
    expect(row513.status).toBe("estimate");
    expect(row513.source).toBe("timetable");
    expect(row513.routeKind).toBe("through");
  });

  it("기점 노선 시간표 행은 scheduled 상태다 (004 D8)", () => {
    const rows = buildBoardRows(base);
    expect(rows.find((r) => r.brtNo === "713")!.status).toBe("scheduled");
  });

  it("513에 travel-estimates가 없으면 소요 0분으로 폴백한다", () => {
    const rows = buildBoardRows({ ...base, travel: null });
    const row513 = rows.find((r) => r.brtNo === "513")!;
    expect(row513.timeText).toBe("10:00");
  });

  it("동률 행은 노선 순번으로 타이브레이크한다", () => {
    const rows = buildBoardRows(base);
    const ties = rows.filter((r) => r.timeText === "09:30");
    expect(ties.map((r) => r.brtNo)).toEqual(["713", "753"]);
  });
});

describe("buildBoardRows — 라이브 모드 (004 REQ-BOARD-5 병합)", () => {
  // fetchedAt = 07:29 → nowMs(07:30) 기준 나이 60초
  const LIVE: LiveFile = {
    fetchedAt: "2026-12-04T07:29:00+09:00",
    source: "its",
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
  const base = { routes: ROUTES, timetables: TIMETABLES, travel: TRAVEL, live: LIVE, liveFresh: true, dayType: "weekday" as const, nowMinutes: NOW_MIN, nowMs: NOW_MS };

  it("라이브 관측 시각 행은 live — 같은 차 시간표는 제거, 이후 차는 시간표로 채운다 (004 D1)", () => {
    const rows = buildBoardRows(base);
    const r713 = rows.filter((r) => r.brtNo === "713");
    expect(r713[0]).toMatchObject({ source: "live", timeText: "07:40", status: "origin-wait" });
    // 07:40 라이브와 같은 차 시간표는 없고(픽스처에 07:40 없음), 이후 09:30은 시간표로 보강된다
    expect(r713.map((r) => r.timeText)).toEqual(["07:40", "09:30"]);
    expect(r713[1]).toMatchObject({ source: "timetable", status: "scheduled" });
  });

  it("기점대기(bopStat)는 HHMM 출발예정으로 표시한다", () => {
    const rows = buildBoardRows(base);
    const r713 = rows.find((r) => r.brtNo === "713" && r.source === "live")!;
    expect(r713.timeText).toBe("07:40");
    expect(r713.status).toBe("origin-wait");
  });

  it("운행종료(753)는 시간표 폴백으로 채워진다 (하이브리드)", () => {
    const rows = buildBoardRows(base);
    const r753 = rows.filter((r) => r.brtNo === "753");
    expect(r753.length).toBeGreaterThan(0);
    expect(r753.every((r) => r.source === "timetable")).toBe(true);
  });

  it("513 접근중은 남은 초에서 스냅샷 나이를 차감해 표시한다 (004 D3)", () => {
    const rows = buildBoardRows(base);
    const r513 = rows.find((r) => r.brtNo === "513" && r.source === "live")!;
    // remainSec 720 − 나이 60초 = 660초 → 11분
    expect(r513.status).toBe("approaching");
    expect(r513.deltaMin).toBe(11);
    expect(r513.timeText).toBe("07:41");
  });

  it("stale하면 전 노선이 시간표 모드로 돌아간다", () => {
    const rows = buildBoardRows({ ...base, liveFresh: false });
    expect(rows.every((r) => r.source === "timetable")).toBe(true);
  });

  it("라이브가 같은 노선 2대를 반환하면 2행을 표시한다", () => {
    const live: LiveFile = {
      ...LIVE,
      arrivals: {
        "40233": [
          { routeId: "195000178", brtNo: "713", state: "origin-wait", operating: true, originDeparture: "0800" },
          { routeId: "195000178", brtNo: "713", state: "origin-wait", operating: true, originDeparture: "0815" },
        ],
      },
    };
    const rows = buildBoardRows({ ...base, live });
    const r713 = rows.filter((r) => r.brtNo === "713" && r.source === "live");
    expect(r713.map((r) => r.timeText)).toEqual(["08:00", "08:15"]);
  });
});

describe("buildBoardRows — 지난 행 제거·나이 보정 (004 REQ-BOARD-6)", () => {
  const base = { routes: ROUTES, timetables: TIMETABLES, travel: TRAVEL, liveFresh: true, dayType: "weekday" as const, nowMinutes: NOW_MIN, nowMs: NOW_MS };

  it("지난 기점대기 라이브(11:15 문제)는 제거하고 시간표로 채운다 (004 D2)", () => {
    const live: LiveFile = {
      fetchedAt: "2026-12-04T07:15:00+09:00", // 15분 전 스냅샷 — 아직 fresh (30분 이내)
      arrivals: {
        "40233": [
          { routeId: "195000178", brtNo: "713", state: "origin-wait", operating: true, originDeparture: "0715" },
        ],
      },
    };
    const rows = buildBoardRows({ ...base, live });
    const r713 = rows.filter((r) => r.brtNo === "713");
    expect(r713.every((r) => r.source === "timetable")).toBe(true);
    expect(r713.map((r) => r.timeText)).toEqual(["09:30"]); // 07:20은 컷오프로 이미 제거
  });

  it("컷오프 경계: 표시 시각 == now−2분은 유지, 그 전은 제거한다", () => {
    const live: LiveFile = {
      fetchedAt: "2026-12-04T07:20:00+09:00",
      arrivals: {
        "40233": [
          { routeId: "195000178", brtNo: "713", state: "origin-wait", operating: true, originDeparture: "0728" }, // == cutoff
          { routeId: "195000222", brtNo: "753", state: "origin-wait", operating: true, originDeparture: "0727" }, // < cutoff
        ],
      },
    };
    const rows = buildBoardRows({ ...base, live });
    expect(rows.find((r) => r.brtNo === "713" && r.source === "live")).toBeDefined();
    expect(rows.find((r) => r.brtNo === "753" && r.source === "live")).toBeUndefined();
  });

  it("접근중 예측이 나이 보정 후 −2분 이하면 제거한다 (004 D3)", () => {
    const nowMin = 7 * 60 + 35; // 07:35 — fetchedAt(07:29) 대비 나이 360초
    const live: LiveFile = {
      fetchedAt: "2026-12-04T07:29:00+09:00",
      arrivals: {
        "40234": [
          { routeId: "196000422", brtNo: "513", state: "approaching", operating: true, remainSec: 120 }, // 유효 −240초
        ],
      },
    };
    const rows = buildBoardRows({ ...base, live, nowMinutes: nowMin, nowMs: Date.parse("2026-12-04T07:35:00+09:00") });
    expect(rows.find((r) => r.brtNo === "513" && r.source === "live")).toBeUndefined();
    // 대신 시간표로 채워진다
    expect(rows.filter((r) => r.brtNo === "513").every((r) => r.source === "timetable")).toBe(true);
  });

  it("나이 보정 후 0분 이상이면 0으로 클램프해 표시한다", () => {
    const live: LiveFile = {
      fetchedAt: "2026-12-04T07:29:00+09:00",
      arrivals: {
        "40234": [
          { routeId: "196000422", brtNo: "513", state: "approaching", operating: true, remainSec: 30 }, // 유효 −30초 (그레이스 이내)
        ],
      },
    };
    const rows = buildBoardRows({ ...base, live });
    const r513 = rows.find((r) => r.brtNo === "513" && r.source === "live")!;
    expect(r513.deltaMin).toBe(0);
    expect(r513.timeText).toBe("07:30");
  });

  it("fetchedAt이 파싱 불가면 나이 0으로 처리해 크래시하지 않는다", () => {
    const live: LiveFile = {
      fetchedAt: "garbage",
      arrivals: {
        "40234": [
          { routeId: "196000422", brtNo: "513", state: "approaching", operating: true, remainSec: 600 },
        ],
      },
    };
    const rows = buildBoardRows({ ...base, live });
    const r513 = rows.find((r) => r.brtNo === "513" && r.source === "live")!;
    expect(r513.deltaMin).toBe(10);
  });
});

describe("buildBoardRows — 중복 제거 창 (004 REQ-BOARD-5)", () => {
  const base = { routes: ROUTES, timetables: TIMETABLES, travel: TRAVEL, liveFresh: true, dayType: "weekday" as const, nowMinutes: NOW_MIN, nowMs: NOW_MS };

  const tt713b: TimetableFile = {
    routeNo: "713",
    days: {
      weekday: [{ dir: "myeongchon", originKo: "울산과학기술원(기점)", times: ["07:40", "09:30"] }],
      saturday: [], holiday: [],
    },
  };

  it("기점 노선: 라이브 ±2분 이내 시간표 출발은 같은 차로 제거한다", () => {
    const live: LiveFile = {
      fetchedAt: "2026-12-04T07:29:00+09:00",
      arrivals: {
        "40233": [
          { routeId: "195000178", brtNo: "713", state: "origin-wait", operating: true, originDeparture: "0741" },
        ],
      },
    };
    const rows = buildBoardRows({ ...base, live, timetables: { ...TIMETABLES, "713": tt713b, "753": tt713b } });
    const r713 = rows.filter((r) => r.brtNo === "713");
    expect(r713.map((r) => r.timeText)).toEqual(["07:41", "09:30"]); // 07:40 시간표는 흡수
    expect(r713.filter((r) => r.source === "timetable").map((r) => r.timeText)).toEqual(["09:30"]);
  });

  it("기점 노선: ±2분 밖 시간표 출발은 다른 차로 유지한다", () => {
    const live: LiveFile = {
      fetchedAt: "2026-12-04T07:29:00+09:00",
      arrivals: {
        "40233": [
          { routeId: "195000178", brtNo: "713", state: "origin-wait", operating: true, originDeparture: "0750" },
        ],
      },
    };
    const rows = buildBoardRows({ ...base, live, timetables: { ...TIMETABLES, "713": tt713b, "753": tt713b } });
    const r713 = rows.filter((r) => r.brtNo === "713");
    expect(r713.map((r) => r.timeText)).toEqual(["07:40", "07:50", "09:30"]);
  });

  it("513: 도착예상이 라이브 +10분 이내인 시간표 행은 제거, 이후는 유지한다", () => {
    const nowMin = 9 * 60 + 50; // 09:50
    const live: LiveFile = {
      fetchedAt: "2026-12-04T09:49:00+09:00",
      arrivals: {
        "40234": [
          { routeId: "196000422", brtNo: "513", state: "origin-wait", operating: true, originDeparture: "1000" }, // 도착예상 10:15
        ],
      },
    };
    const rows = buildBoardRows({ ...base, live, nowMinutes: nowMin, nowMs: Date.parse("2026-12-04T09:50:00+09:00") });
    const r513 = rows.filter((r) => r.brtNo === "513");
    expect(r513.map((r) => r.timeText)).toEqual(["10:15", "10:35"]); // 10:15(tt) 흡수, 10:35(tt) 유지
    expect(r513[0]).toMatchObject({ source: "live", status: "origin-wait" });
    expect(r513[1]).toMatchObject({ source: "timetable", status: "estimate" });
  });

  it("513 접근중 라이브에도 +10분 창을 적용한다", () => {
    const nowMin = 9 * 60 + 50; // 09:50 — 나이 60초
    const live: LiveFile = {
      fetchedAt: "2026-12-04T09:49:00+09:00",
      arrivals: {
        "40234": [
          // 유효 1260−60=1200초 → 20분 → 도착예상 10:10
          { routeId: "196000422", brtNo: "513", state: "approaching", operating: true, remainSec: 1260 },
        ],
      },
    };
    const rows = buildBoardRows({ ...base, live, nowMinutes: nowMin, nowMs: Date.parse("2026-12-04T09:50:00+09:00") });
    const r513 = rows.filter((r) => r.brtNo === "513");
    // 10:00(tt) 도착예상 10:15 ≤ 10:10+10 → 제거, 10:20(tt) 10:35 > 10:20 → 유지
    expect(r513.map((r) => r.timeText)).toEqual(["10:10", "10:35"]);
  });

  it("approaching 라이브(기점출발 시각 미지)는 기점 노선 시간표와 매칭하지 않는다", () => {
    const live: LiveFile = {
      fetchedAt: "2026-12-04T07:29:00+09:00",
      arrivals: {
        "40233": [
          { routeId: "195000178", brtNo: "713", state: "approaching", operating: true, remainSec: 600, remainStops: 2 },
        ],
      },
    };
    const rows = buildBoardRows({ ...base, live, timetables: { ...TIMETABLES, "713": tt713b, "753": tt713b } });
    const r713 = rows.filter((r) => r.brtNo === "713");
    // remainSec 600 − 나이 60초 = 540초 → 9분 → 07:39 / 시간표 07:40·09:30 모두 유지
    expect(r713.map((r) => r.timeText)).toEqual(["07:39", "07:40", "09:30"]);
  });
});

describe("liveAgeSec (004 D3)", () => {
  const nowMs = Date.parse("2026-12-04T07:30:00+09:00");
  it("fetchedAt 대비 경과 초를 반환한다", () => {
    const live: LiveFile = { fetchedAt: "2026-12-04T07:29:00+09:00", arrivals: {} };
    expect(liveAgeSec(live, nowMs)).toBe(60);
  });
  it("파싱 불가·미래 시각·부재는 0이다", () => {
    expect(liveAgeSec({ fetchedAt: "garbage", arrivals: {} }, nowMs)).toBe(0);
    expect(liveAgeSec({ fetchedAt: "2026-12-04T07:31:00+09:00", arrivals: {} }, nowMs)).toBe(0);
    expect(liveAgeSec(null, nowMs)).toBe(0);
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
