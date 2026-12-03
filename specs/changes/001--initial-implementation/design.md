# 설계 — UNIST 버스 정보 웹앱 초기 구현

상태: ✅ 확정 (2026-12-04 — Q1~Q5 결정 반영) · 변경 ID: `001--initial-implementation`

## 1. 맥락

기존 `bus.hexa.pro`(Flask·SQLite·크롤러 데몬)를 GitHub Pages 정적 사이트로 클론한다.
정적 호스팅의 본질적 제약 — "브라우저에서 서버 없이 어디까지 데이터를 가져올 수 있는가" —
을 사전 검증했고, 그 결과가 아키텍처를 결정한다. 검증 상세는
[data/its-api-notes.md](data/its-api-notes.md) 참조.

### 사전 검증 요약 (2026-12-04 실측)

| 검증 항목 | 결과 |
|---|---|
| `its.ulsan.kr` API 키 불필요 여부 | ✅ 키 불필요. `POST /mpng/getList.json` JSON 바디로 서비스 호출 |
| 브라우저 직접 호출 (CORS) | ❌ `Access-Control-Allow-Origin` 헤더 중복 → Chrome `MultipleAllowOriginValues` 거부 실측. GET은 405 |
| iframe embed | ✅ 가능하나 cross-origin이라 데이터 읽기 불가. **Q1 결정상 지도 페이지는 미채택** — 외부 링크만 제공 |
| 서버 사이드 호출 | ✅ curl/Node/Python 정상 (간헐적 빈 응답·30초 지연 → 재시도 필수) |
| 노선/정류장/시간표/도착예측 API | ✅ 전 노선·양방면·평일(0)/토(7)/일·공휴일(1), `remainTime`·기점대기(`bopStat`)·운행종료 실측 |
| 기점 정류장(40233) 도착 API | ✅ 713·743·753·1115 기점 출발 예정 반환 실측 — 기점 노선도 라이브 구성 가능 |
| 구 앱 시간표 데이터 현행성 | ⚠️ ITS 현재 데이터와 불일치 → 신규는 ITS를 권위 소스로 재수집 |
| org 권한 | ✅ `unistbusinfo` org 관리자 확인 |

## 2. 목표 / 비목표

**목표**
1. 기존 앱의 핵심 UX(출발 게시판·split-flap 전광판)를 React로 재현 — **2페이지(`/`, `/unist`)만**
2. 서버·데몬·상시 API 키 없이 GitHub만으로 운영 (비용 0)
3. 513의 "비교적 정확한" 도착 예상 (정확도 제한을 사용자에게 투명하게 표시)
4. 독립 브랜딩: **유니스트 버스 정보 / UNIST Bus Info** (vectorcraft 로고·파비콘)
5. 모바일 우선 반응형

**비목표**
- 시간표·버스번호 전용 페이지, `/stops`, `/lite`, `/running`, `/admin`, KTX/부산/서울 안내 — 미래 변경
- 513 소요시간 통계 자동 보정 — v1은 설정값(수동 튜닝) 사용
- 분 단위 실시간 — 수집 주기의 구조적 한계, 공식 지도 링크로 보완

## 3. 전체 아키텍처

