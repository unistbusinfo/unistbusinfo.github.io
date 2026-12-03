# 작업 목록 — UNIST 버스 정보 웹앱 초기 구현

상태: ✅ 완료 (2026-12-04 배포) · 변경 ID: `001--initial-implementation`
체크박스는 구현 시작 시 `[x]`로 표시한다.

## 1. 리포지토리·인프라

- [x] 1.1 `unistbusinfo/unistbusinfo.github.io` public 리포 생성 (README 초기화)
- [x] 1.2 Vite + React 19 + TypeScript 스캐폴딩 (pnpm)
- [x] 1.3 Tailwind CSS v4 초기화 (shadcn/ui 변수 체계를 직접 구성 — CLI 대신 수동, 컴포넌트는 자체 프리미티브)
- [x] 1.4 tweakcn **Starry Night** CSS 변수 적용 (라이트/다크, font-sans → Pretendard 덮어쓰기)
- [x] 1.5 `deploy.yml` (push→build→deploy-pages, `pages: write`+`id-token: write`) + 404.html SPA 폴백
- [x] 1.6 `https://unistbusinfo.github.io` 첫 배포 확인 (org root URL) — Pages build_type=workflow 전환 포함

## 2. 정적 데이터 파이프라인

- [x] 2.1 ITS API 클라이언트 — curl subprocess + **IP pinning** (DNS 라운드로빈 중 해외 차단 IP
      210.97.27.59 회피 — 프로브 실측, its-api-notes.md §6.0), 재시도 3회·타임아웃 45s·UA 표기
- [x] 2.2 `scripts/crawl-static.ts` — routes.json (게시판 6방면) 생성
- [x] 2.3 stops.json — UNIST 6 정류장(기점 40233 + 캠퍼스 40229~40234) ITS에서 좌표 확정
- [x] 2.4 timetables/*.json — dywk {0→weekday, 7→saturday, 1→holiday} × 방면 "HH:MM" 정규화
      (★ getBusTimeInfo는 파라미터가 postData 안에 들어감 — its-api-notes §4.4)
- [x] 2.5 zod 스키마 검증 (resultCode 300 응답의 rows 부재 대응 포함)
- [x] 2.6 `crawl-static.yml` — 주간 cron + workflow_dispatch, **diff 있을 때만 커밋** — Actions 실행 성공 확인
- [x] 2.7 holidays.json — 2026·2027 수동 시드 (월력요항 기준) + `HOLIDAY_API_KEY` 있으면 자동 갱신
- [x] 2.8 `travel-estimates.json` — 513 방면별 소요 추정 초기값 (덕하 45분·삼남 15분, 수동 튜닝 대상)
- [x] 2.9 구 저장소 vendor 폰트 복사 (Pretendard 3종·서울남산체 3종 woff2) + @font-face

## 3. 공통 UI

- [x] 3.1 앱 셸 — 헤더(로고·실시간 시계·언어/테마 토글) + 탭 네비(`/`·`/unist`), 모바일 반응형
- [x] 3.2 테마 토글 (light/dark, localStorage, 시스템 설정 기본값)
- [x] 3.3 i18n (ko/en) — `?lang=` + localStorage, {n} 보간
- [x] 3.4 실시간 시계 컴포넌트 (KST, 기존 boardclock.js 포팅)
- [x] 3.5 푸터 — 출처 고지(울산 ITS)·면책·공식 지도 외부 링크·GitHub 링크
- [x] 3.6 신선도 배지 공용 컴포넌트 ("실시간 · N분 전" / "시간표 기준")

## 4. 출발 게시판 `/`

- [x] 4.1 출발 행 생성 — **하이브리드 병합**: 라이브 fresh 시 노선별 operating 라이브 행 우선,
      관측 부재(운행종료) 노선은 시간표 폴백 / stale 시 전체 시간표 카운트다운
- [x] 4.2 513 3분기 렌더 (REQ-BOARD-2: 접근중/기점대기+도착예상/정적예상)
- [x] 4.3 테이블 뷰 (시각·노선·행선·현재 위치·경유 펼침 details)
- [x] 4.4 split-flap 뷰 (CSS 3D 플립, 서울남산체, prefers-reduced-motion 대응)
- [x] 4.5 표시 스타일 토글 + localStorage
- [x] 4.6 Vitest — dywk·KST·카운트다운·하이브리드 병합·513 분기·라이브 정규화 25개 테스트

## 5. 라이브 데이터 파이프라인

- [x] 5.1 `scripts/live-poll.mjs` — 의존성 없는 Node 스크립트(실행시간 최소화), UNIST 6 정류장
      `getRouteStationList` → 정규화 (origin-wait "HHMM"·approaching 초·end-of-service)
- [x] 5.2 `live-poll.yml` — cron `2-59/5`, `concurrency: live-poll` 직렬화,
      **orphan 재작성 + force push** — 실측 `git rev-list --count live == 1` 확인
- [x] 5.3 클라이언트 live 훅 — TanStack Query 30초 폴링 + `?t=1분버킷` 캐시버스팅 +
      fetchedAt 신선도(30분) 판정
- [x] 5.4 게시판 라이브 병합 + stale 30분 정적 폴백 (배지 전환 확인)
- [x] 5.5 Vitest — 정규화(기점대기 "HHMM"·운행종료)·신선도 테스트
- [ ] 5.6 ⚠️ 러너별 ITS 접속 편차 관측 (IP pinning으로 성공 사례 확인, 실패 주기는 다음 cron이 재시도 —
      실제 운영 성공률을 며칠 관찰 후 필요 시 재검토)

## 6. UNIST 노선 카드 `/unist`

- [x] 6.1 노선 카드 (라우트별 그룹핑, 다음 출발 3개 + 소스 배지)
- [x] 6.2 게시판과 buildBoardRows 데이터 훅 공유 (중복 로직 없음)

## 7. 브랜딩

- [x] 7.1 로고 콘셉트 — 버스 정면 + split-flap 전광판 모티프, 인디고/골드 (UNIST 심볼 미사용)
- [x] 7.2 로고 SVG (`public/logo.svg`) — vectorcraft-cli로 검증(info/convert 파이프라인)
- [x] 7.3 vectorcraft-cli로 icon-192/512·apple-touch-icon(180) PNG 파생
- [x] 7.4 webmanifest + OG 태그

## 8. QA·출시

- [x] 8.1 브라우저 QA — 모바일(390px)·split-flap·EN·`/unist` 직접 URL 렌더 확인 (ego-browser)
- [x] 8.2 Lighthouse — **접근성 96 · 모범사례 96** (목표 90+ 달성).
      성능 46 — 폰트 2.3MB(Pretendard 전체 charset)+번들 318KB 기인.
      → 후속 과제: 폰트 서브셋(pyftsubset)·코드 스플리팅 (별도 변경)
- [x] 8.3 신선도 시나리오 — 라이브 부재(stale) 시 시간표 폴백 + 배지 전환 확인
- [x] 8.4 live-poll 커밋 수 검증 (`git rev-list --count live == 1`, 다중 실행 후에도) ✓
- [x] 8.5 표 뷰 카운트다운 보간("205분 남음")·행선 경유 펼침 확인
- [ ] 8.6 크로스 브라우저 (Chrome·Safari·Firefox) — Chrome 실측만 완료. Safari는 사용자 확인 권장
- [x] 8.7 README (개발·데이터 갱신·아키텍처 요약) — 한국어
