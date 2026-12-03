import { useEffect, useState } from "react";
import { kstClockText, kstDateString, kstMinutesOfDay } from "../lib/kst";

/** 1초 주기 실시간 시계 (기존 boardclock.js 포팅) */
export function useClock(): { date: string; clock: string; minutes: number; now: Date } {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return { date: kstDateString(now), clock: kstClockText(now), minutes: kstMinutesOfDay(now), now };
}