```
┌────────────────────────── GitHub (unistbusinfo org, public repo) ──────────────────────────┐
│                                                                                            │
│  repo: unistbusinfo.github.io                                                              │
│  ├─ main 브랜치           앱 코드 + public/data/*.json (시간표·노선·정류장·공휴일)              │
│  └─ live 브랜치 (orphan)  live.json — ★ 항상 정확히 1개 커밋 (매 폴링 force-push로 재작성)     │
│                                                                                            │
│  Actions:                                                                                  │
│  ├─ deploy.yml        push(main) → vite build → actions/deploy-pages                        │
│  ├─ crawl-static.yml  주 1회 + 수동 → ITS 시간표/노선/정류장/공휴일 크롤 → 검증 → 변경시만 커밋   │
│  └─ live-poll.yml     cron 5분 (concurrency 직렬화) → live.json → live 브랜치 재작성 force-push │
│                                                                                            │
└────────────────────────────────────────────────────────────────────────────────────────────┘
        │ HTTPS (Pages)                              │ HTTPS (raw, 캐시버스팅)
        ▼                                            ▼
┌─ 브라우저 (React SPA) ────────────────────────────────────────────────────────────────────┐
│  • 정적 JSON(시간표·노선)은 빌드 타임 번들 → 즉시 렌더                                       │
│  • live.json은 raw.githubusercontent.com/.../live/live.json?t=<1분버킷> 30초 폴링            │
│  • fetchedAt 기준 신선도 배지, 30분 경과 시 정적 추정 폴백                                    │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

### 3.1 데이터 파이프라인

**정적 데이터 (main, `public/data/`)**

| 파일 | 내용 | 수집 |
|---|---|---|
| `routes.json` | 노선 메타(번호·brtid·방면·기점·첫/막차·경유 요약) | crawl-static |
| `stops.json` | UNIST 6 정류장(기점 40233 + 캠퍼스 40229~40234) 서비스ID·명칭·좌표·방면 | crawl-static |
| `timetables/<route>.json` | `{weekday/saturday/holiday: {방면키: ["HH:MM"]}}` | crawl-static |
| `holidays.json` | 공휴일 날짜 배열 (dywk 판정용) | crawl-static (특일 API, 키는 secret — 없으면 연 1회 수동 PR) |
| `travel-estimates.json` | 513 방면별 기점→UNIST 소요 추정 분 (v1 수동 튜닝) | 수동 PR |

**라이브 데이터 (live 브랜치, `live.json`)** — 수집 정류장은 UNIST 6곳만 (폴링당 POST 6개):

```jsonc
{
  "fetchedAt": "2026-12-04T09:32:11+09:00",
  "arrivals": {
    "40233": [                        // 기점: 713·743·753·1115 출발 예정
      { "routeId": "195000178", "brtNo": "713",
        "bopStat": 1, "remainStop": 1, "remainTime": "1435",  // 기점 대기: 출발 예정 HHMM
        "stopstname": "울산과학기술원(기점)", "operating": true }
    ],
    "40234": [                        // 본관: 513 양방면 도착 예측
      { "routeId": "196000422", "brtNo": "513",
        "remainStop": 12, "remainTime": 720,                  // 운행중: 남은 초
        "bopStat": 0, "operating": true, "stopstname": "구영리" }
    ]
  }
}
```

정규화 규칙 (its-api-notes.md §4.3): `bopStat=1 && remainStop=1` → remainTime은 "HHMM"
문자열(기점 출발 예정). `bnodeId=0` → `operating:false`(운행종료). 그 외 remainTime=초.

**신선도 정책**
- 브라우저 폴링 30초 + `?t=1분버킷` 캐시버스팅 (raw CDN 5분 캐시 우회 → CDN 추가 지연 ≤1분)
- 실효 신선도: cron 지연 포함 **통상 5~15분** — 배지로 항상 표시
- `fetchedAt` 30분 경과 → 정적 추정 모드 전환
- ITS 전면 실패 시 push 생략 → 직전 스냅샷 유지 (stale 배지)

### 3.2 513 도착 예상 계산 (v1)

1. **운행 중**: `remainTime` 그대로 "N분 후" + 현재 위치(stopstname)
2. **기점 대기** (`bopStat=1`): "기점 HH:MM 출발 예정" + UNIST 도착 예상 = 출발 예정 +
   `travel-estimates.json` 소요 추정치
3. **운행 종료/데이터 부재**: 다음 시간표 출발 + 소요 추정치로 "정적 예상" + 배지
4. 통계 자동 보정은 미래 변경 (live.json에 (기점출발, UNIST도착) 관측 쌍 축적 후)

### 3.3 프론트엔드 스택

| 항목 | 선택 | 근거 |
|---|---|---|
| 프레임워크 | React 19 + TypeScript (Vite, pnpm) | SPA 2페이지로 충분 |
| 스타일 | Tailwind CSS v4 + shadcn/ui | tweakcn 테마가 shadcn 변수 포맷 |
| 테마 | tweakcn **Starry Night** ✅확정 | 아래 팔레트 |
| 라우팅 | react-router (BrowserRouter + 404.html 폴백) | 직접 URL 접근 |
| 데이터 | TanStack Query | live 폴링·캐시·재시도 |
| 폰트 | Pretendard + 서울남산체 (self-host woff2, 구 저장소 vendor 복사) | CDN 의존 없음 |
| 테스트 | Vitest + RTL | 시간·dywk·정규화 로직 |

**부록 — Starry Night 팔레트 (tweakcn 기준)**

| 슬롯 | Light | Dark | 기존 앱과의 대응 |
|---|---|---|---|
| background | `#f5f7fa` | `#181a24` | 기존 `#f5f5f5` ↔ 다크는 전광판 감성 |
| foreground | `#1a2238` | `#e6eaf3` | 기존 `#333` |
| primary | `#3a5ba0` | `#3a5ba0` (fg `#ffe066`) | 기존 인디고 `#1a237e` 계승 |
| secondary/ring | `#f7c873` (골드) | `#ffe066` | 기존 주황 `#ff9800` 계승 |
| accent | `#6ea3c1` | `#bccdf0` | 청보조 |
| sidebar | `#e3eaf2` | `#23243a` | 기존 인디고 사이드바 |

