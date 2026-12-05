/**
 * 정적 데이터 크롤러 — 울산 ITS 웹 API → public/data/*.json (REQ-DATA-1)
 *
 * 참고: specs/changes/001--initial-implementation/data/its-api-notes.md
 * - POST /mpng/getList.json, 키 불필요, GET은 405
 * - dywkVal: 평일=0 · 토요일=7 · 일요일(공휴일)=1  (0/1/2 아님!)
 * - 간헐적 빈 응답 → 재시도 3회
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { z } from "zod";
import type { DayType, DirKey, RouteInfo } from "../src/lib/types";

const ENDPOINT = "https://www.its.ulsan.kr/mpng/getList.json";
const UA = "unistbusinfo-bot/1.0 (+https://unistbusinfo.github.io)";
const DATA_DIR = new URL("../public/data/", import.meta.url).pathname;

/**
 * ITS 서버는 DNS가 두 IP를 돌려주는데 그 중 하나(210.97.27.59)는 해외(Azure 러너)에서
 * 차단되어 있다. curl --resolve로 검증된 IP를 고정하고, 실패 시 DNS 원래 이름으로 재시도한다
 * (IP가 미래에 바뀌는 경우 대비). 실측: 210.97.27.9 = 러너에서 200 OK (2026-12-04 프로브).
 */
const PINNED_IP = "210.97.27.9";

async function curlPost(body: string): Promise<unknown> {
  const run = (extraArgs: string[]) =>
    new Promise<string>((resolve, reject) => {
      execFile(
        "curl",
        [
          "-s", "-X", "POST", ENDPOINT,
          "-H", `User-Agent: ${UA}`,
          "-H", "Content-Type: text/plain",
          "--max-time", "45",
          ...extraArgs,
          "--data-binary", body,
        ],
        { timeout: 50_000, maxBuffer: 10 * 1024 * 1024 },
        (error, stdout) => (error ? reject(error) : resolve(stdout)),
      );
    });
  let stdout = await run(["--resolve", `www.its.ulsan.kr:443:${PINNED_IP}`]);
  if (!stdout.trim()) stdout = await run([]); // 고정 IP 실패 시 DNS로 재시도
  if (!stdout.trim()) throw new Error("ITS 빈 응답 (연결 실패)");
  return JSON.parse(stdout) as unknown;
}

// ── 노선 스펙 (ID 출처: its-api-notes.md §5 — routeService 실측) ──────────────
type DirSpec = {
  itsRouteId: number;
  bttDirection: string;
  dirKey: DirKey;
  kind: "through" | "origin";
  originKo: string;
  terminalKo: string;
  boardKo: string;
  boardEn: string;
  timetableOriginKo: string;
  viaKo: string;
  viaEn: string;
};

