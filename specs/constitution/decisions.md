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
- 라이브 크롤러를 `unist-bus-crawler` 리포로 분리, **운행시간 외(첫차 전) 크롤 스킵**,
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

## D8 — 003 변경: TAGO 폴백·Cloud Scheduler·리포 개명 (2026-12-04)

- **TAGO 폴백**: ITS가 러너(Azure) 접속을 시간대별로 차단하는 실측(05:12~08:44 연속
  실패)에 따라, ITS 실패 시 공공데이터포털 TAGO 버스도착정보·버스위치 API로 폴백
  수집한다. 단, **TAGO 도착예정은 울산이 전면 0건 미지원**임이 실측되어 폴백 결과는
  513 위치 기반에 한정되며, 기점대기(bopStat) 정보는 TAGO에 없다.
- **Cloud Scheduler 전환**: GitHub schedule이 신규 리포에서 60분 이상 0발화(문법
  무관 실측) → GCP Cloud Scheduler(서울 리전, */5)가 repository_dispatch(crawl)를
  발행하는 방식으로 전환. 잡 1개 = 무료 티어 내($0), GitHub Actions는 public 무제한
  무료. crawler terraform에 google provider로 codify.
- **서빙 전환**: raw.githubusercontent는 브랜치 404을 캐시해 HIT하는 실측 → crawler
  리포 Pages(`unistbusinfo.github.io/unist-bus-crawler/live/latest.json`)로 서빙.
  클라이언트 same-origin 도메인이라 CORS 무관.
- **리포 개명**: `unist-bus-crawler` → `unist-bus-crawler` (513 외 기점 노선도
  수집하므로). GitHub 리다이렉트가 남지만 클라이언트·terraform·문서는 즉시 새 이름
  사용.
- **정리**: current 리포 terraform의 TAGO 시크릿 관리를 crawler 리포 terraform으로
  이관 (state rm으로 시크릿 생존). schedule 크론 트리거 제거.

## D9 — 004~008 변경 (2026-12-04 사용자 판단·승인)

- **004 시간표 채움·출처 배지**: 병합 규칙 개정 — 시간표는 폴백이 아니라 **채움
  소스**다(REQ-BOARD-1 개정, 라이브 행과 같은 차 중복만 제거하고 이후 출발은
  시간표로 채움). TAGO 폴백 배지·배너는 배포 후 사용자 판단으로 제거 — `source`
  필드는 스냅샷 감사용으로만 유지 (헌법 제3조 1항·제5조 1항 개정)
- **005 크롤 신뢰성**: 조사 결론 — Cloud Scheduler는 정상, 문제는 수집 성공률
  (24런 중 ≈50%, ITS 러너 차단 시간대와 일치). T1(정류장 단위 결함 격리)·T2(빈
  스냅샷 커밋 금지)를 사용자 승인 하에 구현, 스냅샷에 `partialStops` 필드 추가
  (헌법 제2조 3항 개정)
- **006 경유 셀·도착 문구**: 행선 옆 셰브론 토글 → 표 아래 경유 확장 행(데스크톱
  4열 유지 — 사용자 명확화), 잔여 0분은 "도착"(en "arriving") 표시. 743(구영리
  안쪽 길)·1115(아산로) 2026-10-03 개편은 routes.json이 이미 반영 — UI 대응만 수행
- **007 노선도 페이지**: 구앱 Bus Route Map 계승 — `/map` 라우트 추가(2→3탭), SVG
  개략도·노선 필·정류장 패널 이식. HeXA 브랜딩은 미이식(헌법 제1조 3항). D2의
  2페이지 스코프는 여기서 3페이지로 확장
- **008 EN 레이아웃 패리티**: 모바일 KO/EN 1줄 정합·맵 접미사 중복 제거 등 —
  ko/en 이중 지원(제4조 3항)의 품질 정합 작업
