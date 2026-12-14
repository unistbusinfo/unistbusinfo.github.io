# 명세 — 크롤 일시 장애 소프트 실패
상태: ✅ 확정 (2026-12-14) · 변경 ID: `012--crawl-transient-failure-absorption`
구현 리포: `unistbusinfo/unist-bus-crawler` (커밋 `f850734`)

## REQ-SOFTFAIL-1: exit 코드 규약 (D1)
#### 시나리오: 외부 소스 일시 장애
- **WHEN** ITS와 TAGO 어느 한 경로의 수집이 전 정류장 실패로 끝난다 (예: ITS 러너
  IP 차단, TAGO `curl exit=28` 타임아웃)
- **THEN** `crawl-live.mjs`는 `TransientSourceError`로 분류하고 **exit 2**로 종료한다
- **AND** 커밋은 생략된다 — 직전 스냅샷이 유지된다 (`005` T2 계승)

#### 시나리오: 설정 오류는 일시 장애가 아니다 (D2)
- **WHEN** `TAGO_API_KEY`가 미설정이고 ITS 수집이 실패해 폴백에 도달한다
- **THEN** 수집 시작 전 plain `Error`로 종료한다 — **exit 1** (런 실패 유지)
- **AND** `TransientSourceError`로 분류되지 않는다

#### 시나리오: 자가 검증 실패 (기존 동작 유지)
- **WHEN** 스냅샷 자가 검증(`fetchedAt` 형식·`partialStops` 형식·정류장 누락·알 수
  없는 상태)이 실패한다
- **THEN** **exit 1** — 런 실패로 알린다 (버그 후보이므로)

#### 시나리오: 성공·운행시간 외 (기존 동작 유지)
- **WHEN** 수집과 자가 검증이 성공한다 — **exit 0**, `live.json`을 기록한다
- **WHEN** 운행시간 창(04:30~23:30 KST) 밖이다 — **exit 0**, 파일을 만들지 않는다

## REQ-SOFTFAIL-2: 워크플로우 흡수 (D3)
#### 시나리오: 일시 장애 런은 성공으로 기록된다
- **WHEN** crawl 스텝이 exit 2를 관측한다
- **THEN** 스텝은 `::warning::` annotation("외부 API 일시 장애 — 이번 주기 커밋
  생략, 다음 주기 재시도")을 출력하고 **exit 0**으로 종료한다
- **AND** 런은 성공(`success`)으로 기록된다 — 실패 알림 이메일이 발송되지 않는다
- **AND** 커밋 스텝은 실행되지 않는다 (`live.json` 미생성)

#### 시나리오: 설정·버그 오류는 런 실패를 유지한다
- **WHEN** crawl 스텝이 exit 1을 관측한다
- **THEN** 스텝이 해당 코드로 종료하고 런은 실패(`failure`)로 기록된다 (기존 동작)

#### 시나리오: exit 0 분기 (기존 동작 유지)
- **WHEN** exit 0이고 출력에 "운행시간 외"가 있다
- **THEN** `skipped=true` — 커밋 스텝 미실행
- **WHEN** exit 0이고 그 외
- **THEN** `skipped=false` — `live/latest.json`을 main에 커밋한다