`font-sans`는 테마 기본(Libre Baskerville) 대신 **Pretendard**로 덮어쓴다(전광판만 서울남산체). radius `0.5rem`.

### 3.4 페이지 구조 (2페이지)

```
/        출발 게시판 — 표/split-flap 토글, 513 양방면(live) + 기점 4노선(live·시간표 병합)
/unist   UNIST 노선 카드 — 노선별 다음 출발 요약 (513 양방면 + 기점 4노선)
```

- 2페이지이므로 240px 사이드바 대신 **헤더(로고+실시간 시계+언어/테마 토글) + 탭 네비** 채택
  — 게시판 가로 공간 확보(모바일 우선) + 브랜드 컬러는 헤더에 계승
- 기존 3그룹 사이드바 구조는 폐기 (페이지가 2개뿐)

### 3.5 배포·저장소

- 저장소: `unistbusinfo/unistbusinfo.github.io` — **public 필수**
  (① Pages 무료 호스팅 조건 ② Actions 무제한 무료의 전제 — §6 참조)
- `deploy.yml`: `permissions: pages: write, id-token: write` + 404.html SPA 폴백
- `live` 브랜치는 Pages 배포 대상이 아니므로 force-push가 재배포를 유발하지 않음
- CNAME 없음 — org root URL 그대로

### 3.6 live-poll 커밋 정책 ★ (Q1 핵심 제약)

**요구사항**: 5분마다 커밋이 쌓이면 안 된다 — 항상 1개 커밋을 덮어썼다(force push).

```yaml
# live-poll.yml (요지)
on:
  schedule: [{ cron: "2-59/5 * * * *" }]   # 매 5분 (분 2 시작으로 정각 피크 회피)
  workflow_dispatch:
concurrency:
  group: live-poll                          # 직렬화 — 중복 실행·push 경합 방지
  cancel-in-progress: true
permissions: { contents: write }
```

```bash
# 푸시 단계 — 항상 새 orphan으로 재작성 → 커밋 수 1개 보장
git config user.name "unistbusinfo-bot"
git config user.email "actions@users.noreply.github.com"
git checkout --orphan live-new
rm -rf "$(git ls-files)" 2>/dev/null || true   # orphan 워크트리 정리
# scripts/live-poll.ts가 live.json 생성 (검증 통과 시에만)
git add live.json
git commit -m "chore(live): snapshot $(date -u +%Y-%m-%dT%H:%M:%SZ)"
git push --force origin live-new:live
```

- **실패 정책**: ITS 재시도 3회 모두 실패 또는 스키마 검증 실패 → push 생략, 잡 실패 종료
  (직전 스냅샷 유지 + 실패 알림은 Actions 기본 이메일)
- **데이터 무변화**: fetchedAt이 매 폴링 갱신되므로 push는 매번 수행 (커밋 수는 언제나 1)
- **브랜치 보호 금지**: `live` 브랜치에 force-push 금지 규칙을 걸지 않는다
- **git 객체**: 매번 orphan 재작성 시 이전 커밋은 미참조 객체가 되어 결국 GC —
  라이브 JSON이 수 KB라 저장소 크기 영향 미미

## 4. 검토한 대안 (기록용 — Q1 결정 근거)

