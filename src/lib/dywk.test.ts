import { describe, expect, it } from "vitest";
import { dayType, todayDayType } from "./dywk";

describe("dayType", () => {
  const holidays = ["2026-01-01", "2026-03-01", "2026-05-05", "2026-10-03"];

  it("평일 → weekday", () => {
    expect(dayType("2026-12-07", holidays)).toBe("weekday"); // 월
    expect(dayType("2026-12-10", holidays)).toBe("weekday"); // 목
  });

  it("토요일 → saturday (ITS dywkVal=7 대응)", () => {
    expect(dayType("2026-12-05", holidays)).toBe("saturday");
  });

  it("일요일 → holiday (ITS dywkVal=1 대응)", () => {
    expect(dayType("2026-12-06", holidays)).toBe("holiday");
  });

  it("공휴일 → holiday (토·일과 무관하게 목록 우선)", () => {
    expect(dayType("2026-03-02", holidays)).toBe("weekday"); // 통제군
    expect(dayType("2026-05-05", holidays)).toBe("holiday"); // 어린이날 (화)
  });

  it("todayDayType은 now 기준으로 판정한다", () => {
    // 2026-12-05는 토요일
    expect(todayDayType([], new Date("2026-12-05T12:00:00Z"))).toBe("saturday");
  });
});
