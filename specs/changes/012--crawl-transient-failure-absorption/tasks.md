# 작업 목록 — 크롤 일시 장애 소프트 실패
상태: ✅ 완료 (2026-12-14) · 변경 ID: `012--crawl-transient-failure-absorption`
구현 리포: `unistbusinfo/unist-bus-crawler` (커밋 `f850734`)

## 1. `crawl-live.mjs`
- [x] 1.1 `TransientSourceError` export — 외부 소스 경로 전체 실패 분류용 (D1)
- [x] 1.2 `collectFromIts`·`collectFromTago` 전 정류장 실패 → `TransientSourceError` (D1)
- [x] 1.3 `TAGO_API_KEY` 미설정은 수집 시작 전 plain `Error` — exit 1 유지 (D2)
- [x] 1.4 진입점 exit 분기 — `TransientSourceError`→2, 그 외→1 · 헤더 주석에 규약 기록

## 2. `.github/workflows/crawl.yml`
- [x] 2.1 exit 코드 캡처(`set +e`) — 2면 `::warning::` annotation 후 exit 0 (D3)
- [x] 2.2 exit 1은 런 실패 유지 · exit 0의 skip/커밋 분기는 기존 동작 보존

## 3. 테스트 (`test/crawl-live.test.mjs`)
- [x] 3.1 `TransientSourceError` 분류 2종 — export·`Error` 하위 확인 / 일반 오류는
      분류되지 않음 (설정·검증 오류의 런 실패 유지 근거)

## 4. 검증·배포 (crawler 리포)
- [x] 4.1 `node --test test/` 21/21 통과
- [x] 4.2 로컬 exit 코드 실측 — 실패 `curl` 스텁(전 경로 장애 시연): `TAGO_API_KEY`
      있음 exit **2** / 없음 exit **1** 확인
- [x] 4.3 crawler main push (`f850734`). 배포 경계 런(05:00Z)은 dispatch가 push와
      경합해 구 워크플로우 파일로 실행 → 커밋 스텝 non-fast-forward 실패(수동 push와의
      레이스 — 본 변경과 무관한 기존 실패 모드). 첫 신규 워크플로우 런(05:05Z)이
      `set +e`·exit 분기 스크립트로 정상 success 확인 — 정상 경로 회귀 없음
- [x] 4.4 실측 (2026-12-14 06:05~11:10Z, 9런) — warning 흡수는 동작했으나 커밋 스텝이
      여전히 실행돼 런 실패가 지속됐다. 원인: exit 2 분기가 `skipped` 출력을 남기지 않아
      커밋 스텝 조건(`skipped != 'true'`)이 참이 됐고, 이 경로에는 live.json이 없어
      `test -s`가 실패. 수정: exit 2 분기에서 `skipped=true` 출력 (crawler `b36d3c5`).
      Gmail 실측 동반 — 실패 알림 이메일이 06:08~20:13 KST 사이 계속 도착한 것이
      우선 확인 경로였다
- [ ] 4.5 (후속) 수정 이후 자연 발생 일시 장애에서 런이 success(+warning)로 기록되고
      실패 이메일이 오지 않는지 최종 확인 — ITS 차단 시간대 도래 시 이 항목을 갱신
