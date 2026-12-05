# 울산 ITS 웹 API 검증 노트 (2026-12-04 실측)

검증 환경: macOS curl / Python urllib / ego-browser (Chromium) — 사전 검증 로그 요약.
이 문서는 구현 시 `scripts/` 크롤러의 권위 참고 자료다.

## 1. 개요

- **베이스**: `https://www.its.ulsan.kr` (서버: Java servlet + Aljjabaegi 프레임워크)
- **JSON 게이트웨이**: `POST /mpng/getList.json` (단일 요청), `POST /mpng/getMultiList.json` (배열 요청)
- **인증**: 없음 (쿠키 불필요, 키 불필요)
- **바디**: JSON (최상위 `postData`, `record`, `sorting` 키). 서버는 `Content-Type`을
  가리지 않고 파싱 (`text/plain`으로도 동작 — 브라우저 preflight 회피용으로 유효했던 사실 기록)
- **GET**: 405 Method Not Allowed (POST 전용)
- **응답**: `{"totalCnt", "resultCode": "200", "resultMsg", "rows": [...]}` —
  `resultCode: "300"` = 쿼리 실패

## 2. CORS — 브라우저 직접 호출 **불가** (핵심 제약)

응답 헤더 (Origin 요청 시):

```
Access-Control-Allow-Origin: *
Access-Control-Allow-Origin: https://<요청 Origin>   ← 중복!
Access-Control-Allow-Credentials: true
Vary: Origin
```

- 모든 엔드포인트·모든 Origin에서 2벌 중복 → Chrome fetch 거부:
  `corsErrorStatus: {"corsError": "MultipleAllowOriginValues"}` (실측)
- OPTIONS 프리플라이트는 CORS 헤더 미포함 → `application/json` POST도 불가
- **결론**: 서버 사이드(GitHub Actions)에서만 사용. 클라우드플레어/프록시 없이는
  브라우저에서 이 API를 직접 소비할 방법이 없음
- `https://its.ulsan.kr` (www 없음)도 동일 — 같은 WAS

## 3. iframe embed — **가능**

- `X-Frame-Options` 없음, `Content-Security-Policy` 없음 (실측: 다른 origin 페이지에서
  `<iframe src="https://www.its.ulsan.kr/route/route.do">` 정상 렌더)
- cross-origin이므로 부모의 JS로 내부 DOM/데이터 접근 불가 (`contentDocument` = null)
- URL 파라미터로 노선 사전 선택 불가 (route.do는 쿼리 파라미터 미지원 — 렌더 후 사용자가 검색해야 함)

## 4. 서비스 목록 (구현에 쓰는 것만)

### 4.1 노선 검색 — `routeService.getGridList`

```json
{
  "postData": {"serviceName": "routeService", "methodName": "getGridList", "paging": false},
  "record": {"routeNm": [{"value": "513"}]},
  "sorting": [{"column": "routeNm", "order": "asc"}]
}
```

응답 rows: `brtid`(노선ID), `orderno`, `brtno`, `otherid`(반대방면ID), `brtname`
("513(덕하공영차고지(기점))"), `brtdirection`("1"/"2"), `brtclass`(지원 노선 번호),
`stopstname`(기점), `stopedname`(종점), `firsttime`("05:20"), `lasttime`("22:00"),
`stopx2/stopy2`

### 4.2 노선 정류장 목록 — `routeStationService.getGridList`

```json
{
  "postData": {"serviceName": "routeStationService", "methodName": "getGridList", "paging": false},
  "record": {"routeId": 196000421},
  "sorting": [{"column": "pntSqno", "order": "asc"}]
}
```

응답 rows: `brtid`, `stopid`(노드ID), `stopname`, `stopx2`(경도), `stopy2`(위도),
`stopserviceid`(서비스ID), `bnodeid`, `bnodefromid`, `brsseqno`(순번), `speed`, `tspeed`, `brttype`

### 4.3 정류장 도착 예측 ★ — `routeStationService.getRouteStationList`

```json
{
  "postData": {"serviceName": "routeStationService", "methodName": "getRouteStationList", "paging": false},
  "record": {"bnodeId": 40234},
  "sorting": []
}
```

**주의**: `bnodeId`는 노선 정류장 목록의 `stopserviceid`(예: 40234)다.
노드 ID(196040234)를 넣으면 30초 타임아웃 후 빈 결과(실측).

응답 rows (정류장을 지나는 전 노선):

| 필드 | 의미 |
|---|---|
| `bnodeId` | **0이면 운행종료(현재 운행 차량 없음)** |
| `remainStop` | 남은 정류장 수 |
| `remainTime` | 남은 초. 단 `bopStat=1 && remainStop=1`이면 "HHMM" 문자열 (기점 출발 예정 시각) |
| `bopStat` | 1 = 기점 대기 중 |
| `brtId`, `brtname`, `brtclass` | 노선 (예: "513") |
| `stopstname` | 차량 현재(직전) 정류장명 — "현재 위치" 표시에 사용 |
| `stopedname` | 노선 종점 |
| `bnodename`, `bnodeId2`, `stopRemark` | 정류장명·서비스ID·방면 안내 ("울산과학기술원정문 방면") |

