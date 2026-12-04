# 작업 목록 — 크롤 신뢰성 강화 (정류장 단위 결함 격리)

상태: ✅ 완료 (2026-12-04 — T1·T2 crawler 리포 배포) · 변경 ID: `005--crawl-freshness-investigation`
구현 리포: `unistbusinfo/unist-bus-crawler`

## 1. `crawl-live.mjs`

- [ ] 1.1 `collectPerStop(stops, fetchOne, opts)` 추출 — 결함 격리·공란 슬롯·okStops/failedStops·deadline
- [ ] 1.2 `collectFromIts` — collectPerStop 적용, 전 정류장 실패 시에만 예외 (TAGO 폴백 트리거)
- [ ] 1.3 `collectFromTago` — collectPerStop 적용, 전 정류장 실패 시에만 런 실패 (T2)
- [ ] 1.4 `main` — `partialStops` 가산 기록(실패 있을 때만) + 자가 검증 확장

## 2. 테스트 (`test/crawl-live.test.mjs`)

- [ ] 2.1 격리·전체 실패·deadline·0행 성공 4종 + 부분 스냅샷 조립

## 3. 검증·배포 (crawler 리포)

- [x] 3.1 `node --test test/` 통과 (16/16)
- [x] 3.2 로컬 실측 `node crawl-live.mjs` — ITS 실데이터 스냅샷 확인 (전 정류장 성공·partialStops 미기록)
- [x] 3.3 main push → scheduled dispatch 런 성공 확인 (12:00 런, 59a7215) + 발행 스냅샷 검증 — 11:50·11:55 런은 마감 150초+재시도 141초 중첩으로 cancel-in-progress 취소됨을 실측, 마감 90초+재시도 중단 판정으로 보강(2차 커밋)
- [x] 3.4 후속 수정 (crawler adc0a74, 2026-12-04) — 마감 90초 도달 시 미시도 정류장 슬롯을 공란+failedStops로 채워 T1 부분 스냅샷 경로로 흡수. 12:05·12:50Z 런에서 마감 중단 후 슬롯 미생성 → main 자가 검증 "정류장 40230 누락" 런 실패 실측분 해소. 테스트 16/16·로컬 실측 전 정류장 성공