// bttDirection 관례 (2026-12-05 실측 확정): getBusTimeInfo는 brtId를 무시하고
// (brtNo, bttDirection)으로 응답하며, bttDirection은 같은 brtNo 내 brtId 오름차순 기준이다
// — "1" = 작은 brtId 방면, "2" = 큰 brtId 방면. 구 Bus HeXA 운영 크롤러
// (old/bushexa/crawler/timetable_crawl.py _busno_directions)와 일치. registry의
// updown 표기와 다른 노선(기점 4개)이 있어 이 기준으로 고정한다.
const ROUTE_SPECS: { brtNo: string; dirs: DirSpec[] }[] = [
  {
    brtNo: "513",
    dirs: [
      {
        itsRouteId: 196000421, bttDirection: "1", dirKey: "sammam", kind: "through",
        originKo: "덕하공영차고지", terminalKo: "삼남신화",
        boardKo: "삼남 (울산역) 방면", boardEn: "to Samnam (Ulsan Station)",
        timetableOriginKo: "덕하",
        viaKo: "울산역 - 삼남신화 (종점)", viaEn: "Ulsan Station - Samnamsinhwa (terminus)",
      },
      {
        itsRouteId: 196000422, bttDirection: "2", dirKey: "deokha", kind: "through",
        originKo: "삼남신화", terminalKo: "덕하공영차고지",
        boardKo: "덕하 (시내) 방면", boardEn: "to Deokha (Downtown)",
        timetableOriginKo: "삼남",
        viaKo: "구영리(범서중학교) - 굴화주공 - 시청앞 - 공업탑 - 덕하 (종점)",
        viaEn: "Guyeong-ri - Gulhwa - City Hall - Gongeoptop - Deokha (terminus)",
      },
    ],
  },
  {
    brtNo: "713",
    dirs: [
      {
        itsRouteId: 195000178, bttDirection: "2", dirKey: "myeongchon", kind: "origin",
        originKo: "울산과학기술원(기점)", terminalKo: "명촌",
        boardKo: "명촌 (시내) 방면", boardEn: "to Myeongchon (Downtown)",
        timetableOriginKo: "울산과학기술원(기점)",
        viaKo: "천상 - 구영리 - 굴화주공 - 태화루 - 성남동 - 삼산 - 태화강역 - 명촌 (종점)",
        viaEn: "Cheonsang - Guyeong-ri - Gulhwa - Taehwaru - Seongnam - Samsan - Taehwagang Stn. - Myeongchon (terminus)",
      },
      {
        itsRouteId: 195000177, bttDirection: "1", dirKey: "unist", kind: "origin",
        originKo: "명촌", terminalKo: "울산과학기술원(기점)",
        boardKo: "UNIST 방면", boardEn: "to UNIST",
        timetableOriginKo: "명촌",
        viaKo: "천상 - 구영리 - 굴화주공 - 태화루 - 성남동 - 삼산 - 태화강역 - UNIST (종점)",
        viaEn: "Cheonsang - Guyeong-ri - Gulhwa - Taehwaru - Seongnam - Samsan - Taehwagang Stn. - UNIST (terminus)",
      },
    ],
  },
  {
    brtNo: "743",
    dirs: [
      {
        itsRouteId: 195000216, bttDirection: "2", dirKey: "myeongchon", kind: "origin",
        originKo: "울산과학기술원(기점)", terminalKo: "명촌",
        boardKo: "명촌 (시내) 방면", boardEn: "to Myeongchon (Downtown)",
        timetableOriginKo: "울산과학기술원(기점)",
        viaKo: "천상 - 구영리(범서중학교) - 굴화주공 - 좋은삼정병원 - 신복교차로 - 울산대학교 - 법원 - 공업탑 - 삼산 - 태화강역 - 명촌 (종점)",
        viaEn: "Cheonsang - Guyeong-ri - Gulhwa - Joongeun Hospital - Sinbok - Univ. of Ulsan - Court - Gongeoptop - Samsan - Taehwagang Stn. - Myeongchon (terminus)",
      },
      {
        itsRouteId: 195000215, bttDirection: "1", dirKey: "unist", kind: "origin",
        originKo: "명촌", terminalKo: "울산과학기술원(기점)",
        boardKo: "UNIST 방면", boardEn: "to UNIST",
        timetableOriginKo: "명촌",
        viaKo: "천상 - 구영리(범서중학교) - 굴화주공 - 좋은삼정병원 - 신복교차로 - 울산대학교 - 법원 - 공업탑 - 삼산 - 태화강역 - UNIST (종점)",
        viaEn: "Cheonsang - Guyeong-ri - Gulhwa - Joongeun Hospital - Sinbok - Univ. of Ulsan - Court - Gongeoptop - Samsan - Taehwagang Stn. - UNIST (terminus)",
      },
    ],
  },
  {
    brtNo: "753",
    dirs: [
      {
        itsRouteId: 195000222, bttDirection: "2", dirKey: "myeongchon", kind: "origin",
        originKo: "울산과학기술원(기점)", terminalKo: "명촌",
        boardKo: "명촌 (시내) 방면", boardEn: "to Myeongchon (Downtown)",
        timetableOriginKo: "울산과학기술원(기점)",
        viaKo: "구영리 - 굴화주공 - 좋은삼정병원 - 신복교차로 - 울산대학교 - 산학융합캠퍼스 - 공업탑 - 삼산 - 태화강역 - 명촌 (종점)",
        viaEn: "Guyeong-ri - Gulhwa - Joongeun Hospital - Sinbok - Univ. of Ulsan - Sanhak Campus - Gongeoptop - Samsan - Taehwagang Stn. - Myeongchon (terminus)",
      },
      {
        itsRouteId: 195000221, bttDirection: "1", dirKey: "unist", kind: "origin",
        originKo: "명촌", terminalKo: "울산과학기술원(기점)",
        boardKo: "UNIST 방면", boardEn: "to UNIST",
        timetableOriginKo: "명촌",
        viaKo: "구영리 - 굴화주공 - 좋은삼정병원 - 신복교차로 - 울산대학교 - 산학융합캠퍼스 - 공업탑 - 삼산 - 태화강역 - UNIST (종점)",
        viaEn: "Guyeong-ri - Gulhwa - Joongeun Hospital - Sinbok - Univ. of Ulsan - Sanhak Campus - Gongeoptop - Samsan - Taehwagang Stn. - UNIST (terminus)",
      },
    ],
  },
  {
    brtNo: "1115",
    dirs: [
      {
        itsRouteId: 194000107, bttDirection: "2", dirKey: "kkotbawi", kind: "origin",
        originKo: "울산과학기술원(기점)", terminalKo: "꽃바위",
        boardKo: "꽃바위 (시내) 방면", boardEn: "to Kkotbawi (Downtown)",
        timetableOriginKo: "울산과학기술원(기점)",
        viaKo: "천상 - 구영리 - 굴화 - 태화루 - 시청 - 삼산동 - 태화강역광장 - 명촌 - 아산로 경유 - 남목 - 현대중공업 - 울산대학병원 - 일산해수욕장 - 꽃바위 (종점)",
        viaEn: "Cheonsang - Guyeong-ri - Gulhwa - Taehwaru - City Hall - Samsan - Taehwagang Stn. - Myeongchon - Asan-ro - Nammok - Hyundai Heavy Ind. - Univ. Hospital - Ilsan Beach - Kkotbawi (terminus)",
      },
      {
        itsRouteId: 194000106, bttDirection: "1", dirKey: "unist", kind: "origin",
        originKo: "꽃바위", terminalKo: "울산과학기술원(기점)",
        boardKo: "UNIST 방면", boardEn: "to UNIST",
        timetableOriginKo: "꽃바위",
        viaKo: "꽃바위 - 일산해수욕장 - 울산대학병원 - 현대중공업 - 남목 - 아산로 경유 - 명촌 - 태화강역광장 - 삼산동 - 시청 - 태화루 - 굴화 - 구영리 - 천상 - UNIST (종점)",
        viaEn: "Kkotbawi - Ilsan Beach - Univ. Hospital - Hyundai Heavy Ind. - Nammok - Asan-ro - Myeongchon - Taehwagang Stn. - Samsan - City Hall - Taehwaru - Gulhwa - Guyeong-ri - Cheonsang - UNIST (terminus)",
      },
    ],
  },
];

