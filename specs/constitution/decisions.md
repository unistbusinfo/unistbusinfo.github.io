# 기반 결정 기록 (Founding Decisions)

프로젝트 창설(변경 `001--initial-implementation`) 때 사용자가 확정한 결정과 그 근거.
헌법 각 조항의 출처다. (2026-12-04 확정)

## D1 — 실시간 데이터: 옵션 A (Actions 폴링) + 커밋 비누적

- **결정**: 513 등 실시간 데이터는 GitHub Actions 5분 폴링으로 수집해 orphan
  `live` 브랜치의 **단일 커밋을 force push로 덮어써서** 공급한다.
- **기각된 대안**: B(ITS 지도 iframe 페이지 — cross-origin이라 데이터 통합 불가,
  대신 외부 링크만 제공), C(외부 프록시 — "GitHub Pages만" 제약 위반),
  D(순수 정적 — 실시간성 상실).
- **사용자 제약**: "5분마다 커밋이 쌓이면 안 된다. 항상 한 개 커밋을 덮어써야 한다(force push)."
  → 헌법 제2조 3항.
- **사용량 예산**: public 저장소는 Actions 무제한 무료(청구 환산 월 7,000~14,000분,
  private이었다면 350~700%로 불가). → 헌법 제1조 2항(public 유지)의 근거.

## D2 — 페이지 스코프: 2페이지

- **결정**: `/`(출발 게시판)와 `/unist`(UNIST 노선 카드)만 구현. 라우트명 변경 허용.
- **제외**: `/timetable` `/busno` `/stops` `/lite` `/running` `/admin` `/busan` `/seoul` `/ktx`
  — 미래 변경으로 분리. 단, 시간표 **데이터**는 게시판 폴백용으로 수집 유지.

## D3 — 테마: tweakcn Starry Night

- **결정**: 권장안 채택. 인디고 `#3a5ba0` + 골드(`#f7c873`/`#ffe066`) —
  구 앱의 인디고 사이드바 + 주황 강조 계승, 다크 모드가 전광판 감성. → 헌법 제4조 1항.

## D4 — 브랜딩: 유니스트 버스 정보 / UNIST Bus Info

- **결정**: 서비스명 확정. 호스팅 `https://unistbusinfo.github.io`. HeXA와 독립. → 헌법 제1조.

## D5 — KTX·여행 안내 제외

- **결정**: KTX 연계표·부산·서울 안내는 이번 변경에서 제외(미래 변경).

## D6 — 구현 즉시 진행 + 배포

- **결정**: 2026-12-04 사용자 확인 — 불확실성 없음, 배포까지 전부 진행.
  배포 대상: org root 사이트 저장소 `unistbusinfo/unistbusinfo.github.io` (public).

## D7 — 002 변경 (2026-12-04 사용자 지시)

- Split-flap 뷰·서울남산체 제거, 계승 관계 표기(Bus HeXA/안윤표 → 황현규), 탭 명칭
  (출발 안내/노선별 출발), 게시판 최대 10행+전체보기, "정적 예상" 문구 제거,
  `/unist` → `/routes`, 노선별·방면별 카드 분리
- 라이브 크롤러를 `unist-bus-513-crawler` 리포로 분리, **운행시간 외(첫차 전) 크롤 스킵**,
  crawler 리포 live 브랜치는 **일반 커밋 누적 허용** (force-push 요구 완화 — D1의 커밋 비누적
  제약은 crawler 분리로 실질 폐기, 헌법 제2조 3항 개정)
- HOLIDAY_API_KEY: ego-browser 발급 시도 + Terraform으로 secret 셋업 (`terraform/`)
- MIT LICENSE · CONTRIBUTING.md 추가

## 기술적 근거 (연구 결과 요약)

상세·재현 스니펫: `specs/changes/001--initial-implementation/data/its-api-notes.md`

| 발견 | 영향 |
|---|---|
| ITS 웹 API 키 불필요, POST-only JSON 게이트웨이 | 서버 사이드 무료 수집 가능 |
| CORS 중복 ACAO 헤더 → 브라우저 직접 호출 불가 (`MultipleAllowOriginValues` 실측) | 브라우저는 정적 JSON만 소비 (헌법 제2조 2항) |
| iframe embed는 가능하나 데이터 비가시 | 지도는 외부 링크로만 (제5조 2항) |
| dywkVal: 평일=0·토=7·일·공휴일=1 | 시간표 크롤·클라이언트 요일 판정 |
| 정류장 도착 API는 서비스ID 기준, 기점(40233)도 4노선 출발예정 반환 | 기점 노선도 라이브 구성 가능 |
| ITS 간헐적 빈 응답/30초 지연 | 재시도·긴 타임아웃 의무화 (제2조 5항) |
| 구 앱 시간표 데이터가 ITS 현재값과 불일치 | ITS를 권위 소스로 재수집 (제3조 1항) |
