# 명세 — UNIST 버스 정보 웹앱 초기 구현

상태: ✅ 확정 (2026-12-04) · 변경 ID: `001--initial-implementation`
스코프: **2페이지(`/` 출발 게시판, `/unist` 노선 카드) + 데이터 파이프라인 + 공통**

---

## 1. 출발 게시판 (`/`)

### REQ-BOARD-1: 출발 행 구성 — 라이브·시간표 병합

게시판은 UNIST 출발 버스 목록을 시간순으로 표시한다. 행 데이터는 두 소스를 병합한다:
① **라이브**(live.json — 기점 40233의 기점대기/출발예정, 본관 40234의 513 도착예측),
② **시간표**(정적 JSON — 라이브가 없거나 stale일 때 카운트다운 폴백).

#### 시나리오: 기점 노선 라이브 우선

- **WHEN** live.json 기점(40233)에 713이 `bopStat=1, remainStop=1, remainTime="1435"`로 관측되어 있다
- **THEN** 713 행은 "14:35 기점 출발 예정"으로 표시되고, 시간표상 같은 차순번 출발과의
  차이가 있으면 지연/예정 시각을 라이브 값으로 표시한다

#### 시나리오: 라이브 부재 시 시간표 카운트다운

- **WHEN** live.json이 30분 이상 stale하거나 해당 노선 행이 없다
- **THEN** 오늘 요일 유형(평일/토/일·공휴일)의 시간표에서 현재 이후 출발을 "N분 후" 카운트다운으로 표시한다
- **AND** 해당 행에 "시간표 기준" 배지를 붙인다

#### 시나리오: 지난 출발 처리

- **WHEN** 출발 시각이 2분 이상 지났다
- **THEN** 해당 행은 목록에서 제거한다 (기점 대기 라이브가 있으면 유지)

### REQ-BOARD-2: 513 실시간 도착 예상 (3분기)

UNIST를 경유하는 513은 양방면(삼남(울산역) 방면·덕하 방면) 도착 예상을 표시한다.

#### 시나리오: 운행 중

- **WHEN** 본관(40234)에 513 덕하 방면 `remainTime=720`초 관측이 있다
- **THEN** "12분 후 도착 (현재 위치: 구영리)" + 마지막 업데이트 배지

#### 시나리오: 기점 대기

- **WHEN** 513이 기점(삼남/덕하)에서 `bopStat=1, remainStop=1`로 대기 중이다
- **THEN** "기점 HH:MM 출발 예정 — UNIST 도착 예상 약 HH:MM"을 표시하고
  도착 예상 = 출발 예정 + `travel-estimates.json` 소요 추정치임을 툴팁으로 밝힌다

#### 시나리오: 운행 종료/데이터 부재

- **WHEN** 해당 방면에 운행 차량이 없거나(운행종료) live가 stale하다
- **THEN** 다음 시간표 출발 + 소요 추정치의 "정적 예상"으로 대체하고 "실시간 데이터 없음" 배지를 붙인다

### REQ-BOARD-3: 표시 스타일 토글 (표 ↔ Split-flap)

- **WHEN** 사용자가 "Split-flap"을 선택한다
- **THEN** 서울남산체 전광판 UI(플립 애니메이션)로 전환되고 선택이 localStorage에 유지된다
- **AND** 재방문 시 마지막 선택이 복원된다

### REQ-BOARD-4: 행선·경유 상세

- **WHEN** 노선 행을 펼친다
- **THEN** 행선지·경유 정류장 문자열(VIA_STOPS 계승)이 표시된다

---

## 2. UNIST 노선 카드 (`/unist`)

### REQ-UNIST-1: 노선별 다음 출발 요약

노선별(513 양방면 + 713·743·753·1115) 카드에 다음 출발 3개를 요약 표시한다.
데이터 소스·병합 규칙은 REQ-BOARD-1/2와 동일하나, 카드 뷰로 압축 표시한다.

#### 시나리오: 카드 조회

- **WHEN** 사용자가 `/unist`를 연다
- **THEN** 6개 카드(513×2방면 + 기점 4노선)에 다음 출발 3개와 라이브/시간표 소스 배지가 표시된다

---

## 3. 데이터 파이프라인

### REQ-DATA-1: 정적 데이터 (crawl-static)

