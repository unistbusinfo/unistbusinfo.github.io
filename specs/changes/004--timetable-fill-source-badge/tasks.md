# 작업 목록 — 시간표 채움·출처 배지·병합 로직 강화

상태: ✅ 완료 (2026-12-04 배포) · 변경 ID: `004--timetable-fill-source-badge`

## 1. 병합 로직 (`src/lib/board.ts`)

- [x] 1.1 `BoardRow`에 `routeKind`·`order` 추가, `BuildInput`에 `nowMs`(필수) 추가
- [x] 1.2 라이브 엔트리 수집 — 복수 arrivals 지원, origin-wait 컷오프, approaching 나이 보정·−2분 제거
- [x] 1.3 시간표 엔트리를 라이브 유무와 무관 생성 + 중복 제거(origin ±2분 / through +10분)
- [x] 1.4 시간표 행 status 분리(origin=scheduled·through=estimate) + 정렬 타이브레이크
- [x] 1.5 `liveAgeSec` 헬퍼 — fetchedAt 파싱 실패 안전

## 2. 테스트 (`src/lib/board.test.ts`)

- [x] 2.1 기존 라이브 모드 테스트 개정(nowMs 주입·이후 시간표 공존)
- [x] 2.2 design.md §5 시나리오 8종 추가 (총 36 테스트)

## 3. UI (`src/`)

- [x] 3.1 `SourceBadge` 컴포넌트 신규
- [x] 3.2 `LiveNotice` 배너 컴포넌트 신규 — Board·Routes 공통 (stale/오류/로딩만 — TAGO 안내는 사용자 판단으로 제거)
- [x] 3.3 `rowDetail` 유틸 신규 — 출처 중복 제거(P5)·513 도착예상 접미·TAGO 위치 부재 행 처리
- [x] 3.4 `FreshnessBadge` — 기존 문구 유지 (TAGO 폴백 문구는 사용자 판단으로 미표시)
- [x] 3.5 `BoardPage` — 배지·배너·nowMs 전달·전체보기 복원 확인
- [x] 3.6 `RoutesPage` — 카드 행 배지·nowMs 전달·미사용 prop 정리
- [x] 3.7 `types.ts` — `LiveFile.source` 추가
- [x] 3.8 `i18n.tsx` — `common.timetable`·`board.est.unist` 추가 (`common.live.tago` 2종은 REQ-BOARD-8 삭제로 미도입)

## 4. 검증·배포

- [x] 4.1 `pnpm test` 전부 통과 (36/36)
- [x] 4.2 `pnpm build` 통과
- [x] 4.3 운영 live.json(TAGO 폴백 스냅샷) 대입 실측 — 라이브 2대 나이 보정·시간표 채움·중복 제거 확인
- [x] 4.4 main 병합·배포 후 실사이트 확인 (게시판 10행·전체보기(132)·배지·TAGO 배너·카드 3출발 스크린샷 검증)
