import { describe, expect, it } from "vitest";
// @ts-expect-error — 의존성 없는 .mjs 스크립트 (allowJs로 타입 추론되지만 경로 확장자 명시용)
import { normalizeRow } from "./live-poll.mjs";

describe("live-poll normalizeRow", () => {
  it("기점 대기 (bopStat=1, remainStop=1) → origin-wait + HHMM", () => {
    const row = normalizeRow({
      brtId: "195000178", brtname: "713",
      bopStat: 1, remainStop: 1, remainTime: 740, bnodeId: 40233,
      stopstname: "울산과학기술원(기점)",
    });
    expect(row).toEqual({
      routeId: "195000178", brtNo: "713",
      state: "origin-wait", operating: true,
      originDeparture: "0740", positionKo: "울산과학기술원(기점)",
    });
  });

  it("접근 중 → approaching + 남은 초", () => {
    const row = normalizeRow({
      brtId: "196000422", brtname: "513",
      bopStat: 0, remainStop: 12, remainTime: 720, bnodeId: 196040234,
      stopstname: "구영리",
    });
    expect(row.state).toBe("approaching");
    expect(row.remainSec).toBe(720);
    expect(row.remainStops).toBe(12);
    expect(row.operating).toBe(true);
  });

  it("bnodeId=0 → 운행 종료", () => {
    const row = normalizeRow({
      brtId: "194000107", brtname: "1115",
      bopStat: 0, remainStop: 0, remainTime: 0, bnodeId: 0,
      stopstname: "울산과학기술원(기점)",
    });
    expect(row).toEqual({
      routeId: "194000107", brtNo: "1115",
      state: "end-of-service", operating: false,
    });
  });

  it("routeId·brtNo가 없으면 null", () => {
    expect(normalizeRow({})).toBeNull();
  });
});