| 옵션 | 판정 | 사유 |
|---|---|---|
| **A. Actions 5분 폴링 → live 브랜치** | ✅ **채택** | GitHub만 사용·무료·UI 통합·graceful degrade. 최신성 5~15분은 배지로 투명화 |
| B. ITS 지도 iframe 페이지 | 기각 | cross-origin이라 데이터 통합 불가 + 별도 UI. 대신 **외부 링크**로 보완 |
| C. 외부 프록시 (Cloudflare Worker 등) | 기각 | "GitHub Pages만" 제약 위반·관리 대상 증가. 필요 시 미래 변경 |
| D. 순수 정적 (시간표 추정만) | 기각 | 실시간성 상실 — 513 지연/결행 미반영 |

## 5. 리스크·완화

| 리스크 | 영향 | 완화 |
|---|---|---|
| ITS API 무단 크롤 제재/차단 | 라이브 데이터 단절 | 최소 호출(폴링당 POST 6개)·식별 가능 UA·정적 폴백·출처 고지. 차단 장기화 시 openapi(키, secret)로 전환하는 후속 변경 |
| ITS 응답 불안정 (빈 응답/30초 지연 실측) | 갱신 실패 | 재시도 3회 + 실패 시 push 생략(직전값 유지) |
| ITS 스키마/노선ID 변경 | 데이터 단절 | crawl-static이 zod 검증 후 커밋 — 실패 시 워크플로우 실패 알림 |
| Actions cron 지연 (부하시 수 분) | 신선도 저하 | 실효 5~15분 가정·배지 표시·30분 초과 시 정적 폴백 |
| **60일 무활동 시 스케줄 자동 중단** (GitHub 정책) | 라이브 갱신 정지 | live-poll push가 매일 활동을 만듦. ITS 장기 차단+개발 공백 시에만 발생 — Actions 실패 알림으로 인지 후 수동 재활성화 |
| raw CDN 캐시로 오래된 live.json | 잘못된 예상 표시 | 본문 `fetchedAt` 기준 신선도 판정(헤더 무시) + 1분 버킷 캐시버스팅 |
| 시간표·노선 개편 반영 지연 | 잘못된 고정 시각 | 주간 자동 크롤 + diff 커밋 |
| 공휴일 판정 오류 | 잘못된 요일 유형 | holidays.json (특일 API, secret 키 없으면 연 1회 수동 PR) |
| 브랜드/로고 저작권 | 법적 문제 | UNIST 공식 심볼 미사용 — 자체 디자인(vectorcraft) |

## 6. GitHub Actions 사용량 예산

**전제: 저장소는 public이다 → 표준 러너(ubuntu, 배율 1x) 분 무제한 무료. 과금 한도 미적용.**

| 워크플로우 | 주기 | 런/월 | 1회 소요 (튜닝 후) | 청구 환산 분/월 |
|---|---|---|---|---|
| live-poll | 5분 cron | ~8,640 | 40–80초 (최악 ~3.5분) | 6,500–13,000 (최악 ~30,000) |
| crawl-static | 주 1회+수동 | ~5 | 2–5분 | 15–25 |
| deploy | push 시 | 10–100 | 1.5–3분 | 20–300 |
| **합계** | | | | **약 7,000–14,000** |

- **public 기준 사용률: 0%** (무제한). 만약 private(Free 2,000분/월)이었다면 **~350–700%,
  최악 ~1,500%**로 불가 — 즉 본 설계는 public 유지가 하드 전제다.
- 기타 한도 여유: 동시잡 20 중 1 (5%) · `GITHUB_TOKEN` API 1,000/h 중 ~60–80 (6–8%) ·
  Actions 스토리지 500MB 중 수 MB (<1%)
- 절약 설계: `fetch-depth: 1` 셸로우 체크아웃, pnpm 캐시, 아티팩트 미사용,
  `concurrency` 직렬화, 크롤 실패 시 조기 종료

## 7. 구현 순서 (요약 — 상세는 tasks.md)

1. 리포 초기화 (Vite+React+TS+Tailwind+shadcn) & deploy.yml로 Pages 띄우기
2. 정적 데이터 크롤 스크립트 + crawl-static 워크플로우 → routes/stops/timetables JSON
3. 게시판 UI (표 → split-flap) — 정적 데이터만으로 완성
4. live-poll 워크플로우 (force-push 단일 커밋) + live.json 병합 + 신선도 배지
5. `/unist` 카드 페이지
6. 로고·파비콘 (vectorcraft) + 브랜딩·i18n 마무리
7. Lighthouse·접근성·모바일 QA → 출시
