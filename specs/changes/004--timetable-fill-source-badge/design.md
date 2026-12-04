# 설계 — 시간표 채움·출처 배지·병합 로직 강화

상태: ✅ 확정 (2026-12-04) · 변경 ID: `004--timetable-fill-source-badge`

## 1. 병합 알고리즘 (`buildBoardRows` v2)

입력에 `nowMs: number`(필수)를 추가한다 — 라이브 스냅샷 나이 보정과 테스트 주입용.
호출부(BoardPage·RoutesPage)는 `useClock().now.getTime()`을 전달한다.

```
cutoff   = nowMinutes − 2           (JUST_LEFT_GRACE_MIN)
ageSec   = max(0, (nowMs − fetchedAt)/1000)   (fetchedAt 파싱 실패 시 0)

노선마다:
  liveEntries  = live fresh일 때만 — arrivals[stopId] 중 routeId 일치·운행종료 제외
                 ├ origin-wait: display = originDep(+513 travel) / display < cutoff → 버림
                 └ approaching: eff = remainSec − ageSec / eff < −2분 → 버림
                                display = now + max(0, round(eff/60))
  ttEntries    = 시간표 출발 중 dep ≥ cutoff 전부 (라이브 유무와 무관 — D1)
  ttEntries    = ttEntries.filter(같은 차 아님)   ← 중복 제거 (D4)
  rows        += liveEntries 행 + ttEntries 행

rows.sort(deltaMin 오름차순 → route order → timeText → key)
```

### 1.1 중복 제거 창 (D4) — 근거

| 노선 종류 | 창 | 근거 |
|---|---|---|
| origin (713·743·753·1115) | 라이브 기점출발예정(HHMM) vs 시간표 출발 **±2분** | ITS 기점대기 remainTime은 예정 출발 시각 그 자체라 시간표와 거의 일치(운영자 실증: 지연 사실상 없음). ±2분은 분 단위 반올림 오차 흡수 |
| through (513 양방면) | 시간표 도착예상 ≤ 라이브 도착예상 **+10분** | travel-estimates(45/15분, 수동 보정)의 오차 흡수. 라이브보다 늦은 시간표 행만 살리고, 라이브+10분 이내는 같은/앞선 차로 간주 |

- origin 라이브가 `approaching`(기점 출발 시각 정보 없음)이면 시간표와 매칭하지 않는다 —
  그 차의 시간표 출발은 이미 cutoff로 제거된 뒤다.
- 513 라이브가 origin-wait든 approaching이든 동일 규칙을 적용한다 (display 기준).

### 1.2 known edge (수용)

- 자정 걸침: 23:50 출발 시간표는 00:10 이후 dep=1430 < cutoff로 제거된다 (어제의 차 — 올바름).
  라이브 originDeparture "HHMM"은 24시간 미만 차량 예보라 자정 걸침 관측은 없었다 (001 실측).
- 라이브 origin-wait가 수 시간 미래로 잡히면 그대로 표시된다 — 마지막 차 예보의 실제 관측값이므로.

## 2. 상태·타입 변화

- `BoardRow` 확장: `routeKind: "through" | "origin"`, `order: number`(정렬 타이브레이크) 추가.
- 시간표 행 status: origin → `"scheduled"` (신뢰 — D8), through → `"estimate"` (기존).
  UI 상세 문구: scheduled/estimate = `{기점} 출발`, 513은 ` · UNIST 도착 예상` 접미.
- `LiveFile`에 `source?: "its" | "tago"` 추가 (003 crawler가 이미 기록).
- `buildBoardRows` 입력에 `nowMs` 추가 — 미전달 컴파일 에러로 미보정 사용을 원천 차단.

## 3. UI 컴포넌트

| 컴포넌트 | 역할 |
|---|---|
| `components/SourceBadge.tsx` (신규) | live = 초록 펄스 점 + "실시간" (bg-primary/10·text-primary) / timetable = "시간표" (bg-muted·text-muted-foreground). 시각 셀에 인라인 배치 → 모바일 가시 (REQ-BOARD-7) |
| `components/LiveNotice.tsx` (신규) | 배너 통합: !fresh → 기존 경고문(오류/스테일/로딩), fresh+tago → TAGO 안내(bg-primary/10, Info 아이콘). Board·Routes 양쪽에서 사용 |
| `components/rowDetail.ts` (신규 유틸) | 위치 컬럼·카드 상세 문구 생성 — 출처 문자열 제거로 `·` 중복(P5) 해소, 513 도착예상 접미 |
| `FreshnessBadge` (수정) | fresh + source==="tago" → "실시간 (TAGO 폴백)" 문구 |

게시판 시각 셀: `{timeText} {N분 남음} {SourceBadge}` — 텍스트 크기 11px 칩으로 밀도 유지.
노선 카드 출발 행: `{timeText} {SourceBadge} {상세 문구}` — 기존 `· 실시간` 텍스트 제거.

## 4. i18n 추가 키

| 키 | ko | en |
|---|---|---|
| `common.timetable` | 시간표 | Timetable |
| `common.live.tago` | 실시간 (TAGO 폴백) | Live (TAGO fallback) |
| `common.live.tago.notice` | ITS 실시간 수집이 일시 차단되어 공공데이터포털(TAGO) 폴백 데이터를 사용합니다 — 기점 노선(713·743·753·1115)은 시간표 기준으로 표시됩니다. | ITS live collection is temporarily blocked — using public TAGO fallback data. Origin routes (713·743·753·1115) are shown from the timetable. |
| `board.est.unist` | UNIST 도착 예상 | est. UNIST arrival |

## 5. 테스트 전략 (`board.test.ts` 확장)

병합 로직은 순수 함수이므로 시나리오 표를 그대로 단위 테스트로 옮긴다. 라이브 픽스처에는
`nowMs`를 함께 주입해 나이 보정이 결정론적으로 동작하게 한다. 신규 케이스:

1. 라이브 기점대기 지난 버스 제거(P3) + 시간표 채움
2. approaching 나이 보정(remainSec−ageSec)과 −2분 제거(P4)
3. origin ±2분 중복 제거·경계 밖 유지 (REQ-BOARD-5)
4. 513 +10분 중복 제거·이후 시간표 유지 (REQ-BOARD-5)
5. 라이브 2대(같은 노선 복수 arrivals) 행 2건
6. 정렬 타이브레이크(deltaMin → order)
7. fetchedAt 파싱 실패 시 크래시 없음(ageSec 0)
8. 기존 "시간표 생략" 테스트는 개정된 REQ-BOARD-1에 맞게 갱신 (라이브+이후 시간표 공존)