/** 게시판에 올라가는 방면만 routes.json에 담는다 (→UNIST 방면은 시간표에만) */
const BOARD_ROUTE_IDS = new Set([
  "196000421", "196000422",
  "195000178", "195000216", "195000222", "194000107",
]);

// ── ITS 응답 스키마 (zod 검증 — 스키마 변경 시 커밋·배포 중단, 헌법 제3조 3항) ──
// resultCode 300(조회 실패) 응답에는 rows 키가 없으므로 optional로 두고 resultCode를 먼저 검사한다
const listEnvelope = <T extends z.ZodTypeAny>(row: T) =>
  z.object({
    resultCode: z.string(),
    resultMsg: z.string().optional(),
    totalCnt: z.number().optional(),
    rows: z.array(row).optional(),
  });

const routeRow = z.object({
  brtid: z.number(),
  brtno: z.string(),
  brtname: z.string(),
  firsttime: z.string(),
  lasttime: z.string(),
});

const timeRow = z.object({
  bttStarttime: z.string().regex(/^\d{4}$/),
  bttType: z.union([z.string(), z.number()]),
});

const stationRow = z.object({
  brtid: z.number(),
  stopid: z.number(),
  stopname: z.string(),
  stopx2: z.number(),
  stopy2: z.number(),
  stopserviceid: z.number(),
  brsseqno: z.number(),
});

// ── 호출기 ────────────────────────────────────────────────────────────────
// ★ 주의: getBusTimeInfo는 파라미터가 record가 아니라 postData 안에 들어간다
//   (its-api-notes.md §4.4 — record에 넣으면 resultCode 300이 항상 온다)
async function itsGetList<T extends z.ZodTypeAny>(
  payload: { postData: Record<string, unknown>; record?: unknown; sorting?: unknown[] },
  rowSchema: T,
): Promise<z.infer<T>[]> {
  const body = JSON.stringify({
    postData: { paging: false, ...payload.postData },
    ...(payload.record !== undefined ? { record: payload.record } : {}),
    ...(payload.sorting !== undefined ? { sorting: payload.sorting } : {}),
  });
  let lastError: unknown = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const json = await curlPost(body);
      const parsed = listEnvelope(rowSchema).parse(json);
      if (parsed.resultCode !== "200") {
        // 간헐적 ITS 조회 실패(300) — 재시도 대상으로 던진다
        throw new Error(`ITS resultCode ${parsed.resultCode} (${parsed.resultMsg ?? ""})`);
      }
      return (parsed.rows ?? []) as z.infer<T>[];
    } catch (error) {
      lastError = error;
      if (attempt < 3) await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
  throw new Error(`ITS 호출 실패 (${String(payload.postData.serviceName)}): ${String(lastError)}`);
}