- Actions가 울산 ITS에서 수집해 main 브랜치 `public/data/`에 커밋한다:
  `routes.json` · `stops.json`(UNIST 6 정류장) · `timetables/*.json`(dywk {0,7,1}) ·
  `holidays.json` · `travel-estimates.json`(수동)
- 주 1회 cron + 수동 dispatch. **변경 감지 시에만 커밋**한다
- 커밋 전 zod 스키마 검증 — 실패 시 커밋·배포 중단

#### 시나리오: 시간표 개편 감지

- **WHEN** ITS 응답의 시간표가 저장소 JSON과 다르다
- **THEN** 워크플로우가 검증 후 커밋하고, 변경 내용이 커밋 히스토리로 추적된다

#### 시나리오: 스키마 불일치

- **WHEN** ITS 응답이 스키마 검증을 통과하지 못한다
- **THEN** 워크플로우가 실패하고 저장소는 변경되지 않는다

### REQ-DATA-2: 라이브 데이터 (live-poll) — 커밋 비누적 ★

- 5분 cron(매 폴링 POST 6개 — UNIST 6 정류장), `concurrency` 직렬화
- 결과 `live.json`을 **orphan `live` 브랜치에 항상 정확히 1개 커밋으로 force-push**한다.
  폴링 횟수와 무관하게 `git rev-list --count live == 1`이 항상 성립해야 한다
- ITS 재시도 3회 실패 또는 검증 실패 시 push 생략 (직전 스냅샷 유지)

#### 시나리오: 커밋 누적 방지

- **WHEN** live-poll이 하루 288회 실행된다
- **THEN** `live` 브랜치 커밋 수는 288일이 지나도 항상 1이다

#### 시나리오: ITS 장애

- **WHEN** 한 폴링 주기에 ITS가 모두 실패한다
- **THEN** push가 생략되고 기존 live.json이 유지되며, 클라이언트는 stale 배지를 표시한다

---

## 4. 공통

### REQ-COMMON-1: 브랜딩

- 서비스명: **유니스트 버스 정보 (ko) / UNIST Bus Info (en)**
- HeXA와 독립인 신규 로고·파비콘(vectorcraft 제작, 인디고/골드 계열)을 헤더·파비콘·OG에 적용한다
- UNIST 공식 심볼은 사용하지 않는다

### REQ-COMMON-2: 테마 (Starry Night, 라이트/다크)

tweakcn Starry Night를 shadcn/ui CSS 변수로 적용하고 라이트/다크 전환(localStorage 유지)을
지원한다. split-flap 전광판은 다크 계열 유지.

#### 시나리오: 다크 전환

- **WHEN** 다크 모드를 켠다
- **THEN** 네이비 배경(`#181a24`) + 골드 강조(`#ffe066`) 테마로 전환되고 설정이 유지된다

### REQ-COMMON-3: i18n (ko/en)

- 모든 UI 문구 ko/en 지원, `?lang=` 파라미터 + localStorage, 기본 ko

### REQ-COMMON-4: 신선도·출처 표시

- live.json 사용 화면은 "업데이트 N분 전"(fetchedAt 기준)과 데이터 출처(울산 ITS)를 표시한다
- 30분 경과 시 정적 추정 모드로 전환하고 그 사실을 배지로 밝힌다

### REQ-COMMON-5: 접근성·성능

- 시맨틱 테이블 마크업, 키보드 조작, 명도 대비 4.5:1, Lighthouse 접근성 90+
- 폰트(Pretendard·서울남산체) self-host woff2 — 외부 CDN 의존 없음
- 첫 렌더는 정적 데이터만으로 즉시 (live는 하이드레이션 후 병합)

### REQ-COMMON-6: 배포

- 저장소 `unistbusinfo/unistbusinfo.github.io` **(public 필수)** — org root `https://unistbusinfo.github.io`
- push(main) → build → GitHub Actions로 Pages 배포, 404.html SPA 폴백
- `live` 브랜치는 배포를 트리거하지 않는다

### REQ-COMMON-7: 출처 고지·공식 지도 링크

- 데이터 출처(울산광역시 교통관리센터 ITS)와 면책(운수사 사정으로 실제 운행은 달라질 수 있음)을 표시한다
- 분 단위 정확한 실시간이 필요한 사용자를 위해 울산 ITS 공식 지도
  (`https://www.its.ulsan.kr/route/route.do`)로의 외부 링크를 제공한다
