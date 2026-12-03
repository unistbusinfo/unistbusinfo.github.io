import { describe, expect, it } from "vitest";
import { formatHm, kstClockText, kstDateString, kstMinutesOfDay, minutesSince, parseHm } from "./kst";

describe("kst", () => {
  // 2026-12-04 15:30 UTC = 2026-12-05 00:30 KST
  const utc = new Date("2026-12-04T15:30:00Z");

  it("KST 날짜는 UTC보다 9시간 앞선다", () => {
    expect(kstDateString(utc)).toBe("2026-12-05");
    expect(kstMinutesOfDay(utc)).toBe(30);
    expect(kstClockText(utc)).toBe("00:30:00");
  });

  it("KST 자정 직전 분", () => {
    // 2026-12-04 14:59 UTC = 2026-12-04 23:59 KST
    expect(kstMinutesOfDay(new Date("2026-12-04T14:59:00Z"))).toBe(23 * 60 + 59);
    expect(kstDateString(new Date("2026-12-04T14:59:00Z"))).toBe("2026-12-04");
  });

  it("parseHm·formatHm 왕복", () => {
    expect(parseHm("05:20")).toBe(5 * 60 + 20);
    expect(parseHm("24:00")).toBeNull();
    expect(parseHm("잘못")).toBeNull();
    expect(formatHm(5 * 60 + 20)).toBe("05:20");
    expect(formatHm(24 * 60 + 5)).toBe("00:05"); // 자정 넘김 정규화
  });

  it("minutesSince — ISO 파싱·경과 계산", () => {
    const now = new Date("2026-12-04T09:32:00Z");
    expect(minutesSince("2026-12-04T09:02:00Z", now)).toBe(30);
    expect(minutesSince("2026-12-04T09:40:00Z", now)).toBeLessThan(0); // 미래
    expect(minutesSince("깨진값", now)).toBeNull();
  });
});