function padHm(hhmm: string): string {
  return `${hhmm.slice(0, 2)}:${hhmm.slice(2, 4)}`;
}

const jsonText = (value: unknown) => JSON.stringify(value, null, 2) + "\n";

async function main() {
  await mkdir(DATA_DIR, { recursive: true });

  // 1. 노선 기본정보 (첫/막차)
  const routesOut: RouteInfo[] = [];
  const timetables: Record<string, unknown> = {};
  let order = 1;

  for (const spec of ROUTE_SPECS) {
    const firstLast = new Map<number, { first: string; last: string }>();
    const dayTables: Record<DayType, { dir: DirKey; originKo: string; times: string[] }[]> = {
      weekday: [], saturday: [], holiday: [],
    };

    for (const dir of spec.dirs) {
      // 1-1. 노선 기본정보
      const routeRows = await itsGetList(
        {
          postData: { serviceName: "routeService", methodName: "getGridList" },
          record: { routeNm: [{ value: spec.brtNo }] },
          sorting: [{ column: "routeNm", order: "asc" }],
        },
        routeRow,
      );
      const found = routeRows.find((r) => r.brtid === dir.itsRouteId);
      if (!found) throw new Error(`노선 ${spec.brtNo}(${dir.itsRouteId})를 ITS에서 못 찾았다`);
      firstLast.set(dir.itsRouteId, { first: found.firsttime, last: found.lasttime });

      // 1-2. 시간표 — dywkVal 0(평일)/7(토)/1(일·공휴일). ★ 파라미터는 postData 안에
      for (const [dywk, dayTypeKey] of [[0, "weekday"], [7, "saturday"], [1, "holiday"]] as const) {
        const rows = await itsGetList(
          {
            postData: {
              serviceName: "routeBusService", methodName: "getBusTimeInfo",
              brtNo: spec.brtNo, bttDirection: dir.bttDirection,
              brtId: dir.itsRouteId, brtClass: 0, dywkVal: dywk,
            },
          },
          timeRow,
        );
        const times = rows.map((r) => padHm(r.bttStarttime)).sort();
        dayTables[dayTypeKey].push({ dir: dir.dirKey, originKo: dir.timetableOriginKo, times });
      }

      // 1-3. 게시판 방면만 routes.json에 포함
      if (BOARD_ROUTE_IDS.has(String(dir.itsRouteId))) {
        const fl = firstLast.get(dir.itsRouteId)!;
        routesOut.push({
          routeId: String(dir.itsRouteId),
          brtNo: spec.brtNo,
          dirKey: dir.dirKey,
          kind: dir.kind,
          originKo: dir.originKo,
          terminalKo: dir.terminalKo,
          boardKo: dir.boardKo,
          boardEn: dir.boardEn,
          firstTime: fl.first,
          lastTime: fl.last,
          viaKo: dir.viaKo,
          viaEn: dir.viaEn,
          order: order++,
        });
      }
    }

    timetables[spec.brtNo] = { routeNo: spec.brtNo, days: dayTables };
    console.log(`✓ ${spec.brtNo} 시간표 (방면 ${spec.dirs.length}개)`);
  }

  // 2. UNIST 정류장 — 노선 정류장 목록에서 서비스 ID 40229~40234·기점 40233 좌표 확정
  const WANT_STOPS = new Set([40229, 40230, 40231, 40232, 40233, 40234]);
  const stopCoords = new Map<number, { name: string; lat: number; lng: number }>();
  const stopRoutes = new Map<number, Set<string>>();
  for (const spec of ROUTE_SPECS) {
    for (const dir of spec.dirs) {
      const stations = await itsGetList(
        {
          postData: { serviceName: "routeStationService", methodName: "getGridList" },
          record: { routeId: dir.itsRouteId },
          sorting: [{ column: "pntSqno", order: "asc" }],
        },
        stationRow,
      );
      for (const st of stations) {
        if (!WANT_STOPS.has(st.stopserviceid)) continue;
        stopCoords.set(st.stopserviceid, { name: st.stopname, lat: st.stopy2, lng: st.stopx2 });
        const set = stopRoutes.get(st.stopserviceid) ?? new Set<string>();
        set.add(String(dir.itsRouteId));
        stopRoutes.set(st.stopserviceid, set);
      }
    }
  }
  const stopsOut = [...stopCoords.entries()].map(([serviceId, c]) => ({
    serviceId,
    nodeId: 196000000 + serviceId, // ITS 규칙: stopid = 1960 + serviceId (its-api-notes §5)
    nameKo: c.name,
    lat: c.lat,
    lng: c.lng,
    kind: serviceId === 40233 ? "origin" : "campus",
    routes: [...(stopRoutes.get(serviceId) ?? [])].sort(),
  }));
  if (!stopCoords.has(40233) || !stopCoords.has(40234)) {
    throw new Error("필수 정류장(기점 40233·본관 40234)을 ITS에서 확정하지 못했다");
  }

  // 3. 기록
  await mkdir(`${DATA_DIR}timetables`, { recursive: true });
  await writeFile(`${DATA_DIR}routes.json`, jsonText(routesOut));
  await writeFile(`${DATA_DIR}stops.json`, jsonText(stopsOut));
  for (const [no, tt] of Object.entries(timetables)) {
    await writeFile(`${DATA_DIR}timetables/${no}.json`, jsonText(tt));
  }

  // 4. holidays.json — KASI 특일 API 키가 있을 때만 갱신, 없으면 기존 파일 유지
  const key = process.env.HOLIDAY_API_KEY;
  if (key) {
    await updateHolidays(key);
  } else {
    const existing = await readFile(`${DATA_DIR}holidays.json`, "utf8").catch(() => null);
    if (!existing) {
      throw new Error("holidays.json이 없고 HOLIDAY_API_KEY도 없다 — 수동 시드 필요");
    }
    console.log("· HOLIDAY_API_KEY 없음 — 기존 holidays.json 유지");
  }

  // 5. travel-estimates.json — 수동 보정 파일 (없을 때만 시드)
  const travelPath = `${DATA_DIR}travel-estimates.json`;
  const existingTravel = await readFile(travelPath, "utf8").catch(() => null);
  if (!existingTravel) {
    await writeFile(travelPath, jsonText({
      estimates: {
        "196000421": { originKo: "덕하공영차고지", minutes: 45 },
        "196000422": { originKo: "삼남신화", minutes: 15 },
      },
      updatedAt: new Date().toISOString(),
      note: "수동 보정 파일 — live 관측 기반으로 조정한다 (헌법 제3조 1항 예외)",
    }));
    console.log("· travel-estimates.json 시드 생성");
  }

  console.log(`✓ 정적 데이터 기록 완료: 노선 ${routesOut.length}개 방면, 정류장 ${stopsOut.length}개`);
}

