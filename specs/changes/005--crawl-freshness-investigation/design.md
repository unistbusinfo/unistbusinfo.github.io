# 설계 — 크롤 신뢰성 강화 (정류장 단위 결함 격리)

상태: ✅ 확정 (2026-12-04 — T1·T2 사용자 승인) · 변경 ID: `005--crawl-freshness-investigation`
구현 대상 리포: `unistbusinfo/unist-bus-crawler` (`crawl-live.mjs` + `test/crawl-live.test.mjs`)

## 1. 문제 구조

기존 수집 경로는 **첫 정류장 실패 = 경로 전체 실패**였다.

```
collectFromIts:  stop1 실패 → throw → TAGO 폴백 (전체)
collectFromTago: stop1 실패 → throw → 런 전체 실패 → 커밋 생략 → 스냅샷 공백
```

ITS 차단 시간대에는 ITS 실패 → TAGO까지 실패한 정류장 하나 때문에 스냅샷이
연속으로 누락됐고(실측 실패율 ≈50%), 클라이언트 배지가 "N분 전"으로 늘어났다.

## 2. `collectPerStop` — 정류장 단위 결함 격리 (T1)

```js
collectPerStop(stops, fetchOne, { settleMs = 300, deadlineMs = Infinity, now = Date.now })
  → { arrivals, okStops, failedStops }
```

- 각 정류장을 순회하며 `fetchOne(stop)` 호출 — 실패는 `console.error` 기록 후
  **해당 슬롯을 `[]`로 두고 계속 진행**한다.
- `okStops.length === 0`이면 호출자(collectFromIts/collectFromTago)가 예외를 던진다:
  - ITS 경로: 전 정류장 실패 → 기존처럼 TAGO 폴백(전체)
  - TAGO 경로: 전 정류장 실패 → **런 실패** (커밋 생략 — T2, "빈 스냅샷 커밋 금지" 유지)
- **deadlineMs (150초/경로)**: 정류장 사이에서 마감을 확인해 초과 시 더 이상 시도하지 않고
  지금까지의 성공분으로 진행한다. 한 정류장당 최악 3회×45초 타임아웃(헌법 제2조 5항 유지)을
  감안해, 경로 하나가 다음 dispatch(5분, `cancel-in-progress`) 안에 끝나도록 하는 안전판이다.
- 정상 경로의 응답이 성공인데 행이 0개인 것(운행 종료 직전 등)은 **실패가 아니다** —
  실패는 전송·파싱·resultCode 오류만 계산한다.

## 3. 스냅샷 스키마 (가산)

```json
{ "fetchedAt": "...", "source": "its" | "tago", "arrivals": {...}, "partialStops": ["40230"] }
```

- `partialStops`는 수집 실패 정류장 목록 — **실패가 있을 때만** 기록한다 (정상 경로는
  스키마 불변). 클라이언트는 미사용 필드로 무시하며, 감사·진단용이다 (헌법 제5조 투명성).
- 자가 검증에 `partialStops` 존재 시 문자열 배열·STOPS 부분집합 확인을 추가한다.

## 4. 의도적 비목표

- **경로 간 혼합 수집**(ITS 부분 성공 + 실패 정류장만 TAGO 채움)은 하지 않는다 —
  `source` 필드 의미가 흐려지고, TAGO는 bopStat이 없어 기점 정류장을 채워도 무의미하다.
  40234(513) 단독 실패 패턴이 관측되면 별도 변경으로 검토.
- 워크플로우 재시도(run_attempt)·알림(T3)·로그 접근(T4)은 보류.

## 5. 테스트

`test/crawl-live.test.mjs` (node:test) 확장:

1. `collectPerStop` — 1정류장 실패 흡수(okStops/failedStops/공란 슬롯)
2. `collectPerStop` — 전 정류장 실패 (okStops 빈 배열)
3. `collectPerStop` — deadline 도달 시 남은 정류장 미시도 (가짜 now 주입으로 결정론화)
4. `collectPerStop` — 성공 0행은 실패 아님
5. 부분 스냅샷 조립 — 실패 정류장이 있을 때만 `partialStops` 기록

로컬 실측: `node crawl-live.mjs /tmp/...`로 ITS 경로(부분 실패 시 공란 슬롯·partialStops
포함)를 실데이터로 확인한다.