공식 사이트의 렌더 규칙 (route.do 인라인 `renderArrivalTimeList`):
- `bopStat==1 && remainStop==1` → "HH:MM 기점 출발 예정" (remainTime을 4자리로 zero-pad해 HH:MM)
- `bnodeId!=0` → remainTime/60 분 → "N분 후 도착" (2분 미만이면 "잠시 후 도착")
- 그 외 → "운행종료"

모바일 UI는 5초 주기 재폴링 (route.js `setInterval(func, 1000*5)`).

### 4.4 시간표 — `routeBusService.getBusTimeInfo`

★ **이 서비스만 파라미터가 `record`가 아니라 `postData` 안에 들어간다** (route.js 원본
및 curl 실측. `record`에 넣으면 resultCode 300이 항상 반환된다 — 초기 크롤러가
이것으로 실패했다):

```json
{
  "postData": {"serviceName": "routeBusService", "methodName": "getBusTimeInfo",
               "brtNo": "513", "bttDirection": "1", "brtId": 196000421,
               "brtClass": 0, "dywkVal": 0}
}
```

- **`dywkVal` 매핑 (주의 — 0/1/2 아님!)**: 평일=**0**, 토요일=**7**, 일요일(공휴일)=**1**
  (route.js 768행: `dayWk=="평일"?0 : dayWk=="토요일"?7 : dayWk=="일요일(공휴일)"?1 : 0`)
- 응답 rows: `seq`, `brtId`, `bttType`(평일"0"/토"1"), `bttStarttime`("0520" 4자리),
  `busLow`(저상 플래그), `flag`("T1")
- 실측 카운트 (2026-12-04): 513 양방면 32/32(평일), 24/24(토), 713 43/42, 743 36/36,
  753 56/56, 1115 32/32

### 4.5 운행 중 차량 — `busService.getGridList`

```json
{
  "postData": {"serviceName": "busService", "methodName": "getGridList", "paging": false},
  "record": {"routeId": [{"value": 196000421}], "rungStat": [{"value": "1"}]},
  "sorting": []
}
```

`rungStat=1` = 운행 중. 심야(00:2x) 실측 `rows: []`. 주간 필드 구조는 운영 중 재확인 필요
(차량ID·현재 위치·노선 진행 상황 추정).

### 4.6 노선 기하 — `routeLinkService.getGridList` (`getMultiList.json`)

배열 요청으로 노선 폴리라인 (`linkId`, `x2`, `y2`, `breSeqno`). 지도 표시 시에만 필요.

## 5. 주요 ID 정리

### 노선 ID (brtid)

| 노선 | 방면 | routeId | bttDirection |
|---|---|---|---|
| 513 | 덕하공영차고지(기점)→삼남신화 | `196000421` | "1" |
| 513 | 삼남신화→덕하공영차고지(종점) | `196000422` | "2" |
| 713 | 명촌→UNIST | `195000177` | "1" |
| 713 | UNIST→명촌 | `195000178` | "2" |
| 743 | 명촌→UNIST | `195000215` | "1" |
| 743 | UNIST→명촌 | `195000216` | "2" |
| 753 | 명촌→UNIST | `195000221` | "1" |
| 753 | UNIST→명촌 | `195000222` | "2" |
| 1115 | 꽃바위→UNIST | `194000106` | "1" |
| 1115 | UNIST→꽃바위 | `194000107` | "2" |

⚠️ **bttDirection 의미 (2026-12-05 확정 — 초기 표는 4개 기점 노선이 뒤바뀌어 있었다)**:
getBusTimeInfo는 `brtId`를 무시하고 (brtNo, bttDirection)만으로 응답하며,
**bttDirection "1" = 같은 brtNo 내 더 작은 brtId 방면, "2" = 큰 brtId 방면**이다.
구 Bus HeXA 운영 크롤러(`old/bushexa/crawler/timetable_crawl.py`의 `_busno_directions`:
route_id 정렬 후 작은 쪽을 direction 1로)와 일치하며, 2026-12-05 두 사이트 시간표 전수 비교로
검증했다 — 초기 구현은 registry updown 표기를 그대로 따랐기 때문에 713·743·753·1115의
시간표 방향 라벨이 서로 스왑되어 크롤됐었다(시각 데이터 자체는 방향별로 정확).
513은 421<422라 우연히 두 관례가 일치해 영향받지 않았다.
1224 환승·5001 리무진 추적은 구 부산/서울 페이지용이다.

### UNIST 인근 정류장 (서비스 ID / 노드 ID)