/** 한국천문연구원 특일정보 API로 연간 공휴일 갱신 (키는 Actions secret) */
async function updateHolidays(apiKey: string) {
  const year = new Date().getUTCFullYear() + 1; // 내년까지 미리 확보
  const dates = new Set<string>();
  for (const y of [year - 1, year]) {
    const url = `https://apis.data.go.kr/B090041/openapi/service/SpcdeInfoService/getRestDeInfo?solYear=${y}&numOfRows=100&ServiceKey=${encodeURIComponent(apiKey)}&_type=json`;
    const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
    if (!res.ok) throw new Error(`특일 API HTTP ${res.status}`);
    const data = (await res.json()) as {
      response?: { body?: { items?: { item?: { locdate?: number } | { locdate?: number }[] } } };
    };
    const items = data.response?.body?.items?.item;
    const list = Array.isArray(items) ? items : items ? [items] : [];
    for (const item of list) {
      if (item.locdate) dates.add(String(item.locdate).replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3"));
    }
  }
  await writeFile(`${DATA_DIR}holidays.json`, jsonText({
    dates: [...dates].sort(),
    updatedAt: new Date().toISOString(),
  }));
  console.log(`✓ holidays.json 갱신 (${dates.size}일)`);
}

main().catch((error) => {
  console.error("✗ crawl-static 실패:", error instanceof Error ? error.message : error);
  process.exit(1);
});
