# 작업 목록 — 출발 경과 배지

상태: ✅ 완료 (2026-12-06 배포, 커밋 `2b28898`) · 변경 ID: `011--departed-badge`

## 1. UI (`src/`)

- [x] 1.1 `components/DepartedBadge.tsx` 신규 — 게이트 포함 (REQ-BOARD-10)
- [x] 1.2 `i18n.tsx` — `board.departed`·`board.departed.hint` 추가 (ko/en)
- [x] 1.3 `BoardPage` 시각 셀 배치
- [x] 1.4 `RoutesPage` 카드 출발 행 배치

## 2. 테스트·검증

- [x] 2.1 `DepartedBadge.test.tsx` — design.md §4 시나리오 (42/42 통과 — 기존 36 + 신규 6)
- [x] 2.2 `pnpm test` 전부 통과
- [x] 2.3 `pnpm build` 통과
- [x] 2.4 그레이스 구간 행 실측 — 로컬 프리뷰 완료: 13:31:21에 `13:30 [출발] [시간표]` 표시(다크·KO 스크린샷), 13:33:05에 제거 확인. EN 모드 `Departed` 도 확인
- [x] 2.5 main 병합·배포 후 실사이트 확인 — 13:45:24에 13:45 행 "[출발]" 배지 실측 (스크린샷)
