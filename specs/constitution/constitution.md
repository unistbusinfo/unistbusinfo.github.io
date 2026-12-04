# 헌법 — 유니스트 버스 정보 (UNIST Bus Info)

이 문서는 프로젝트의 모든 변경이 준수해야 하는 원칙이다. 개별 변경 제안
(`specs/changes/<번호>--<이름>/`)이 이 원칙과 충돌하면 제안을 고치거나
헌법 개정 절차(제6조)를 밟는다.

- 제정: 2026-12-04 (변경 `001--initial-implementation`에서 도출) · 개정: 2026-12-04
  (`003` 트리거·서빙 전환, `004` 폴백 표기, `005` 수집 결함 격리)
- 근거 기록: [decisions.md](decisions.md) · 기술적 근거: `specs/changes/001--initial-implementation/data/its-api-notes.md`

---

## 제1조 정체성

1. 서비스명은 **유니스트 버스 정보 (ko) / UNIST Bus Info (en)** 이다.
2. 유일한 호스팅은 GitHub Pages org 루트(`https://unistbusinfo.github.io`)다.
   저장소는 **public을 유지한다** — Pages 무료 호스팅과 Actions 무제한 무료의 전제다.
3. HeXA와 독립 브랜드다. HeXA 로고·브랜딩 자산을 재사용하지 않는다.
   UNIST 공식 심볼을 상표·로고로 사용하지 않는다.

## 제2조 아키텍처

1. 프론트엔드는 정적 SPA(React + TypeScript + Vite)다. 런타임 서버 코드가 없다.
2. 외부 데이터 획득은 GitHub Actions(서버 사이드)만 수행한다. 울산 ITS 웹 API는
   CORS 정책(중복 `Access-Control-Allow-Origin`)으로 브라우저에서 직접 호출할 수 없다.
   브라우저는 오직 GitHub Pages/raw.githubusercontent.com이 제공하는 정적 JSON만 읽는다.
3. 라이브 데이터는 별도 크롤러 리포(`unistbusinfo/unist-bus-crawler`)의 main 브랜치
   `live/latest.json`에 커밋으로 기록되며(스냅샷 감사 로그), crawler 리포의 GitHub
   Pages로 서빙된다. raw.githubusercontent 직접 참조는 금지한다 — 브랜치 경로 404이
   CDN에 캐시되는 실측이 있다(003). 수집 실패는 정류장 단위로 격리한다 — 1정류장
   실패는 해당 슬롯 공란으로 흡수하고(`partialStops` 표기), 전 정류장 실패일 때만
   커밋을 생략해 직전 스냅샷을 유지한다(005).
   크롤 트리거는 GCP Cloud Scheduler의 repository_dispatch다 — GitHub schedule은
   신규 리포에서 등록 지연·드롭되는 실측이 있다(003).
4. 정적 데이터(시간표·노선·정류장·공휴일)는 main 브랜치 `public/data/`에서 관리하고,
   갱신은 Actions가 검증 후 커밋하며 변경 감지 시에만 커밋한다.
5. ITS API 호출은 재시도(3회 이상)·긴 타임아웃(30초 이상)·직전 성공값 보존을 의무화한다.
   호출 빈도는 필요 최소로 유지한다(폴링당 POST 6개 이내를 v1 기준으로 삼는다).

## 제3조 데이터

1. 권위 소스는 울산 ITS(`www.its.ulsan.kr`) 웹 API다 — 실시간 도착예측의 유일한
   소스이기도 하다(공공데이터포털 TAGO 도착예정은 울산 0건 미지원 실측). 러너에서
   ITS 접속이 시간대별로 차단될 때는 공공데이터포털(TAGO) 버스위치·도착정보로
   폴백 수집하며, 그때 결과에 `source` 필드를 표기한다. `source`는 스냅샷 감사용이며
   UI 폴백 배지·배너는 표시하지 않는다(004 사용자 판단). 저장소에 커밋된 시간표·노선
   데이터는 ITS 응답의 스냅샷이며, 수동 편집으로 덮어쓰지 않는다.
   (예외: `travel-estimates.json`·`holidays.json` 수동 보정 허용 — 출처 주석 필수)
2. 라이브 데이터의 신선도는 본문의 `fetchedAt`으로 판정한다(HTTP 캐시 헤더 무시).
   30분 경과 시 UI는 정적 추정 모드로 전환하고 그 사실을 표시한다.
3. 모든 외부 데이터 스키마는 CI에서 검증한다. 검증 실패 시 커밋·배포를 중단한다.
4. ITS API의 함정(dywkVal 매핑: 평일=0·토=7·일·공휴일=1, 정류장 서비스ID와 노드ID의 구분,
   `remainTime`의 이중 의미)은 001 변경의 `data/its-api-notes.md`를 단일 참조로 삼는다.
   해당 문서를 갱신하지 않고 이 함정에 의존하는 코드를 바꾸지 않는다.

## 제4조 디자인

1. 테마는 tweakcn **Starry Night**(shadcn/ui CSS 변수)를 기준으로 하고 라이트/다크를
   모두 지원한다. 색상을 크게 벗어나는 테마 변경은 개정 사안이다.
2. UI 폰트는 Pretendard(self-host)만 사용한다. 외부 CDN 폰트·스크립트를 로드하지 않는다.
   (002 변경으로 split-flap 전광판·서울남산체는 제거됨)
3. UI 문구는 ko/en 이중 지원을 유지한다(기본 ko). 데이터 문자열(정류장명 등)은 한국어 단일 표기를 허용한다.
4. 접근성: 표는 시맨틱 마크업, 명도 대비 4.5:1, 키보드 조작 가능을 유지한다.

## 제5조 운영·투명성

1. 실시간성의 한계(수집 주기, 통상 5~15분)를 UI에 숨기지 않는다 —
   "업데이트 N분 전" 배지와 행 출처(실시간/시간표) 배지를 항상 표시한다.
2. 더 정확한 실시간 정보가 필요한 사용자를 위해 울산 ITS 공식 지도로의 외부 링크를 제공한다.
3. 데이터 출처와 면책(운수사 사정으로 실제 운행은 달라질 수 있음)을 표시한다.

## 제6조 변경 절차

1. 모든 기능 변경은 착수 전 `specs/changes/<번호>--<이름>/`에 proposal과
   (필요시) specs·design·tasks를 작성한다. 배포 가능한 상태로 main에 병합한다.
2. 헌법 개정은 `specs/constitution/` PR + 근거 명시로 한다.
3. 문서·커밋 메시지는 한국어를 유지한다(코드 식별자는 영어).
