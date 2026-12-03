# 작업 목록 — UNIST 버스 정보 웹앱 초기 구현

상태: ✅ 확정 (2026-12-04) · 변경 ID: `001--initial-implementation`

## 1. 리포지토리·인프라

- [ ] 1.1 `unistbusinfo/unistbusinfo.github.io` public 리포 생성 (README 초기화)
- [ ] 1.2 Vite + React 19 + TypeScript 스캐폴딩 (pnpm)
- [ ] 1.3 Tailwind CSS v4 + shadcn/ui 초기화
- [ ] 1.4 tweakcn **Starry Night** CSS 변수 적용 (라이트/다크, font-sans → Pretendard 덮어쓰기)
- [ ] 1.5 `deploy.yml` (push→build→deploy-pages, `pages: write`+`id-token: write`) + 404.html SPA 폴백
- [ ] 1.6 `https://unistbusinfo.github.io` 첫 배포 확인 (org root URL)

## 2. 정적 데이터 파이프라인

- [ ] 2.1 `scripts/its-client.ts` — ITS API 클라이언트 (재시도 3회·타임아웃 30s·
      UA "unistbusinfo-bot/1.0 (+https://unistbusinfo.github.io)")
- [ ] 2.2 `scripts/crawl-static.ts` — routes.json (노선 5개×방면) 생성
- [ ] 2.3 stops.json — UNIST 6 정류장(기점 40233 + 캠퍼스 40229~40234) 확정·생성
- [ ] 2.4 timetables/*.json — dywk {0→weekday, 7→saturday, 1→holiday} × 방면 "HH:MM" 정규화
- [ ] 2.5 zod 스키마 검증 (스키마 파일 + CI 실패 시 커밋 중단)
- [ ] 2.6 `crawl-static.yml` — 주간 cron + workflow_dispatch, **diff 있을 때만 커밋**
- [ ] 2.7 holidays.json — 특일 API (키: Actions secret) + 키 부재 시 연 1회 수동 PR 절차 문서화
- [ ] 2.8 `travel-estimates.json` — 513 방면별 기점→UNIST 소요 추정 초기값 (수동 튜닝 대상)
- [ ] 2.9 구 저장소 vendor 폰트 복사 (Pretendard 3종·서울남산체 3종 woff2) + @font-face

## 3. 공통 UI

- [ ] 3.1 앱 셸 — 헤더(로고·실시간 시계·언어/테마 토글) + 탭 네비(`/`·`/unist`), 모바일 반응형
- [ ] 3.2 테마 토글 (light/dark, localStorage)
- [ ] 3.3 i18n (ko/en) — `?lang=` + localStorage
- [ ] 3.4 실시간 시계 컴포넌트 (기존 boardclock.js 포팅)
- [ ] 3.5 푸터 — 출처 고지(울산 ITS)·면책·공식 지도 외부 링크·GitHub 링크
- [ ] 3.6 신선도 배지 공용 컴포넌트 ("업데이트 N분 전" / stale 시 "실시간 데이터 없음")

## 4. 출발 게시판 `/`

- [ ] 4.1 출발 행 생성 — 시간표 기반(요일 유형 판정·지난 출발 제거) + 라이브 병합 규칙
      (REQ-BOARD-1: 라이브 우선, 부재 시 시간표 카운트다운)
- [ ] 4.2 513 3분기 렌더 (REQ-BOARD-2: 운행중/기점대기+도착예상/정적예상)
- [ ] 4.3 테이블 뷰 (시각·노선·행선·현재 위치·경유 펼침)
- [ ] 4.4 split-flap 뷰 (자체 CSS 3D 플립, 서울남산체)
- [ ] 4.5 표시 스타일 토글 + localStorage
- [ ] 4.6 Vitest — dywk 판정·카운트다운·병합 규칙·513 분기 유닛 테스트

## 5. 라이브 데이터 파이프라인

- [ ] 5.1 `scripts/live-poll.ts` — UNIST 6 정류장 `getRouteStationList` 수집 →
      live.json 정규화 (bopStat/remainStop/remainTime "HHMM"/운행종료 → 스키마)
- [ ] 5.2 `live-poll.yml` — cron `2-59/5`, `concurrency: live-poll` 직렬화,
      **orphan 재작성 + force push로 커밋 수 항상 1 유지**, 실패 시 push 생략
- [ ] 5.3 클라이언트 live 훅 — TanStack Query 30초 폴링 + `?t=1분버킷` 캐시버스팅 +
      fetchedAt 신선도 계산
- [ ] 5.4 게시판 513·기점 노선 라이브 병합 + stale 30분 정적 폴백
- [ ] 5.5 Vitest — 정규화(기점대기 "HHMM"·운행종료)·신선도·커밋 수 보장 로직 테스트
      (워크플로우 셸 스크립트 단위 테스트 포함)

## 6. UNIST 노선 카드 `/unist`

- [ ] 6.1 노선 6카드 (513×2 + 기점 4) 다음 출발 3개 + 소스 배지
- [ ] 6.2 게시판과 데이터 훅 공유 (중복 로직 금지)

## 7. 브랜딩

- [ ] 7.1 로고 콘셉트 — "유니스트 버스 정보/UNIST Bus Info", 버스+전광판 모티프, 인디고/골드
      (UNIST 공식 심볼 미사용)
- [ ] 7.2 vectorcraft-cli로 로고 SVG 제작 (라이트/다크 대응)
- [ ] 7.3 favicon.ico·PNG(180/192/512)·apple-touch·manifest 아이콘 파생
- [ ] 7.4 웹 manifest + OG 태그 (title·description·이미지)

## 8. QA·출시

- [ ] 8.1 모바일 뷰포트 QA (iPhone SE·Pixel 폭)
- [ ] 8.2 Lighthouse 성능 90+·접근성 90+ (폰트 preload 등)
- [ ] 8.3 신선도 시나리오 테스트 (stale 강제 → 정적 폴백·배지 확인)
- [ ] 8.4 live-poll 커밋 수 검증 (`git rev-list --count live == 1`, 다중 실행 후에도)
- [ ] 8.5 크로스 브라우저 (Chrome·Safari·Firefox)
- [ ] 8.6 README (개발·데이터 갱신·아키텍처 요약) — 한국어
