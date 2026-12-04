# 제안 — EN 콘텐츠 커버리지 (영문 페이지 잔류 한국어 번역)

- **변경 ID**: `009--en-content-coverage`
- **상태**: ✅ 구현 완료 (2026-12-04) · 선행 변경: `001`~`008` (008 tasks 2.3 후속)
- **배경**: 사용자 요청 — EN(영문) 페이지에 번역되지 않은 한국어가 남아 있다.
  008은 레이아웃 패리티만 다루었고, 콘텐츠 갭(rowDetail EN 정류장명 등)은
  후속 과제로 남겨두었다. 코드 전수 조사(`[가-힣]` 문자열 리터럴 스캔)로 아래
  6개 이탈을 확인했다.

## 관측 (2026-12-04, 코드 스캔)

| # | 위치 | 이탈 |
|---|---|---|
| P1 | 게시판·노선 카드 "현재 위치" 열 | `rowDetail`이 `positionKo`를 그대로 삽입 — EN에서 "departing 덕하공영차고지"/"from 삼남신화" (008 tasks 2.3 미해결분) |
| P2 | 지도 SVG 정류장 라벨 24개 | `MAP_LABELS` text 한국어 전용 — 삼남·울산역·범서중·굴화주공… |
| P3 | 지도 수역·철도 라벨 | 태화강·동해·울산만 / "KTX 경부고속선 · 서울 방면" 등 한국어 전용 |
| P4 | 지도 정류장 상세 패널 | `selected.label`·`rail`·`note` 한국어 전용 (환승 안내 문구 포함) |
| P5 | 지도 목록 보기 체인 | `ROUTE_LIST_CHAINS` 정류장 text 한국어 전용 |
| P6 | 지도 접근성·크레딧 | SVG `aria-label` 3종("…번 노선만 보기" 등)·크레딧 문구 한국어 하드코딩 |

근본 원인: 지도 정적 데이터(`routeMapData.ts`)와 ITS 기반 위치명에 영문명
필드가 아예 존재하지 않는다. UI 계층(i18n 키)은 008에서 이미 정합 상태다.

## 결정·구현 내용

| # | 항목 | 내용 |
|---|---|---|
| D1 | 위치명 영문 사전 | `board.ts`에 `POSITION_EN` 사전 추가 — 기점 3종(덕하공영차고지·삼남신화·울산과학기술원(기점)) + 알려진 정류장명(지도 정류장 24개·캠퍼스 정류장). 미지 이름은 한국어 그대로 fail-soft (ViaChain "분리 실패 시 문자열 그대로"와 같은 원칙) |
| D2 | `BoardRow.positionEn` | build 시점에 D1 사전으로 계산해 행에 싣는다 (`boardKo/boardEn` 병렬 구조와 동일). `rowDetail`은 EN에서 `positionEn ?? positionKo` 사용 |
| D3 | 지도 데이터 en 필드 | `routeMapData.ts`에 `MapText.en`·`linesEn`, `MapStation.labelEn`·`railEn`·`noteEn`, `ChainStop.textEn`, 수역·철도 라벨 `en` 추가. 크롤러 생성물인 routes.json은 건드리지 않고 큐레이션 TS 데이터에 병기 (007과 같은 정적 큐레이션 성격) |
| D4 | 지도 렌더 lang 인지 | `RouteMapSvg`가 `useI18n()`으로 언어를 읽어 en 필드 우선·한국어 폴백. `MapPage` 패널·목록 보기도 동일 규칙 |
| D5 | 접근성·크레딧 i18n 키 | 신규 키 4종 — `map.svg.aria`·`map.station.aria`·`map.pill.aria`·`map.svg.credit` |

## 트레이드오프 (수용)

- 실시간 위치의 미지 정류장명(ITS 임의 명칭)은 한국어 그대로 노출될 수 있다 —
  사전에 없는 이름을 거짓 번역하는 것보다 ITS 원문 유지가 낫다 (fail-soft).
- 로마자 표기는 국립국어원 표기법보다 관용 표기를 우선한다 (Guyeong,
  Gulhwa Jugong, Taehwagang 등 — 현지 버스 안내 관용과 일치).
- EN 지도 라벨이 한국어보다 길다 (예: 신복교차로 → Sinbok Intersection) —
  지도는 min-width 980px 가로 스크롤 구조라 겹침 여유가 있고, 실측으로 확인한다.