| 명칭 | 서비스ID (도착 API용) | 노드ID | 비고 |
|---|---|---|---|
| 울산과학기술원입구 | `40230` / `40229` | 196040230 / 196040229 | 진입/출구 측 2개 |
| 울산과학기술원정문 | `40232` / `40231` | 196040232 / 196040231 | 학교/시내 측 2개 |
| 울산과학기술원(본관) | `40234` | 196040234 | 513 경유 · 도착 API 테스트에 사용 |
| UNIST(기점 승강장) | `40233` | `196040233` | 713·743·753·1115 기점. **도착 API(40233)가 이 4개 노선의 기점 대기/출발 예정을 반환함 실측** (심야엔 운행종료 rows) |

**513 캠퍼스 루프 순서** (route 196000421, brsseqno 44~48):
입구(40230) → 정문(40232) → 본관(40234) → 정문(40231) → 입구(40229) —
버스가 캠퍼스를 한 바퀴 돌아 나간다. route 196000422는 brsseqno 112~116에 동일 순서.

**기점 노선(713·743·753·1115)의 첫 정류장**은 모두 `울산과학기술원(기점)`
(node 196040233 / service 40233)이다. `getRouteStationList(40233)`은 이 4개 노선의
도착 예측을 반환한다 → 기점 대기 중 차량은 `bopStat=1`·`remainStop=1`·
`remainTime="HHMM"`(출발 예정 시각)으로 나오므로 **출발 게시판의 기점 노선행도 라이브
데이터로 구성 가능**. 713은 캠퍼스를 기점→정문(40231)→입구(40229)로 통과하고,
1115는 기점에서 바로 천상(언양) 방면으로 빠진다(실측).

## 6. 신뢰성 이슈 (크롤러 설계 반영)

0. **★ DNS 라운드로빈 + 해외 차단 IP (2026-12-04 프로브 실측)**: `www.its.ulsan.kr`은
   210.97.27.9 / 210.97.27.59 두 IP를 돌려주는데 **27.59는 해외(GitHub Actions 러너)에서
   TCP 차단**된다 (27.9는 정상 200, 27.59는 연결 타임아웃·빈 응답). 러너 인스턴스별로
   성공·실패가 갈리는 원인. → 크롤러(curl subprocess)가 `--resolve www.its.ulsan.kr:443:210.97.27.9`
   로 IP를 고정하고, 실패 시 DNS 원래 이름으로 재시도한다. IP가 바뀌면 PINNED_IP를 갱신한다.

1. **간헐적 빈 응답/타임아웃**: 동일 파라미터로 0행 → 재시도 시 32행 사례 실측.
   → 재시도 3회 + 직전 성공 데이터 유지 필수.
2. **노드ID를 bnodeId에 넣으면 30초 대기 후 빈 응답**: 서비스ID만 사용할 것.
3. **서버 시간**: `Date` 헤더가 KST와 일치. 시간표 시각은 KST 기준.
4. **구 앱 시간표 데이터는 낡음**: 513 평일 3번째 차량 06:20(구) vs 06:10(ITS 현재).
   → 신규는 ITS를 권위 소스로 재수집 (구 data/timetable/*.json 참고용으로만).

## 7. 참고 — 구 앱이 쓰던 공식 openapi (대안 경로)

- `http://openapi.its.ulsan.kr/UlsanAPI/getBusArrivalInfo.xo?serviceKey=...` (키 필요)
- 본 머신에서 openapi 호스트 연결 불가 실측 (DNS는 resolve되나 접속 실패 — 지역 제한 가능성)
- GitHub Actions 러너(해외 IP)에서도 접속 불가 가능성 → **키 없는 its.ulsan.kr 웹 API를 주 경로로**
- openapi 문서: 구 리포 `api-manual/OpenAPI활용가이드_울산광역시_BIS_v4.2.docx` 참조

## 8. 재현 스니펫 (Python)

```python
import json, urllib.request

def its(payload, retries=3):
    body = json.dumps(payload).encode()
    for _ in range(retries):
        try:
            req = urllib.request.Request(
                "https://www.its.ulsan.kr/mpng/getList.json",
                data=body,
                headers={"Content-Type": "text/plain",
                         "User-Agent": "unistbusinfo-github-pages/1.0"},
            )
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.loads(r.read().decode())
        except Exception:
            continue
    raise RuntimeError("ITS API failed after retries")

# 정류장 도착 예측 (본관 정류장)
its({"postData": {"serviceName": "routeStationService",
                  "methodName": "getRouteStationList", "paging": False},
     "record": {"bnodeId": 40234}, "sorting": []})

# 513 평일 시간표 (덕하→삼남신화)
its({"postData": {"serviceName": "routeBusService",
                  "methodName": "getBusTimeInfo",
                  "brtNo": "513", "bttDirection": "1",
                  "brtId": 196000421, "brtClass": 0, "dywkVal": 0}})
```
