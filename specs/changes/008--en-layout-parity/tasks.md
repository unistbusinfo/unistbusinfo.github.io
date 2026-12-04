# 작업 목록 — EN 레이아웃 패리티

상태: ✅ 완료 (2026-12-04) · 변경 ID: `008--en-layout-parity`

## 1. 구현

- [x] 1.1 헤더 우측 클러스터(시계·언어·테마 동시 개행) + 탭 `whitespace-nowrap`·px-3 (D1·D2)
- [x] 1.2 i18n EN 축약 — `nav.routes` "Routes"·`routes.title` "Departures by route"·
      `board.min.left` "{n} min"·`board.minutes.ago` "{n}m" (D2·D3·D6)
- [x] 1.3 제목줄 — h1 `text-xl sm:text-2xl`·`gap-x-2`·FreshnessBadge nowrap (D3)
- [x] 1.4 게시판 EN 행선 축약 `BOARD_DEST_EN`(dirKey) + 전체 문구 `title` + span nowrap (D4)
- [x] 1.5 맵 제목 접미사 KO 전용 (D5)
- [x] 1.6 푸터 계승 문구 — "안윤표님을 포함한 여러 헥사 부원들"(링크는 "헥사"에만) +
      EN "and other HeXA members" + README 동기화 (D7, 사용자 요청)

## 2. 검증

- [x] 2.1 `pnpm test` 36/36 · `pnpm build` 통과
- [x] 2.2 ego-browser 실측 — 390/360px KO·EN × 3페이지: 헤더 2행 동일 구조·탭 1줄·
      제목줄 1줄·게시판 시각/행선 셀 1줄 전부 확인, 스크린샷 육안 대조
- [ ] 2.3 (후속) rowDetail EN 정류장명 영문화 — ITS 위치 데이터에 영문명 부재, 별도 변경으로
