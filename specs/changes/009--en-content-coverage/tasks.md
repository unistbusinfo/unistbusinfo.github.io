# 작업 목록 — EN 콘텐츠 커버리지

상태: ✅ 완료 (2026-12-04) · 변경 ID: `009--en-content-coverage`

## 1. 구현

- [x] 1.1 `board.ts` — `POSITION_EN` 사전(기점 3종 + 정류장 24개·캠퍼스 정류장) +
      `BoardRow.positionEn` 계산 (D1·D2)
- [x] 1.2 `rowDetail.ts` — EN에서 `positionEn ?? positionKo` 사용 (D2)
- [x] 1.3 `routeMapData.ts` — `MapText.en`·`linesEn`, `MapStation.labelEn`·`railEn`·
      `noteEn`, `ChainStop.textEn`, 수역·철도 라벨 `en` 추가 (D3)
- [x] 1.4 `RouteMapSvg.tsx` — `useI18n()` 언어 인지 렌더링 + aria-label·크레딧 i18n (D4·D5)
- [x] 1.5 `MapPage.tsx` — 상세 패널·목록 보기 lang 인지 (D4)
- [x] 1.6 `i18n.tsx` — 신규 키 4종 `map.svg.aria`·`map.station.aria`·`map.pill.aria`·
      `map.svg.credit` (D5)

## 2. 검증

- [x] 2.1 `pnpm test` 통과 · `pnpm build` 통과
- [x] 2.2 EN 게시판·카드 위치 문구 육안 확인 — "from Deokha Garage" 등 영문 확인,
      KO 회귀 없음
- [x] 2.3 EN 지도 — 라벨·패널·목록·크레딧 영문 확인, 라벨 겹침 없음
- [ ] 2.4 (한계 기록) 실시간 미지 위치명은 한국어 폴백 — ITS 영문명 부재 (트레이드오프)
