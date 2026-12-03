#!/usr/bin/env node
/**
 * live-poll — 울산 ITS 도착 예측 → live.json (REQ-DATA-2)
 *
 * 의도적으로 의존성 없는 단일 Node 스크립트다 (5분 cron 최단 실행 — design.md §6).
 * 사용: node scripts/live-poll.mjs <출력경로>   (기본: ./live.json)
 *
 * 데이터 규칙 출처: specs/changes/001--initial-implementation/data/its-api-notes.md
 * - 도착 예측: routeStationService.getRouteStationList, record.bnodeId = 정류장 서비스 ID
 *   (노드 ID를 넣으면 30초 대기 후 빈 응답이 온다 — 절대 노드 ID를 쓰지 않는다)
 * - bopStat=1 && remainStop=1 → 기점 대기, remainTime = "HHMM" 출발 예정
 * - bnodeId=0 → 운행 종료
 * - 재시도 3회, 실패 시 비정상 종료 → 워크플로우가 push를 생략해 직전 스냅샷이 유지된다
 */
import { writeFile } from "node:fs/promises";
import { execFile } from "node:child_process";

const ENDPOINT = "https://www.its.ulsan.kr/mpng/getList.json";
const UA = "unistbusinfo-bot/1.0 (+https://unistbusinfo.github.io)";

/**
 * ITS 서버는 DNS가 두 IP를 돌려주는데 그 중 하나(210.97.27.59)는 해외(GitHub 러너)에서
 * 차단되어 있다 (실측 2026-12-04). curl --resolve로 검증된 IP를 고정하고, 실패 시 DNS로 재시도.
 */
const PINNED_IP = "210.97.27.9";

/** curl로 ITS POST — 검증된 IP 고정, 빈 응답 시 DNS 원래 이름으로 재시도 */
function curlPost(body) {
  const run = (extraArgs) =>
    new Promise((resolve, reject) => {
      execFile(
        "curl",
        ["-s", "-X", "POST", ENDPOINT,
         "-H", `User-Agent: ${UA}`,
         "-H", "Content-Type: text/plain",
         "--max-time", "45",
         ...extraArgs,
         "--data-binary", body],
        { timeout: 50_000, maxBuffer: 10 * 1024 * 1024 },
        (error, stdout) => (error ? reject(error) : resolve(stdout)),
      );
    });
  return run(["--resolve", `www.its.ulsan.kr:443:${PINNED_IP}`]).then(async (stdout) => {
    if (stdout.trim()) return stdout;
    const fallback = await run([]); // 고정 IP 실패 → DNS로 재시도 (IP 변경 대비)
    if (!fallback.trim()) throw new Error("ITS 빈 응답 (연결 실패)");
    return fallback;
  });
}

/** 수집 정류장 — UNIST 6곳 (서비스 ID. its-api-notes §5) */
const STOPS = [40233, 40234, 40232, 40231, 40230, 40229];

/** 게시판 대상 노선 ID (→UNIST 방면은 미수집 — D2 스코프) */
const ROUTE_IDS = new Set([
  "196000421", "196000422",
  "195000178", "195000216", "195000222", "194000107",
]);

const TIMEOUT_MS = 45_000; // 실측: 간헐 30초 지연 — 길게 잡는다
const RETRIES = 3;

async function fetchArrivals(serviceId) {
  const body = JSON.stringify({
    postData: { serviceName: "routeStationService", methodName: "getRouteStationList", paging: false },
    record: { bnodeId: serviceId },
    sorting: [],
  });
  let lastError = null;
  for (let attempt = 1; attempt <= RETRIES; attempt++) {
    try {
      const json = JSON.parse(await curlPost(body));
      if (json.resultCode !== "200") throw new Error(`ITS resultCode ${json.resultCode}`);
      return Array.isArray(json.rows) ? json.rows : [];
    } catch (error) {
      lastError = error;
      if (attempt < RETRIES) await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
  throw new Error(`정류장 ${serviceId} 조회 실패: ${String(lastError)}`);
}

/** ITS 도착 행 → live.json 정규화 행 (테스트에서도 사용 — live-poll.test.mjs) */
export function normalizeRow(row) {
  const routeId = String(row.brtId ?? "");
  const brtNo = String(row.brtname ?? "");
  if (!routeId || !brtNo) return null;

  const bopStat = Number(row.bopStat ?? 0);
  const remainStop = Number(row.remainStop ?? 0);
  const rawRemainTime = row.remainTime;

  if (bopStat === 1 && remainStop === 1) {
    // 기점 대기 — remainTime이 "HHMM" 출발 예정 시각으로 온다
    const hhmm = String(rawRemainTime ?? "").padStart(4, "0");
    if (!/^\d{4}$/.test(hhmm)) return null;
    return {
      routeId, brtNo,
      state: "origin-wait",
      operating: true,
      originDeparture: hhmm,
      positionKo: String(row.stopstname ?? ""),
    };
  }
  if (Number(row.bnodeId) !== 0 && Number.isFinite(Number(rawRemainTime))) {
    // 접근 중 — remainTime = 남은 초
    return {
      routeId, brtNo,
      state: "approaching",
      operating: true,
      remainSec: Math.max(0, Math.round(Number(rawRemainTime))),
      remainStops: Math.max(0, remainStop),
      positionKo: String(row.stopstname ?? ""),
    };
  }
  // 운행 종료 (bnodeId=0)
  return { routeId, brtNo, state: "end-of-service", operating: false };
}

async function main() {
  const outPath = process.argv[2] ?? "live.json";
  const arrivals = {};
  let rowCount = 0;

  for (const serviceId of STOPS) {
    const rows = await fetchArrivals(serviceId);
    const normalized = rows
      .map(normalizeRow)
      .filter((r) => r !== null && ROUTE_IDS.has(r.routeId));
    arrivals[String(serviceId)] = normalized;
    rowCount += normalized.length;
    // 정류장 간 300ms 완화 — 연속 POST 버스트 완화 (헌법 제2조 5항: 필요 최소 호출)
    await new Promise((r) => setTimeout(r, 300));
  }

  // fetchedAt: KST ISO 8601 (+09:00) — 클라이언트가 본문 기준으로 신선도를 판정한다
  const fetchedAt = new Date(Date.now() + 9 * 3600 * 1000).toISOString().replace("Z", "+09:00");
  const live = { fetchedAt, arrivals };

  // 내보내기 전 자가 검증 — 실패 시 기록하지 않고 비정상 종료 (워크플로우가 push 생략)
  if (!/^\d{4}-\d{2}-\d{2}T/.test(live.fetchedAt)) throw new Error("fetchedAt 형식 오류");
  for (const stop of STOPS.map(String)) {
    if (!Array.isArray(arrivals[stop])) throw new Error(`정류장 ${stop} 누락`);
    for (const row of arrivals[stop]) {
      if (!["origin-wait", "approaching", "end-of-service"].includes(row.state)) {
        throw new Error(`알 수 없는 상태: ${JSON.stringify(row)}`);
      }
    }
  }

  await writeFile(outPath, JSON.stringify(live, null, 2) + "\n", "utf8");
  console.log(`✓ live.json 기록: 정류장 ${STOPS.length}개, 유효 행 ${rowCount}건 (${fetchedAt})`);
}

main().catch((error) => {
  console.error("✗ live-poll 실패:", error instanceof Error ? error.message : error);
  process.exit(1);
});
